import { LedgerTransaction, TransactionType, ExpenseCategoryType, StockCategoryType } from "@/types/finance";

// ==========================================
// KASA - FİNANS HESAPLAMALARI
// ==========================================

export function calculateTotalRevenue(transactions: LedgerTransaction[]): number {
    return transactions
        .filter(t => t.type === 'INCOME')
        .reduce((sum, t) => sum + t.amount, 0);
}

export function calculateTotalExpenses(transactions: LedgerTransaction[]): number {
    return transactions
        .filter(t => t.type === 'EXPENSE')
        .reduce((sum, t) => sum + t.amount, 0);
}

export function calculateNetProfit(transactions: LedgerTransaction[]): number {
    const revenue = calculateTotalRevenue(transactions);
    const expense = calculateTotalExpenses(transactions);
    return revenue - expense;
}

// Belirli bir aydaki işlemleri (ciro/gider vb.) filtreler
export function getMonthlyTransactions(transactions: LedgerTransaction[], targetDate: Date): LedgerTransaction[] {
    const targetMonth = targetDate.getMonth();
    const targetYear = targetDate.getFullYear();
    
    return transactions.filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === targetMonth && d.getFullYear() === targetYear;
    });
}

// ==========================================
// ÜRETİM MALİYETİ HESAPLAMA MANTIĞI
// ==========================================

type UsedMaterial = {
    quantity: number;
    unitCost: number; // Stok listesindeki anlık `unitCost` (Birimi başına maliyet)
};

export function calculateProductionCost(
    usedPhysicalMaterials: UsedMaterial[], // Örn: Torf, Viyol, İlaç, Tohum..
    sharedOverheads: number // Elektrik, Su, Nakliye, İşçilik gibi genel giderlerin bu partiye yansıtılan tahmini tutarı (overhead)
): number {
    
    // 1. Fisiksel stok materyallerinin direkt maliyeti hesaplanır.
    const materialCost = usedPhysicalMaterials.reduce((sum, mat) => {
        return sum + (mat.quantity * mat.unitCost);
    }, 0);

    // 2. Üretim maliyeti = Materyal Tüketimi + Genel Gider Payı (Overhead)
    const totalCost = materialCost + sharedOverheads;

    return totalCost;
}