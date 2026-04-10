"use server";
import { getSirketId, getKullaniciId } from '@/lib/auth';
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";




export async function createTeslimat(formData: FormData) {
    const DEFAULT_SIRKET_ID = await getSirketId();
    const DEFAULT_USER_ID = await getKullaniciId();
    const uretimPartiId = parseInt(formData.get("uretimPartiId") as string);
    const teslimEdilenMiktar = parseInt(formData.get("teslimEdilenMiktar") as string);
    const birimFiyat = parseFloat(formData.get("birimFiyat") as string);
    const uretimiKapat = formData.get("uretimiKapat") === "on";

    let cariId = parseInt(formData.get("cariId") as string);

    if (!uretimPartiId || !teslimEdilenMiktar || !birimFiyat) throw new Error("Lütfen miktar ve fiyat bilgisini eksiksiz girin.");

    await db.$transaction(async (tx) => {
        // Üretim Partisinin Bilgilerini Al
        const parti = await tx.uretimParti.findFirst({
            where: { id: uretimPartiId, sirketId: DEFAULT_SIRKET_ID }
        });
        if (!parti) throw new Error("Üretim partisi (Görev kartı) sistemde bulunamadı!");

        // Fason üretimde müşteri bellidir. Değilse formdan zorunlu müşteri seçilir.
        if (parti.tip === "FASON_URETIM") {
            if (!parti.cariId) throw new Error("Fason partisine ait müşteri kayıtlı değil!");
            cariId = parti.cariId;
        } else {
            if (!cariId) throw new Error("Standart tohum satışlarında mutlaka müşteri seçmelisiniz!");
        }

        // 1. Kısmi / Toplu Teslimat Fişini Sisteme Yaz (İzlenebilirlik)
        await tx.teslimatFisi.create({
            data: {
                sirketId: DEFAULT_SIRKET_ID,
                uretimPartiId,
                kullaniciId: DEFAULT_USER_ID,
                teslimEdilenMiktar,
                aciklama: `${parti.tip === 'FASON_URETIM' ? 'Fason Fide Hizmeti' : 'Standart Fide Satışı'} - Fatura Formu`
            }
        });

        // 2. Müşterinin Cari Hesabına (Alacağına/Borcuna) Ücreti İşle
        const toplamFaturaTutari = teslimEdilenMiktar * birimFiyat;
        await tx.finansIslem.create({
            data: {
                sirketId: DEFAULT_SIRKET_ID,
                cariId,
                islemYonu: "BORCLANMA", // Müşteriye satış yapıldı, müşteri bize borçlandı (Bakiyesi arttı)
                tutar: toplamFaturaTutari,
                odemeYontemi: "NAKIT",
                aciklama: `Fide Teslimatı - Parti #${parti.id} - ${teslimEdilenMiktar.toLocaleString('tr-TR')} Adet x ${birimFiyat} ₺`
            }
        });

        await tx.cari.updateMany({
            where: { id: cariId, sirketId: DEFAULT_SIRKET_ID },
            data: { bakiye: { increment: toplamFaturaTutari } }
        });

        // 3. Üretim Durumunun (Fire / Bitirme / Kısmi) Düzenlenmesi
        if (uretimiKapat) {
            // Toplam çıkarılan fide tespit edilir
            const tumTeslimatlar = await tx.teslimatFisi.aggregate({
                where: { uretimPartiId },
                _sum: { teslimEdilenMiktar: true }
            });

            const toplamGerceklesen = tumTeslimatlar._sum.teslimEdilenMiktar || 0;

            await tx.uretimParti.updateMany({
                where: { id: uretimPartiId, sirketId: DEFAULT_SIRKET_ID },
                data: {
                    gerceklesenFideSayisi: toplamGerceklesen, // Kalan ölü fideler doğal olarak fire sayılır
                    durum: "TESLIM_EDILDI"
                }
            });
        } else {
            await tx.uretimParti.updateMany({
                where: { id: uretimPartiId, sirketId: DEFAULT_SIRKET_ID },
                data: { durum: "KISMI_TESLIM" }
            });
        }
    });

    revalidatePath("/uretim");
    revalidatePath("/cariler");
}

export async function getTeslimatVeSatisGecmisi() {
    const DEFAULT_SIRKET_ID = await getSirketId();
    // Fide teslimatlarından doğan satış/fatura hareketlerini getir
    return await db.finansIslem.findMany({
        where: {
            sirketId: DEFAULT_SIRKET_ID,
            islemYonu: "BORCLANMA",
            aciklama: { startsWith: "Fide Teslimatı" }
        },
        include: { cari: true },
        orderBy: { tarih: "desc" }
    });
}

