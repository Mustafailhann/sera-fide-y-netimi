import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { MainLayout } from "@/components/layout/MainLayout";
import { getSession } from "@/lib/auth";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cuma Abi | Sera Yönetim SaaS",
  description: "Ön muhasebe ve gelişmiş üretim izolasyonu sistemi",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  return (
    <html lang="tr">
      <body className={`${inter.className} antialiased bg-slate-50 min-h-screen text-slate-800 relative`}>
        {session ? (
          <MainLayout user={session}>{children}</MainLayout>
        ) : (
          children
        )}
      </body>
    </html>
  );
}
