"use server";
import { getSirketId, getKullaniciId } from '@/lib/auth';
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";




export async function createStandartUretim(formData: FormData) {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    const stokKartiId = parseInt(formData.get("stokKartiId") as string);
    const ekilenTohumMiktari = parseInt(formData.get("ekilenTohumMiktari") as string);
    const beklenenFideSayisi = parseInt(formData.get("beklenenFideSayisi") as string);

    if (!stokKartiId || !ekilenTohumMiktari || !beklenenFideSayisi) throw new Error("Eksik bilgi!");

    await db.$transaction(async (tx) => {
        const parti = await tx.uretimParti.create({
            data: {
                sirketId: DEFAULT_SIRKET_ID,
                tip: "STANDART_URETIM",
                stokKartiId,
                ekilenTohumMiktari,
                beklenenFideSayisi,
                durum: "TOHUMDA"
            }
        });

        await tx.stokHareketi.create({
            data: {
                sirketId: DEFAULT_SIRKET_ID,
                stokKartiId,
                kullaniciId: DEFAULT_USER_ID,
                islemTipi: "URETIME_CIKIS",
                miktar: -ekilenTohumMiktari, // Fire yerine eksi olarak depodan düşeriz
                uretimPartiId: parti.id,
                aciklama: `Üretim Hattı #${parti.id} için Tohum Çıkışı`
            }
        });

        await tx.stokKarti.updateMany({
            where: { id: stokKartiId, sirketId: DEFAULT_SIRKET_ID },
            data: { guncelMiktar: { decrement: ekilenTohumMiktari } }
        });
    });

    revalidatePath("/uretim");
}

export async function createFasonUretim(formData: FormData) {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    const emanetTohumId = parseInt(formData.get("emanetTohumId") as string);
    const ekilenTohumMiktari = parseInt(formData.get("ekilenTohumMiktari") as string);
    const beklenenFideSayisi = parseInt(formData.get("beklenenFideSayisi") as string);

    if (!emanetTohumId || !ekilenTohumMiktari || !beklenenFideSayisi) throw new Error("Eksik bilgi!");

    await db.$transaction(async (tx) => {
        const emanet = await tx.emanetTohum.findFirst({ where: { id: emanetTohumId, sirketId: DEFAULT_SIRKET_ID } });
        if (!emanet) throw new Error("Emanet bulunamadı veya yetkisiz erişim");

        await tx.uretimParti.create({
            data: {
                sirketId: DEFAULT_SIRKET_ID,
                tip: "FASON_URETIM",
                cariId: emanet.cariId,
                emanetTohumId,
                ekilenTohumMiktari,
                beklenenFideSayisi,
                durum: "TOHUMDA"
            }
        });

        const yeniKalan = emanet.kalanMiktar - ekilenTohumMiktari;
        await tx.emanetTohum.updateMany({
            where: { id: emanetTohumId, sirketId: DEFAULT_SIRKET_ID },
            data: {
                kalanMiktar: yeniKalan,
                durum: yeniKalan <= 0 ? "EKILIYOR" : "BEKLEMEDE" // Tamamı ekildiyse durumu çevir
            }
        });
    });

    revalidatePath("/uretim");
    revalidatePath("/depo/emanet");
}

export async function ilerletUretimDurumu(id: number, yeniDurum: "TOHUMDA" | "CIMLENDIRMEDE" | "SERADA" | "SATISA_HAZIR") {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    const result = await db.uretimParti.updateMany({
        where: { id, sirketId: DEFAULT_SIRKET_ID },
        data: { durum: yeniDurum }
    });
    revalidatePath("/uretim");
}

export async function getAktifUretimler() {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    return await db.uretimParti.findMany({
        where: { sirketId: DEFAULT_SIRKET_ID, durum: { notIn: ["TESLIM_EDILDI"] }, isActive: true },
        include: { stokKarti: true, emanetTohum: true, cari: true, TeslimatFisleri: true },
        orderBy: { ekimTarihi: "desc" }
    });
}

export async function getHazirFideEnvanteri() {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const hazirlar = await db.uretimParti.findMany({
        where: { sirketId: DEFAULT_SIRKET_ID, durum: { in: ["SATISA_HAZIR", "KISMI_TESLIM"] }, isActive: true },
        include: { TeslimatFisleri: true }
    });

    let toplamHazirFide = 0;
    for (const parti of hazirlar) {
        const teslimEdilen = parti.TeslimatFisleri.reduce((sum, f) => sum + f.teslimEdilenMiktar, 0);
        const kalan = parti.beklenenFideSayisi - teslimEdilen;
        if (kalan > 0) toplamHazirFide += kalan;
    }
    return toplamHazirFide;
}

export async function getTohumStoklari() {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    return await db.stokKarti.findMany({
        where: { sirketId: DEFAULT_SIRKET_ID, kategori: { tip: "URUN_TOHUM" }, isActive: true },
        include: { kategori: true }
    });
}

export async function getBekleyenEmanetler() {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    return await db.emanetTohum.findMany({
        where: { sirketId: DEFAULT_SIRKET_ID, kalanMiktar: { gt: 0 }, isActive: true },
        include: { cari: true }
    });
}
