"use server";
import { db } from "@/lib/db";
import { encrypt } from "@/lib/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";

export async function loginAction(formData: FormData) {
    const email = formData.get("email") as string;
    const sifre = formData.get("sifre") as string;

    const user = await db.kullanici.findUnique({ where: { email } });
    if (!user) throw new Error("E-posta adresi yanlış veya kayıtlı değil.");

    // Bcrypt hash kontrolü
    const isValid = await bcrypt.compare(sifre, user.sifre);
    if (!isValid) throw new Error("Girilen şifre hatalı.");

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
