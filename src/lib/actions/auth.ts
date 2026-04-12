"use server";
import { db } from "@/lib/db";
import { encrypt, decrypt } from "@/lib/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";

export async function loginAction(formData: FormData) {
    const kullaniciAdi = (formData.get("kullaniciAdi") as string || "").trim();
    const sifre = (formData.get("sifre") as string || "").trim();

    const user = await db.kullanici.findFirst({
        where: {
            OR: [
                { email: { equals: kullaniciAdi, mode: 'insensitive' } },
                { adSoyad: { equals: kullaniciAdi, mode: 'insensitive' } }
            ]
        }
    });

    if (!user) throw new Error("Kullanıcı adı yanlış veya kayıtlı değil.");

    // Bcrypt hash kontrolü veya düz metin kontrolü (eski şifreler için uyumluluk)
    const isValid = await bcrypt.compare(sifre, user.sifre);
    const isPlainValid = sifre === user.sifre;

    if (!isValid && !isPlainValid) throw new Error("Girilen şifre hatalı.");

    // Eğer şifre düz metinse (eski sistem), hashleyerek güncelleyelim
    if (!isValid && isPlainValid) {
        const hashedPsw = await bcrypt.hash(sifre, 10);
        await db.kullanici.update({
            where: { id: user.id },
            data: { sifre: hashedPsw }
        });
    }

    if (!user.isActive) throw new Error("Hesabınız sistem yöneticisi tarafından pasife alınmıştır.");

    // Sunucu tarafı izole Session Payload (Asla şifre döndürme)
    const payload = {
        id: user.id,
        sirketId: user.sirketId,
        rol: user.rol,
        adSoyad: user.adSoyad,
    };

    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 1 Gün limit
    const session = await encrypt(payload);

    const cookieStore = await cookies();
    cookieStore.set("session", session, { expires, httpOnly: true, secure: process.env.NODE_ENV === "production" });

    redirect("/");
}

export async function logoutAction() {
    const cookieStore = await cookies();
    cookieStore.delete("session");
    redirect("/login");
}


export async function changePasswordAction(formData: FormData) {
    const oldPassword = formData.get("oldPassword") as string;
    const newPassword = formData.get("newPassword") as string;

    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("session")?.value;
    if (!sessionCookie) throw new Error("Oturum bulunamad�");
    
    const payload = await decrypt(sessionCookie);
    if (!payload?.id) throw new Error("Ge�ersiz oturum");

    const user = await db.kullanici.findUnique({ where: { id: payload.id as number } });
    if (!user) throw new Error("Kullan�c� bulunamad�");

    const isValid = await bcrypt.compare(oldPassword, user.sifre);
    if (!isValid) throw new Error("Mevcut �ifreniz yanl��.");

    const hashedNew = await bcrypt.hash(newPassword, 10);
    await db.kullanici.update({
        where: { id: user.id },
        data: { sifre: hashedNew }
    });

    return { success: true };
}
