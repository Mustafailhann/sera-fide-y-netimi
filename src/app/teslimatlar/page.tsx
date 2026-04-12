import { getTeslimatlar, getTeslimEdilebilirUretimler } from "@/lib/actions/teslimat";
import { Truck, PackageCheck, UserCircle, Calendar } from "lucide-react";
import TeslimatEkleModal from "./TeslimatEkleModal";

export default async function TeslimatlarPage() {
    const teslimatlar = await getTeslimatlar();
    const uretimler = await getTeslimEdilebilirUretimler();

    const formatNumber = (val: number) => new Intl.NumberFormat('tr-TR').format(val);

    return (
        <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
            
            {/* Üst Kısım: Başlık & Ekleme Butonu */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-zinc-950 p-6 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
                <div>
                    <h1 className="text-3xl font-extrabold flex items-center gap-3 text-zinc-900 dark:text-zinc-50">
                        <Truck className="text-blue-600 w-8 h-8" />
                        Satış ve Teslimat Yönetimi
                    </h1>
                    <p className="text-muted-foreground text-lg mt-1">Hazır fidelerin müşteriye sevkiyatı ve faturalandırma (İrsaliye) işlemleri.</p>
                </div>

                {/* Client Component olan Dialog Modal */}
                <TeslimatEkleModal uretimler={uretimler} />
            </div>

            {/* Alt Kısım: Teslimat Listesi */}
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 flex items-center gap-2">
                    <PackageCheck className="w-5 h-5 text-zinc-500" />
                    <h3 className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">Geçmiş Teslimat Fişleri</h3>
                </div>

                {/* Tablo */}
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 uppercase text-xs text-zinc-500 font-semibold h-14">
                            <tr>
                                <th className="px-6 py-3 font-medium">Fiş No</th>
                                <th className="px-6 py-3 font-medium">Müşteri / Cari</th>
                                <th className="px-6 py-3 font-medium">Üretilen Ürün</th>
                                <th className="px-6 py-3 font-medium">Teslim Edilen Miktar</th>
                                <th className="px-6 py-3 font-medium">Teslim Alan (Şoför)</th>
                                <th className="px-6 py-3 font-medium text-right">Tarih</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 text-zinc-700 dark:text-zinc-300">
                            {teslimatlar.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center h-32 text-muted-foreground italic">
                                        Henüz hiç teslimat fişi kesilmemiş.
                                    </td>
                                </tr>
                            ) : (
                                teslimatlar.map((fis) => {
                                    const isCustomerSeed = fis.uretimParti?.tip === "FASON_URETIM";
                                    const productName = isCustomerSeed 
                                        ? fis.uretimParti?.emanetTohum?.cins 
                                        : fis.uretimParti?.stokKarti?.ad;

                                    return (
                                        <tr key={fis.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 transition-colors h-16">
                                            <td className="px-6 py-4 whitespace-nowrap font-mono text-zinc-500">
                                                #TSL-{fis.id.toString().padStart(4, '0')}
                                            </td>
                                            <td className="px-6 py-4 font-bold text-zinc-900 dark:text-zinc-100">
                                                <div className="flex items-center gap-2">
                                                    <UserCircle className="w-4 h-4 text-zinc-400" />
                                                    {fis.uretimParti?.cari?.adSoyad || "Bilinmiyor"}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-medium text-blue-700 dark:text-blue-400">
                                                {productName || "Veri Yok"}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="font-bold text-lg text-emerald-600 dark:text-emerald-500 mr-1">
                                                    {formatNumber(fis.teslimEdilenMiktar)}
                                                </span>
                                                <span className="text-xs text-zinc-400">Adet Fide</span>
                                            </td>
                                            <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400">
                                                {fis.teslimAlanKisi || "-"}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-zinc-500 font-medium">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Calendar className="w-4 h-4 opacity-50" />
                                                    {fis.tarih.toLocaleDateString('tr-TR')}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
