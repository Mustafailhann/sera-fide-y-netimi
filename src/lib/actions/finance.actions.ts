"use server";

import { db as prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";


export interface AddTransactionInput {
    sirketId: number;
    type: "INCOME" | "EXPENSE";
    amount: number;
    paymentMethod: string;
    expenseCategory?: string | null;
    incomeCategory?: string | null;
    date?: string | Date;
    description?: string;
    referenceId?: string;
    cariId?: number;
    uretimPartiId?: number;
}

/**
 * Yeni bir finansal işlemi (Gelir veya Gider) Ledger (FinanceTransaction) tablosuna ekler.
 */
export async function addTransaction(data: AddTransactionInput) {
    try {
        const transaction = await prisma.financeTransaction.create({
            data: {
                sirketId: data.sirketId,
                type: data.type as any,
                amount: data.amount,
                paymentMethod: data.paymentMethod as any,
                expenseCategory: data.expenseCategory as any,
                incomeCategory: data.incomeCategory as any,
                date: data.date ? new Date(data.date) : new Date(),
                description: data.description,
                referenceId: data.referenceId,
                cariId: data.cariId,
                uretimPartiId: data.uretimPartiId
            }
        });

        // İlgili sayfaların önbelleğini (cache) temizle
        revalidatePath('/finans');
        revalidatePath('/dashboard');

        return { success: true, data: transaction };
    } catch (error) {
        console.error("addTransaction error:", error);
        return { success: false, error: "Finansal işlem eklenirken hata oluştu." };
    }
}

/**
 * Dashboard için aylık Kâr, Zarar, Ciro detaylarını SQL View'leri aracılığıyla getirir.
 */
export async function getDashboardStats(sirketId: number) {
    try {
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear();
        const currentMonth = currentDate.getMonth();
        
        const startDate = new Date(currentYear, currentMonth, 1);
        const endDate = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59, 999);

        const transactions = await prisma.financeTransaction.findMany({
            where: {
                sirketId,
                isActive: true,
                deletedAt: null,
                date: {
                    gte: startDate,
                    lte: endDate,
                }
            },
            select: {
                type: true,
                amount: true
            }
        });

        let totalRevenue = 0;
        let totalExpenses = 0;

        for (const tx of transactions) {
            const amount = Number(tx.amount);
            if (tx.type === "INCOME") {
                totalRevenue += amount;
            } else if (tx.type === "EXPENSE") {
                totalExpenses += amount;
            }
        }

        const netProfit = totalRevenue - totalExpenses;

        return {
            success: true,
            data: {
                totalRevenue,
                totalExpenses,
                netProfit
            }
        };
    } catch (error) {
        console.error("getDashboardStats error:", error);
        return { success: false, error: "Dashboard istatistikleri (View) alınırken hata oluştu." };
    }
}

