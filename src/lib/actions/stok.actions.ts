"use server";
import { getSirketId, getKullaniciId } from '@/lib/auth';
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createStokKarti(formData: FormData) {
  const sirketId = await getSirketId();
  const kategoriId = parseInt(formData.get("kategoriId") as string);
  const ad = formData.get("ad") as string;
  const birim = formData.get("birim") as string;
  
  if (!kategoriId || !ad || !birim) throw new Error("Ait olduğu kategori, ad ve birim zorunludur!");

  await db.stokKarti.create({
    data: {
      sirketId,
      kategoriId,
      ad,
      birim,
      guncelMiktar: 0,
      birimMaliyet: 0
    }
  });

  revalidatePath("/stok");
  return { success: true };
}

export async function addStokHareketi(formData: FormData) {
  try {
    const sirketId = await getSirketId();
    const kullaniciId = await getKullaniciId();

    const stokKartiId = parseInt(formData.get("stokKartiId") as string);
    const islemTipi = formData.get("islemTipi") as "ALIM" | "URETIME_CIKIS" | "SATIS" | "FIRE";
    const miktar = parseFloat(formData.get("miktar") as string);
    const birimFiyat = parseFloat(formData.get("birimFiyat") as string || "0");
    const aciklama = formData.get("aciklama") as string;

    if (!stokKartiId || isNaN(miktar) || miktar <= 0 || !islemTipi) {
      throw new Error("Lütfen Ürün, geçerli İşlem Tipi ve pozitif bir Miktar giriniz.");
    }

    await db.$transaction(async (tx) => {
      // 1. Ürün Kartını Bul
      const stokKarti = await tx.stokKarti.findUnique({
        where: { id: stokKartiId, sirketId }
      });

      if (!stokKarti) throw new Error("İlgili stok kartı bulunamadı.");

      // İşlem giriş mi çıkış mı?
      const miktarCarpani = islemTipi === "ALIM" ? 1 : -1;
      const netMiktar = miktar * miktarCarpani;

      // Çıkış yapılıyorsa stok yetersiz mi kontrolü
      if (miktarCarpani < 0 && Number(stokKarti.guncelMiktar) < Math.abs(netMiktar)) {
        throw new Error("Yetersiz stok miktarı! Stok bakiyesi mevcut olandan fazla düşülemez.");
      }

      // 2. Stok Hareketine Kaydet
      await tx.stokHareketi.create({
        data: {
          sirketId,
          kullaniciId,
          stokKartiId,
          islemTipi,
          miktar: netMiktar, // Eksi ise negatif kaydedilir
          aciklama: aciklama || (islemTipi === "ALIM" ? "Depo Mal Alım" : "Sarf/Fire/Satış Çıkışı")
        }
      });

      // 3. Stok Güncellemesi ve 'Hareketli Ortalama' Maliyet (Eğer Alım İse)
      let yeniBirimMaliyet = stokKarti.birimMaliyet;
      
      if (islemTipi === "ALIM" && birimFiyat > 0) {
        // Eski Değer + Yeni Giriş / Toplam Miktar mantığı (Ağırlıklı Ortalama)
        const mevcutMiktar = Number(stokKarti.guncelMiktar);
        const mevcutMaliyet = Number(stokKarti.birimMaliyet);
        const toplamDegerOnceki = mevcutMiktar * mevcutMaliyet;
        const toplamDegerYeni = miktar * birimFiyat;
        
        const yeniToplamMiktar = mevcutMiktar + miktar;
        yeniBirimMaliyet = ((toplamDegerOnceki + toplamDegerYeni) / yeniToplamMiktar) as any;
      }

      await tx.stokKarti.update({
        where: { id: stokKartiId },
        data: {
          guncelMiktar: { increment: netMiktar },
          birimMaliyet: yeniBirimMaliyet
        }
      });

    });

    revalidatePath("/stok");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Hareket kaydedilirken hata oluştu." };
  }
}

export async function getStokKartlari() {
  const sirketId = await getSirketId();
  return db.stokKarti.findMany({
    where: { sirketId, isActive: true },
    include: { kategori: true },
    orderBy: { ad: "asc" }
  });
}

export async function getStokHareketleri() {
  const sirketId = await getSirketId();
  return db.stokHareketi.findMany({
    where: { sirketId, isActive: true },
    include: {
      stokKarti: {
        include: { kategori: true }
      },
      kullanici: true
    },
    orderBy: { tarih: "desc" },
    take: 100 // Son 100 hareketi al
  });
}

export async function getSarfKategorileri() {
  const sirketId = await getSirketId();
  return db.kategori.findMany({
    where: { sirketId, tip: { in: ["SARF_MALZEME", "KIMYASAL", "URUN_TOHUM"] } }
  });
}
