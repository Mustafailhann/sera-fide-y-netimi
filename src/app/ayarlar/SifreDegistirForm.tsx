"use client";

import { useTransition, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Key } from "lucide-react";
import { changePasswordAction } from "@/lib/actions/auth";
import { toast } from "sonner";

export default function SifreDegistirForm() {
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string>("");

    const action = async (formData: FormData) => {
        setError("");
        const oldP = formData.get("oldPassword") as string;
        const newP = formData.get("newPassword") as string;
        const confP = formData.get("confirmPassword") as string;

        if (newP !== confP) {
            setError("Yeni şifreler birbiriyle uyuşmuyor.");
            return;
        }

        startTransition(async () => {
            try {
                // @ts-ignore
                const res = await changePasswordAction(formData);
                if (res.success) {
                    toast.success("Şifreniz başarıyla güncellendi.");
                    const f = document.getElementById("pwForm") as HTMLFormElement;
                    if(f) f.reset();
                }
            } catch (err: any) {
                setError(err.message || "Şifre değiştirilirken bir hata oluştu.");
            }
        });
    };

    return (
        <form id="pwForm" action={action} className="space-y-4">
            {error && <div className="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-100 dark:border-red-900">{error}</div>}

            <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Mevcut Şifreniz</label>
                <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input name="oldPassword" type="password" required className="w-full text-sm h-12 pl-10 pr-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:border-primary outline-none transition-all" placeholder="******" />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Yeni Şifre</label>
                <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input name="newPassword" type="password" required minLength={6} className="w-full text-sm h-12 pl-10 pr-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:border-primary outline-none transition-all" placeholder="Yeni şifreniz" />
                </div>
            </div>

            <div className="space-y-2 pb-2">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Yeni Şifre (Tekrar)</label>
                <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input name="confirmPassword" type="password" required minLength={6} className="w-full text-sm h-12 pl-10 pr-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:border-primary outline-none transition-all" placeholder="Yeni şifrenizi doğrulayın" />
                </div>
            </div>

            <Button type="submit" disabled={isPending} className="w-full h-12 rounded-xl text-md font-bold bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all flex items-center justify-center gap-2">
                {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Şifreyi Güncelle"}
            </Button>
        </form>
    );
}
