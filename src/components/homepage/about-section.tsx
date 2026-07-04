"use client";

import { useState, useEffect, useRef } from "react";
import { ArrowRight, ShieldCheck, Users, Zap, TrendingUp, Search, MessageCircle, Phone, Store, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/app-store";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const STATS = [
  { value: 26, displaySuffix: "+", label: "Produk Terdaftar", icon: Zap, color: "text-vesta-amber bg-vesta-amber/10" },
  { value: 5, displaySuffix: "+", label: "Supplier Terverifikasi", icon: Users, color: "text-vesta-emerald bg-vesta-emerald/10" },
  { value: 5, displaySuffix: "", label: "Kota Jabodetabek", icon: TrendingUp, color: "text-blue-600 bg-blue-50" },
  { value: 0, displaySuffix: "%", label: "Komisi Selamanya", icon: ShieldCheck, color: "text-emerald-600 bg-emerald-50" },
];

const STEPS = [
  {
    num: "1",
    title: "Cari Bahan Baku",
    desc: "Gunakan fitur pencarian dan filter untuk menemukan bahan baku sesuai kebutuhan bisnis kamu. Filter berdasarkan kategori, lokasi, MOQ, dan sertifikasi.",
    icon: Search,
    color: "from-vesta-emerald to-emerald-600",
  },
  {
    num: "2",
    title: "Hubungi Supplier",
    desc: "Klik tombol WhatsApp, Telepon, atau Kunjungi Website untuk langsung terhubung dengan supplier. Tidak ada perantara!",
    icon: MessageCircle,
    color: "from-vesta-amber to-amber-500",
  },
  {
    num: "3",
    title: "Negosiasi Langsung",
    desc: "Lakukan negosiasi harga dan pengiriman langsung dengan supplier. Semua transaksi terjadi di luar platform, 100% gratis tanpa komisi.",
    icon: Phone,
    color: "from-blue-500 to-blue-600",
  },
];

function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const duration = 1500;
          const start = Date.now();
          const animate = () => {
            const elapsed = Date.now() - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * value));
            if (progress < 1) requestAnimationFrame(animate);
          };
          animate();
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value]);

  return <span ref={ref}>{count}{suffix}</span>;
}

