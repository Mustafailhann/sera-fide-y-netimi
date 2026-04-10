const fs = require('fs');
const path = require('path');
const dir = './src/lib/actions';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.ts') && f !== 'auth.ts');

files.forEach(f => {
    const p = path.join(dir, f);
    let content = fs.readFileSync(p, 'utf-8');

    // Zaten migrate edilmişse atla (Scripti iki kere çalıştırırsak hata olmasın)
    if (content.includes("getSirketId")) return;

    // 1. JWT auth importlarını sayfa tepesine enjekte et
    content = content.replace(/"use server";\n/g, "\"use server\";\nimport { getSirketId, getKullaniciId } from '@/lib/auth';\n");

    // 2. Global (sahte) sabitleri temizle
    content = content.replace(/const DEFAULT_SIRKET_ID = 1;\n?/g, "");
    content = content.replace(/const DEFAULT_USER_ID = 1;\n?/g, "");

    // 3. Her async db fonksiyonunun içine dinamik (Tenant-Id) injection yap!
    const regex = /export async function\s+([a-zA-Z0-9_]+)\s*\(([\s\S]*?)\)\s*\{/g;
    content = content.replace(regex, "export async function $1($2) {\n  const DEFAULT_SIRKET_ID = await getSirketId();\n  const DEFAULT_USER_ID = await getKullaniciId();");

    fs.writeFileSync(p, content);
    console.log(`B2B Tenant İzolasyonu sağlandı: ${f}`);
});

console.log("Migration Basarili. Tum API Actionlar guvenceye alindi.");
