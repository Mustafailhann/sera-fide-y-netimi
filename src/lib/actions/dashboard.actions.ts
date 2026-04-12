"use server";

import { db } from "@/lib/db";
import { getSirketId } from "@/lib/auth";

export async function getDashboardData() {
  const sirketId = await getSirketId();

  if (!sirketId) {
    throw new Error("Oturum bulunamadı veya yetkisiz erişim");
  }

  try {
    const [activeProductions, lowStockAlerts, recentTransactions] = await Promise.all([
      db.uretimParti.findMany({
        where: {
          sirketId,
          durum: {
            not: "TESLIM_EDILDI",
          },
          isActive: true,
          deletedAt: null,
        },
        include: {
          stokKarti: {
            select: { ad: true, birim: true },
          },
          emanetTohum: {
            select: { cins: true, teslimAlinmaTarihi: true },
          },
        },
        orderBy: {
          ekimTarihi: "desc",
        },
        take: 10,
      }),
      db.stokKarti.findMany({
        where: {
          sirketId,
          guncelMiktar: {
            lt: 15,
          },
          isActive: true,
          deletedAt: null,
        },
        orderBy: {
          guncelMiktar: "asc",
        },
        take: 10,
      }),
      db.financeTransaction.findMany({
        where: {
          sirketId,
          isActive: true,
          deletedAt: null,
        },
        orderBy: {
          date: "desc",
        },
        take: 5,
        include: {
          cari: {
            select: { adSoyad: true },
          },
        },
      }),
    ]);

    return {
      activeProductions,
      lowStockAlerts,
      recentTransactions,
    };
  } catch (error) {
    console.error("Dashboard veri çekme hatası:", error);
    throw new Error("Dashboard verileri alınırken bir hata oluştu.");
  }
}
