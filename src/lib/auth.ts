import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

const secretKey = new TextEncoder().encode(process.env.JWT_SECRET || "süper-gizli-cuma-abi-sifresi-2026");

export async function encrypt(payload: any) {
    return await new SignJWT(payload)
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("24h")
        .sign(secretKey);
}

export async function decrypt(input: string): Promise<any> {
    try {
        const { payload } = await jwtVerify(input, secretKey, {
            algorithms: ["HS256"],
        });
        return payload;
    } catch (e) {
        return null;
    }
}

export async function getSession() {
    const cookieStore = await cookies();
    const session = cookieStore.get("session")?.value;
    if (!session) return null;
    return await decrypt(session);
}

export async function getSirketId() {
    const session = await getSession();
    if (!session) throw new Error("Oturum süreniz dolmuş. Lütfen tekrar giriş yapın (Yetkisiz İşlem).");
    return (session.sirketId as number) || 1;
}

export async function getKullaniciId() {
    const session = await getSession();
    return session?.id as number;
}
