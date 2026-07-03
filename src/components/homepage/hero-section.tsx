"use client";

import { useState } from "react";
import { Search, Sparkles, MapPin, Users, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

const TRUST_ITEMS = [
  { icon: Zap, label: "26+ Produk", sub: "Terdaftar" },
  { icon: ShieldCheck, label: "5 Supplier", sub: "Terverifikasi" },
  { icon: MapPin, label: "5 Area", sub: "Jabodetabek" },
  { icon: Users, label: "0% Komisi", sub: "Gratis Selamanya" },
];

const FLOATING_ICONS = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <path d="M12 2C10.34 2 9 3.34 9 5c0 .35.07.68.18.98C7.56 6.52 6.2 7.98 6.2 9.75c0 .12.01.24.02.36C4.32 11.1 3 12.88 3 15c0 2.76 2.24 5 5 5h8c2.76 0 5-2.24 5-5 0-2.12-1.32-3.9-3.22-4.89.01-.12.02-.24.02-.36 0-1.77-1.36-3.23-3.18-3.77.11-.3.18-.63.18-.98 0-1.66-1.34-3-3-3zm0 2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM8.2 9.75c0-.97.79-1.75 1.75-1.75.37 0 .71.12 1 .31.27-.49.78-.83 1.37-.89.04-.37.23-.7.52-.92.21-.17.47-.28.76-.31.05 0 .1-.01.16-.01.97 0 1.75.79 1.75 1.75 0 .19-.03.37-.09.54.63.46 1.04 1.21 1.04 2.06v.2c1.47.55 2.54 1.97 2.54 3.62 0 1.66-1.34 3-3 3H8c-1.66 0-3-1.34-3-3 0-1.65 1.07-3.07 2.54-3.62v-.2c0-.85.41-1.6 1.04-2.06-.06-.17-.09-.35-.09-.54 0-.08.01-.16.02-.24-.14.08-.27.18-.38.3-.3.32-.47.74-.47 1.18 0 .09.01.17.02.26-.1.04-.2.08-.29.13-.03.02-.06.03-.09.05-.67.4-1.14 1.12-1.14 1.96v.07c-.03.01-.05.03-.08.04-.01.01-.03.01-.04.02C5.76 11.87 5 13.09 5 14.5c0 1.93 1.57 3.5 3.5 3.5h7c1.93 0 3.5-1.57 3.5-3.5 0-1.41-.84-2.63-2.05-3.18.03-.16.05-.33.05-.5v-.07c0-1.38-.93-2.53-2.19-2.89.18-.22.29-.5.29-.81 0-.69-.56-1.25-1.25-1.25-.38 0-.72.17-.95.44-.05.06-.1.13-.13.2-.14-.06-.29-.1-.45-.12-.03 0-.05-.01-.08-.01-.97 0-1.75.79-1.75 1.75 0 .36.11.69.29.97-.39.28-.7.67-.88 1.13-.03.07-.05.15-.07.22-.05-.01-.1-.02-.16-.02-.97 0-1.75.79-1.75 1.75 0 .28.07.54.19.77-.32.16-.6.38-.84.65-.37.42-.6.97-.6 1.58 0 1.3 1.06 2.36 2.36 2.36h5.28c1.3 0 2.36-1.06 2.36-2.36 0-.61-.23-1.16-.6-1.58-.24-.27-.52-.49-.84-.65.12-.23.19-.49.19-.77z" />
      </svg>
    ),
    size: 32,
    top: "12%",
    left: "8%",
    delay: "0s",
    duration: "18s",
    opacity: 0.08,
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <path d="M8.5 5A1.5 1.5 0 0 0 7 6.5 1.5 1.5 0 0 0 8.5 8 1.5 1.5 0 0 0 10 6.5 1.5 1.5 0 0 0 8.5 5zM5 6c-.55 0-1 .45-1 1v1h2V7c0-.55-.45-1-1-1zm-1 3v8c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V9H4zm2 1h12v7H6v-7zm1 1v2h2v-2H7zm4 0v2h2v-2h-2zm4 0v2h2v-2h-2zM7 14v2h2v-2H7zm4 0v2h2v-2h-2zm4 0v2h2v-2h-2z" />
      </svg>
    ),
    size: 28,
    top: "25%",
    right: "12%",
    delay: "3s",
    duration: "22s",
    opacity: 0.1,
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" />
      </svg>
    ),
    size: 24,
    top: "60%",
    left: "5%",
    delay: "7s",
    duration: "20s",
    opacity: 0.09,
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <path d="M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 18H4V4h16v16zm-8-2h2v-2h-2v2zm0-4h2v-2h-2v2zm-4 4h2v-2H8v2zm0-4h2v-2H8v2zm-2 2h2v-2H6v2zm0-4h2v-2H6v2zm10 6h2v-2h-2v2zm0-4h2v-2h-2v2z" />
      </svg>
    ),
    size: 36,
    top: "70%",
    right: "8%",
    delay: "5s",
    duration: "16s",
    opacity: 0.07,
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <path d="M17.66 8L12 2.35 6.34 8A8.02 8.02 0 0 0 4 13.64c0 2 .78 4.11 2.34 5.67a7.99 7.99 0 0 0 11.32 0c1.56-1.56 2.34-3.67 2.34-5.67C20 11.27 19.22 9.56 17.66 8zM6 14c.01-2 .62-3.27 1.76-4.4L12 5.27l4.24 4.38C17.38 10.77 17.99 12 18 14H6z" />
      </svg>
    ),
    size: 30,
    top: "40%",
    left: "15%",
    delay: "10s",
    duration: "25s",
    opacity: 0.08,
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <path d="M20 6h-2.18c.11-.31.18-.65.18-1 0-1.66-1.34-3-3-3-1.05 0-1.96.54-2.5 1.35l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z" />
      </svg>
    ),
    size: 26,
    top: "18%",
    left: "70%",
    delay: "12s",
    duration: "19s",
    opacity: 0.1,
  },
];

