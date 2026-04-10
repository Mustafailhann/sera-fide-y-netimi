import { getMusteriler, getEmanetTohumlar, createEmanetTohum } from "@/lib/actions/depo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PackageOpen, Plus } from "lucide-react";

export default async function EmanetTohumPage() {
    const musteriler = await getMusteriler();
    const emanetler = await getEmanetTohumlar();

    return (
        <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-6">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div>
                    <h1 className="text-2xl font-extrabold flex items-center gap-3 text-slate-800">
                        <PackageOpen className="text-primary w-8 h-8" />
                        Emanet Fason Tohum (Müşteri)
                    </h1>
                    <p className="text-muted-foreground mt-1">Müşterilerin fason üretime girmesi için getirdikleri tohum havuzu.</p>
                </div>

                <Dialog>
                    <DialogTrigger asChild>
                        <Button size="lg" className="rounded-xl shadow-md active:scale-95 transition-all bg-primary hover:bg-primary/90 text-white">
                            <Plus className="w-5 h-5 mr-2" /> Tohum Kabul Et
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px] rounded-2xl">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-bold">Fason Tohum Teslim Alma</DialogTitle>
                        </DialogHeader>
                        <form action={createEmanetTohum} className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <Label className="font-semibold text-slate-700">Müşteri (Kim Getirdi?)</Label>
                                <Select name="cariId" required>
                                    <SelectTrigger className="h-12 rounded-xl border-slate-200"><SelectValue placeholder="Müşteri Seçimi" /></SelectTrigger>
                                    <SelectContent>
                                        {musteriler.map(m => <SelectItem key={m.id} value={m.id.toString()}>{m.adSoyad}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label className="font-semibold text-slate-700">Getirilen Tohum Cinsi (Serbest Metin)</Label>
                                <Input name="cins" required className="h-12 rounded-xl" placeholder="Örn: Torbastı F1 Karpuz Tohumu" />
                            </div>

                            <div className="space-y-2">
                                <Label className="font-semibold text-slate-700">Adet Miktarı (Tohum Sayısı)</Label>
                                <Input name="miktar" type="number" required className="h-12 rounded-xl" placeholder="Örn: 100000" />
                            </div>
                            <p className="text-[0.80rem] text-slate-500 font-medium pb-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                Bu kayıtlar doğrudan fason üretim havuzuna akar, maliyetli stoklarınıza asla karışmaz. Sadece izleme ve zimmet sağlar.
                            </p>

                            <Button type="submit" className="w-full h-12 rounded-xl text-lg font-bold">Kaydet & Teslim Al</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* LIST */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 overflow-hidden">
                <h3 className="font-bold text-lg text-slate-800 mb-4 px-1">Ön Hazırlık Havuzu (Emanetler)</h3>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50/50">
                                <TableHead className="font-bold text-slate-700">Tarih</TableHead>
                                <TableHead className="font-bold text-slate-700">Getiren Müşteri</TableHead>
                                <TableHead className="font-bold text-slate-700">Tohum Cinsi</TableHead>
                                <TableHead className="font-bold text-slate-700">Kalan / Toplam</TableHead>
                                <TableHead className="font-bold text-slate-700 h-12">Durum</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {emanetler.length === 0 ? (
                                <TableRow><TableCell colSpan={5} className="text-center h-24 text-muted-foreground">Kayıtlı emanet tohum yok.</TableCell></TableRow>
                            ) : (
                                emanetler.map((e) => (
                                    <TableRow key={e.id} className="hover:bg-slate-50 transition-colors">
                                        <TableCell className="font-medium text-slate-600">{e.teslimAlinmaTarihi.toLocaleDateString('tr-TR')}</TableCell>
                                        <TableCell className="font-extrabold text-slate-800 text-[1rem]">{e.cari.adSoyad}</TableCell>
                                        <TableCell className="text-slate-600 font-bold">{e.cins}</TableCell>
                                        <TableCell className="font-bold">
                                            <span className="text-primary text-xl tracking-tight">{e.kalanMiktar.toLocaleString('tr-TR')}</span>
                                            <span className="text-xs text-slate-400 font-medium ml-1">/ {e.miktar.toLocaleString('tr-TR')} adet</span>
                                        </TableCell>
                                        <TableCell>
                                            <span className={`px-4 py-1.5 rounded-full text-xs font-bold border ${e.durum === 'BEKLEMEDE' ? 'bg-orange-100 text-orange-700 border-orange-200 shadow-sm' : 'bg-primary/10 text-primary border-primary/20'}`}>
                                                {e.durum}
                                            </span>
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
