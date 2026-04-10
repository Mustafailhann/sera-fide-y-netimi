import { getCariEkstre } from "@/lib/actions/finans";
import { User, Activity, ArrowDownToLine, ArrowUpRight, ArrowLeft } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";

export default async function CariEkstresi({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const data = await getCariEkstre(parseInt(id));
    const { cari, islemler } = data;

    if (!cari) {
        return <div className="p-10 text-center font-bold text-slate-500">Cari hesap sistemde bulunamadı.</div>;
    }

    return (
        <div className="p-4 md:p-10 max-w-4xl mx-auto space-y-6">
            <Link href="/cariler" className="flex items-center gap-2 text-slate-500 hover:text-primary font-bold transition-colors w-max">
                <ArrowLeft className="w-5 h-5" /> Cari Listesine Dön
            </Link>

            {/* EXTRACT CARD */}
            <div className={`p-8 ${cari.tip === 'MUSTERI' ? 'bg-slate-800' : 'bg-slate-900'} text-white rounded-[2rem] shadow-2xl flex flex-col md:flex-row justify-between md:items-center relative overflow-hidden gap-6`}>
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl"></div>
                <div className="z-10">
                    <span className={`${cari.tip === 'MUSTERI' ? 'bg-blue-500/20 text-blue-200 border-blue-500/30' : 'bg-orange-500/20 text-orange-200 border-orange-500/30'} border font-black px-3 py-1.5 text-xs rounded-xl uppercase tracking-wider mb-4 block w-max`}>
                        {cari.tip === 'MUSTERI' ? 'MÜŞTERİ' : 'TEDARİKÇİ'} / AKTİF
                    </span>
                    <h1 className="text-4xl font-extrabold flex items-center gap-4">
                        <div className="bg-white/10 p-3 rounded-full"><User className="w-8 h-8 text-white" /></div>
                        {cari.adSoyad}
                    </h1>
                    <p className="text-slate-300 font-medium mt-3 ml-2 text-sm">{cari.telefon || 'Kayıtlı telefon numarası yok.'}</p>
                </div>
                <div className="md:text-right z-10 bg-black/20 p-5 rounded-3xl border border-white/10">
                    <p className="text-white/60 font-black uppercase tracking-widest text-[0.65rem] mb-1 pl-1">
                        Güncel {cari.tip === 'MUSTERI' ? 'BİZE BORCU' : 'BİZİM ONA BORCUMUZ'}
                    </p>
                    <p className={`text-4xl font-black tracking-tight ${Number(cari.bakiye) > 0 ? 'text-white' : 'text-emerald-400'}`}>
                        {Number(cari.bakiye).toLocaleString('tr-TR')} ₺
                    </p>
                </div>
            </div>

            {/* TRANSACTION HISTORY */}
            <div className="bg-white rounded-[2rem] p-8 shadow-[0_5px_15px_rgba(0,0,0,0.03)] border border-slate-100">
                <h3 className="text-2xl font-extrabold text-slate-800 mb-6 flex items-center gap-3 px-1">
                    <Activity className="w-7 h-7 text-primary" /> Çıkarılmış Şeffaf Ekstre
                </h3>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50 border-none">
                                <TableHead className="font-bold text-slate-500 rounded-l-xl w-32 py-4">Tarih</TableHead>
                                <TableHead className="font-bold text-slate-500 py-4">Fatura Detayı (Hareket)</TableHead>
                                <TableHead className="font-bold text-slate-500 py-4">Evrak/Yöntem</TableHead>
                                <TableHead className="text-right font-bold text-slate-500 rounded-r-xl w-48 py-4">Tutar (Değişim)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {islemler.length === 0 ? (
                                <TableRow><TableCell colSpan={4} className="h-32 text-center font-bold text-slate-400">Bu cari için henüz hiç finansal hareket veya fide satışı kaydedilmedi.</TableCell></TableRow>
                            ) : (
                                islemler.map((islem: any) => (
                                    <TableRow key={islem.id} className="hover:bg-slate-50 py-4 border-b-2 border-slate-50 transition-colors">
                                        <TableCell className="font-black text-slate-500 text-sm">{islem.tarih.toLocaleDateString('tr-TR')}</TableCell>
                                        <TableCell>
                                            <span className="font-black text-slate-800 block text-[1.05rem] leading-tight mb-1">
                                                {islem.islemYonu === 'BORCLANMA' ? 'Fatura/Satış/Alış' : (islem.islemYonu === 'TAHSILAT' ? 'Kasa/Makbuz Tahsilatı' : 'Kasa/Makbuz Ödemesi')}
                                            </span>
                                            <span className="text-sm text-slate-500 font-medium">{islem.aciklama}</span>
                                        </TableCell>
                                        <TableCell>
                                            <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-lg text-xs font-black tracking-widest border border-slate-200">
                                                {islem.odemeYontemi.replace('_', ' ')}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className={`font-black text-[1.3rem] flex items-center justify-end gap-1.5 ${islem.islemYonu === 'TAHSILAT' || islem.islemYonu === 'ODEME' ? 'text-emerald-500' : 'text-orange-500'}`}>
                                                {islem.islemYonu === 'TAHSILAT' || islem.islemYonu === 'ODEME' ? <ArrowDownToLine className="w-5 h-5 text-emerald-400" /> : <ArrowUpRight className="w-5 h-5 text-orange-400" />}
                                                {Number(islem.tutar).toLocaleString('tr-TR')} ₺
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}
