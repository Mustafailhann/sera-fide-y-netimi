const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    // 1. Şirket (Tenant) Oluştur
    const sirket = await prisma.sirket.upsert({
        where: { id: 1 },
        update: {},
        create: { id: 1, ad: 'Cuma Abi Sera Teknolojileri SaaS Tenant 1' }
    });
    console.log('Seeded Tenant 1 successfully.');

    // 2. Kategorileri Ekle (Gider, Sarf Malzeme, Kimyasal)
    const kategoriler = [
        { ad: 'Torf (Sarf)', tip: 'SARF_MALZEME' },
        { ad: 'Perlit (Sarf)', tip: 'SARF_MALZEME' },
        { ad: 'Vermikülit (Sarf)', tip: 'SARF_MALZEME' },
        { ad: 'İnsert / Viyol (Sarf)', tip: 'SARF_MALZEME' },
        { ad: 'Taşıma Kasası', tip: 'SARF_MALZEME' },
        
        { ad: 'Sıvı/Katı Gübre', tip: 'KIMYASAL' },
        { ad: 'Mantar İlacı (Fungisit)', tip: 'KIMYASAL' },
        { ad: 'Böcek/Zehir İlacı (İnsektisit)', tip: 'KIMYASAL' },

        { ad: 'Elektrik Gideri', tip: 'GIDER' },
        { ad: 'Su Gideri', tip: 'GIDER' },
        { ad: 'İşçilik Gideri', tip: 'GIDER' },
        { ad: 'Kira Gideri', tip: 'GIDER' },
        { ad: 'Nakliye Gideri', tip: 'GIDER' },
        { ad: 'Muhtelif / Cari Gider', tip: 'GIDER' },

        { ad: 'Domates Tohumu', tip: 'URUN_TOHUM' },
        { ad: 'Biber Tohumu', tip: 'URUN_TOHUM' },
        { ad: 'Kavun & Karpuz Tohumu', tip: 'URUN_TOHUM' },
        { ad: 'Patlıcan Tohumu', tip: 'URUN_TOHUM' },
        { ad: 'Salatalık Tohumu', tip: 'URUN_TOHUM' }
    ];

    console.log("Kategoriler yükleniyor...");
    for (const kat of kategoriler) {
        const check = await prisma.kategori.findFirst({
            where: { sirketId: sirket.id, ad: kat.ad, tip: kat.tip }
        });
        if (!check) {
            await prisma.kategori.create({
                data: {
                    sirketId: sirket.id,
                    ad: kat.ad,
                    tip: kat.tip
                }
            });
        }
    }
    console.log('Kategoriler başarıyla veritabanına eklendi!');
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
