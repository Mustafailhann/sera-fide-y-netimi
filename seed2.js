const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
    // Şifreyi 10 salt rounds ile hash'le
    const hashedPassword = await bcrypt.hash('12345678', 10);

    await prisma.kullanici.upsert({
        where: { id: 1 },
        update: { sifre: hashedPassword },
        create: {
            id: 1,
            sirketId: 1,
            adSoyad: 'Cuma Abi (Admin)',
            email: 'admin@cumaabi.com',
            sifre: hashedPassword, // ASLA plain-text girmeyin
            rol: 'ADMIN'
        }
    });
    console.log('Seeded Super User (Kullanıcı ID: 1) with BCRYPT hash successfully.');
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
