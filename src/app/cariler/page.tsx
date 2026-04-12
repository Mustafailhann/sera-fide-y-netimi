import { getCariler } from "@/lib/actions/cari";
import { UsersIcon, BriefcaseIcon, Building2 } from "lucide-react";
import CariEkleModal from "./CariEkleModal";
import { PageGuide } from "@/components/ui/PageGuide";

function CariBudge({ tip }: { tip: string }) {
    if (tip === "MUSTERI") {
        return (
            <span className="px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-400 rounded-full text-xs font-semibold shadow-sm">
                Müşteri
            </span>
        );
    }
    return (
        <span className="px-3 py-1 bg-purple-100 text-purple-800 border border-purple-200 dark:bg-purple-900/30 dark:border-purple-800 dark:text-purple-400 rounded-full text-xs font-semibold shadow-sm">
            Tedarikçi
        </span>
    );
}

export default async function CarilerPage(props: { searchParams?: Promise<{ tab?: string }> }) {
    // 1. Await the searchParams Promise explicitly
    const searchParams = await props.searchParams;
    const currentTab = searchParams?.tab || "TUMU";
    
    const cariler = await getCariler();

    // 2. İstatistikler
    const musteriSayisi = cariler.filter(c => c.tip === "MUSTERI").length;
    const tedarikciSayisi = cariler.filter(c => c.tip === "TEDARIKCI").length;

    // 3. Tab (Filtreleme) Mantığı
    const filteredCariler = currentTab === "TUMU" 
        ? cariler 
        : cariler.filter(c => c.tip === currentTab);

    // Numara formatlama (TRY Bakiye)
    const formatCurrency = (val: number) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(val);

    return (
        <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
            <PageGuide 
                pageKey="cariler-rehberi"
                title="Cari Hesaplar Paneli"
                description="Tüm müşteri ve tedarikçi hesaplarınızı bu ekrandan yönetebilir, mevcut açıkları inceleyebilirsiniz."
                features={[
                    "Hızlı Ekleme düğmesiyle portföyünüze yeni bir alıcı veya satıcı firma ekleyin.",
                    "Filtreleme seçeneklerini (Tümü, Müşteriler, Tedarikçiler) kullanarak listeyi daraltabilirsiniz.",
                    "İlgili satıra tıklayarak carinin detaylı işlem geçmişine ve hesap dökümüne ulaşabilirsiniz."
                ]}
            />

            {/* Üst Kısım: Başlık & Ekleme Butonu */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-zinc-950 p-6 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
                <div>
                    <h1 className="text-3xl font-extrabold flex items-center gap-3 text-zinc-900 dark:text-zinc-50">
                        <Building2 className="text-primary w-8 h-8" />
                        Cari Hesap Yönetimi
                    </h1>
                    <p className="text-muted-foreground text-lg mt-1">Müşteriler, fason tohum sahipleri ve tüm tedarikçilerin yönetimi.</p>
                </div>

                {/* Client Component olan Dialog Modal */}
                <CariEkleModal />
            </div>

            {/* İstatistik Kartları */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl flex items-center gap-5 shadow-sm">
                    <div className="bg-emerald-100 dark:bg-emerald-900/30 p-4 rounded-xl">
                        <UsersIcon className="text-emerald-700 dark:text-emerald-500 w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Müşteri Sayısı</p>
                        <p className="text-4xl font-bold mt-1 text-zinc-900 dark:text-zinc-50">{musteriSayisi}</p>
                    </div>
                </div>

                <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl flex items-center gap-5 shadow-sm">
                    <div className="bg-purple-100 dark:bg-purple-900/30 p-4 rounded-xl">
                        <BriefcaseIcon className="text-purple-700 dark:text-purple-500 w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Tedarikçi Sayısı</p>
                        <p className="text-4xl font-bold mt-1 text-zinc-900 dark:text-zinc-50">{tedarikciSayisi}</p>
                    </div>
                </div>
            </div>

            {/* Alt Kısım: Cari Listesi ve Tablolar */}
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
                
                {/* CSS & Link Tabanlı Basit Tabs (Sekmeler) */}
                <div className="px-6 py-4 flex gap-6 pt-6">
                    <a href="?tab=TUMU" className={`font-semibold pb-4 -mb-4 transition-colors ${currentTab === "TUMU" ? "text-primary border-b-2 border-primary" : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"}`}>
                        Tüm Hesaplar
                    </a>
                    <a href="?tab=MUSTERI" className={`font-semibold pb-4 -mb-4 transition-colors ${currentTab === "MUSTERI" ? "text-emerald-600 border-b-2 border-emerald-600" : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"}`}>
                        Müşteriler
                    </a>
                    <a href="?tab=TEDARIKCI" className={`font-semibold pb-4 -mb-4 transition-colors ${currentTab === "TEDARIKCI" ? "text-purple-600 border-b-2 border-purple-600" : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"}`}>
                        Tedarikçiler
                    </a>
                </div>

                {/* Tablo */}
                <div className="overflow-x-auto border-t border-zinc-100 dark:border-zinc-800">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 uppercase text-xs text-zinc-500 font-semibold h-14">
                            <tr>
                                <th className="px-6 py-3 font-medium">Kayıt Tarihi</th>
                                <th className="px-6 py-3 font-medium">Ad Soyad / Unvan</th>
                                <th className="px-6 py-3 font-medium">Tip</th>
                                <th className="px-6 py-3 font-medium">İletişim</th>
                                <th className="px-6 py-3 font-medium">Kayıtlı Adres</th>
                                <th className="px-6 py-3 font-medium text-right">Güncel Bakiye</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 text-zinc-700 dark:text-zinc-300">
                            {filteredCariler.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center h-32 text-muted-foreground italic">
                                        Seçilen kritere uygun cari bulunamadı.
                                    </td>
                                </tr>
                            ) : (
                                filteredCariler.map((cari) => (
                                    <tr key={cari.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 transition-colors h-16">
                                        <td className="px-6 py-4 whitespace-nowrap text-zinc-500">
                                            {cari.createdAt.toLocaleDateString('tr-TR')}
                                        </td>
                                        <td className="px-6 py-4 font-bold text-zinc-900 dark:text-zinc-100 text-base">
                                            {cari.adSoyad}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <CariBudge tip={cari.tip} />
                                        </td>
                                        <td className="px-6 py-4 font-medium text-zinc-600 dark:text-zinc-400">
                                            {cari.telefon || "-"}
                                        </td>
                                        <td className="px-6 py-4 text-zinc-500 truncate max-w-xs" title={cari.adres || ""}>
                                            {cari.adres || "-"}
                                        </td>
                                        <td className="px-6 py-4 font-bold text-right whitespace-nowrap">
                                            {Number(cari.bakiye) === 0 ? (
                                                <span className="text-zinc-400">0,00 ₺</span>
                                            ) : (
                                            <span className={Number(cari.bakiye) > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}>
                                                {formatCurrency(Number(cari.bakiye))}
                                            </span>
                                            )}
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
