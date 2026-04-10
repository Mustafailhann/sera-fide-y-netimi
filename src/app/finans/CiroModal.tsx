"use client";
import { useState, useTransition } from "react";
import { ciroEt } from "@/lib/actions/finans";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowRightLeft } from "lucide-react";

export default function CiroModal({ cekId, cariler }: any) {
    const [open, setOpen] = useState(false);
    const [targetId, setTargetId] = useState("");
    const [isPending, startTransition] = useTransition();

    const tedarikciler = cariler.filter((c: any) => c.tip === "TEDARIKCI");

    function handleCiro() {
        startTransition(async () => {
            try {
                await ciroEt(cekId, parseInt(targetId));
                setOpen(false);
            } catch (e: any) {
                alert(e.message);
            }
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="h-10 px-4 rounded-xl font-bold bg-slate-100 text-slate-700 border-none hover:bg-slate-200 shadow-sm transition-all hover:scale-105 active:scale-95">
                    <ArrowRightLeft className="w-4 h-4 mr-2 text-primary" /> Ciro Devri
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] rounded-[2rem] p-8 border-2 border-slate-100">
                <DialogHeader><DialogTitle className="text-2xl font-extrabold text-slate-800">Çeki Ciro Et (Devret)</DialogTitle></DialogHeader>
                <div className="space-y-6 pt-4">
                    <p className="text-[0.95rem] font-medium text-slate-500 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        Müşteriden aldığınız bu çeki, borcunuza karşılık bir tedarikçinize 'Ödeme' olarak devredebilirsiniz (Ciro). Ana Cari Bakiye sistemleri tamamen güncellenir.
                    </p>
                    <div className="space-y-2">
                        <Label className="font-bold text-slate-700 ml-1">Kime Verilecek (Tedarikçi)?</Label>
                        {tedarikciler.length === 0 ? (
                            <p className="text-red-500 text-sm font-bold bg-red-50 p-3 rounded-xl border border-red-100">Sistemde (TEDARIKCI) türünde kayıtlı kimse yok!</p>
                        ) : (
                            <Select onValueChange={(val: any) => setTargetId(val as string)} required>
                                <SelectTrigger className="h-14 rounded-2xl bg-white border-slate-200 shadow-sm font-bold"><SelectValue placeholder="Tedarikçi Seçin" /></SelectTrigger>
                                <SelectContent>
                                    {tedarikciler.map((t: any) => <SelectItem key={t.id} value={t.id.toString()}>{t.adSoyad}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        )}
                    </div>
                    <Button onClick={handleCiro} disabled={isPending || !targetId || tedarikciler.length === 0} className="w-full h-14 rounded-2xl text-[1.1rem] font-black bg-primary hover:bg-primary/90 text-white shadow-xl">
                        {isPending ? "İşleniyor..." : "Ciro İşlemini Onayla"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
