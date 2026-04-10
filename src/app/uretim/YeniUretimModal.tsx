"use client";
import { useState, useTransition } from "react";
import { createStandartUretim, createFasonUretim } from "@/lib/actions/uretim";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FormattedInput } from "@/components/ui/formatted-input";
import { Sprout } from "lucide-react";

export default function YeniUretimModal({ tohumStoklari, emanetler }: any) {
    const [open, setOpen] = useState(false);
    const [tip, setTip] = useState<"STANDART" | "FASON">("STANDART");
    const [isPending, startTransition] = useTransition();

    async function handleSubmit(formData: FormData) {
        startTransition(async () => {
            try {
                if (tip === "STANDART") await createStandartUretim(formData);
                else await createFasonUretim(formData);
                setOpen(false);
            } catch (e) {
                console.error(e);
            }
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="lg" className="rounded-xl shadow-[0_5px_15px_rgba(75,107,32,0.3)] hover:scale-105 active:scale-95 transition-all bg-primary hover:bg-primary/95 text-white h-14 px-8 font-bold text-lg border-[3px] border-primary/20">
                    <Sprout className="w-6 h-6 mr-3" /> Yeni Üretim Başlat
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] rounded-[2rem] border-2 border-slate-100 p-8">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-extrabold text-slate-800 text-center">Üretim Zincirini Başlat</DialogTitle>
                </DialogHeader>

                <form action={handleSubmit} className="space-y-6 pt-4">
                    <div className="flex bg-slate-100 p-1.5 rounded-2xl">
                        <div
                            onClick={() => setTip("STANDART")}
                            className={`flex-1 text-center py-3 rounded-xl cursor-pointer font-extrabold transition-all shadow-sm ${tip === "STANDART" ? "bg-white text-primary border border-slate-200" : "text-slate-400 hover:text-slate-600"}`}
                        >
                            Standart Üretim
                        </div>
                        <div
                            onClick={() => setTip("FASON")}
                            className={`flex-1 text-center py-3 rounded-xl cursor-pointer font-extrabold transition-all shadow-sm ${tip === "FASON" ? "bg-white text-primary border border-slate-200" : "text-slate-400 hover:text-slate-600"}`}
                        >
                            Fason (Müşteri)
                        </div>
                    </div>

                    <div className="space-y-5 pt-2">
                        {tip === "STANDART" ? (
                            <div className="space-y-2">
                                <Label className="font-semibold text-slate-700 ml-1">Kendi Stoğumuzdan Tohum Seç</Label>
                                {tohumStoklari.length === 0 ? (
                                    <p className="text-red-500 text-sm font-bold bg-red-50 p-3 rounded-xl border border-red-100">Sistemde (URUN_TOHUM) tipinde hiç stok bulunmuyor. Önce Stok ekleyin.</p>
                                ) : (
                                    <Select name="stokKartiId" required>
                                        <SelectTrigger className="h-14 rounded-2xl bg-slate-50 border-slate-200 shadow-none"><SelectValue placeholder="Tohum Kartı Seçin" /></SelectTrigger>
                                        <SelectContent>
                                            {tohumStoklari.map((s: any) => <SelectItem key={s.id} value={s.id.toString()}>{s.ad} (Depo: {Number(s.guncelMiktar)})</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                )}
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <Label className="font-semibold text-slate-700 ml-1">Emanet Tohum Seçimi (Bekleyenler)</Label>
                                {emanetler.length === 0 ? (
                                    <p className="text-red-500 text-sm font-bold bg-red-50 p-3 rounded-xl border border-red-100">Beklemede olan hiçbir emanet fason tohum yok! Önce emanet alın.</p>
                                ) : (
                                    <Select name="emanetTohumId" required>
                                        <SelectTrigger className="h-14 rounded-2xl bg-slate-50 border-slate-200 shadow-none"><SelectValue placeholder="Bekleyen Emanet Tohum" /></SelectTrigger>
                                        <SelectContent>
                                            {emanetler.map((e: any) => <SelectItem key={e.id} value={e.id.toString()}>{e.cari.adSoyad} - {e.cins} (Şu an var: {e.kalanMiktar})</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                )}
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="font-semibold text-slate-700 ml-1">Kullanılan Adet</Label>
                                <FormattedInput name="ekilenTohumMiktari" required className="h-14 rounded-2xl font-bold bg-slate-50 text-lg text-slate-800 border-slate-200" placeholder="Örn: 25.000" />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-semibold text-slate-700 ml-1">Hedef Çıkacak Fide</Label>
                                <FormattedInput name="beklenenFideSayisi" required className="h-14 rounded-2xl font-bold bg-slate-50 text-lg text-primary border-slate-200 shadow-inner" placeholder="Örn: 23.500" />
                            </div>
                        </div>

                        <Button type="submit" disabled={isPending || (tip === "STANDART" && tohumStoklari.length === 0) || (tip === "FASON" && emanetler.length === 0)} className="w-full h-14 rounded-2xl text-lg font-extrabold mt-3 shadow-lg shadow-primary/30">
                            {isPending ? "Başlatılıyor..." : "Hattı Çalıştır & Kaydet"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}
