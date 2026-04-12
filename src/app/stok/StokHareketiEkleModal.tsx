"use client";

import { useState } from "react";
import { addStokHareketi } from "@/lib/actions/stok.actions";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CopyPlus, Loader2 } from "lucide-react";

export default function StokHareketiEkleModal({ stokKartlari }: { stokKartlari: any[] }) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [islemTipi, setIslemTipi] = useState("ALIM");

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        try {
            const result = await addStokHareketi(formData);
            if (result.success) {
                toast.success("Depo Hareketi Başarıyla İşlendi!");
                setOpen(false);
                setIslemTipi("ALIM");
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
                    <CopyPlus className="w-5 h-5 mr-2" /> Stok Giriş/Çıkış Yap
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-xl rounded-2xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold">Depo Mal Kabul / Çıkış (Fire)</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label className="font-semibold text-zinc-700 dark:text-zinc-300">İşlem Yapılacak Ürün <span className="text-red-500">*</span></Label>
                        <Select name="stokKartiId" required>
                            <SelectTrigger className="h-12 rounded-xl">
                                <SelectValue placeholder="Stoğa Girecek veya Çıkacak Ürünü Seçin" />
                            </SelectTrigger>
                            <SelectContent>
                                {stokKartlari.map((s) => (
                                    <SelectItem key={s.id} value={s.id.toString()}>
                                        {s.kategori.ad} » {s.ad} [Stoktaki: {Number(s.guncelMiktar)} {s.birim}]
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Hareket Tipi (Yön) <span className="text-red-500">*</span></Label>
                        <Select name="islemTipi" value={islemTipi} onValueChange={setIslemTipi} required>
                            <SelectTrigger className="h-12 rounded-xl">
                                <SelectValue placeholder="İşlem Yönü Seçiniz" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALIM">Mal Alım (Depoya Girer ++)</SelectItem>
                                <SelectItem value="URETIME_CIKIS">Sarf Çıkış (Depodan Düşer --)</SelectItem>
                                <SelectItem value="FIRE">Fire / Zayiat (Depodan Düşer --)</SelectItem>
                                <SelectItem value="SATIS">Direkt Satış (Depodan Düşer --)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Miktar (Giren/Çıkan) <span className="text-red-500">*</span></Label>
                            <Input name="miktar" type="number" step="0.01" min="0.1" required className="h-12 rounded-xl text-lg font-bold" placeholder="0" />
                        </div>
                        
                        <div className="space-y-2 transition-all">
                            {islemTipi === "ALIM" ? (
                                <>
                                    <Label className="font-semibold text-blue-600 dark:text-blue-400">Yeni Birim Maliyet (₺)</Label>
                                    <Input name="birimFiyat" type="number" step="0.01" min="0" required className="h-12 rounded-xl" placeholder="Adet veya Litre başı masraf" />
                                    <p className="text-[10px] text-muted-foreground -mt-1 leading-tight">"Hareketli Ortalama" sistemle deponun ortalama güncel maliyetini günceller.</p>
                                </>
                            ) : (
                                <>
                                    <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Satış vs. Fiyat Bilgisi</Label>
                                    <Input disabled className="h-12 rounded-xl opacity-50 cursor-not-allowed" placeholder="Sadece Alımda Zorunlu" />
                                </>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2 border-t border-zinc-100 dark:border-zinc-800 pt-4">
                        <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Açıklama (Opsiyonel)</Label>
                        <Input name="aciklama" className="h-10 rounded-xl" placeholder="Hareket sebebi veya fatura notu yazınız..." />
                    </div>

                    <Button type="submit" disabled={loading} className="w-full h-12 rounded-xl text-lg font-bold gap-2 mt-4">
                        {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                        {loading ? "Stoklar Güncelleniyor..." : "Depo Hareketini İşle"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
