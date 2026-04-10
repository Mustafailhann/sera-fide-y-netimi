"use server";
import { getSirketId, getKullaniciId } from '@/lib/auth';
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";



export async function createNakitIslem(formData: FormData) {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    const cariId = parseInt(formData.get("cariId") as string);
    const islemYonu = formData.get("islemYonu") as "TAHSILAT" | "ODEME";
    const tutar = parseFloat(formData.get("tutar") as string);
    const odemeYontemi = formData.get("odemeYontemi") as "NAKIT" | "KREDI_KARTI" | "HAVALE_EFT";
    const aciklama = formData.get("aciklama") as string;

    if (!cariId || !tutar) throw new Error("Tutar ve Cari seçimi zorunludur.");

    await db.$transaction(async (tx) => {
        await tx.finansIslem.create({
            data: {
                sirketId: DEFAULT_SIRKET_ID,
                cariId,
                islemYonu,
                tutar,
                odemeYontemi,
                aciklama
            }
        });

        // TAHSILAT veya ODEME yapılıyorsa cari bakiye (borç/alacak kapanır) düşer.
        await tx.cari.updateMany({
            where: { id: cariId, sirketId: DEFAULT_SIRKET_ID },
            data: { bakiye: { increment: -tutar } }
        });
    });

    revalidatePath("/finans");
    revalidatePath("/cariler");
    revalidatePath(`/cariler/${cariId}`);
}

export async function createCekSenet(formData: FormData) {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    const cariId = parseInt(formData.get("cariId") as string);
    const belgeTipi = formData.get("belgeTipi") as "CEK" | "SENET";
    const yon = formData.get("yon") as "ALINAN" | "VERILEN";
    const toplamTutar = parseFloat(formData.get("toplamTutar") as string);
    const vadeTarihi = formData.get("vadeTarihi") as string;
    const belgeNo = formData.get("belgeNo") as string;
    const bankaBilgisi = formData.get("bankaBilgisi") as string;

    await db.$transaction(async (tx) => {
        const evrak = await tx.cekSenet.create({
            data: {
                sirketId: DEFAULT_SIRKET_ID,
                cariId,
                belgeTipi,
                yon,
                toplamTutar,
                vadeTarihi: new Date(vadeTarihi),
                belgeNo,
                bankaBilgisi,
                kalanBakiye: toplamTutar,
                durum: "BEKLIYOR"
            }
        });

        await tx.cari.updateMany({
            where: { id: cariId, sirketId: DEFAULT_SIRKET_ID },
            data: { bakiye: { increment: -toplamTutar } }
        });

        await tx.finansIslem.create({
            data: {
                sirketId: DEFAULT_SIRKET_ID,
                cariId,
                islemYonu: yon === "ALINAN" ? "TAHSILAT" : "ODEME",
                tutar: toplamTutar,
                odemeYontemi: belgeTipi === "CEK" ? "CEK" : "SENET",
                aciklama: `Kıymetli Evrak: ${bankaBilgisi} | Vade: ${vadeTarihi}`
            }
        });
    });

    revalidatePath("/finans");
    revalidatePath("/cariler");
    revalidatePath("/");
}

export async function ciroEt(cekId: number, hedefCariId: number) {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    await db.$transaction(async (tx) => {
        const cek = await tx.cekSenet.findFirst({ where: { id: cekId, sirketId: DEFAULT_SIRKET_ID } });
        if (!cek || cek.yon !== "ALINAN" || cek.durum !== "BEKLIYOR") throw new Error("Bu evrak bulunamadı veya ciro edilemez!");

        const hedefCari = await tx.cari.findFirst({ where: { id: hedefCariId, sirketId: DEFAULT_SIRKET_ID } });
        if (!hedefCari) throw new Error("Hedef cari (Tedarikçi) yetkisiz veya hatalı!");

        await tx.cekSenet.update({
            where: { id: cekId },
            data: { durum: "CIRO_EDILDI" }
        });

        await tx.finansIslem.create({
            data: {
                sirketId: DEFAULT_SIRKET_ID,
                cariId: hedefCariId,
                islemYonu: "ODEME",
                tutar: cek.kalanBakiye,
                odemeYontemi: "CEK",
                aciklama: `Müşteri Çeki Tedarikçiye Ciro Edildi (Çek ID: #C-${cek.id})`
            }
        });

        await tx.cari.update({
            where: { id: hedefCariId },
            data: { bakiye: { increment: -cek.kalanBakiye } }
        });
    });

    revalidatePath("/finans");
    revalidatePath("/cariler");
}

export async function getCarilerSummary() {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    return await db.cari.findMany({ where: { sirketId: DEFAULT_SIRKET_ID, isActive: true }, select: { id: true, adSoyad: true, tip: true, bakiye: true }, orderBy: { adSoyad: 'asc' } });
}

export async function getCekSenetListesi() {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    return await db.cekSenet.findMany({
        where: { sirketId: DEFAULT_SIRKET_ID, isActive: true },
        include: { cari: true },
        orderBy: { vadeTarihi: 'asc' }
    });
}

export async function getYaklasanCekler() {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    const haftaya = new Date();
    haftaya.setDate(haftaya.getDate() + 7);

    return await db.cekSenet.findMany({
        where: {
            sirketId: DEFAULT_SIRKET_ID,
            isActive: true,
            durum: "BEKLIYOR",
            vadeTarihi: { lte: haftaya }
        },
        include: { cari: true },
        orderBy: { vadeTarihi: 'asc' }
    });
}

export async function getCariEkstre(cariId: number) {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    const cari = await db.cari.findFirst({ where: { id: cariId, sirketId: DEFAULT_SIRKET_ID } });
    if (!cari) throw new Error("Cari yetkisiz.");
    const islemler = await db.finansIslem.findMany({
        where: { cariId, isActive: true },
        orderBy: { tarih: 'desc' }
    });

    return { cari, islemler };
}
