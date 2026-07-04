import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Navbar } from "@/components/layout/navbar";
import { ConditionalFooter } from "@/components/layout/conditional-footer";
import { CookieConsent } from "@/components/layout/cookie-consent";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VestaGrosir - Direktori Bahan Baku F&B Terlengkap di Jabodetabek",
  description:
    "Temukan supplier bahan baku makanan & minuman terpercaya di Jabodetabek. Tepung, gula, minyak, bumbu, daging, seafood, dan lainnya. Hubungi langsung tanpa komisi!",
  keywords: [
    "bahan baku F&B",
    "supplier makanan",
    "grosir bahan makanan",
    "Jabodetabek",
    "distributir bahan baku",
    "VestaGrosir",
  ],
  authors: [{ name: "VestaGrosir" }],
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>V</text></svg>",
  },
  openGraph: {
    title: "VestaGrosir - Direktori Bahan Baku F&B Jabodetabek",
    description:
      "Platform direktori bahan baku makanan & minuman terlengkap. Hubungi langsung supplier tanpa perantara.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">{children}</main>
          <ConditionalFooter />
        </div>
        <Toaster />
        <SonnerToaster position="top-right" richColors closeButton />
        <CookieConsent />
      </body>
    </html>
  );
}