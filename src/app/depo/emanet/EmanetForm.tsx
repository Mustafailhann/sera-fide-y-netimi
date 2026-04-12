"use client";

import { useRef, useState } from "react";
import { createEmanetTohum } from "@/lib/actions/depo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Save } from "lucide-react";

interface Cari {
    id: number;
    adSoyad: string;
}

export default function EmanetForm({ musteriler }: { musteriler: Cari[] }) {
    const formRef = useRef<HTMLFormElement>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (formData: FormData) => {
        setLoading(true);
        try {
            const res = await createEmanetTohum(formData);
            if (res?.success) {
                toast.success("Emanet tohum başarıyla kaydedildi!");
                formRef.current?.reset();
            } else {
                toast.error("Bir hata oluştu.");
            }
        } catch (error: any) {
            toast.error(error.message || "Kaydetme başarısız.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form ref={formRef} action={handleSubmit} className="bg-white dark:bg-zinc-950 p-6 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">Yeni Emanet Kabul Formu</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div className="space-y-2">
                    <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Müşteri (Cari)</Label>
                    <Select name="cariId" required>
                        <SelectTrigger className="h-10">
                            <SelectValue placeholder="Müşteri Seçin" />
                        </SelectTrigger>
                        <SelectContent>
                            {musteriler.map(m => (
                                <SelectItem key={m.id} value={m.id.toString()}>{m.adSoyad}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Tohum Cinsi</Label>
                    <Input name="cins" required className="h-10" placeholder="Örn: Karpuz F1" />
                </div>

                <div className="space-y-2">
                    <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Miktar (Adet)</Label>
                    <Input name="miktar" type="number" required min="1" className="h-10" placeholder="0" />
                </div>

                <div className="space-y-2">
                    <Label className="font-semibold text-zinc-700 dark:text-zinc-300">Teslim Alınma Tarihi</Label>
                    {/* Default to today */}
                    <Input name="teslimAlinmaTarihi" type="date" required className="h-10" defaultValue={new Date().toISOString().split('T')[0]} />
                </div>
            </div>

            <div className="mt-6 flex justify-end">
                <Button type="submit" disabled={loading} className="gap-2">
                    {loading ? "Kaydediliyor..." : <><Save size={16} /> Kaydet ve Teslim Al</>}
                </Button>
            </div>
        </form>
    );
}
