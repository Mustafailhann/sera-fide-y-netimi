import { getCariler, createCari } from "@/lib/actions/cari";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, Plus } from "lucide-react";

export default async function CarilerPage() {
    const cariler = await getCariler();

    return (
        <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div>
                    <h1 className="text-2xl font-extrabold flex items-center gap-3 text-slate-800">
                        <Users className="text-primary w-8 h-8" />
                        Cari Hesaplar
                    </h1>
                    <p className="text-muted-foreground mt-1">Müşteri ve tedarikçilerinizi görüntüleyin veya yenisini ekleyin.</p>
                </div>

                <Dialog>
                    <DialogTrigger asChild>
                        <Button size="lg" className="rounded-xl shadow-md active:scale-95 transition-all">
                            <Plus className="w-5 h-5 mr-2" /> Yeni Cari Ekle
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px] rounded-2xl">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-bold">Yeni Cari Hesap Kartı</DialogTitle>
                        </DialogHeader>
                        <form action={createCari} className="space-y-5 pt-4">
                            <div className="space-y-2">
                                <Label htmlFor="adSoyad" className="font-semibold text-slate-700">Şahıs / Firma Adı</Label>
                                <Input id="adSoyad" name="adSoyad" placeholder="Örn: Serkan Tarım" className="rounded-xl h-12" required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="tip" className="font-semibold text-slate-700">Cari Tipi</Label>
                                <Select name="tip" required defaultValue="MUSTERI">
                                    <SelectTrigger className="h-12 rounded-xl">
                                        <SelectValue placeholder="Seçim Yapın" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="MUSTERI">Müşteri (Alıcı)</SelectItem>
                                        <SelectItem value="TEDARIKCI">Tedarikçi (Satıcı)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="telefon" className="font-semibold text-slate-700">Telefon</Label>
                                <Input id="telefon" name="telefon" type="tel" placeholder="0555 X" className="rounded-xl h-12" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="adres" className="font-semibold text-slate-700">Adres / Not</Label>
                                <Input id="adres" name="adres" placeholder="Mahalle, Sokak..." className="rounded-xl h-12" />
                            </div>
                            <Button type="submit" className="w-full h-12 rounded-xl text-lg font-bold">Kaydet</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50/50">
                                <TableHead className="font-bold text-slate-700">Cari Adı</TableHead>
                                <TableHead className="font-bold text-slate-700">Tip</TableHead>
                                <TableHead className="font-bold text-slate-700">Telefon</TableHead>
                                <TableHead className="text-right font-bold text-slate-700">Bakiye</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {cariler.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">Kayıtlı cari bulunamadı.</TableCell>
                                </TableRow>
                            ) : (
                                cariler.map((cari) => (
                                    <TableRow key={cari.id} className="hover:bg-slate-50 transition-colors">
                                        <TableCell className="font-bold text-slate-800">{cari.adSoyad}</TableCell>
                                        <TableCell>
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${cari.tip === 'MUSTERI' ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'bg-orange-100 text-orange-700 border border-orange-200'}`}>
                                                {cari.tip === 'MUSTERI' ? 'MÜŞTERİ' : 'TEDARİKÇİ'}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-slate-500 font-medium">{cari.telefon || '-'}</TableCell>
                                        <TableCell className="text-right font-extrabold text-slate-800">
                                            {Number(cari.bakiye).toLocaleString("tr-TR", { minimumFractionDigits: 2 })} ₺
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
