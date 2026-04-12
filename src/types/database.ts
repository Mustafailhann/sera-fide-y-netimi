export type ExpenseType = 'MATERIAL' | 'CHEMICAL' | 'OPERATIONAL';
export type PaymentMethodType = 'CASH_BANK' | 'CHECK' | 'PROMISSORY_NOTE' | 'OPEN_ACCOUNT';
export type ProductionStatus = 'PENDING' | 'GERMINATION' | 'GREENHOUSE' | 'READY' | 'DELIVERED' | 'CANCELLED';

// ==========================================
// 1. GİDER VE MATERYAL YÖNETİMİ (Expenses)
// ==========================================

export interface ExpenseCategory {
  id: string;
  name: string;
  type: ExpenseType;
  unit: string; // Adet, Kg, Litre, Paket vb.
  description?: string;
  isActive: boolean;
  createdAt: string | Date;
}

// ==========================================
// 2. KATEGORİ VE TOHUM TİPLERİ (Products)
// ==========================================

export interface SeedVariant {
  id: string;
  name: string; // Hibrit, Standart, F1 vb.
  description?: string;
}

export interface ProductSubCategory {
  id: string;
  name: string; // Sırık, Kapya, Dolmalık vb.
  variants: SeedVariant[]; // Alt kategorinin altındaki tohum tipleri
}

export interface ProductCategory {
  id: string;
  name: string; // Domates, Biber vb.
  subCategories: ProductSubCategory[]; // İç içe kategori (Nested)
  isActive: boolean;
}

// ==========================================
// 3. ÜRETİM EMRİ (Production Order)
// ==========================================

export interface ProductionOrder {
  id: string;
  orderNumber: string;
  customerId: string; // Siparişi veren müşteri/cari ID
  
  // Ürün Detayı
  categoryId: string;
  subCategoryId: string;
  variantId: string;
  
  // Üretim Metriği
  sownQuantity: number; // Ekilen tohum miktarı
  expectedYield: number; // Beklenen fide sayısı
  
  // Fiyatlandırma ve Tohum Kaynağı
  isCustomerSeed: boolean; // TRUE ise müşteri tohumu getirdi (Maliyet sadece işçilik/materyal), FALSE ise bizden.
  unitPrice: number; // Fide başı anlaşılan fiyat
  totalExpectedPrice: number;
  
  // Durum ve Tarihler
  status: ProductionStatus;
  sowingDate: string | Date;
  estimatedDeliveryDate: string | Date;
  actualDeliveryDate?: string | Date;
  
  createdAt: string | Date;
  updatedAt: string | Date;
}

// ==========================================
// 4. FİNANS VE CARİ (Finance)
// ==========================================

export interface PaymentTransaction {
  id: string;
  productionOrderId?: string; // Hangi üretime istinaden (opsiyonel)
  customerId: string;
  amount: number;
  method: PaymentMethodType;
  dueDate?: string | Date; // Çek/Senet veya Açık Hesap Vadesi
  documentNumber?: string; // Çek no, Senet no veya Dekont no
  status: 'PENDING' | 'CLEARED' | 'BOUNCED'; // Bekliyor, Tahsil Edildi, Karşılıksız
  transactionDate: string | Date;
}
