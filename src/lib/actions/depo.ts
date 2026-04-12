"use server";
import { getSirketId, getKullaniciId } from '@/lib/auth';
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";




export async function createStokAlim(formData: FormData) {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    const cariId = parseInt(formData.get("cariId") as string);
    const stokKartiId = parseInt(formData.get("stokKartiId") as string);
    const miktar = parseFloat(formData.get("miktar") as string);
    const birimFiyat = parseFloat(formData.get("birimFiyat") as string);
    const cariyeIsle = formData.get("cariyeIsle") === "on";

    if (!cariId || !stokKartiId || !miktar || !birimFiyat) throw new Error("Eksik bilgi!");

    // Tüm bu 3 işlemi tek bir Atomic işlemde (Transaction) yapıyoruz. Hata olursa hepsi iptal olur.
    await db.$transaction(async (tx) => {
        // 1. Stok Hareketine İşle
        await tx.stokHareketi.create({
            data: {
                sirketId: DEFAULT_SIRKET_ID,
                stokKartiId,
                kullaniciId: DEFAULT_USER_ID,
                islemTipi: "ALIM",
                miktar,
                aciklama: "Mal Alım Fişi Girişi"
            }
        });

        // 2. Stok Kartındaki Ana Miktarı Arttır
        await tx.stokKarti.updateMany({
            where: { id: stokKartiId, sirketId: DEFAULT_SIRKET_ID },
            data: { guncelMiktar: { increment: miktar } }
        });

        // 3. İsteğe bağlı olarak Müşteri/Tedarikçi Borcuna Ekle
        if (cariyeIsle) {
            const toplamTutar = miktar * birimFiyat;
            await tx.financeTransaction.create({
                data: {
                    sirketId: DEFAULT_SIRKET_ID,
                    cariId,
                    type: "EXPENSE" as any,
                    amount: toplamTutar,
                    paymentMethod: "CASH" as any,
                    description: `Depo Stok Alım Faturası - [Birim: ${birimFiyat}₺]`
                }
            });

            // Borç hesaplaması
            await tx.cari.updateMany({
                where: { id: cariId, sirketId: DEFAULT_SIRKET_ID },
                data: { bakiye: { increment: toplamTutar } }
            });
        }
    });

    revalidatePath("/depo/alim");
    revalidatePath("/stok-kartlari");
    revalidatePath("/cariler");
}

export async function getAlimHareketleri() {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    return await db.stokHareketi.findMany({
        where: { sirketId: DEFAULT_SIRKET_ID, islemTipi: "ALIM", isActive: true },
        include: { stokKarti: { include: { kategori: true } } },
        orderBy: { tarih: "desc" },
        take: 50
    });
}

export async function createEmanetTohum(formData: FormData) {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    const cariId = parseInt(formData.get("cariId") as string);
    const cins = formData.get("cins") as string;
    const miktar = parseInt(formData.get("miktar") as string);
    
    // Tarih seçili değilse şimdiki zaman atıyoruz
    const rawDate = formData.get("teslimAlinmaTarihi") as string;
    const teslimAlinmaTarihi = rawDate ? new Date(rawDate) : new Date();

    if (!cariId || !cins || !miktar) throw new Error("Eksik bilgi!");

    const isOwner = await db.cari.findFirst({ where: { id: cariId, sirketId: DEFAULT_SIRKET_ID } });
    if (!isOwner) throw new Error("Yetkisiz Cari!");

    await db.emanetTohum.create({
        data: {
            sirketId: DEFAULT_SIRKET_ID,
            cariId,
            cins,
            miktar,
            kalanMiktar: miktar,
            teslimAlinmaTarihi,
            durum: "BEKLEMEDE"
        }
    });

    revalidatePath("/depo/emanet");
    return { success: true };
}

export async function getTedarikciler() {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    return await db.cari.findMany({ where: { sirketId: DEFAULT_SIRKET_ID, tip: "TEDARIKCI", isActive: true } });
}
export async function getMusteriler() {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    return await db.cari.findMany({ where: { sirketId: DEFAULT_SIRKET_ID, tip: "MUSTERI", isActive: true } });
}
export async function getStokKartlariForAlim() {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    return await db.stokKarti.findMany({ where: { sirketId: DEFAULT_SIRKET_ID, isActive: true }, include: { kategori: true } });
}
export async function getEmanetTohumlar() {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    return await db.emanetTohum.findMany({ where: { sirketId: DEFAULT_SIRKET_ID, isActive: true }, include: { cari: true }, orderBy: { teslimAlinmaTarihi: 'desc' } });
}
