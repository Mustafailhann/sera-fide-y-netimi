"use client";

import { useState } from "react";
import { createTeslimat } from "@/lib/actions/teslimat";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { TruckIcon, Loader2 } from "lucide-react";

export default function TeslimatEkleModal({ uretimler }: { uretimler: any[] }) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [faturaKes, setFaturaKes] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        // Formda toggle'ı "on" olarak manuel eklemeliyiz (Switch kullanıyorsak bazen FormData almayabilir)
        if (faturaKes) formData.append("faturaKes", "on");

        try {
            const result = await createTeslimat(formData);
            if (result.success) {
                toast.success("Teslimat Fişi Başarıyla Oluşturuldu!");
                setOpen(false); 
                setFaturaKes(false);
            } else {
                toast.error(result.error);
            }
        } catch (err: any) {
            toast.error(err.message || "Bilinmeyen bir hata oluştu.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="lg" className="rounded-xl shadow-md active:scale-95 transition-all text-white bg-blue-600 hover:bg-blue-700">
                    <TruckIcon className="w-5 h-5 mr-2" /> Yeni Fiş Kes
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-xl rounded-2xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold flex items-center gap-2">
                        <TruckIcon className="w-5 h-5 text-blue-600" />
                        Ürün Satış ve Sevkiyat
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                    <div className="space-y-2">
                        <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Teslim Edilecek Üretim Partisi <span className="text-red-500">*</span></Label>
                        <Select name="uretimPartiId" required>
                            <SelectTrigger className="h-12 rounded-xl">
                                <SelectValue placeholder="Bir Sipariş Seçiniz (Sadece Hazır & Kısmiler)" />
                            </SelectTrigger>
                            <SelectContent>
                                {uretimler.map((u) => {
                                    const productName = u.stokKarti ? u.stokKarti.ad : (u.emanetTohum ? u.emanetTohum.cins : "Bilinmeyen Tohum");
                                    const cariName = u.cari ? `(${u.cari.adSoyad})` : "";
                                    return (
                                        <SelectItem key={u.id} value={u.id.toString()}>
                                            Parti #{u.id} - {productName} {cariName} - [Beklenen: {u.beklenenFideSayisi}]
                                        </SelectItem>
                                    );
                                })}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Teslim Edilen Miktar <span className="text-red-500">*</span></Label>
                            <Input name="teslimEdilenMiktar" type="number" required min="1" className="h-12 rounded-xl" placeholder="Örn: 25000" />
                        </div>
                        <div className="space-y-2">
                            <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Şoför / Teslim Alan Kişi</Label>
                            <Input name="teslimAlanKisi" className="h-12 rounded-xl" placeholder="Plaka veya İsim Soyisim" />
                        </div>
                    </div>
                    
                    <div className="space-y-2 border-t border-zinc-100 dark:border-zinc-800 pt-4">
                        <div className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-xl">
                            <div>
                                <Label className="text-base font-semibold text-zinc-800 dark:text-zinc-200">Finansa Yansıtılsın mı? (Fatura/Satış)</Label>
                                <p className="text-xs text-zinc-500 mt-1">Carinin bakiyesine borç olarak satışı ekler.</p>
                            </div>
                            <Switch checked={faturaKes} onCheckedChange={setFaturaKes} />
                        </div>
                    </div>

                    {faturaKes && (
                        <div className="space-y-2 border-l-4 border-blue-500 pl-4 animate-in slide-in-from-top-3">
                            <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Satış Tutarı (₺) <span className="text-red-500">*</span></Label>
                            <Input name="tutar" type="number" step="0.01" min="0.1" required={faturaKes} className="h-12 rounded-xl text-lg font-bold text-emerald-600" placeholder="0.00 ₺" />
                            <p className="text-xs text-muted-foreground mt-1">Gireceğiniz tutar müşterinin Açık Hesabına borç olarak yansıtılacak ve Finans Modülünde Gelir kaydedilecektir.</p>
                        </div>
                    )}

                    <div className="space-y-2 border-t border-zinc-100 dark:border-zinc-800 pt-4">
                        <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Açıklama (Opsiyonel)</Label>
                        <Input name="aciklama" className="h-10 rounded-xl" placeholder="Teslimat veya irsaliye notu..." />
                    </div>

                    <Button type="submit" disabled={loading} className="w-full h-12 rounded-xl text-lg font-bold gap-2">
                        {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                        {loading ? "Sevkiyat Başlatılıyor..." : "Fişi Kaydet ve Kapat"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
