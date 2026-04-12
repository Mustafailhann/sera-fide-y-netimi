export type TransactionType = 'INCOME' | 'EXPENSE';
export type PaymentMethod = 'CASH' | 'CREDIT_CARD' | 'BANK_TRANSFER' | 'CHECK' | 'PROMISSORY_NOTE' | 'OPEN_ACCOUNT';

export enum ExpenseCategoryType {
    ELECTRICITY = 'ELECTRICITY',
    WATER = 'WATER',
    RENT = 'RENT',
    LABOR = 'LABOR',
    FREIGHT = 'FREIGHT',
    MAINTENANCE = 'MAINTENANCE',
    TAX = 'TAX',
    MATERIAL_PURCHASE = 'MATERIAL_PURCHASE', // Fiziksel stok alımları da bir giderdir
    OTHER = 'OTHER'
}

export enum IncomeCategoryType {
    SEEDLING_SALE = 'SEEDLING_SALE',
    SERVICE_FEE = 'SERVICE_FEE', // Fason üretim hizmet bedeli
    CONSULTING = 'CONSULTING',
    OTHER = 'OTHER'
}

export interface LedgerTransaction {
    id: string;
    tenantId: number;
    type: TransactionType;
    amount: number;
    date: Date;
    description: string;
    paymentMethod: PaymentMethod;
    expenseCategory?: ExpenseCategoryType;
    incomeCategory?: IncomeCategoryType;
    referenceId?: string; // Fatura no, Uretim ID, veya Cari ID gibi bağlayıcı alan
    createdAt: Date;
}

export type StockCategoryType = 'SEED' | 'FERTILIZER' | 'CHEMICAL' | 'MATERIAL' | 'SEEDLING'; // Elektrik, Su vs. YOK!

export interface UpdatedStockItem {
    id: string;
    tenantId: number;
    categoryId: string;
    type: StockCategoryType; // Sadece fiziksel, sayılabilir ürünler
    name: string;
    unit: 'KG' | 'LITER' | 'PIECE' | 'BAG';
    currentQuantity: number;
    unitCost: number; // Hareketli Ortalama Maliyet (Moving Average)
    isActive: boolean;
}
