"use client";
import { useState, useTransition } from "react";
import { createNakitIslem, createCekSenet } from "@/lib/actions/finans";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowDownToLine, ScrollText, CheckCircle2 } from "lucide-react";

export function FinansModallari({ cariler }: any) {
    const [isPending, startTransition] = useTransition();
    const [openKasa, setOpenKasa] = useState(false);
    const [openCek, setOpenCek] = useState(false);
    const [kasaTutar, setKasaTutar] = useState("");
    const [cekTutar, setCekTutar] = useState("");

    const formatPara = (val: string) => {
        let cleaned = val.replace(/[^\d,]/g, "");
        const parts = cleaned.split(",");
        if (parts.length > 2) cleaned = parts[0] + "," + parts.slice(1).join("");
        if (parts[0] && parts[0] !== "-") parts[0] = parseInt(parts[0], 10).toLocaleString("tr-TR");
        return parts.join(",");
    };
    const getRawPara = (val: string) => val.replace(/\./g, "").replace(",", ".");

    async function handletKasaIslemi(formData: FormData) {
        startTransition(async () => {
            await createNakitIslem(formData);
            setOpenKasa(false);
            setKasaTutar("");
        });
    }

    async function handleCekIslemi(formData: FormData) {
        startTransition(async () => {
            await createCekSenet(formData);
            setOpenCek(false);
            setCekTutar("");
        });
    }

    return (
        <div className="flex flex-col sm:flex-row gap-3">
            {/* KASA İŞLEMİ (TAHSİLAT/ÖDEME) */}
            <Dialog open={openKasa} onOpenChange={setOpenKasa}>
                <DialogTrigger asChild>
                    <Button size="lg" variant="outline" className="h-14 rounded-[1.2rem] font-bold border-slate-700 bg-slate-800 text-white hover:bg-slate-700 hover:text-white px-6">
                        <ArrowDownToLine className="w-5 h-5 mr-2 text-emerald-400" /> Tahsilat / Ödeme
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px] rounded-[2rem] p-8 border-2 border-slate-100">
                    <DialogHeader><DialogTitle className="text-2xl font-extrabold text-slate-800">Kasa (Nakit İşlem)</DialogTitle></DialogHeader>
                    <form action={handletKasaIslemi} className="space-y-5 pt-2">
                        <div className="space-y-2">
                            <Label className="font-bold text-slate-700 ml-1">İşlem Yönü</Label>
                            <Select name="islemYonu" required defaultValue="TAHSILAT">
                                <SelectTrigger className="h-14 rounded-2xl bg-slate-50 font-bold border-slate-200"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="TAHSILAT" className="font-bold text-emerald-600">Alınan (Tahsilat)</SelectItem>
                                    <SelectItem value="ODEME" className="font-bold text-orange-600">Verilen (Ödeme)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-bold text-slate-700 ml-1">Müşteri / Tedarikçi</Label>
                            <Select name="cariId" required>
                                <SelectTrigger className="h-14 rounded-2xl bg-white border-slate-200"><SelectValue placeholder="Cari Seçin" /></SelectTrigger>
                                <SelectContent>
                                    {cariler.map((c: any) => <SelectItem key={c.id} value={c.id.toString()}>{c.adSoyad}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="font-bold text-slate-700 ml-1">Tutar (₺)</Label>
                                <input type="hidden" name="tutar" value={getRawPara(kasaTutar)} />
                                <Input type="text" required value={kasaTutar} onChange={(e) => setKasaTutar(formatPara(e.target.value))} className="h-14 rounded-2xl text-lg font-black text-primary bg-primary/5 border-primary/20" placeholder="0,00" />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-bold text-slate-700 ml-1">Ödeme Yöntemi</Label>
                                <Select name="odemeYontemi" required defaultValue="NAKIT">
                                    <SelectTrigger className="h-14 rounded-2xl bg-slate-50 border-slate-200"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="NAKIT">Nakit / Kasa</SelectItem>
                                        <SelectItem value="HAVALE_EFT">Posta / Havale</SelectItem>
                                        <SelectItem value="KREDI_KARTI">Kredi Kartı</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-bold text-slate-700 ml-1">Açıklama</Label>
                            <Input name="aciklama" className="h-14 rounded-2xl bg-slate-50 border-slate-200" placeholder="Örn: Nakit Elden tahsil edildi" />
                        </div>
                        <Button type="submit" disabled={isPending} className="w-full h-14 rounded-2xl font-black text-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg active:scale-95 transition-all mt-2">
                            İşlemi Onayla
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>

            {/* ÇEK SENET MODALI */}
            <Dialog open={openCek} onOpenChange={setOpenCek}>
                <DialogTrigger asChild>
                    <Button size="lg" className="h-14 rounded-[1.2rem] font-extrabold bg-emerald-500 text-slate-900 hover:bg-emerald-400 shadow-lg px-6 transition-all border-none">
                        <ScrollText className="w-5 h-5 mr-2" /> Evrak Ekle (Çek)
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px] rounded-[2rem] p-8 border-2 border-slate-100">
                    <DialogHeader><DialogTitle className="text-2xl font-extrabold text-slate-800">Portföye Çek/Senet Ekle</DialogTitle></DialogHeader>
                    <form action={handleCekIslemi} className="space-y-5 pt-2">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="font-bold text-slate-700 ml-1">Yönü</Label>
                                <Select name="yon" required defaultValue="ALINAN">
                                    <SelectTrigger className="h-14 rounded-2xl bg-emerald-50 border-emerald-200 font-bold text-emerald-800"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALINAN">Alınan Müşteri Çeki</SelectItem>
                                        <SelectItem value="VERILEN">Tedarikçi Firma Çeki</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label className="font-bold text-slate-700 ml-1">Tipi</Label>
                                <Select name="belgeTipi" required defaultValue="CEK">
                                    <SelectTrigger className="h-14 rounded-2xl bg-slate-50 border-slate-200 font-bold"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="CEK">Banka Çeki</SelectItem>
                                        <SelectItem value="SENET">Müşteri Senedi</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-bold text-slate-700 ml-1">Cari Hesabı Seçin</Label>
                            <Select name="cariId" required>
                                <SelectTrigger className="h-14 rounded-2xl border-slate-200"><SelectValue placeholder="Evrak Kimden / Kime?" /></SelectTrigger>
                                <SelectContent>
                                    {cariler.map((c: any) => <SelectItem key={c.id} value={c.id.toString()}>{c.adSoyad} [{c.tip}]</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="font-bold text-slate-700 ml-1">Toplam Değer (₺)</Label>
                                <input type="hidden" name="toplamTutar" value={getRawPara(cekTutar)} />
                                <Input type="text" required value={cekTutar} onChange={(e) => setCekTutar(formatPara(e.target.value))} className="h-14 rounded-2xl text-lg font-black text-primary bg-primary/5 border-primary/20" placeholder="0,00" />
                            </div>
                            <div className="space-y-2">
                                <Label className="font-bold text-slate-700 ml-1">Evrak Vadesi</Label>
                                <Input name="vadeTarihi" type="date" required className="h-14 rounded-2xl bg-slate-50 border-slate-200 font-bold text-slate-700" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-bold text-slate-700 ml-1">Banka & Şube</Label>
                            <Input name="bankaBilgisi" className="h-14 rounded-2xl bg-slate-50 border-slate-200" placeholder="Örn: Ziraat Bankası Kumluca" />
                        </div>
                        <Button type="submit" disabled={isPending} className="w-full h-14 rounded-2xl font-black text-lg bg-slate-800 text-white shadow-xl hover:bg-slate-900 active:scale-95 transition-all mt-2">
                            Evrakı Sisteme Kaydet
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
