import { getStokKartlari, getStokHareketleri, getSarfKategorileri } from "@/lib/actions/stok.actions";
import StokKartiEkleModal from "./StokKartiEkleModal";
import StokHareketiEkleModal from "./StokHareketiEkleModal";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";
import { Package, Repeat, Search, AlertOctagon } from "lucide-react";
import { PageGuide } from "@/components/ui/PageGuide";

export default async function StokPage(props: { searchParams: Promise<{ tab?: string }> }) {
    const searchParams = await props.searchParams;
    const currentTab = searchParams.tab || "KARTLAR";

    const [stokKartlari, stokHareketleri, kategoriler] = await Promise.all([
        getStokKartlari(),
        getStokHareketleri(),
        getSarfKategorileri()
    ]);

    const isKartlarTab = currentTab === "KARTLAR";

    return (
        <div className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
            <PageGuide 
                pageKey="stok-depo-kilavuz"
                title="Stok ve Depo Yönetimi İpuçları"
                description="Bu sayfadan deponuzdaki materyallerin envanterini yönetebilir, tohum, gübre ve diğer sarf malzemelerini takip edebilirsiniz."
                features={[
                    "Yeni Stok Kartı sekmesinden sisteme yeni bir materyal (torf, gübre vb.) tanıtabilirsiniz.",
                    "Stok Hareketi (Giriş/Çıkış) yaparak mevcut materyallerin miktarını artırabilir veya azaltabilirsiniz.",
                    "Depo Hareketleri sekmesinden geçmişte yapılan bütün depo transferlerinin dökümüne ulaşabilirsiniz."
                ]}
            />

                {/* Header & Actions */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-zinc-900/50 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    <div>
                        <h1 className="text-3xl font-black bg-gradient-to-r from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-400 bg-clip-text text-transparent mb-2">
                            Stok ve Depo Yönetimi
                        </h1>
                        <p className="text-zinc-500 font-medium">Fiziki varlıklar, mal alış/çıkış ve anlık envanter takibi</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <StokKartiEkleModal kategoriler={kategoriler} />
                        <StokHareketiEkleModal stokKartlari={stokKartlari} />
                    </div>
                </div>

                {/* Custom Tabs Navigation */}
                <div className="flex items-center gap-2 p-1.5 bg-zinc-100/80 dark:bg-zinc-900/80 w-max rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-inner">
                    <Link 
                        href="?tab=KARTLAR"
                        prefetch={true}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                            isKartlarTab 
                                ? "bg-white dark:bg-zinc-800 shadow-sm text-blue-600 dark:text-blue-400" 
                                : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50"
                        }`}
                    >
                        <Package className="w-5 h-5" /> Stok Mevcudu (Kartlar)
                    </Link>
                    <Link 
                        href="?tab=HAREKETLER"
                        prefetch={true}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                            !isKartlarTab 
                                ? "bg-white dark:bg-zinc-800 shadow-sm text-purple-600 dark:text-purple-400" 
                                : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50"
                        }`}
                    >
                        <Repeat className="w-5 h-5" /> Depo Hareketleri
                    </Link>
                </div>

                <Card className="rounded-3xl border-0 shadow-xl bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm overflow-hidden ring-1 ring-zinc-200 dark:ring-zinc-800">
                    <CardContent className="p-0">
                        {isKartlarTab ? (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader className="bg-zinc-100/50 dark:bg-zinc-800/50">
                                        <TableRow className="hover:bg-transparent border-zinc-200 dark:border-zinc-800">
                                            <TableHead className="py-5 font-bold text-zinc-600 dark:text-zinc-400">Ürün Kodu</TableHead>
                                            <TableHead className="font-bold text-zinc-600 dark:text-zinc-400">Kategori</TableHead>
                                            <TableHead className="font-bold text-zinc-600 dark:text-zinc-400">Ürün Adı</TableHead>
                                            <TableHead className="font-bold text-zinc-600 dark:text-zinc-400">Birim</TableHead>
                                            <TableHead className="text-right font-bold text-zinc-600 dark:text-zinc-400">Birim Mlyt (Ort)</TableHead>
                                            <TableHead className="text-right font-bold text-zinc-600 dark:text-zinc-400">Miktar</TableHead>
                                            <TableHead className="text-right font-bold text-zinc-600 dark:text-zinc-400">Toplam Değer</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {stokKartlari.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={7} className="text-center py-24 text-zinc-500">
                                                    <Search className="w-12 h-12 mx-auto mb-4 text-zinc-300 dark:text-zinc-700" />
                                                    Kayıtlı stok kartı bulunamadı. Yeni bir ürün tanımlayarak başlayın.
                                                </TableCell>
                                            </TableRow>
                                        ) : stokKartlari.map((karti) => {
                                            const isLow = Number(karti.guncelMiktar) <= 0;
                                            return (
                                                <TableRow key={karti.id} className={`${isLow ? 'bg-red-50/50 dark:bg-red-950/20' : ''} border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors`}>
                                                    <TableCell className="py-4 font-mono text-xs">{karti.id || "N/A"}</TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline" className="bg-white/50 dark:bg-zinc-800/50">
                                                            {karti.kategori.ad}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="font-bold">{karti.ad}</TableCell>
                                                    <TableCell className="text-zinc-500">{karti.birim}</TableCell>
                                                    <TableCell className="text-right font-medium">
                                                        {formatCurrency(Number(karti.birimMaliyet))}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            {isLow && <AlertOctagon className="w-4 h-4 text-red-500" />}
                                                            <span className={`font-bold ${isLow ? 'text-red-600 dark:text-red-400' : ''}`}>
                                                                {Number(karti.guncelMiktar)}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right font-black text-blue-600 dark:text-blue-400 text-lg">
                                                        {formatCurrency(Number(karti.guncelMiktar) * Number(karti.birimMaliyet))}
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader className="bg-zinc-100/50 dark:bg-zinc-800/50">
                                        <TableRow className="hover:bg-transparent border-zinc-200 dark:border-zinc-800">
                                            <TableHead className="py-5 font-bold text-zinc-600 dark:text-zinc-400">Tarih</TableHead>
                                            <TableHead className="font-bold text-zinc-600 dark:text-zinc-400">Ürün</TableHead>
                                            <TableHead className="font-bold text-zinc-600 dark:text-zinc-400">İşlem Yönü</TableHead>
                                            <TableHead className="text-right font-bold text-zinc-600 dark:text-zinc-400">B. Fiyat (Alım)</TableHead>
                                            <TableHead className="text-right font-bold text-zinc-600 dark:text-zinc-400">Miktar</TableHead>
                                            <TableHead className="font-bold text-zinc-600 dark:text-zinc-400">Açıklama</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {stokHareketleri.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={6} className="text-center py-24 text-zinc-500">
                                                    <Search className="w-12 h-12 mx-auto mb-4 text-zinc-300 dark:text-zinc-700" />
                                                    Henüz hiçbir depo hareketi (giriş/çıkış) yapılmamış.
                                                </TableCell>
                                            </TableRow>
                                        ) : stokHareketleri.map((hareket) => (
                                            <TableRow key={hareket.id} className="border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                                                <TableCell className="py-4 text-zinc-600 dark:text-zinc-400 font-medium">
                                                    {formatDate(hareket.tarih)}
                                                </TableCell>
                                                <TableCell className="font-bold">
                                                    {hareket.stokKarti.ad}
                                                </TableCell>
                                                <TableCell>
                                                    {hareket.islemTipi === "ALIM" && (
                                                        <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-lg">GİRİŞ (ALIM)</Badge>
                                                    )}
                                                    {hareket.islemTipi === "URETIME_CIKIS" && (
                                                        <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900/50 rounded-lg">SARF ÇIKIŞI</Badge>
                                                    )}
                                                    {hareket.islemTipi === "FIRE" && (
                                                        <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900/50 rounded-lg">ZAYİAT/FİRE</Badge>
                                                    )}
                                                    {hareket.islemTipi === "SATIS" && (
                                                        <Badge variant="outline" className="text-purple-600 border-purple-200 bg-purple-50 dark:bg-purple-950/20 dark:border-purple-900/50 rounded-lg">DİREKT SATIŞ</Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right font-medium">
                                                    {hareket.islemTipi === "ALIM" ? formatCurrency(Number(hareket.stokKarti?.birimMaliyet || 0)) : "-"}
                                                </TableCell>
                                                <TableCell className="text-right font-black">
                                                    {hareket.islemTipi === "ALIM" ? "+" : "-"}{Number(hareket.miktar)} <span className="text-xs font-normal text-zinc-500">{hareket.stokKarti.birim}</span>
                                                </TableCell>
                                                <TableCell className="text-zinc-500 max-w-[200px] truncate" title={hareket.aciklama || ""}>
                                                    {hareket.aciklama || "-"}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
    );
}
