import { loginAction } from "@/lib/actions/auth";
import { Factory, LockKeyhole } from "lucide-react";

export default function LoginPage() {
    return (
        <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4 relative overflow-hidden">
            {/* Dinamik Ortam Işıkları (Premium Estetik) */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] bg-emerald-500/10 rounded-full blur-[100px]"></div>

            <div className="bg-white p-10 md:p-14 rounded-[3rem] shadow-2xl w-full max-w-md z-10 border border-white/20">
                <div className="flex flex-col items-center justify-center mb-10 text-center">
                    <div className="bg-primary/10 p-5 rounded-[2rem] mb-6 border border-primary/20">
                        <Factory className="w-12 h-12 text-primary" />
                    </div>
                    <h1 className="text-4xl font-black text-slate-800 tracking-tight">Sera Yönetim</h1>
                    <p className="text-slate-500 font-bold mt-2">Güvenli Giriş Noktası</p>
                </div>

                <form action={loginAction} className="space-y-5">
                    <div className="space-y-2">
                        <label className="font-extrabold text-slate-700 ml-1 text-sm uppercase tracking-wider">Kayıtlı E-Posta Adresi</label>
                        <input name="email" type="email" required className="w-full text-lg h-16 px-5 rounded-[1.5rem] bg-slate-50 border-2 border-slate-100 text-slate-800 font-bold focus:ring-4 focus:border-primary focus:ring-primary/20 outline-none transition-all" placeholder="admin@cumaabi.com" defaultValue="admin@cumaabi.com" />
                    </div>
                    <div className="space-y-2 pb-4">
                        <label className="font-extrabold text-slate-700 ml-1 text-sm uppercase tracking-wider">Şifre / Parola</label>
                        <input name="sifre" type="password" required className="w-full text-lg h-16 px-5 rounded-[1.5rem] bg-slate-50 border-2 border-slate-100 text-slate-800 font-bold focus:ring-4 focus:border-primary focus:ring-primary/20 outline-none transition-all" placeholder="******" defaultValue="12345678" />
                    </div>
                    <button type="submit" className="w-full h-16 rounded-[1.5rem] text-xl font-black bg-primary text-white shadow-xl shadow-primary/30 hover:bg-primary/95 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3">
                        <LockKeyhole className="w-5 h-5" /> Sisteme Giriş Yap
                    </button>
                    <p className="text-center text-xs text-slate-400 mt-6 font-bold leading-relaxed px-4">Bu sistem 256-Bit JWT Session Tokenları kullanılarak yetkisiz erişime karşı izole edilmiştir.</p>
                </form>
            </div>

            <p className="text-slate-500/50 font-bold text-[0.65rem] uppercase tracking-widest mt-8 z-10">© 2026 CUMA ABI B2B SAAS SYSTEMS</p>
        </div>
    )
}
