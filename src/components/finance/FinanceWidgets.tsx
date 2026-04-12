import React from 'react';
import { getDashboardStats } from '@/lib/actions/finance.actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowDownRight, ArrowUpRight, Wallet } from 'lucide-react';

export default async function FinanceWidgets() {
    // Demo Tenant ID 1 vererek Ciro / Gider datasını çekiyoruz (Server Action çağrısı)
    const statsResult = await getDashboardStats(1);
    
    // Fallback değerlerimiz (0.00 TL) garantilemek için
    const revenue = statsResult.data?.totalRevenue || 0;
    const expenses = statsResult.data?.totalExpenses || 0;
    const netProfit = statsResult.data?.netProfit || 0;

    // Para birimi formatlama fonksiyonu (Türk Lirası)
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('tr-TR', { 
            style: 'currency', 
            currency: 'TRY',
            minimumFractionDigits: 2
        }).format(amount);
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Toplam Ciro (Aylık Gelir) Bilgi Kartı */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
                 <div className="flex items-center justify-between mb-4">
                     <h3 className="text-slate-500 font-semibold text-sm uppercase tracking-wider">Aylık Toplam Ciro</h3>
                     <div className="bg-emerald-50 text-emerald-600 p-2 rounded-full">
                         <ArrowUpRight className="w-5 h-5" />
                     </div>
                 </div>
                 <div>
                     <p className="text-3xl font-extrabold text-slate-800">{formatCurrency(revenue)}</p>
                     <p className="text-xs text-slate-400 font-medium mt-1">Sadece tahsil edilmiş gelirler hesaba katılır.</p>
                 </div>
            </div>

            {/* Toplam Gider (Aylık Kasa Çıkışı) Bilgi Kartı */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
                 <div className="flex items-center justify-between mb-4">
                     <h3 className="text-slate-500 font-semibold text-sm uppercase tracking-wider">Aylık Toplam Gider</h3>
                     <div className="bg-rose-50 text-rose-600 p-2 rounded-full">
                         <ArrowDownRight className="w-5 h-5" />
                     </div>
                 </div>
                 <div>
                     <p className="text-3xl font-extrabold text-slate-800">{formatCurrency(expenses)}</p>
                     <p className="text-xs text-slate-400 font-medium mt-1">Materyal ödemeleri, personel, faturalar vs.</p>
                 </div>
            </div>

            {/* Net Kar Bilgi Kartı */}
            <div className="bg-slate-900 rounded-2xl shadow-lg border border-slate-800 p-6 flex flex-col justify-between hover:shadow-xl transition-shadow relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
                 <div className="flex items-center justify-between mb-4 relative z-10">
                     <h3 className="text-slate-300 font-semibold text-sm uppercase tracking-wider">Ayın Net Kârı</h3>
                     <div className="bg-slate-800/80 text-blue-400 p-2 rounded-full border border-slate-700/50">
                         <Wallet className="w-5 h-5" />
                     </div>
                 </div>
                 <div className="relative z-10">
                     <p className={`text-4xl font-black ${netProfit >= 0 ? 'text-white' : 'text-rose-400'}`}>
                         {formatCurrency(netProfit)}
                     </p>
                     <p className="text-xs text-slate-400 font-medium mt-2">Ciro ve işletme maliyetleri arasındaki net tutar.</p>
                 </div>
            </div>
        </div>
    );
}