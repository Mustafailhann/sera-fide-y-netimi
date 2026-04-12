import { getAktifUretimler, getTohumStoklari, getBekleyenEmanetler, ilerletUretimDurumu } from "@/lib/actions/uretim";
import { getMusteriler } from "@/lib/actions/depo";
import { Factory, Sprout, Sun, ThermometerSun, CheckCircle2, ChevronRight } from "lucide-react";
import YeniUretimModal from "./YeniUretimModal";
import TeslimatModal from "./TeslimatModal";
import { Button } from "@/components/ui/button";

export default async function UretimPanosu() {
    const rawAktifUretimler = await getAktifUretimler();
    const rawTohumStoklari = await getTohumStoklari();
    const rawEmanetler = await getBekleyenEmanetler();
    const rawMusteriler = await getMusteriler();

    // Serialize to remove Prisma Decimal and Date objects before passing to Client Components
    const aktifUretimler = JSON.parse(JSON.stringify(rawAktifUretimler));
    const tohumStoklari = JSON.parse(JSON.stringify(rawTohumStoklari));
    const emanetler = JSON.parse(JSON.stringify(rawEmanetler));
    const musteriler = JSON.parse(JSON.stringify(rawMusteriler));

    return (
        <div className="p-4 md:p-10 max-w-6xl mx-auto space-y-6">
            {/* HEADER SECTION */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-primary rounded-l-2xl"></div>
                <div className="pl-2">
                    <h1 className="text-3xl font-extrabold flex items-center gap-3 text-slate-800">
                        <Factory className="text-primary w-10 h-10" />
                        Üretim Görev Panosu
                    </h1>
                    <p className="text-slate-500 font-medium mt-1 ml-1">Sahadaki seraların ve çimlendirme odalarının anlık durumu.</p>
                </div>
                <YeniUretimModal tohumStoklari={tohumStoklari} emanetler={emanetler} />
            </div>

            {/* ACTIVE PRODUCTION BATCHES GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
                {aktifUretimler.length === 0 ? (
                    <div className="col-span-full bg-white p-12 rounded-[2rem] border-[3px] border-dashed border-slate-200 text-center flex flex-col items-center gap-4">
                        <div className="bg-slate-50 p-6 rounded-full"><Sprout className="w-16 h-16 text-slate-300" /></div>
                        <p className="text-slate-500 font-bold text-xl">Şu an sahada aktif üretim bulunmuyor.</p>
                        <p className="text-slate-400 text-sm">Üretime başlamak için hemen yukarıdan "Yeni Üretim Başlat" butonunu kullanın.</p>
                    </div>
                ) : (
                    aktifUretimler.map((uretim: any) => {
                        // Durum Logics
                        let badgeColor = "bg-slate-100 text-slate-600";
                        let icon = <Sprout className="w-5 h-5" />;
                        let nextStepName = "";
                        let nextStepCode: any;

                        if (uretim.durum === "TOHUMDA") {
                            badgeColor = "bg-orange-100 text-orange-700 border border-orange-200";
                            icon = <Sprout className="w-5 h-5 text-orange-600" />;
                            nextStepName = "Çimlendirme Odasına Transfer";
                            nextStepCode = "CIMLENDIRMEDE";
                        } else if (uretim.durum === "CIMLENDIRMEDE") {
                            badgeColor = "bg-blue-100 text-blue-700 border border-blue-200";
                            icon = <ThermometerSun className="w-5 h-5 text-blue-600" />;
                            nextStepName = "Sıcak Seraya Transfer Et";
                            nextStepCode = "SERADA";
                        } else if (uretim.durum === "SERADA") {
                            badgeColor = "bg-primary/20 text-primary border border-primary/30";
                            icon = <Sun className="w-5 h-5 text-primary" />;
                            nextStepName = "Büyüdü: Satışa Hazır Yap";
                            nextStepCode = "SATISA_HAZIR";
                        } else if (uretim.durum === "SATISA_HAZIR" || uretim.durum === "KISMI_TESLIM") {
                            // KISMİ TESLİM ile SATIŞA HAZIR aynı faturaya gider
                            badgeColor = "bg-emerald-100 text-emerald-700 border border-emerald-300";
                            if (uretim.durum === "KISMI_TESLIM") badgeColor = "bg-teal-100 text-teal-800 border border-teal-300 shadow-sm";
                            icon = <CheckCircle2 className={`w-5 h-5 ${uretim.durum === 'KISMI_TESLIM' ? 'text-teal-600' : 'text-emerald-500'}`} />;
                        }

                        return (
                            <div key={uretim.id} className="bg-white rounded-[2rem] border-2 border-slate-100 shadow-[0_5px_15px_rgba(0,0,0,0.03)] hover:shadow-[0_10px_25px_rgba(75,107,32,0.1)] transition-all overflow-hidden flex flex-col group">
                                {/* CARD BODY */}
                                <div className="p-6 pb-5 flex-1 relative">

                                    {/* DYNAMIC METADATA AND BADGES */}
                                    <div className="flex justify-between items-start mb-5">
                                        <span className={`px-4 py-1.5 rounded-full text-xs font-black tracking-wider ${badgeColor} flex items-center gap-1.5 shadow-sm`}>
                                            {icon} {uretim.durum.replace("_", " ")}
                                        </span>
                                        <div className="flex flex-col items-end">
                                            <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-xl text-[0.65rem] font-bold tracking-widest uppercase border border-slate-200">
                                                {uretim.tip === 'FASON_URETIM' ? 'FASON KOD' : 'STANDART'}
                                            </span>
                                            <span className="text-[0.65rem] text-slate-400 font-bold mt-1">#P-{uretim.id}</span>
                                        </div>
                                    </div>

                                    <h3 className="text-[1.35rem] font-extrabold text-slate-800 leading-tight mb-1 line-clamp-2">
                                        {uretim.tip === 'FASON_URETIM' ? `${uretim.cari?.adSoyad} Tohumu` : uretim.stokKarti?.ad}
                                    </h3>
                                    <p className="text-sm font-semibold text-slate-400 mb-6 line-clamp-1">
                                        {uretim.tip === 'FASON_URETIM' ? (uretim.emanetTohum?.cins || 'Kayıtsız') : "Kendi Stoklarımızdan Tüketildi"}
                                    </p>

                                    {(uretim.durum === "SATISA_HAZIR" || uretim.durum === "KISMI_TESLIM") ? (() => {
                                        const teslimEdilen = uretim.TeslimatFisleri?.reduce((sum: number, f: any) => sum + f.teslimEdilenMiktar, 0) || 0;
                                        const kalanFide = uretim.beklenenFideSayisi - teslimEdilen;
                                        return (
                                            <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-[2rem] flex flex-col items-center text-center relative overflow-hidden shadow-inner mt-2">
                                                <div className="absolute top-0 right-0 w-8 h-8 bg-emerald-500/10 rounded-bl-full"></div>
                                                <span className="text-[0.7rem] text-emerald-600/80 font-black uppercase tracking-wider mb-1">Satışa Hazır Canlı Fide (Kalan)</span>
                                                <span className="text-4xl font-black text-emerald-600 mb-3 drop-shadow-sm">{kalanFide > 0 ? kalanFide.toLocaleString('tr-TR') : 0}</span>
                                                <div className="flex gap-2 text-[0.65rem] font-bold text-emerald-700/70 bg-emerald-100/50 px-3 py-1.5 rounded-full w-max border border-emerald-200/50">
                                                    <span>Hedef: {uretim.beklenenFideSayisi.toLocaleString('tr-TR')}</span>
                                                    <span>&bull;</span>
                                                    <span>Teslim Edilen: {teslimEdilen.toLocaleString('tr-TR')}</span>
                                                </div>
                                            </div>
                                        )
                                    })() : (
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="bg-slate-50 border border-slate-100 p-4 rounded-3xl flex flex-col items-center text-center relative overflow-hidden">
                                                <span className="text-[0.65rem] text-slate-400 font-black uppercase tracking-wider">Ekilen Tohum</span>
                                                <span className="text-xl font-black text-slate-700">{uretim.ekilenTohumMiktari.toLocaleString('tr-TR')}</span>
                                            </div>
                                            <div className="bg-primary/5 border border-primary/10 p-4 rounded-3xl flex flex-col items-center text-center relative overflow-hidden">
                                                <div className="absolute top-0 right-0 w-4 h-4 bg-primary/10 rounded-bl-full"></div>
                                                <span className="text-[0.65rem] text-primary font-black uppercase tracking-wider">Hedeflenen Fide</span>
                                                <span className="text-xl font-black text-primary">{uretim.beklenenFideSayisi.toLocaleString('tr-TR')}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* MASSIVE ACTION BAR */}
                                <div className="p-4 bg-slate-50 border-t border-slate-100">
                                    {nextStepCode ? (
                                        <form action={ilerletUretimDurumu.bind(null, uretim.id, nextStepCode)}>
                                            <Button type="submit" className="w-full h-16 rounded-[1.2rem] text-lg font-extrabold shadow-sm active:scale-95 transition-transform flex items-center justify-between px-6 bg-slate-800 text-white hover:bg-slate-900">
                                                <span className="truncate">{nextStepName}</span>
                                                <div className="bg-white/20 p-2 rounded-full group-hover:translate-x-1 transition-transform">
                                                    <ChevronRight className="w-5 h-5" />
                                                </div>
                                            </Button>
                                        </form>
                                    ) : (
                                        <TeslimatModal uretim={uretim} musteriler={musteriler} />
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
