"use client";

import { useState } from "react";
import { addCari } from "@/lib/actions/cari";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { PlusCircle, Loader2 } from "lucide-react";

export default function CariEkleModal() {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        
        try {
            const result = await addCari(formData);
            if (result.success) {
                toast.success("Cari hesabı başarıyla eklendi.");
                setOpen(false); // Modal'ı doğrudan kapatır
            } else {
                toast.error(result.error);
            }
        } catch (err: any) {
            toast.error(err.message || "Cari eklenirken bilinmeyen bir hata oluştu.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="lg" className="rounded-xl shadow-md active:scale-95 transition-all text-white">
                    <PlusCircle className="w-5 h-5 mr-2" /> Yeni Cari Ekle
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md rounded-2xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold">Yeni Müşteri / Tedarikçi Ekle</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                    <div className="space-y-3">
                        <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Cari Tipi</Label>
                        <RadioGroup defaultValue="MUSTERI" name="tip" className="flex gap-4">
                            <div className="flex items-center space-x-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3 rounded-lg flex-1">
                                <RadioGroupItem value="MUSTERI" id="r1" />
                                <Label htmlFor="r1" className="cursor-pointer font-medium p-1">Müşteri</Label>
                            </div>
                            <div className="flex items-center space-x-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3 rounded-lg flex-1">
                                <RadioGroupItem value="TEDARIKCI" id="r2" />
                                <Label htmlFor="r2" className="cursor-pointer font-medium p-1">Tedarikçi</Label>
                            </div>
                        </RadioGroup>
                    </div>

                    <div className="space-y-2">
                        <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Unvan veya Ad Soyad <span className="text-red-500">*</span></Label>
                        <Input name="adSoyad" required className="h-12 rounded-xl" placeholder="Ahmet Yılmaz veya X A.Ş." />
                    </div>

                    <div className="space-y-2">
                        <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Telefon Numarası (Opsiyonel)</Label>
                        <Input name="telefon" type="tel" className="h-12 rounded-xl" placeholder="0555 555 55 55" />
                    </div>

                    <div className="space-y-2">
                        <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Adres (Opsiyonel)</Label>
                        <Input name="adres" className="h-12 rounded-xl" placeholder="Açık Adres" />
                    </div>

                    <Button type="submit" disabled={loading} className="w-full h-12 rounded-xl text-lg font-bold gap-2">
                        {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                        {loading ? "Kaydediliyor..." : "Kaydet ve Kapat"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}