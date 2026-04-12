"use server";
import { getSirketId, getKullaniciId } from '@/lib/auth';
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";



export async function createKategori(formData: FormData) {
  const DEFAULT_SIRKET_ID = await getSirketId();
  const DEFAULT_USER_ID = await getKullaniciId();
  const ad = formData.get("ad") as string;
  const tip = formData.get("tip") as "URUN_TOHUM" | "SARF_MALZEME" | "KIMYASAL" | "GIDER";

  if (!ad || !tip) throw new Error("Kategori Adı ve Tipi zorunludur!");

  await db.kategori.create({
    data: { sirketId: DEFAULT_SIRKET_ID, ad, tip: tip as any }
  });

  revalidatePath("/stok-kartlari");
}

export async function createStokKarti(formData: FormData) {
  const DEFAULT_SIRKET_ID = await getSirketId();
  const DEFAULT_USER_ID = await getKullaniciId();
  const kategoriId = parseInt(formData.get("kategoriId") as string);
  const ad = formData.get("ad") as string;
  const birim = formData.get("birim") as string;
  const baslangicMiktari = parseFloat(formData.get("baslangicMiktari") as string) || 0;

  if (!kategoriId || !ad || !birim) throw new Error("Zorunlu alanları doldurunuz!");

  await db.$transaction(async (tx) => {
    const stokKarti = await tx.stokKarti.create({
      data: { sirketId: DEFAULT_SIRKET_ID, kategoriId, ad, birim, guncelMiktar: baslangicMiktari }
    });

    if (baslangicMiktari > 0) {
      await tx.stokHareketi.create({
        data: {
          sirketId: DEFAULT_SIRKET_ID,
          stokKartiId: stokKarti.id,
          kullaniciId: DEFAULT_USER_ID,
          islemTipi: "ALIM",
          miktar: baslangicMiktari,
          aciklama: "Sistem Açılış Bakiyesi (Devir)"
        }
      });
    }
  });

  revalidatePath("/stok-kartlari");
}

export async function getStokKartlari() {
  const DEFAULT_SIRKET_ID = await getSirketId();
  const DEFAULT_USER_ID = await getKullaniciId();
  return await db.stokKarti.findMany({
    where: { sirketId: DEFAULT_SIRKET_ID, isActive: true },
    include: { kategori: true },
    orderBy: { createdAt: "desc" }
  });
}

export async function getKategoriler() {
  const DEFAULT_SIRKET_ID = await getSirketId();
  const DEFAULT_USER_ID = await getKullaniciId();
  return await db.kategori.findMany({
    where: { sirketId: DEFAULT_SIRKET_ID },
    orderBy: [{ tip: "asc" }, { ad: "asc" }]
  });
}
