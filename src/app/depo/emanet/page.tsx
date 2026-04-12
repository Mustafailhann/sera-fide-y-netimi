import { getMusteriler, getEmanetTohumlar } from "@/lib/actions/depo";
import { PackageOpen } from "lucide-react";
import EmanetForm from "./EmanetForm";

function EmanetBudge({ durum }: { durum: string }) {
    switch (durum) {
        case "BEKLEMEDE":
            return <span className="px-3 py-1 bg-zinc-100 text-zinc-600 border border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-300 rounded-full text-xs font-semibold shadow-sm">Beklemede</span>;
        case "EKILIYOR":
            return <span className="px-3 py-1 bg-blue-100 text-blue-700 border border-blue-200 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-400 rounded-full text-xs font-semibold shadow-sm">Ekiliyor</span>;
        case "KISMI_TESLIM":
            return <span className="px-3 py-1 bg-amber-100 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:border-amber-800 dark:text-amber-400 rounded-full text-xs font-semibold shadow-sm">Kısmi Teslim</span>;
        case "TESLIM_EDILDI":
            return <span className="px-3 py-1 bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-400 rounded-full text-xs font-semibold shadow-sm">Tamamlandı</span>;
        default:
            return <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold">{durum}</span>;
    }
}

export default async function EmanetTohumPage() {
    const musteriler = await getMusteriler();
    const emanetler = await getEmanetTohumlar();

    // Numara formatlama
    const fn = (val: number) => new Intl.NumberFormat('tr-TR').format(val);

    return (
        <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-8">
            {/* HEADER */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                    <PackageOpen className="w-8 h-8 text-primary" />
                    Emanet Tohum Yönetimi
                </h1>
                <p className="text-muted-foreground text-lg mt-2">Müşterilerin fason üretime girmesi için getirdikleri tohum havuzu.</p>
            </div>

            {/* Üst Kısım: Form Component */}
            <EmanetForm musteriler={musteriler} />

            {/* Alt Kısım: Tablo */}
            <div className="bg-white dark:bg-zinc-950 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
                    <h3 className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">Güncel Emanet Tohumlar</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 uppercase text-xs text-zinc-500 font-semibold h-12">
                            <tr>
                                <th className="px-6 py-3 font-medium">Tarih</th>
                                <th className="px-6 py-3 font-medium">Müşteri Adı</th>
                                <th className="px-6 py-3 font-medium">Tohum Cinsi</th>
                                <th className="px-6 py-3 font-medium tracking-wide">Kalan / Toplam Miktar</th>
                                <th className="px-6 py-3 font-medium">Durum</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 text-zinc-700 dark:text-zinc-300">
                            {emanetler.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-center h-24 text-muted-foreground italic">
                                        Kayıtlı emanet tohum bulunamadı.
                                    </td>
                                </tr>
                            ) : (
                                emanetler.map((e) => (
                                    <tr key={e.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-zinc-500">
                                            {e.teslimAlinmaTarihi.toLocaleDateString('tr-TR')}
                                        </td>
                                        <td className="px-6 py-4 font-semibold text-zinc-900 dark:text-zinc-100">
                                            {e.cari.adSoyad}
                                        </td>
                                        <td className="px-6 py-4 font-medium">
                                            {e.cins}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="font-bold text-primary mr-1 text-base">{fn(e.kalanMiktar)}</span>
                                            <span className="text-zinc-400 text-xs">/ {fn(e.miktar)} adet</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <EmanetBudge durum={e.durum} />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
