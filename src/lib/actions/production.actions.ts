"use server";

import { db as prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

/**
 * Fide üretim maliyetini; stoktaki tüketilen materyal (birmFiyat x miktar) 
 * + işlenen genel giderler (expense) oranı şeklinde PostgreSQL fonksiyonuyla hesaplar.
 */
export async function getProductionCost(
    uretimPartiId: number, 
    sirketId: number, 
    isCustomerSeed: boolean
) {
    try {
        // Önceden oluşturduğumuz plpgsql calculate_production_cost raw SQL fonksiyonunu çağırıyoruz.
        // Prisma parametrelendirmesi SQL Injection'a karşı güvenlidir.
        const result: any = await prisma.$queryRaw`
            SELECT calculate_production_cost(${uretimPartiId}, ${sirketId}, ${isCustomerSeed}) as total_cost;
        `;

        const totalCost = (result && result.length > 0) ? Number(result[0].total_cost) : 0;

        return { 
            success: true, 
            data: totalCost || 0 
        };
    } catch (error) {
        console.error("getProductionCost error:", error);
        return { success: false, error: "Üretim maliyeti PostgreSQL'den hesaplanırken hata oluştu." };
    }
}
