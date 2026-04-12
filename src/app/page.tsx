import { Suspense } from "react";
import { getDashboardData } from "@/lib/actions/dashboard.actions";
import FinanceWidgets from "@/components/finance/FinanceWidgets";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PackageOpen, AlertTriangle, ArrowUpRight, ArrowDownRight, Sprout, Coins, Info } from "lucide-react";
const formatDate = (date: string | Date) => {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    minimumFractionDigits: 2,
  }).format(amount);
};

const formatNumber = (num: number) => {
  return new Intl.NumberFormat("tr-TR").format(num);
};

// Durum badge coloring
const getUretimDurumBadge = (durum: string) => {
  switch (durum) {
    case "TOHUMDA":
      return <Badge variant="secondary" className="bg-slate-100 text-slate-700">Tohumda</Badge>;
    case "CIMLENDIRMEDE":
      return <Badge variant="secondary" className="bg-blue-100 text-blue-700">Çimlendirmede</Badge>;
    case "SERADA":
      return <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">Serada</Badge>;
    case "SATISA_HAZIR":
      return <Badge variant="secondary" className="bg-indigo-100 text-indigo-700">Satışa Hazır</Badge>;
    case "KISMI_TESLIM":
      return <Badge variant="secondary" className="bg-amber-100 text-amber-700">Kısmi Teslim</Badge>;
    default:
      return <Badge variant="outline">{durum}</Badge>;
  }
};

const getPaymentMethodName = (method: string) => {
  const methods: Record<string, string> = {
    CASH: "Nakit",
    CREDIT_CARD: "Kredi Kartı",
    BANK_TRANSFER: "Havale/EFT",
    CHECK: "Çek",
    PROMISSORY_NOTE: "Senet",
    OPEN_ACCOUNT: "Açık Hesap",
  };
  return methods[method] || method;
};

export default async function DashboardPage() {
  const { activeProductions, lowStockAlerts, recentTransactions } = await getDashboardData();

  return (
    <div className="flex flex-col gap-8 p-6 lg:p-10 mx-auto max-w-7xl animate-in fade-in duration-500">
      
      {/* 1. Header (Banner) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-green-600 to-emerald-400 p-8 text-white shadow-lg">
        <div className="relative z-10 flex flex-col gap-2">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Sera Yönetim Paneli
          </h1>
          <p className="text-emerald-50 text-lg max-w-xl opacity-90">
            İşletmenizin finansal durumunu, üretim aşamalarını ve stok seviyelerini tek ekrandan yönetin.
          </p>
        </div>
        <div className="absolute right-0 top-0 -translate-y-1/4 translate-x-1/4 opacity-10 blur-2xl pointer-events-none">
          <Sprout size={400} />
        </div>
      </div>

      {/* 2. Top Row: Existing Finance Widgets */}
      <div className="w-full">
        <Suspense fallback={<div className="h-32 rounded-xl bg-slate-100 animate-pulse border border-slate-200" />}>
          <FinanceWidgets />
        </Suspense>
      </div>

      {/* 3. Middle Row: Grid (Active Productions vs Low Stock) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left: Active Productions */}
        <Card className="h-full border-slate-200 shadow-sm flex flex-col">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <Sprout className="h-5 w-5 text-emerald-600" />
              <CardTitle>Aktif Üretimler</CardTitle>
            </div>
            <CardDescription>Devam eden tohum ve fide üretim süreçleri</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto max-h-[400px]">
            {activeProductions.length > 0 ? (
              <div className="flex flex-col gap-4">
                {activeProductions.map((parti) => {
                  const seedName = parti.stokKarti?.ad || parti.emanetTohum?.cins || "Bilinmeyen Tohum";
                  return (
                    <div key={parti.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold text-slate-900">{seedName}</span>
                        <span className="text-sm text-slate-500">
                          Beklenen Fide: <span className="font-medium text-slate-700">{formatNumber(parti.beklenenFideSayisi)}</span>
                        </span>
                      </div>
                      <div>
                        {getUretimDurumBadge(parti.durum)}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400 h-full">
                <PackageOpen className="h-12 w-12 mb-3 opacity-20" />
                <p className="font-medium">Aktif üretim bulunmuyor</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right: Low Stock Alerts */}
        <Card className="h-full border-orange-100 shadow-sm flex flex-col">
          <CardHeader className="pb-4 border-b border-orange-50 bg-orange-50/30">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <CardTitle className="text-orange-950">Kritik Stok Uyarıları</CardTitle>
            </div>
            <CardDescription className="text-orange-700/70">Miktarı 15'in altına düşen materyaller</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 pt-4 overflow-auto max-h-[400px]">
            {lowStockAlerts.length > 0 ? (
              <div className="flex flex-col gap-3">
                {lowStockAlerts.map((stok) => (
                  <div key={stok.id} className="flex items-center justify-between p-3 rounded-lg bg-white border border-orange-100 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                      <span className="font-medium text-slate-800">{stok.ad}</span>
                    </div>
                    <div className="px-3 py-1 rounded bg-orange-100 text-orange-800 font-bold text-sm">
                      {formatNumber(Number(stok.guncelMiktar))} {stok.birim || "Adet"}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400 h-full">
                <Info className="h-12 w-12 mb-3 opacity-20 text-emerald-500" />
                <p className="font-medium text-emerald-600/70">Tüm stok seviyeleri yeterli</p>
              </div>
            )}
          </CardContent>
        </Card>

      </div>

      {/* 4. Bottom Row: Recent Financial Activity */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Coins className="h-5 w-5 text-blue-600" />
            <CardTitle>Son Finansal İşlemler</CardTitle>
          </div>
          <CardDescription>Gelir ve gider hesabınızdaki en son hareketler</CardDescription>
        </CardHeader>
        <CardContent>
          {recentTransactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left align-middle">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold rounded-tl-lg">Tarih</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Cari Hesap</th>
                    <th scope="col" className="px-4 py-3 font-semibold">İşlem Özeti</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Ödeme</th>
                    <th scope="col" className="px-4 py-3 font-semibold text-right rounded-tr-lg">Tutar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentTransactions.map((tx) => {
                    const isIncome = tx.type === "INCOME";
                    const amountValue = Number(tx.amount);
                    return (
                      <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-4 py-4 whitespace-nowrap text-slate-600">
                          {formatDate(tx.date)}
                        </td>
                        <td className="px-4 py-4 font-medium text-slate-900">
                          {tx.cari?.adSoyad || "-"}
                        </td>
                        <td className="px-4 py-4 text-slate-600 max-w-[200px] truncate">
                          {tx.description || "-"}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                            {getPaymentMethodName(tx.paymentMethod)}
                          </span>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-right font-bold">
                          <div className={`flex items-center justify-end gap-1 ${isIncome ? "text-emerald-600" : "text-rose-600"}`}>
                            {isIncome ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                            {isIncome ? "+" : "-"} {formatCurrency(amountValue)}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <Coins className="h-12 w-12 mb-3 opacity-20" />
              <p className="font-medium">Henüz finansal işlem bulunmuyor</p>
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