export function HeroSection() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const scrollToSearch = () => {
    document.getElementById("search")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="beranda" className="relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-vesta-emerald-dark via-vesta-emerald to-emerald-500 animate-gradient" />

      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-white/[0.04] rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] bg-vesta-amber/[0.07] rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-[300px] h-[300px] bg-white/[0.03] rounded-full blur-3xl" />
        {/* Dot grid */}
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '28px 28px'
        }} />
        {/* Diagonal lines */}
        <div className="absolute inset-0 opacity-[0.02]" style={{
          backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 40px, white 40px, white 41px)',
        }} />

        {/* Floating food icons */}
        {FLOATING_ICONS.map((item, i) => (
          <div
            key={i}
            className="absolute text-white pointer-events-none"
            style={{
              top: item.top,
              left: item.left,
              right: item.right,
              width: item.size,
              height: item.size,
              opacity: item.opacity,
              animation: `float ${item.duration} ease-in-out ${item.delay} infinite`,
            }}
          >
            {item.icon}
          </div>
        ))}
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-32 xl:py-36 pb-24 sm:pb-32">
        <div className="max-w-3xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 mb-6 sm:mb-8 rounded-full bg-white/[0.12] backdrop-blur-md border border-white/[0.15] text-white/90 text-xs sm:text-sm shadow-lg shadow-black/5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-vesta-amber opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-vesta-amber" />
              </span>
              <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-vesta-amber" />
              <span>Platform #1 Direktori Bahan Baku F&amp;B di Jabodetabek</span>
            </div>
          </motion.div>

          {/* Heading — text-2xl on mobile, text-3xl sm, text-4xl lg */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-2xl sm:text-4xl lg:text-5xl xl:text-[3.5rem] font-extrabold text-white leading-[1.1] tracking-tight mb-5 sm:mb-6"
          >
            Temukan Supplier{" "}
            <span className="relative inline-block">
              <span className="relative z-10 text-vesta-amber drop-shadow-sm">Bahan Baku</span>
              <svg className="absolute -bottom-1 left-0 w-full" viewBox="0 0 200 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 8C30 2 70 2 100 6C130 10 170 4 198 8" stroke="rgba(251,191,36,0.4)" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </span>{" "}
            <br className="hidden sm:block" />
            F&amp;B Terpercaya
          </motion.h1>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-sm sm:text-base lg:text-lg text-white/70 max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed px-1"
          >
            Jelajahi ribuan produk bahan baku makanan &amp; minuman dari supplier 
            terverifikasi di seluruh Jabodetabek. Hubungi langsung, <span className="text-white/90 font-medium">tanpa perantara, tanpa komisi</span>.
          </motion.p>

          {/* Search Bar — proper mobile sizing */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="max-w-2xl mx-auto"
          >
            <div className="relative group">
              <div className={`absolute -inset-0.5 rounded-[17px] blur-sm transition-all duration-300 ${
                isSearchFocused
                  ? "bg-vesta-emerald-light/40"
                  : "bg-white/20 group-hover:bg-white/30"
              }`} style={isSearchFocused ? { animation: 'pulse-glow 2s ease-in-out infinite' } : {}} />
              <div className="relative flex items-center bg-white rounded-2xl shadow-2xl shadow-black/15 p-1.5 sm:p-2">
                <div className="flex items-center justify-center h-10 w-10 sm:h-11 sm:w-11 rounded-xl bg-vesta-emerald/10 ml-1 shrink-0">
                  <Search className="h-5 w-5 text-vesta-emerald" />
                </div>
                <Input
                  type="text"
                  placeholder="Cari bahan baku..."
                  className="flex-1 border-0 shadow-none focus-visible:ring-0 h-11 sm:h-12 text-sm sm:text-base bg-transparent px-2 sm:px-3 placeholder:text-muted-foreground/50 font-medium"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") scrollToSearch();
                  }}
                />
                <Button
                  className="h-10 sm:h-11 px-3 sm:px-6 bg-vesta-emerald hover:bg-vesta-emerald-dark text-white font-semibold rounded-xl shrink-0 transition-all hover:shadow-lg hover:shadow-vesta-emerald/20 active:scale-[0.98]"
                  onClick={scrollToSearch}
                >
                  <Search className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Cari Produk</span>
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Trust indicators — 2x2 grid on mobile, 4-col on sm+ */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-10 sm:mt-12 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4 max-w-2xl mx-auto"
          >
            {TRUST_ITEMS.map((item, i) => (
              <div
                key={item.label}
                className="relative flex items-center gap-2 sm:gap-2.5 px-2.5 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-white/[0.08] backdrop-blur-sm border border-white/[0.08] hover:bg-white/[0.14] transition-colors overflow-hidden"
              >
                {/* Shimmer overlay */}
                <div
                  className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.06) 50%, transparent 100%)',
                    backgroundSize: '200% 100%',
                    animation: 'shimmer 3s ease-in-out infinite',
                  }}
                />
                <div className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-white/[0.12] shrink-0 animate-pulse"
                  style={{ animationDuration: '3s', animationTimingFunction: 'ease-in-out' }}
                >
                  <item.icon className="h-4 w-4 sm:h-[18px] sm:w-[18px] text-vesta-amber" />
                </div>
                <div className="relative text-left">
                  <p className="text-xs sm:text-base font-bold text-white leading-tight">{item.label}</p>
                  <p className="text-[10px] sm:text-xs text-white/50">{item.sub}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Bottom wave - multi-layer */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto block" preserveAspectRatio="none">
          {/* Deepest wave layer - most transparent */}
          <path d="M0 30C180 60 360 80 540 70C720 60 900 35 1080 40C1200 43 1340 55 1440 50V100H0V30Z" fill="var(--color-background)" opacity="0.3" />
          {/* Middle wave layer */}
          <path d="M0 50C120 75 280 85 440 72C600 59 780 38 940 42C1100 46 1280 68 1380 63L1440 58V100H0V50Z" fill="var(--color-background)" opacity="0.6" />
          {/* Front wave layer - solid */}
          <path d="M0 65C160 80 320 88 480 75C640 62 800 42 960 48C1120 54 1300 72 1380 67L1440 62V100H0V65Z" fill="var(--color-background)" />
        </svg>
      </div>
    </section>
  );
}