"use server";
import { getSirketId, getKullaniciId } from '@/lib/auth';
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

// SaaS mimarisinde şimdilik ilk Tenant = 1


export async function createCari(formData: FormData) {
  const DEFAULT_SIRKET_ID = await getSirketId();
  const DEFAULT_USER_ID = await getKullaniciId();
    const adSoyad = formData.get("adSoyad") as string;
    const tip = formData.get("tip") as "MUSTERI" | "TEDARIKCI";
    const telefon = formData.get("telefon") as string;
    const adres = formData.get("adres") as string;

    if (!adSoyad || !tip) throw new Error("Ad Soyad ve Cari Tipi zorunludur!");

    await db.cari.create({
        data: {
            sirketId: DEFAULT_SIRKET_ID,
            adSoyad,
            tip,
            telefon,
            adres
        }
    });

    revalidatePath("/cariler");
}

export async function getCariler() {
  const DEFAULT_SIRKET_ID = await getSirketId();
  const DEFAULT_USER_ID = await getKullaniciId();
    return await db.cari.findMany({
        where: { sirketId: DEFAULT_SIRKET_ID, isActive: true },
        orderBy: { createdAt: "desc" }
    });
}
