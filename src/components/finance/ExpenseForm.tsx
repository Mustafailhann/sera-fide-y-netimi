"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { toast } from "sonner";
import { FormattedInput } from "@/components/ui/formatted-input";
import { addTransaction } from "@/lib/actions/finance.actions";

export default function AddExpenseForm() {
    const [isLoading, setIsLoading] = useState(false);

    // Kasa ve Finans mantığında ayrı olarak tutulan "Ledger" tablomuz için veri giriyoruz
    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setIsLoading(true);

        const formData = new FormData(event.currentTarget);
        const amountStr = formData.get("amount")?.toString().replace(/\./g, "").replace(",", ".");

        const payload = {
            sirketId: 1, // Şimdilik Demo Tenant ID 1
            type: 'EXPENSE' as any,
            amount: Number(amountStr),
            description: formData.get("description") as string,
            expenseCategory: formData.get("category") as any,
            paymentMethod: formData.get("payment") as any,
            date: formData.get("date") as string
        };

        const result = await addTransaction(payload);

        if (result.success) {
            toast.success("Gider / Ön Muhasebe Fişi Kaydedildi.");
            (event.target as HTMLFormElement).reset();
        } else {
            toast.error(result.error || "Beklenmeyen bir hata oluştu.");
        }
        
        setIsLoading(false);
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4 p-6 bg-white rounded-2xl shadow-sm border border-slate-100 max-w-lg">
            <h3 className="text-xl font-bold text-slate-800 border-b pb-3 mb-4">Gider Fişi Gir (Kasa/Banka)</h3>
            
            <div className="space-y-2">
                <Label htmlFor="category">Gider Kategorisi</Label>
                <Select name="category" required>
                    <SelectTrigger className="h-11">
                        <SelectValue placeholder="Kategori Seçin" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="ELECTRICITY">Elektrik Faturası</SelectItem>
                        <SelectItem value="WATER">Su Faturası</SelectItem>
                        <SelectItem value="RENT">Kira</SelectItem>
                        <SelectItem value="LABOR">İşçilik / Maaş / Yevmiye</SelectItem>
                        <SelectItem value="FREIGHT">Nakliye ve Kargo</SelectItem>
                        <SelectItem value="MAINTENANCE">Bakım ve Onarım</SelectItem>
                        <SelectItem value="MATERIAL_PURCHASE">Sarf Malzeme / Hammadde Alımı</SelectItem>
                        <SelectItem value="OTHER">Muhtelif (Diğer)</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-2">
                <Label htmlFor="description">Açıklama (Fatura No vb.)</Label>
                <Input name="description" placeholder="Örn: 2026 Nisan Elektrik Kesintileri" required />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="amount">Tutar (₺)</Label>
                    <FormattedInput name="amount" defaultValue={0} className="font-bold text-lg text-rose-600" required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="payment">Ödeme Yöntemi</Label>
                    <Select name="payment" required defaultValue="CASH">
                        <SelectTrigger className="h-10">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="CASH">Nakit (Kasa)</SelectItem>
                            <SelectItem value="BANK_TRANSFER">Banka Havale/EFT</SelectItem>
                            <SelectItem value="CREDIT_CARD">Kredi Kartı</SelectItem>
                            <SelectItem value="CHECK">Çek ile Ödeme</SelectItem>
                            <SelectItem value="OPEN_ACCOUNT">Cari Borçlanma (Ödenmedi)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="date">İşlem Tarihi</Label>
                <Input name="date" type="date" required defaultValue={new Date().toISOString().split('T')[0]} />
            </div>

            <Button type="submit" disabled={isLoading} className="w-full h-11 text-base font-bold bg-rose-600 hover:bg-rose-700 text-white mt-2">
                {isLoading ? "Kaydediliyor..." : "Gideri Kasadan Çık / Kaydet"}
            </Button>
        </form>
    );
}