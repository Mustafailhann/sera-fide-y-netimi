import { getYaklasanCekler } from "@/lib/actions/finans";
import { getHazirFideEnvanteri } from "@/lib/actions/uretim";
import { CreditCard, UserPlus, Factory, AlertCircle, CalendarDays, Wallet, Sprout } from "lucide-react";
import Link from "next/link";

export default async function Dashboard() {
  const yaklasanCekler = await getYaklasanCekler();
  const hazirFideEnvanteri = await getHazirFideEnvanteri();

  return (
    <div className="p-4 md:p-10 max-w-5xl mx-auto space-y-6">
      {/* HEADER: Koyu tema, yüksek kontrast, büyük text */}
      <div className="flex flex-col md:flex-row md:items-end justify-between bg-slate-900 border-2 border-slate-800 p-8 rounded-[2rem] shadow-xl text-white relative overflow-hidden h-max md:h-56">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>

        <div className="z-10 mt-6 md:mb-6">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-2">İyi çalışmalar,<br /><span className="text-primary">Cuma Abi.</span></h1>
          <p className="text-slate-400 font-medium text-lg leading-relaxed">Sera yönetim sistemine hoş geldiniz.<br />Bugün üretime veya satışa nereden başlamak istersiniz?</p>
        </div>
      </div>

      {/* HAZIR FİDE ENVANTERİ WIDGET */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-500 rounded-[2rem] p-6 md:p-8 text-white shadow-xl flex items-center justify-between border-[3px] border-emerald-400/20 relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full translate-x-1/3 -translate-y-1/3 blur-xl"></div>
        <div className="relative z-10 flex items-center gap-6">
          <div className="bg-white/20 p-4 rounded-3xl backdrop-blur-sm border border-white/30 hidden sm:block">
            <Sprout className="w-10 h-10 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-emerald-50 mb-1 tracking-wide">Seradaki Satışa Hazır Toplam Fide</h3>
            <p className="text-emerald-100 text-sm font-medium hidden sm:block">Satışa hazır veya kısmi teslimat aşamasındaki canlı fide envanteri.</p>
          </div>
        </div>
        <div className="relative z-10 text-right shrink-0 bg-white/10 p-4 px-6 rounded-3xl backdrop-blur-sm border border-white/20">
          <span className="block text-4xl md:text-5xl font-black tracking-tight drop-shadow-md">{Number(hazirFideEnvanteri).toLocaleString("tr-TR")}</span>
          <span className="block text-emerald-200 font-bold uppercase tracking-widest text-xs mt-1">Adet</span>
        </div>
      </div>

      {/* DİNAMİK VADE HATIRLATICISI */}
      {yaklasanCekler.length > 0 && (
        <div className="bg-red-50 border-2 border-red-100 p-8 rounded-[2rem] shadow-sm relative overflow-hidden animate-in fade-in zoom-in duration-500">
          <div className="absolute top-0 left-0 w-3 h-full bg-red-500 rounded-l-2xl"></div>
          <h3 className="text-2xl text-red-700 font-black flex items-center gap-3 mb-6 pl-2">
            <AlertCircle className="w-8 h-8" />
            Acil: Vadesi Yaklaşan / Geciken Evraklar
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {yaklasanCekler.map((cek: any) => {
              const vade = new Date(cek.vadeTarihi);
              const f = Math.ceil((vade.getTime() - new Date().getTime()) / 86400000);

              return (
                <div key={cek.id} className="bg-white p-5 rounded-3xl flex items-center justify-between border border-red-100 shadow-[0_5px_15px_rgba(239,68,68,0.08)]">
                  <div>
                    <span className="bg-red-100 text-red-700 px-3 py-1.5 rounded-xl text-[0.7rem] font-bold">VADE: {vade.toLocaleDateString('tr-TR')}</span>
                    <p className="font-extrabold text-slate-800 mt-3 text-lg line-clamp-1">{cek.cari.adSoyad}</p>
                    <p className="text-slate-500 font-semibold text-xs border border-slate-100 bg-slate-50 relative top-1 px-2 py-0.5 w-max rounded-md">#{cek.belgeNo || 'Sistem ID'}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-2xl text-slate-800">{Number(cek.kalanBakiye).toLocaleString('tr-TR')} ₺</p>
                    <p className="font-black tracking-widest text-[0.65rem] text-red-500 mt-1 uppercase relative bg-red-50 py-1 rounded w-max ml-auto px-2">{f <= 0 ? 'GÜNÜ GELDİ/GECİKTİ!' : f + ' GÜN KALDI'}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* QUICK STATS / ACTION CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4">
        {/* Üretim Panosu Kartı */}
        <Link href="/uretim" className="group">
          <div className="bg-white rounded-[2rem] p-6 h-[10rem] shadow-[0_5px_15px_rgba(0,0,0,0.03)] border-2 border-slate-100 flex flex-col justify-center gap-3 hover:border-primary/50 hover:shadow-lg transition-all active:scale-95 cursor-pointer">
            <div className="flex items-center gap-5">
              <div className="bg-primary/10 p-5 rounded-3xl group-hover:bg-primary group-hover:text-white transition-colors">
                <Factory className="w-8 h-8 text-primary group-hover:text-white transition-colors" />
              </div>
              <div>
                <h3 className="font-extrabold text-2xl text-slate-800">Fide Üretimi</h3>
                <p className="text-slate-500 font-semibold text-sm mt-1">Seralar, çimlendirme odası ve fason üretim yönetimi panosu.</p>
              </div>
            </div>
          </div>
        </Link>

        {/* Finans & Kasa Kartı */}
        <Link href="/finans" className="group">
          <div className="bg-white rounded-[2rem] p-6 h-[10rem] shadow-[0_5px_15px_rgba(0,0,0,0.03)] border-2 border-slate-100 flex flex-col justify-center gap-3 hover:border-emerald-500/50 hover:shadow-lg transition-all active:scale-95 cursor-pointer">
            <div className="flex items-center gap-5">
              <div className="bg-emerald-50 p-5 rounded-3xl group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                <Wallet className="w-8 h-8 text-emerald-600 group-hover:text-white transition-colors" />
              </div>
              <div>
                <h3 className="font-extrabold text-2xl text-slate-800">Finans & Kasa</h3>
                <p className="text-slate-500 font-semibold text-sm mt-1">Nakit akışı (ödeme, tahsilat) ile çek/senet portföy işlemleri.</p>
              </div>
            </div>
          </div>
        </Link>

        {/* Cari Kartı */}
        <Link href="/cariler" className="group">
          <div className="bg-white rounded-[2rem] p-6 h-[10rem] shadow-[0_5px_15px_rgba(0,0,0,0.03)] border-2 border-slate-100 flex flex-col justify-center gap-3 hover:border-blue-500/50 hover:shadow-lg transition-all active:scale-95 cursor-pointer">
            <div className="flex items-center gap-5">
              <div className="bg-blue-50 p-5 rounded-3xl group-hover:bg-blue-500 group-hover:text-white transition-colors">
                <UserPlus className="w-8 h-8 text-blue-600 group-hover:text-white transition-colors" />
              </div>
              <div>
                <h3 className="font-extrabold text-2xl text-slate-800">Cari İşlemler</h3>
                <p className="text-slate-500 font-semibold text-sm mt-1">Müşteri ve tedarikçilerin detaylı şeffaf ekstre ve hesapları.</p>
              </div>
            </div>
          </div>
        </Link>

        {/* Depo Kartı */}
        <Link href="/stok-kartlari" className="group">
          <div className="bg-white rounded-[2rem] p-6 h-[10rem] shadow-[0_5px_15px_rgba(0,0,0,0.03)] border-2 border-slate-100 flex flex-col justify-center gap-3 hover:border-orange-500/50 hover:shadow-lg transition-all active:scale-95 cursor-pointer">
            <div className="flex items-center gap-5">
              <div className="bg-orange-50 p-5 rounded-3xl group-hover:bg-orange-500 group-hover:text-white transition-colors">
                <CalendarDays className="w-8 h-8 text-orange-600 group-hover:text-white transition-colors" />
              </div>
              <div>
                <h3 className="font-extrabold text-2xl text-slate-800">Stok Defteri</h3>
                <p className="text-slate-500 font-semibold text-sm mt-1">Mal girişleri, emanet havuzu hazırlıkları ve ana menü deposu.</p>
              </div>
            </div>
          </div>
        </Link>
      </div>

    </div>
  );
}
