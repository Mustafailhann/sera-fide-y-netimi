import { db } from "@/lib/db";
import { getSirketId } from "@/lib/auth";
import { getProductionCost } from "@/lib/actions/production.actions";
import { notFound } from "next/navigation";

export default async function UretimDetayPage({ params }: { params: Promise<{ id: string }> }) {
    // Next.js 15+ için params asenkron olarak çözümlenmelidir
    const resolvedParams = await params;
    const uretimId = parseInt(resolvedParams.id, 10);
    const sirketId = await getSirketId();

    if (isNaN(uretimId)) {
        return notFound();
    }

    // 1. Üretim partisi bilgilerini çekiyoruz
    const uretimParti = await db.uretimParti.findUnique({
        where: { id: uretimId, sirketId, isActive: true },
        include: {
            stokKarti: true,
            emanetTohum: { include: { cari: true } },
            cari: true
        }
    });

    if (!uretimParti) {
        return notFound();
    }

    const isCustomerSeed = uretimParti.tip === "FASON_URETIM";
    
    // 2. PostgreSQL Fonksiyonumuzdan (calculate_production_cost) maliyeti alıyoruz
    const costResp = await getProductionCost(uretimId, sirketId, isCustomerSeed);
    const totalCost = costResp.success && costResp.data ? Number(costResp.data) : 0;
    
    // 3. Fide Başına Birim Maliyeti Hesaplıyoruz (JavaScript Tarafında)
    const birimMaliyet = uretimParti.beklenenFideSayisi > 0 ? totalCost / uretimParti.beklenenFideSayisi : 0;

    // 4. Hedeflenen verim oranını buluyoruz
    const verimOrani = uretimParti.ekilenTohumMiktari > 0 
        ? ((uretimParti.beklenenFideSayisi / uretimParti.ekilenTohumMiktari) * 100).toFixed(1)
        : 0;

    // Karlılık ve birim maliyete göre dinamik Tailwind renkleri
    const isMaliyetYuksek = birimMaliyet > 5; // Örnek eşik değeri: 5₺
    const birimMaliyetColor = isMaliyetYuksek
        ? 'text-red-600 bg-red-50 dark:bg-red-950/30 dark:text-red-400 border-red-200' 
        : 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-200';

    // Para ve Sayı Formatlama (TR Lirası)
    const formatCurrency = (val: number) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(val);
    const formatNumber = (val: number) => new Intl.NumberFormat('tr-TR').format(val);

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            {/* Sayfa Başlığı */}
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold tracking-tight">Üretim Parti #{uretimParti.id} Analizi</h1>
                <p className="text-muted-foreground text-lg">
                    {isCustomerSeed ? 'Fason (Müşteri Tohumu)' : 'Standart (Kendi Tohumumuz)'} Üretimi 
                    {uretimParti.stokKarti ? ` - ${uretimParti.stokKarti.ad}` : ""}
                    {uretimParti.emanetTohum ? ` - ${uretimParti.emanetTohum.cins}` : ""}
                    {(isCustomerSeed && uretimParti.cari) ? ` (${uretimParti.cari.adSoyad})` : ""}
                </p>
            </div>

            {/* KPI Analiz Kartları */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm flex flex-col justify-between h-36">
                    <p className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Ekilen Tohum</p>
                    <div>
                        <p className="text-4xl font-semibold text-zinc-900 dark:text-zinc-50">{formatNumber(uretimParti.ekilenTohumMiktari)}</p>
                        <p className="text-sm text-zinc-400 mt-1">Adet</p>
                    </div>
                </div>

                <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm flex flex-col justify-between h-36">
                    <p className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Beklenen Fide (Hedef)</p>
                    <div>
                        <p className="text-4xl font-semibold text-blue-600">{formatNumber(uretimParti.beklenenFideSayisi)}</p>
                        <p className="text-sm text-zinc-400 mt-1">Tahmini Verim: %{verimOrani}</p>
                    </div>
                </div>

                <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm flex flex-col justify-between h-36">
                    <p className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Toplam Maliyet</p>
                    <div>
                        <p className="text-4xl font-semibold text-zinc-900 dark:text-zinc-50">{formatCurrency(totalCost)}</p>
                        <p className="text-sm text-zinc-400 mt-1">Hesaplanan Toplam Gider</p>
                    </div>
                </div>

                <div className={`rounded-xl p-6 shadow-sm border flex flex-col justify-between h-36 transition-colors duration-200 ${birimMaliyetColor}`}>
                    <p className="text-sm font-medium uppercase tracking-wider opacity-80">Birim Maliyet (Fide Başına)</p>
                    <div>
                        <p className="text-4xl font-bold">{formatCurrency(birimMaliyet)}</p>
                        <p className="text-sm mt-1 opacity-80 font-medium">
                            {isMaliyetYuksek ? 'Maliyet Yüksek Uyarı!' : 'Karlı Üretim Formu'}
                        </p>
                    </div>
                </div>
            </div>

            {/* ERP Maliyet Kırılımı Açıklama Bloğu */}
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-8 shadow-sm">
                <h2 className="text-xl font-semibold mb-4 border-b border-zinc-100 dark:border-zinc-800 pb-2">ERP Maliyet Kırılımı</h2>
                <div className="prose dark:prose-invert max-w-none text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
                    <p>Bu rapor <strong>PostgreSQL</strong> üzerinde gerçek zamanlı olarak <code>calculate_production_cost</code> fonksiyonu ile hesaplanmaktadır.</p>
                    <ul className="list-disc pl-5 mt-4 space-y-2">
                        <li><strong>Fason Üretimlerde (Müşteri tohumu):</strong> Ana tohum maliyeti sisteme <code>0 ₺</code> olarak yansıtılır. Sadece tesisteki işçilik, elektrik, viyol, torf ve paylaştırılmış sabit giderler hesaba katılır.</li>
                        <li><strong>Standart Üretimlerde:</strong> Kendimize ait tohumun güncel alış maliyeti ile kullanılan tüm diğer sarf malzemeleri (fiziki stok çıkışları) maliyete direkt eklenir.</li>
                        <li><span className="font-semibold text-zinc-900 dark:text-white">Birim Maliyet:</span> Bulunan Toplam Maliyet / Beklenen Fide Sayısı formülüyle brüt olarak hesaplanmış ve {formatCurrency(birimMaliyet)} değerine ulaşılmıştır.</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}