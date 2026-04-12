"use client";

import { useState } from "react";
import { createStokKarti } from "@/lib/actions/stok.actions";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Loader2 } from "lucide-react";

export default function StokKartiEkleModal({ kategoriler }: { kategoriler: any[] }) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        try {
            const result = await createStokKarti(formData);
            if (result.success) {
                toast.success("Yeni Depo Ürünü (Stok Kartı) Kaydedildi!");
                setOpen(false);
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
                <Button size="lg" className="rounded-xl shadow-md active:scale-95 transition-all text-white">
                    <PlusCircle className="w-5 h-5 mr-2" /> Yeni Ürün Tanımla
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md rounded-2xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold">Stok Kartı (Fiziksel Ürün) Açılışı</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Öğe Kategorisi <span className="text-red-500">*</span></Label>
                        <Select name="kategoriId" required>
                            <SelectTrigger className="h-12 rounded-xl">
                                <SelectValue placeholder="Kategori Seçiniz (Sarf Malzeme, Tohum vb.)" />
                            </SelectTrigger>
                            <SelectContent>
                                {kategoriler.map((k) => (
                                    <SelectItem key={k.id} value={k.id.toString()}>
                                        {k.ad} ({k.tip})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Ürün Adı <span className="text-red-500">*</span></Label>
                        <Input name="ad" required className="h-12 rounded-xl" placeholder="Örn: Klasman Torf veya İlaç X" />
                    </div>

                    <div className="space-y-2">
                        <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Ölçü Birimi <span className="text-red-500">*</span></Label>
                        <Select name="birim" required>
                            <SelectTrigger className="h-12 rounded-xl">
                                <SelectValue placeholder="Adet, Litre, Kg seçiniz" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ADET">Adet (Cmt, Paket)</SelectItem>
                                <SelectItem value="KG">Kilogram (Kg)</SelectItem>
                                <SelectItem value="LITRE">Litre (L)</SelectItem>
                                <SelectItem value="METRE">Metre (M)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <Button type="submit" disabled={loading} className="w-full h-12 rounded-xl text-lg font-bold gap-2 mt-4">
                        {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                        {loading ? "Kaydediliyor..." : "Sisteme Tanıt (Açılış Yap)"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