export function AboutSection() {
  return (
    <section id="tentang" className="py-16 sm:py-20 bg-gradient-to-b from-vesta-sage-light/30 to-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12 sm:mb-14"
        >
          <p className="text-xs sm:text-sm font-semibold text-vesta-emerald uppercase tracking-widest mb-2">
            Mengapa VestaGrosir?
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground tracking-tight mb-3">
            Dipercaya oleh Pelaku Usaha F&amp;B
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Platform direktori bahan baku F&amp;B yang dirancang khusus untuk pelaku usaha di Jabodetabek
          </p>
        </motion.div>

        {/* Stats */}
        <RevealOnScroll delay={0.1}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5 mb-14 sm:mb-16">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="group relative overflow-hidden"
              >
                <div className="flex flex-col items-center gap-2.5 p-5 sm:p-6 rounded-2xl bg-white border border-vesta-sage/60 shadow-sm hover:shadow-xl hover:scale-105 transition-all duration-300">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color} transition-transform group-hover:scale-110`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                    <AnimatedCounter value={stat.value} suffix={stat.displaySuffix} />
                  </p>
                  <p className="text-xs sm:text-sm text-muted-foreground text-center font-medium">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </RevealOnScroll>

        {/* Jabodetabek City Badges */}
        <RevealOnScroll delay={0.15}>
          <div className="text-center mb-12 sm:mb-14">
            <p className="text-xs sm:text-sm text-muted-foreground font-medium mb-4">
              Melayani seluruh wilayah
            </p>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.08 } },
              }}
              className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
            >
              {["Jakarta", "Bogor", "Depok", "Tangerang", "Bekasi"].map(
                (city) => (
                  <motion.span
                    key={city}
                    variants={{
                      hidden: { opacity: 0, scale: 0.85 },
                      visible: {
                        opacity: 1,
                        scale: 1,
                        transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
                      },
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-vesta-emerald/20 bg-vesta-emerald/10 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-vesta-emerald"
                  >
                    <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    {city}
                  </motion.span>
                )
              )}
            </motion.div>
          </div>
        </RevealOnScroll>

        {/* Decorative wave divider between stats and how-it-works */}
        <div className="relative h-8 sm:h-10 mb-14 sm:mb-16 -mx-4 sm:-mx-6 lg:-mx-8">
          <svg viewBox="0 0 1440 50" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full block" preserveAspectRatio="none">
            <path d="M0 25C240 45 480 10 720 25C960 40 1200 5 1440 25" stroke="oklch(0.88 0.04 155)" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.5" />
            <path d="M0 30C300 15 600 45 900 25C1100 12 1300 38 1440 28" stroke="oklch(0.72 0.14 85)" strokeWidth="1" strokeDasharray="4 6" opacity="0.3" />
          </svg>
        </div>

        {/* How it works */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <p className="text-xs sm:text-sm font-semibold text-vesta-emerald uppercase tracking-widest mb-2">
            Cara Kerja
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
            3 Langkah Mudah, Tanpa Ribet
          </h3>
        </motion.div>

        <RevealOnScroll delay={0.15}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-14 sm:mb-16 relative">
            {/* Connecting dotted line between steps (visible on md+) — more visible */}
            <div className="hidden md:block absolute top-[52px] left-[calc(16.667%+24px)] right-[calc(16.667%+24px)] z-0">
              <div className="border-t-2 border-dashed border-vesta-emerald/30" />
            </div>

            {STEPS.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.15 }}
                className="group relative"
              >
                <div className="relative p-6 sm:p-7 rounded-2xl bg-white border border-vesta-sage/60 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden">
                  {/* Subtle background accent */}
                  <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-gradient-to-br from-vesta-sage/30 to-transparent transition-transform group-hover:scale-150 duration-500" />
                  
                  <div className="relative">
                    <div
                      className={`relative inline-flex items-center justify-center gap-1.5 h-12 w-12 rounded-2xl bg-gradient-to-br ${step.color} text-white text-lg font-bold mb-5 shadow-sm group-hover:shadow-md transition-shadow duration-300`}
                      style={{ animation: 'breathe 3s ease-in-out infinite' }}
                    >
                      <step.icon className="h-4 w-4 opacity-80" />
                      <span>{step.num}</span>
                    </div>
                    <h4 className="text-base sm:text-lg font-bold text-foreground mb-2">{step.title}</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                  </div>
                </div>
                {/* Connector arrow (not on last) */}
                {i < STEPS.length - 1 && (
                  <div className="hidden md:flex absolute top-1/2 -right-3 z-10 h-0.5 w-6 items-center">
                    <ArrowRight className="h-3.5 w-3.5 text-vesta-sage" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </RevealOnScroll>

        {/* CTA for suppliers - animated gradient border */}
        <RevealOnScroll delay={0.2}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="relative p-[2px] rounded-[26px] overflow-hidden">
              {/* Animated gradient border — smoother */}
              <div
                className="absolute inset-0 rounded-[26px]"
                style={{
                  background: 'linear-gradient(90deg, oklch(0.395 0.12 155), oklch(0.72 0.14 85), oklch(0.395 0.12 155), oklch(0.65 0.1 155))',
                  backgroundSize: '300% 100%',
                  animation: 'gradient-border 6s ease infinite',
                }}
              />
              {/* Inner card */}
              <div className="relative p-8 sm:p-10 lg:p-12 rounded-3xl bg-gradient-to-r from-vesta-emerald via-vesta-emerald to-vesta-emerald-dark text-white overflow-hidden">
                {/* Decorative elements */}
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-2xl" />
                <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-vesta-amber/10 rounded-full blur-2xl" />
                <div className="absolute top-0 left-1/3 w-px h-full bg-white/10" />
                <div className="absolute top-0 left-2/3 w-px h-full bg-white/10" />

                <div className="relative flex flex-col sm:flex-row items-center gap-6 sm:gap-8 text-center sm:text-left">
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-vesta-amber uppercase tracking-widest mb-2">Untuk Supplier</p>
                    <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-3 flex items-center justify-center sm:justify-start gap-2.5">
                      <Store className="h-6 w-6 sm:h-7 sm:w-7 text-vesta-amber" />
                      Anda Supplier Bahan Baku F&amp;B?
                    </h3>
                    <p className="text-white/75 text-sm sm:text-base max-w-lg leading-relaxed">
                      Daftarkan usaha Anda <span className="text-white font-semibold">GRATIS</span> dan jangkau ribuan pelaku usaha F&amp;B di Jabodetabek. 
                      Tingkatkan visibilitas dengan Iklan Sorot mulai{" "}
                      <span
                        className="text-vesta-amber font-bold text-lg"
                        style={{
                          textShadow: '0 0 16px oklch(0.72 0.14 85 / 0.6), 0 0 32px oklch(0.72 0.14 85 / 0.3)',
                        }}
                      >
                        Rp15.000/hari
                      </span>.
                    </p>
                  </div>
                  <div className="shrink-0 flex flex-col sm:flex-row gap-3">
                    <Button
                      size="lg"
                      className="bg-white text-vesta-emerald-dark font-semibold rounded-xl hover:bg-white/90 transition-all hover:shadow-lg hover:shadow-white/30 shadow-black/10 px-6 sm:px-8"
                      onClick={() => {
                        const savedId = localStorage.getItem("supplierId");
                        if (savedId) {
                          const name = localStorage.getItem("supplierName") || "";
                          useAppStore.getState().setSupplier(savedId, name);
                        } else {
                          useAppStore.getState().setView("supplier-login");
                        }
                      }}
                    >
                      Daftar Supplier Gratis
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                    <p className="text-[10px] sm:text-xs text-white/50 text-center sm:text-left">
                      Tanpa biaya pendaftaran
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </RevealOnScroll>
      </div>
    </section>
  );
}