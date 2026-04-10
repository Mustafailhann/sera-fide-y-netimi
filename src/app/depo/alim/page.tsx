import { getTedarikciler, getStokKartlariForAlim, createStokAlim, getAlimHareketleri } from "@/lib/actions/depo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, TrendingDown } from "lucide-react";

export default async function MalAlimPage() {
    const tedarikciler = await getTedarikciler();
    const stokKartlari = await getStokKartlariForAlim();
    const alimHareketleri = await getAlimHareketleri();

    return (
        <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-6">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div>
                    <h1 className="text-2xl font-extrabold flex items-center gap-3 text-slate-800">
                        <TrendingDown className="text-primary w-8 h-8" />
                        Mal Alım & Depo Giriş
                    </h1>
                    <p className="text-muted-foreground mt-1">Stok siparişlerini, faturayı ve tedarikçi borçlanmasını buradan işleyin.</p>
                </div>

                <Dialog>
                    <DialogTrigger asChild>
                        <Button size="lg" className="rounded-xl shadow-md active:scale-95 transition-all bg-primary hover:bg-primary/90 text-white">
                            <Plus className="w-5 h-5 mr-2" /> Yeni Alım Fişi İşle
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px] rounded-2xl">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-bold">Depo Giriş İşlemi</DialogTitle>
                        </DialogHeader>
                        <form action={createStokAlim} className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <Label className="font-semibold text-slate-700">Tedarikçi (Kime Borçlanıldı?)</Label>
                                <Select name="cariId" required>
                                    <SelectTrigger className="h-12 rounded-xl border-slate-200"><SelectValue placeholder="Tedarikçi Seçimi" /></SelectTrigger>
                                    <SelectContent>
                                        {tedarikciler.map(t => <SelectItem key={t.id} value={t.id.toString()}>{t.adSoyad}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label className="font-semibold text-slate-700">Alınan Ürün Kartı</Label>
                                <Select name="stokKartiId" required>
                                    <SelectTrigger className="h-12 rounded-xl border-slate-200"><SelectValue placeholder="Stok Kartı Seç" /></SelectTrigger>
                                    <SelectContent>
                                        {stokKartlari.map(s => <SelectItem key={s.id} value={s.id.toString()}>{s.ad} / {s.kategori.ad}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="font-semibold text-slate-700">Miktar</Label>
                                    <Input name="miktar" type="number" step="0.01" required className="h-12 rounded-xl" placeholder="Örn: 200" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="font-semibold text-slate-700">Birim Fiyat (₺)</Label>
                                    <Input name="birimFiyat" type="number" step="0.01" required className="h-12 rounded-xl" placeholder="Örn: 15.50" />
                                </div>
                            </div>

                            <div className="flex items-center space-x-3 pt-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
                                <input type="checkbox" id="cariyeIsle" name="cariyeIsle" defaultChecked className="w-5 h-5 rounded text-primary focus:ring-primary accent-primary" />
                                <Label htmlFor="cariyeIsle" className="font-bold text-slate-800 cursor-pointer">
                                    Tedarikçiye Finans Borcu Olarak İşle
                                </Label>
                            </div>

                            <Button type="submit" className="w-full h-12 rounded-xl text-lg font-bold mt-2">Stoka Ekle</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* RECENT ACTIONS LIST */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 overflow-hidden">
                <h3 className="font-bold text-lg text-slate-800 mb-4 px-1">Son Alım Hareketleri (Defter)</h3>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50/50">
                                <TableHead className="font-bold text-slate-700">Tarih</TableHead>
                                <TableHead className="font-bold text-slate-700">Ürün Tanımı</TableHead>
                                <TableHead className="font-bold text-slate-700">İşlem Hacmi</TableHead>
                                <TableHead className="font-bold text-slate-700">Detay</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {alimHareketleri.length === 0 ? (
                                <TableRow><TableCell colSpan={4} className="text-center h-24 text-muted-foreground">Henüz mal alımı yapılmadı.</TableCell></TableRow>
                            ) : (
                                alimHareketleri.map((islem) => (
                                    <TableRow key={islem.id} className="hover:bg-slate-50 transition-colors">
                                        <TableCell className="font-medium text-slate-600">{islem.tarih.toLocaleDateString('tr-TR')}</TableCell>
                                        <TableCell className="font-bold text-slate-800 flex flex-col">
                                            <span>{islem.stokKarti.ad}</span>
                                            <span className="text-[0.7rem] uppercase text-slate-400">{islem.stokKarti.kategori.ad}</span>
                                        </TableCell>
                                        <TableCell className="text-primary font-extrabold text-[1rem]">+{Number(islem.miktar)} {islem.stokKarti.birim.toLowerCase()}</TableCell>
                                        <TableCell className="text-slate-500 font-medium">{islem.aciklama}</TableCell>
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
