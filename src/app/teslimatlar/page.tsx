import { getTeslimatVeSatisGecmisi } from "@/lib/actions/teslimat";
import { PackageCheck, CalendarDays, UserSquare2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import dayjs from "dayjs";
import 'dayjs/locale/tr';
dayjs.locale('tr');

export default async function TeslimatlarPage() {
    const gecmisSatislar = await getTeslimatVeSatisGecmisi();

    return (
        <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div>
                    <h1 className="text-2xl font-extrabold flex items-center gap-3 text-slate-800">
                        <PackageCheck className="text-emerald-600 w-8 h-8" />
                        Geçmiş Satış ve Teslimatlar
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Üretimden çıkıp doğrudan müşteriye satılan fidelerin (Standart veya Fason) arşiv kayıtları.
                    </p>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-bold text-lg text-slate-800">Tüm Kesilmiş Fatura / Fişler</h3>
                </div>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50/50">
                                <TableHead className="font-bold text-slate-700 w-36">Tarih</TableHead>
                                <TableHead className="font-bold text-slate-700">Müşteri / Alıcı</TableHead>
                                <TableHead className="font-bold text-slate-700">Parti No</TableHead>
                                <TableHead className="text-right font-bold text-slate-700">Teslim Adedi</TableHead>
                                <TableHead className="text-right font-bold text-slate-700">Birim Fiyat</TableHead>
                                <TableHead className="text-right font-bold text-slate-700">Toplam Fatura</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {gecmisSatislar.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center h-32 text-muted-foreground font-medium">
                                        Henüz hiç fide teslimatı veya satışı gerçekleşmemiş.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                gecmisSatislar.map((satis) => {
                                    // Örnek açıklama: Fide Teslimatı - Parti #12 - 85.000 Adet x 10 ₺
                                    const aciklama = satis.aciklama || "";
                                    const partiMatch = aciklama.match(/Parti #(\d+)/);
                                    const adetFiyatMatch = aciklama.match(/- ([\d\.,]+) Adet x ([\d\.,]+) ₺/);

                                    const partiNo = partiMatch ? partiMatch[1] : "?";
                                    const adetStr = adetFiyatMatch ? adetFiyatMatch[1] : "?";
                                    const fiyatStr = adetFiyatMatch ? adetFiyatMatch[2] : "?";

                                    return (
                                        <TableRow key={satis.id} className="hover:bg-slate-50 transition-colors">
                                            <TableCell className="font-medium text-slate-500 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <CalendarDays className="w-4 h-4 text-slate-400" />
                                                    {dayjs(satis.tarih).format("DD MMM YYYY, HH:mm")}
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-bold text-slate-800">
                                                <div className="flex items-center gap-2">
                                                    <UserSquare2 className="w-4 h-4 text-emerald-600/70" />
                                                    {satis.cari?.adSoyad}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-slate-500 font-bold text-xs tracking-wider">
                                                <span className="bg-slate-100 px-2 py-1 rounded">#{partiNo}</span>
                                            </TableCell>
                                            <TableCell className="text-right font-black text-slate-800">
                                                {adetStr} Adet
                                            </TableCell>
                                            <TableCell className="text-right font-semibold text-slate-600">
                                                {fiyatStr} ₺
                                            </TableCell>
                                            <TableCell className="text-right font-extrabold text-emerald-600 text-[1.1rem]">
                                                {Number(satis.tutar).toLocaleString("tr-TR", { minimumFractionDigits: 2 })} ₺
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}
