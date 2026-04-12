import { LockKeyhole, UserCog } from "lucide-react";
import SifreDegistirForm from "./SifreDegistirForm";
import { getSession } from "@/lib/auth";

export default async function AyarlarPage() {
    const user = await getSession();

    return (
        <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-black bg-gradient-to-r from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-400 bg-clip-text text-transparent">
                    Ayarlar ve Profil
                </h1>
                <p className="text-zinc-500 font-medium">
                    Kişisel hesap tercihlerinizi ve şifre güvenliğinizi yönetin.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-zinc-950 p-6 md:p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col gap-6">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded-2xl">
                            <UserCog className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Profil Bilgileri</h2>
                            <p className="text-sm text-zinc-500">Oturumdaki hesap hesap detayları</p>
                        </div>
                    </div>
                    <div className="space-y-4 text-sm font-medium">
                        <div className="flex justify-between border-b pb-3 border-zinc-100 dark:border-zinc-800/50">
                            <span className="text-zinc-500">İsim Soyisim / Kullanıcı Adı:</span>
                            <span className="text-zinc-900 dark:text-white">{user?.adSoyad || "-"}</span>
                        </div>
                        <div className="flex justify-between border-b pb-3 border-zinc-100 dark:border-zinc-800/50">
                            <span className="text-zinc-500">Sistem Rolü:</span>
                            <span className="text-zinc-900 dark:text-white">{user?.rol.replace("_", " ") || "-"}</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-zinc-950 p-6 md:p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col gap-6">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 rounded-2xl">
                            <LockKeyhole className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Şifre Değiştir</h2>
                            <p className="text-sm text-zinc-500">Hesabınızın giriş şifresini yenileyin</p>
                        </div>
                    </div>
                    <SifreDegistirForm />
                </div>
            </div>
        </div>
    );
}
