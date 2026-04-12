"use server";

import { db } from "@/lib/db";
import { getSirketId, getKullaniciId } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getTeslimatlar() {
    const sirketId = await getSirketId();
    return db.teslimatFisi.findMany({
        where: { sirketId, isActive: true },
        include: {
            uretimParti: {
                include: { cari: true, stokKarti: true, emanetTohum: true }
            },
            kullanici: true
        },
        orderBy: { tarih: 'desc' }
    });
}

export async function getTeslimEdilebilirUretimler() {
    const sirketId = await getSirketId();
    return db.uretimParti.findMany({
        where: {
            sirketId,
            isActive: true,
            durum: { in: ["SERADA", "SATISA_HAZIR", "KISMI_TESLIM"] }
        },
        include: { cari: true, stokKarti: true, emanetTohum: true }
    });
}

export async function createTeslimat(formData: FormData) {
    try {
        const sirketId = await getSirketId();
        const kullaniciId = await getKullaniciId();
        
        const uretimPartiId = parseInt(formData.get("uretimPartiId") as string);
        const teslimEdilenMiktar = parseInt(formData.get("teslimEdilenMiktar") as string);
        const teslimAlanKisi = formData.get("teslimAlanKisi") as string;
        const aciklama = formData.get("aciklama") as string;
        
        const faturaKes = formData.get("faturaKes") === "on";
        const tutar = parseFloat(formData.get("tutar") as string || "0");

        if (!uretimPartiId || isNaN(teslimEdilenMiktar)) {
            throw new Error("Lütfen Üretim Partisi ve geçerli bir Miktar seçiniz.");
        }

        await db.$transaction(async (tx) => {
            // 1. İşlem görecek Üretim Partisini detaylarıyla getir
            const parti = await tx.uretimParti.findUnique({
                where: { id: uretimPartiId, sirketId },
                include: { TeslimatFisleri: true } // Bugüne kadar kesilen fişler
            });

            if (!parti) throw new Error("Üretim partisi bulunamadı!");

            // 2. Teslimat Fişi Kaydı
            const fis = await tx.teslimatFisi.create({
                data: {
                    sirketId,
                    kullaniciId,
                    uretimPartiId,
                    teslimEdilenMiktar,
                    teslimAlanKisi,
                    aciklama
                }
            });

            // 3. Üretim Partisi Durum Güncellemesi (%100 ulaştıysa tamamla, yoksa kısmi)
            const oncekiTeslimatlar = parti.TeslimatFisleri.reduce((a, b) => a + b.teslimEdilenMiktar, 0);
            const yeniToplamTeslimat = oncekiTeslimatlar + teslimEdilenMiktar;
            
            // Eğer sipariş edilen / beklenen fidenin tümü verildiyse durumu TESLIM_EDILDI yap.
            const isCompleted = yeniToplamTeslimat >= parti.beklenenFideSayisi;
            const yeniDurum = isCompleted ? "TESLIM_EDILDI" : "KISMI_TESLIM";

            await tx.uretimParti.update({
                where: { id: uretimPartiId },
                data: { durum: yeniDurum }
            });

            // 4. Finansal Entegrasyon (Cari Borçlandırma / Satış Faturası)
            if (faturaKes && tutar > 0 && parti.cariId) {
                await tx.financeTransaction.create({
                    data: {
                        sirketId,
                        type: "INCOME",
                        incomeCategory: "SEEDLING_SALE",
                        amount: tutar,
                        paymentMethod: "OPEN_ACCOUNT", // Açık Hesap (Müşteriyi borçlandırma)
                        cariId: parti.cariId,
                        uretimPartiId: parti.id,
                        description: `Fide Satış ve Teslimat Faturası - Fiş #${fis.id}`,
                    }
                });

                // Cari Bakiye Güncelle (Gelir tahakkuk ettiği için müşterinin borcunu/bakiyesini arttırıyoruz)
                await tx.cari.update({
                    where: { id: parti.cariId },
                    data: { bakiye: { increment: tutar } }
                });
            }
        });

        revalidatePath("/teslimatlar");
        return { success: true };
    } catch (e: any) {
        return { success: false, error: e.message || "Teslimat fişi oluşturulurken hata oluştu." };
    }
}
