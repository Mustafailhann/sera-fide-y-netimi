"use client";
import { useState, useTransition } from "react";
import { createTeslimat } from "@/lib/actions/teslimat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FormattedInput } from "@/components/ui/formatted-input";
import { HandCoins } from "lucide-react";

export default function TeslimatModal({ uretim, musteriler }: any) {
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();
    const isFason = uretim.tip === "FASON_URETIM";

    async function handleSubmit(formData: FormData) {
        formData.append("uretimPartiId", uretim.id.toString());
        startTransition(async () => {
            try {
                await createTeslimat(formData);
                setOpen(false);
            } catch (e: any) {
                alert(e.message || "Hata oluştu");
            }
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="w-full h-16 rounded-[1.2rem] text-lg font-extrabold shadow-sm active:scale-95 transition-transform flex items-center justify-between px-6 bg-emerald-600 text-white hover:bg-emerald-700">
                    <span className="truncate">Teslimat Yap (Fatura)</span>
                    <div className="bg-white/20 p-2 rounded-full hover:scale-110 transition-transform">
                        <HandCoins className="w-5 h-5" />
                    </div>
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] rounded-[2rem] border-2 border-slate-100 p-8">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-extrabold text-slate-800 text-center">Fide Teslimatı & Fatura</DialogTitle>
                </DialogHeader>

                <form action={handleSubmit} className="space-y-6 pt-4">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
                        <div className="flex justify-between text-sm font-bold text-slate-500">
                            <span>Üretim Tipi:</span> <span className="text-slate-800">{isFason ? "FASON (Hizmet Satışı)" : "STANDART (Ürün Satışı)"}</span>
                        </div>
                        <div className="flex justify-between text-sm font-bold text-slate-500">
                            <span>Tohum / Alıcı:</span> <span className="text-slate-800 line-clamp-1 text-right">{uretim.ekilenTohumMiktari.toLocaleString('tr-TR')} {isFason ? 'Ad / ' + uretim.cari.adSoyad : 'Ad'}</span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {!isFason && (
                            <div className="space-y-2">
                                <Label className="font-semibold text-slate-700 ml-1">Satış Yapılacak Müşteri</Label>
                                <Select name="cariId" required>
                                    <SelectTrigger className="h-14 rounded-2xl bg-slate-50 border-slate-200 shadow-none"><SelectValue placeholder="Müşteri Seçin" /></SelectTrigger>
                                    <SelectContent>
                                        {musteriler.map((m: any) => <SelectItem key={m.id} value={m.id.toString()}>{m.adSoyad}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="font-semibold text-slate-700 ml-1">Teslim Adedi</Label>
                                <FormattedInput name="teslimEdilenMiktar" required className="h-14 rounded-2xl font-bold bg-slate-50 text-lg text-slate-800 border-slate-200" placeholder="Örn: 10.000" />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-semibold text-slate-700 ml-1">{isFason ? "Fide Hizmet Bedeli" : "Fide Satış Fiyatı"}</Label>
                                <FormattedInput name="birimFiyat" required className="h-14 rounded-2xl font-bold bg-slate-50 text-lg text-primary border-slate-200 shadow-inner" placeholder="0.00 ₺" />
                            </div>
                        </div>

                        <div className="flex items-start space-x-3 pt-2 bg-orange-50 p-4 rounded-2xl border border-orange-100">
                            <input type="checkbox" id="uretimiKapat" name="uretimiKapat" className="w-6 h-6 rounded text-orange-600 focus:ring-orange-500 accent-orange-600 mt-1 cursor-pointer" />
                            <div>
                                <Label htmlFor="uretimiKapat" className="font-extrabold text-orange-800 cursor-pointer text-base">
                                    Üretimi Kapat / Fireyi Onayla
                                </Label>
                                <p className="text-[0.70rem] text-orange-600/80 font-bold leading-tight mt-1">
                                    Son teslimatsa tıklayın. Girdiğiniz miktar sonuca eklenecek, ölen fideler FIRE sayılacak ve parti panodan tamamen düşecek.
                                </p>
                            </div>
                        </div>

                        <Button type="submit" disabled={isPending} className="w-full h-14 rounded-2xl text-lg font-extrabold mt-2 shadow-lg shadow-emerald-600/30 bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition-all">
                            {isPending ? "İşleniyor..." : "Teslimatı Onayla ve Faturalandır"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}
