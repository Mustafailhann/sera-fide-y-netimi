import { getCarilerSummary, getCekSenetListesi } from "@/lib/actions/finans";
import { FinansModallari } from "./FinansModallari";
import { CalendarDays, WalletCards } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import CiroModal from "./CiroModal";

export default async function FinansPage() {
    const rawCariler = await getCarilerSummary();
    const rawEvraklar = await getCekSenetListesi();

    // Fix for Decimal/Date passing to Client Components error
    const cariler = JSON.parse(JSON.stringify(rawCariler));
    const evraklar = JSON.parse(JSON.stringify(rawEvraklar));

    return (
        <div className="p-4 md:p-10 max-w-6xl mx-auto space-y-6">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border-2 border-slate-800 p-8 rounded-[2rem] shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl"></div>
                <div className="pl-2 z-10">
                    <h1 className="text-3xl font-extrabold flex items-center gap-3 text-white">
                        <WalletCards className="text-emerald-400 w-10 h-10" />
                        Kasa ve Finans Merkezi
                    </h1>
                    <p className="text-slate-400 font-medium mt-1 ml-1 text-sm tracking-wide">Tahsilat, ödeme, evrak (Çek/Senet) yönetimi ve ciro işlemleri.</p>
                </div>
                <div className="z-10">
                    <FinansModallari cariler={cariler} />
                </div>
            </div>

            {/* PORTFOLIO (ÇEK SENET TABLOSU) */}
            <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
                <h3 className="text-[1.35rem] font-extrabold text-slate-800 mb-6 flex items-center gap-2 px-2">
                    <CalendarDays className="w-6 h-6 text-orange-500" /> Çek ve Senet Portföyü
                </h3>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50 border-none">
                                <TableHead className="font-bold text-slate-500 rounded-l-xl w-32">Vade / Tarih</TableHead>
                                <TableHead className="font-bold text-slate-500">Kıymetli Evrak Türü</TableHead>
                                <TableHead className="font-bold text-slate-500">Sahip (Cari)</TableHead>
                                <TableHead className="font-bold text-slate-500">Banka / Belge No</TableHead>
                                <TableHead className="text-right font-bold text-slate-500 w-40">Riski (Bakiye)</TableHead>
                                <TableHead className="text-center font-bold text-slate-500 rounded-r-xl w-32">Aksiyon</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {evraklar.length === 0 ? (
                                <TableRow><TableCell colSpan={6} className="h-24 text-center font-medium text-slate-400">Portföyde hiç çek veya senet bulunmuyor.</TableCell></TableRow>
                            ) : (
                                evraklar.map((evrak: any) => {
                                    const vadeTarihi = new Date(evrak.vadeTarihi);
                                    const bugun = new Date();
                                    const diffMs = vadeTarihi.getTime() - bugun.getTime();
                                    const diffGun = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

                                    let renkCari = evrak.yon === 'ALINAN' ? 'text-emerald-700' : 'text-red-600';

                                    return (
                                        <TableRow key={evrak.id} className="hover:bg-slate-50 transition-colors border-b border-slate-50 py-3">
                                            <TableCell>
                                                <div className={`font-extrabold text-[0.95rem] ${diffGun <= 5 && evrak.durum === 'BEKLIYOR' ? 'text-red-500' : 'text-slate-800'}`}>
                                                    {vadeTarihi.toLocaleDateString('tr-TR')}
                                                    {diffGun <= 5 && evrak.durum === 'BEKLIYOR' && <p className="text-[0.65rem] text-red-500 leading-none mt-1.5 uppercase tracking-wider font-black bg-red-50 w-max px-1.5 py-0.5 rounded">{diffGun <= 0 ? 'Bugün/Gecikti!' : diffGun + ' Gün Kaldı'}</p>}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col gap-1 items-start">
                                                    <span className="font-black text-slate-700 tracking-wide uppercase">{evrak.belgeTipi}</span>
                                                    <span className={`px-2 py-0.5 rounded-md text-[0.6rem] font-bold w-max border ${evrak.durum === 'BEKLIYOR' ? 'bg-orange-50 text-orange-700 border-orange-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>{evrak.durum.replace('_', ' ')}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <p className={`font-extrabold ${renkCari} line-clamp-1`}>{evrak.cari.adSoyad}</p>
                                                <p className={`text-[0.65rem] font-bold uppercase tracking-widest mt-0.5 ${evrak.yon === 'ALINAN' ? 'text-emerald-500' : 'text-red-400'}`}>{evrak.yon}</p>
                                            </TableCell>
                                            <TableCell className="text-slate-500 font-semibold text-sm">
                                                {evrak.bankaBilgisi || '-'}<br />
                                                <span className="text-xs font-medium opacity-60">#{evrak.belgeNo || 'No Yok'}</span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="font-black text-lg text-slate-800">{Number(evrak.kalanBakiye).toLocaleString('tr-TR')} ₺</div>
                                            </TableCell>
                                            <TableCell className="text-center">
                                                {evrak.yon === 'ALINAN' && evrak.durum === 'BEKLIYOR' ? (
                                                    <CiroModal cekId={evrak.id} cariler={cariler} />
                                                ) : (
                                                    <span className="text-slate-300">-</span>
                                                )}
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
