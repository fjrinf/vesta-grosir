"use client";

import Link from "next/link";
import { Mail, Phone, MapPin, ShieldCheck, Instagram, Facebook, Twitter, Youtube } from "lucide-react";
import { useAppStore } from "@/stores/app-store";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-vesta-emerald-dark text-white mt-auto relative">
      {/* Top gradient glow line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-vesta-amber/50 to-transparent" />

      {/* Main Footer */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 backdrop-blur-sm text-white font-bold text-sm">
                V
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-lg font-bold tracking-tight">
                  Vesta<span className="text-vesta-amber">Grosir</span>
                </span>
                <span className="text-[10px] text-white/60 tracking-wide uppercase">
                  Direktori Bahan Baku F&B
                </span>
              </div>
            </Link>
            <p className="text-sm text-white/70 leading-relaxed max-w-xs">
              Platform direktori bahan baku makanan &amp; minuman terlengkap di Jabodetabek. Menghubungkan 
              pelaku usaha F&B langsung dengan supplier terpercaya.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white/90 mb-4">
              Navigasi
            </h3>
            <ul className="space-y-2.5">
              {[
                { label: "Beranda", href: "#beranda" },
                { label: "Kategori Produk", href: "#kategori" },
                { label: "Cari Bahan Baku", href: "#search" },
                { label: "Iklan Sorot", href: "#iklan-sorot" },
                { label: "Tentang Kami", href: "#tentang" },
                { label: "Testimoni", href: "#testimoni" },
                { label: "FAQ", href: "#faq" },
                { label: "Newsletter", href: "#newsletter" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/60 hover:text-white transition-colors relative after:absolute after:left-1/2 after:-translate-x-1/2 after:bottom-[-2px] after:w-0 after:h-[1.5px] after:bg-vesta-amber after:transition-all after:duration-300 hover:after:w-full"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Supplier */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white/90 mb-4">
              Untuk Supplier
            </h3>
            <ul className="space-y-2.5">
              {[
                { label: "Daftar Supplier", href: "#", onClick: () => useAppStore.getState().setView("supplier-register") },
                { label: "Panduan Iklan Sorot", href: "#iklan-sorot", onClick: undefined },
                { label: "Pusat Bantuan", href: "#", onClick: undefined },
                { label: "Syarat & Ketentuan", href: "#", onClick: undefined },
                { label: "Kebijakan Privasi", href: "#", onClick: undefined },
              ].map((link) => (
                <li key={link.label}>
                  {link.onClick ? (
                    <button
                      onClick={link.onClick}
                      className="text-sm text-white/60 hover:text-white transition-colors relative after:absolute after:left-1/2 after:-translate-x-1/2 after:bottom-[-2px] after:w-0 after:h-[1.5px] after:bg-vesta-amber after:transition-all after:duration-300 hover:after:w-full"
                    >
                      {link.label}
                    </button>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-sm text-white/60 hover:text-white transition-colors relative after:absolute after:left-1/2 after:-translate-x-1/2 after:bottom-[-2px] after:w-0 after:h-[1.5px] after:bg-vesta-amber after:transition-all after:duration-300 hover:after:w-full"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white/90 mb-4">
              Hubungi Kami
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-vesta-amber mt-0.5 shrink-0" />
                <span className="text-sm text-white/60">info@vestagrosir.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-vesta-amber mt-0.5 shrink-0" />
                <span className="text-sm text-white/60">+62 21 1234 5678</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-vesta-amber mt-0.5 shrink-0" />
                <span className="text-sm text-white/60">
                  Jakarta, Indonesia<br />
                  Melayani Seluruh Jabodetabek
                </span>
              </li>
            </ul>

            {/* Trust Badge */}
            <div className="mt-5 flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-white/10 backdrop-blur-sm">
              <ShieldCheck className="h-6 w-6 text-vesta-amber" />
              <div>
                <p className="text-xs font-semibold text-white/90">Platform Terpercaya</p>
                <p className="text-[10px] text-white/50">Zero Komisi untuk Supplier</p>
              </div>
            </div>

            {/* Social Media Links */}
            <div className="mt-5">
              <p className="text-xs font-medium text-white/60 mb-2.5">Ikuti Kami</p>
              <div className="flex items-center gap-2">
                {[Instagram, Facebook, Twitter, Youtube].map((Icon, i) => (
                  <button
                    key={i}
                    className="h-8 w-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95"
                    aria-label="Social media"
                  >
                    <Icon className="h-3.5 w-3.5 text-white/70" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-white/50">
            &copy; {currentYear} VestaGrosir. Semua hak dilindungi undang-undang.
          </p>
          <p className="text-xs text-white/40">
            Dibuat dengan ❤️ untuk mendukung UMKM F&B Indonesia
          </p>
        </div>
      </div>
    </footer>
  );
}