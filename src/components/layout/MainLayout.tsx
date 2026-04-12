"use client";
import { Home, Factory, PackageOpen, CircleDollarSign, Plus, ScrollText, Sprout, HandCoins, Receipt, Users, LogOut, PackageCheck, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { logoutAction } from "@/lib/actions/auth";

export function MainLayout({ children, user }: { children: React.ReactNode, user: any }) {
    const pathname = usePathname();
    const isSera = user?.rol === "SERA_PERSONELI"; // RBAC logic for UI

    const navItems = [
        { name: "Ana Sayfa", href: "/", icon: Home, show: true },
        { name: "Fide Üretimi", href: "/uretim", icon: Factory, show: true },
        { name: "Stok Depo", href: "/stok-kartlari", icon: PackageOpen, show: true },
        { name: "Finans Kasa", href: "/finans", icon: CircleDollarSign, show: !isSera }, // Sera personeli Finans göremez
        { name: "Cari İşlemler", href: "/cariler", icon: Users, show: !isSera },       // Sera personeli Cari göremez
        { name: "Satış & Teslimat", href: "/teslimatlar", icon: PackageCheck, show: true },
    ].filter(i => i.show);

    return (
        <div className="flex flex-col md:flex-row h-screen bg-slate-50 overflow-hidden relative">
            {/* DESKTOP SIDEBAR */}
            <aside className="hidden md:flex flex-col w-72 bg-slate-950 text-white h-full flex-shrink-0 shadow-2xl z-10 relative overflow-hidden pb-4">
                <div className="absolute top-0 left-0 w-64 h-64 bg-primary/30 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>

                <div className="p-8 pb-4 relative z-10">
                    <div className="flex items-center gap-3 text-primary">
                        <div className="bg-primary/20 p-2.5 rounded-xl border border-primary/30 shadow-inner">
                            <Sprout className="w-8 h-8 text-primary shadow-primary/50 drop-shadow-md" />
                        </div>
                        <span className="text-[1.45rem] font-extrabold tracking-tight text-white drop-shadow-sm">Sera Yönetim</span>
                    </div>
                </div>
                <div className="px-6 py-3 relative z-10">
                    <div className="text-[0.65rem] font-black text-slate-500 uppercase tracking-widest mb-1 pl-1">Menü Modülleri</div>
                </div>
                <nav className="flex-1 px-4 space-y-1.5 relative z-10 overflow-y-auto">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                        return (
                            <Link key={item.href} href={item.href} className={`flex items-center gap-4 px-4 py-4 rounded-2xl transition-all font-bold ${isActive ? "bg-primary text-white shadow-[0_5px_15px_rgba(75,107,32,0.3)] border border-primary/20" : "hover:bg-white/5 text-slate-400 hover:text-white"}`}>
                                <item.icon className={`w-[1.4rem] h-[1.4rem] ${isActive ? 'text-white' : 'opacity-80'}`} />
                                <span className="text-[1.05rem] tracking-wide">{item.name}</span>
                            </Link>
                        )
                    })}
                </nav>

                  <div className="p-5 pb-6 relative z-10 mt-auto flex flex-col gap-3">
                      {/* Developer Signature */}
                      <div className="text-xs font-bold text-primary/80 tracking-widest text-center uppercase drop-shadow-sm">
                          GELİŞTİRİCİ MUSTAFA İLHAN
                      </div>

                    <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex flex-col gap-4 shadow-inner">
                        <div className="flex flex-col gap-0.5">
                            <span className="font-extrabold text-white text-[1.1rem] leading-tight block truncate pl-1">{user?.adSoyad}</span>
                            <span className="text-[0.65rem] font-black text-primary uppercase tracking-widest bg-primary/10 w-max px-2 py-0.5 mt-1 rounded border border-primary/20">{user?.rol.replace('_', ' ')}</span>
                        </div>
                        <Link href="/ayarlar">
                              <Button variant="ghost" className="w-full text-slate-400 hover:bg-primary/20 hover:text-primary justify-start px-4 h-12 rounded-xl font-bold transition-colors">
                                  <Settings className="w-5 h-5 mr-3" /> Ayarlar & Şifreifre
                              </Button>
                          </Link>
                          <form action={logoutAction}>
                            <Button type="submit" variant="ghost" className="w-full text-slate-400 hover:bg-red-500/20 hover:text-red-400 justify-start px-4 h-12 rounded-xl font-bold transition-colors">
                                <LogOut className="w-5 h-5 mr-3" /> Güvenli Çıkış
                            </Button>
                        </form>
                    </div>
                </div>
            </aside>

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 flex flex-col h-full overflow-hidden relative w-full">
                <main className="flex-1 overflow-y-auto pb-36 md:pb-8 relative w-full mx-auto h-full px-2 mt-4 md:mt-0">
                    {children}
                </main>

                {/* QUICK ACTION FAB (Saha Personeli İçin Optimizasyonlu) */}
                <div className="fixed bottom-28 md:bottom-8 right-6 z-50">
                    <Drawer>
                        <DrawerTrigger asChild>
                            <Button size="icon" className="w-16 h-16 rounded-3xl shadow-[0_10px_30px_rgba(75,107,32,0.5)] bg-primary hover:bg-primary/95 hover:scale-105 text-white transition-all active:scale-95 flex items-center justify-center focus:outline-none border-[3px] border-white/20">
                                <Plus className="w-8 h-8 font-black" />
                            </Button>
                        </DrawerTrigger>
                        <DrawerContent className="border-t-2 border-slate-100 rounded-t-[2.5rem]">
                            <div className="mx-auto w-full max-w-sm pb-8">
                                <DrawerHeader className="pb-3 pt-2">
                                    <DrawerTitle className="text-center text-3xl font-extrabold text-slate-800">Hızlı İşlem</DrawerTitle>
                                    <p className="text-center text-slate-500 font-bold text-xs mt-1 uppercase tracking-widest">Saha Kaydı Sistemi</p>
                                </DrawerHeader>
                                <div className="p-5 grid grid-cols-2 gap-4">
                                    <Button variant="outline" asChild className="h-[8.5rem] flex flex-col gap-3 rounded-[1.8rem] shadow-sm border-2 border-slate-100 hover:border-primary/40 hover:bg-primary/5 active:scale-95 transition-all p-0">
                                        <Link href="/depo/alim" className="w-full h-full flex flex-col items-center justify-center p-2">
                                            <div className="bg-primary/10 p-4 rounded-full mb-1">
                                                <Receipt className="w-8 h-8 text-primary" />
                                            </div>
                                            <span className="font-extrabold text-center text-slate-700 leading-tight">Yarı Mamül<br />Alımı</span>
                                        </Link>
                                    </Button>

                                    {/* Finans modülü Sera personeline kapalı */}
                                    {!isSera && (
                                        <Button variant="outline" asChild className="h-[8.5rem] flex flex-col gap-3 rounded-[1.8rem] shadow-sm border-2 border-slate-100 hover:border-primary/40 hover:bg-primary/5 active:scale-95 transition-all p-0">
                                            <Link href="/finans" className="w-full h-full flex flex-col items-center justify-center p-2">
                                                <div className="bg-primary/10 p-4 rounded-full mb-1">
                                                    <ScrollText className="w-8 h-8 text-primary" />
                                                </div>
                                                <span className="font-extrabold text-center text-slate-700 leading-tight">Evrak/Çek<br />Gir</span>
                                            </Link>
                                        </Button>
                                    )}

                                    <Button variant="outline" asChild className="h-[8.5rem] flex flex-col gap-3 rounded-[1.8rem] shadow-sm border-2 border-slate-100 hover:border-primary/40 hover:bg-primary/5 active:scale-95 transition-all p-0">
                                        <Link href="/depo/emanet" className="w-full h-full flex flex-col items-center justify-center p-2">
                                            <div className="bg-primary/10 p-4 rounded-full mb-1">
                                                <PackageOpen className="w-8 h-8 text-primary" />
                                            </div>
                                            <span className="font-extrabold text-center text-slate-700 leading-tight">Müşteri Tohumu<br />Al</span>
                                        </Link>
                                    </Button>

                                    <Button variant="outline" asChild className="h-[8.5rem] flex flex-col gap-3 rounded-[1.8rem] shadow-sm border-2 border-slate-100 hover:border-primary/40 hover:bg-primary/5 active:scale-95 transition-all p-0">
                                        <Link href="/uretim" className="w-full h-full flex flex-col items-center justify-center p-2">
                                            <div className="bg-primary/10 p-4 rounded-full mb-1">
                                                <HandCoins className="w-8 h-8 text-primary" />
                                            </div>
                                            <span className="font-extrabold text-center text-slate-700 leading-tight">Hazır Fide<br />Teslimi</span>
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </DrawerContent>
                    </Drawer>
                </div>

                {/* MOBILE BOTTOM NAVIGATION (Akıllı Menü Rol Gizlemesi) */}
                <nav className="md:hidden fixed bottom-0 w-full bg-white/90 backdrop-blur-2xl border-t border-slate-100 h-[6.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.06)] z-40 px-3 overflow-x-auto flex justify-between items-start pt-3 rounded-t-[2.5rem]">
                    <div className="flex w-full justify-around min-w-max gap-2 px-1">
                        {navItems.map((item) => {
                            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                            return (
                                <Link key={item.href} href={item.href} className="flex flex-col items-center gap-1.5 w-[5rem] group relative">
                                    {isActive && <div className="absolute -top-3 w-8 h-1 bg-primary rounded-full shadow-[0_2px_10px_rgba(75,107,32,0.8)]"></div>}
                                    <div className={`p-2.5 rounded-2xl transition-all duration-300 ${isActive ? "bg-primary text-white shadow-[0_5px_15px_rgba(75,107,32,0.4)] scale-[1.15] -translate-y-1" : "text-slate-400 group-hover:text-primary group-hover:-translate-y-1"}`}>
                                        <item.icon className="w-[1.4rem] h-[1.4rem]" strokeWidth={isActive ? 2.5 : 2} />
                                    </div>
                                    <span className={`text-[0.65rem] font-black tracking-tight transition-all ${isActive ? "text-primary translate-y-1" : "text-slate-400"}`}>{item.name.replace('Fide', '').replace('Finans', '')}</span>
                                </Link>
                            )
                        })}
                    </div>
                </nav>
            </div>
        </div>
    );
}


