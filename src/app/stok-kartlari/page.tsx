import { getStokKartlari, getKategoriler, createKategori, createStokKarti } from "@/lib/actions/stok";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FormattedInput } from "@/components/ui/formatted-input";
import { PackageOpen, FolderPlus, PlusSquare } from "lucide-react";

export default async function StokKartlariPage() {
    const stoklar = await getStokKartlari();
    const kategoriler = await getKategoriler();

    return (
        <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div>
                    <h1 className="text-2xl font-extrabold flex items-center gap-3 text-slate-800">
                        <PackageOpen className="text-primary w-8 h-8" />
                        Stok & Katalog
                    </h1>
                    <p className="text-muted-foreground mt-1">Sistemdeki ürünler ve sarf malzemeleri kataloğu (Master Data).</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                    {/* KATEGORİ EKLEME */}
                    <Dialog>
                        <DialogTrigger className="inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input h-11 px-8 rounded-xl shadow-sm hover:border-primary/50 text-slate-700 bg-slate-50 text-base">
                            <FolderPlus className="w-5 h-5 mr-2 text-primary" /> Kategori Ekle
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px] rounded-2xl">
                            <DialogHeader>
                                <DialogTitle className="text-xl font-bold">Yeni Kategori Oluştur</DialogTitle>
                            </DialogHeader>
                            <form action={createKategori} className="space-y-5 pt-4">
                                <div className="space-y-2">
                                    <Label htmlFor="ad" className="font-semibold text-slate-700">Kategori Adı</Label>
                                    <Input id="ad" name="ad" placeholder="Örn: Fide Torfu 70L" className="rounded-xl h-12" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="tip" className="font-semibold text-slate-700">Sistem Tipi</Label>
                                    <Select name="tip" required defaultValue="SARF_MALZEME">
                                        <SelectTrigger className="h-12 rounded-xl">
                                            <SelectValue placeholder="Seçim Yapın" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="URUN_TOHUM">Ürün veya Tohum</SelectItem>
                                            <SelectItem value="SARF_MALZEME">Sarf Malzeme (Torf vb.)</SelectItem>
                                            <SelectItem value="KIMYASAL">İlaç, Gübre & Kimyasal</SelectItem>
                                            <SelectItem value="GIDER">Genel Gider Kategorisi</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <Button type="submit" className="w-full h-12 rounded-xl text-lg font-bold">Kategori Kaydet</Button>
                            </form>
                        </DialogContent>
                    </Dialog>

                    {/* STOK KARTI EKLEME */}
                    <Dialog>
                        <DialogTrigger className="inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-11 px-8 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl shadow-md active:scale-95 text-base">
                            <PlusSquare className="w-5 h-5 mr-2" /> Yeni Stok Kartı
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px] rounded-2xl">
                            <DialogHeader>
                                <DialogTitle className="text-xl font-bold">Yeni Stok Kataloğu Öğesi</DialogTitle>
                            </DialogHeader>
                            <form action={createStokKarti} className="space-y-5 pt-4">
                                <div className="space-y-2">
                                    <Label htmlFor="ad" className="font-semibold text-slate-700">Katalog / Ürün Adı</Label>
                                    <Input id="ad" name="ad" placeholder="Örn: F1 Demre Sivri Biber" className="rounded-xl h-12" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="kategoriId" className="font-semibold text-slate-700">Kategori Seçimi</Label>
                                    {kategoriler.length === 0 ? (
                                        <p className="text-sm text-red-500 font-medium pb-2">Önce lütfen bir Kategori oluşturun!</p>
                                    ) : (
                                        <Select name="kategoriId" required>
                                            <SelectTrigger className="h-12 rounded-xl">
                                                <SelectValue placeholder="Kategori Seçin" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {kategoriler.map(k => (
                                                    <SelectItem key={k.id} value={k.id.toString()}>{k.ad}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="birim" className="font-semibold text-slate-700">Ölçü Birimi</Label>
                                    <Select name="birim" required defaultValue="ADET">
                                        <SelectTrigger className="h-12 rounded-xl">
                                            <SelectValue placeholder="Birim Seçin" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="ADET">Adet</SelectItem>
                                            <SelectItem value="KG">Kilogram (KG)</SelectItem>
                                            <SelectItem value="LITRE">Litre (LT)</SelectItem>
                                            <SelectItem value="PAKET">Paket / Çuval</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="baslangicMiktari" className="font-semibold text-slate-700">Başlangıç Miktarı (Adet/Kg - İsteğe Bağlı)</Label>
                                    <FormattedInput name="baslangicMiktari" defaultValue={0} className="rounded-xl h-12" />
                                </div>
                                <Button type="submit" disabled={kategoriler.length === 0} className="w-full h-12 rounded-xl text-lg font-bold">Kaydet</Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 overflow-hidden">
                <h3 className="font-bold text-lg text-slate-800 mb-4 px-1">Sistemdeki Stok Kayıtları</h3>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50/50">
                                <TableHead className="font-bold text-slate-700">Kart Adı (Ürün)</TableHead>
                                <TableHead className="font-bold text-slate-700">Kategori Tipi</TableHead>
                                <TableHead className="font-bold text-slate-700">Birim</TableHead>
                                <TableHead className="text-right font-bold text-slate-700">Güncel Miktar</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {stoklar.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">Kayıtlı stok kartı bulunamadı.</TableCell>
                                </TableRow>
                            ) : (
                                stoklar.map((stok) => (
                                    <TableRow key={stok.id} className="hover:bg-slate-50 transition-colors">
                                        <TableCell className="font-bold text-slate-800">{stok.ad}</TableCell>
                                        <TableCell className="text-slate-500">
                                            <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md text-xs font-bold border border-slate-200">
                                                {stok.kategori?.ad || 'Bilinmeyen Kategori'}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-slate-500 font-medium">{stok.birim}</TableCell>
                                        <TableCell className="text-right font-extrabold text-primary text-base">
                                            {Number(stok.guncelMiktar).toLocaleString("tr-TR")} {stok.birim.toLowerCase()}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}
