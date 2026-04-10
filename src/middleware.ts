import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(request: NextRequest) {
    const session = request.cookies.get("session")?.value;
    const path = request.nextUrl.pathname;

    // Public rotalar ve Assetler
    if (path.startsWith("/login") || path.startsWith("/api") || path.startsWith("/_next") || path.includes(".")) {
        if (session && path === "/login") {
            return NextResponse.redirect(new URL("/", request.url));
        }
        return NextResponse.next();
    }

    // Yetki Kontrolü: Oturum Yoksa
    if (!session) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    try {
        const secretKey = new TextEncoder().encode(process.env.JWT_SECRET || "süper-gizli-cuma-abi-sifresi-2026");
        const { payload } = await jwtVerify(session, secretKey);

        // RBAC (Rol Bazlı Yönlendirme ve Sayfa Bariyerleri)
        const role = payload.rol as string;

        if (role === "SERA_PERSONELI") {
            if (path.startsWith("/finans") || path.startsWith("/cariler")) {
                return NextResponse.redirect(new URL("/uretim", request.url));
            }
        }

        return NextResponse.next();
    } catch (err) {
        const response = NextResponse.redirect(new URL("/login", request.url));
        response.cookies.delete("session");
        return response;
    }
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
};
