"use server";

import { db } from "@/lib/db";
import { getSirketId } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getCariler() {
    const sirketId = await getSirketId();
    return db.cari.findMany({
        where: { sirketId, isActive: true },
        orderBy: { createdAt: 'desc' }
    });
}

export async function addCari(formData: FormData) {
    try {
        const sirketId = await getSirketId();
        const tip = formData.get("tip") as "MUSTERI" | "TEDARIKCI";
        const adSoyad = formData.get("adSoyad");
        const telefon = formData.get("telefon") as string;
        const adres = formData.get("adres") as string;

        if (!tip || !adSoyad) {
            throw new Error("Lütfen Müşteri/Tedarikçi tipini ve Unvanı giriniz!");
        }

        await db.cari.create({
            data: {
                sirketId,
                tip,
                adSoyad: adSoyad.toString(),
                telefon: telefon || null,
                adres: adres || null,
                bakiye: 0
            }
        });

        revalidatePath("/cariler");
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message || "Bilinmeyen bir hata oluştu." };
    }
}
