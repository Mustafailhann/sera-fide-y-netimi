const fs = require('fs');
const path = require('path');
const dir = './src/lib/actions';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.ts') && f !== 'auth.ts');

files.forEach(f => {
    const p = path.join(dir, f);
    let content = fs.readFileSync(p, 'utf-8');

    if (!content.includes("import { getSirketId")) {
        // Handle both \n and \r\n
        content = content.replace(/["']use server["'];?\r?\n/, "\"use server\";\nimport { getSirketId, getKullaniciId } from '@/lib/auth';\n");
        fs.writeFileSync(p, content);
        console.log(`Fixed imports in ${f}`);
    }
});

console.log("Imports fixed.");
