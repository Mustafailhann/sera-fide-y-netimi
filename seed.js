const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    await prisma.sirket.upsert({
        where: { id: 1 },
        update: {},
        create: { id: 1, ad: 'Cuma Abi Sera Teknolojileri SaaS Tenant 1' }
    });
    console.log('Seeded Tenant 1 successfully.');
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
