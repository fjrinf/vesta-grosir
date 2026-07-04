"use client";

import {
  Trophy,
  Search,
  Database,
  MapPin,
  Globe,
  Handshake,
  Tag,
  AlertTriangle,
  ShieldCheck,
  DollarSign,
  Heart,
  X,
  Check,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const COMPARISONS = [
  {
    old: {
      icon: Search,
      text: "Tanya-tanya sesama pengusaha",
    },
    new: {
      icon: Database,
      text: "Database 26+ produk terverifikasi",
    },
  },
  {
    old: {
      icon: MapPin,
      text: "Datang langsung ke pasar",
    },
    new: {
      icon: Globe,
      text: "Lihat produk & harga dari mana saja",
    },
  },
  {
    old: {
      icon: Handshake,
      text: "Negosiasi harga manual",
    },
    new: {
      icon: Tag,
      text: "Harga transparan, langsung dari supplier",
    },
  },
  {
    old: {
      icon: AlertTriangle,
      text: "Risiko supplier abal-abal",
    },
    new: {
      icon: ShieldCheck,
      text: "Supplier terverifikasi + badge Halal/BPOM",
    },
  },
  {
    old: {
      icon: DollarSign,
      text: "Komisi marketplace 5-15%",
    },
    new: {
      icon: Heart,
      text: "0% komisi, gratis selamanya",
    },
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const rowVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
  },
};

export function ComparisonSection() {
  const handleScrollToSearch = () => {
    document.getElementById("search")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="keunggulan" className="py-16 sm:py-20 lg:py-24 bg-gray-50/80">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-12 lg:mb-16"
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-vesta-amber/10 text-vesta-amber-dark text-xs font-semibold tracking-wide uppercase mb-4">
            <Trophy className="h-3.5 w-3.5" />
            Keunggulan
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
            Mengapa Memilih VestaGrosir?
          </h2>
          <p className="mt-3 text-muted-foreground text-base sm:text-lg">
            Bandingkan cara lama mencari supplier dengan VestaGrosir
          </p>
        </motion.div>

        {/* Comparison Card */}
        <RevealOnScroll delay={0.1}>
          <div className="rounded-2xl border border-border/60 bg-white shadow-sm overflow-hidden">
            {/* Header Row */}
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="bg-red-50/80 border-b md:border-b-0 md:border-r border-red-100/60 px-5 sm:px-7 py-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-100/80">
                    <X className="h-4 w-4 text-red-500" />
                  </div>
                  <span className="font-semibold text-red-700 text-sm sm:text-base">
                    Cara Lama
                  </span>
                </div>
              </div>
              <div className="bg-emerald-50/80 px-5 sm:px-7 py-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100/80">
                    <Check className="h-4 w-4 text-emerald-600" />
                  </div>
                  <span className="font-semibold text-emerald-700 text-sm sm:text-base">
                    VestaGrosir
                  </span>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-border/40" />

            {/* Comparison Rows */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
            >
              {COMPARISONS.map((item, index) => (
                <motion.div
                  key={index}
                  variants={rowVariants}
                >
                  {/* Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2">
                    {/* Left - Traditional (muted) */}
                    <div className={`px-5 sm:px-7 py-4 sm:py-5 flex items-start gap-3.5 ${index < COMPARISONS.length - 1 ? "border-b md:border-b-0 md:border-r border-border/30" : "md:border-r border-border/30"}`}>
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-400 mt-0.5">
                        <item.old.icon className="h-4 w-4" />
                      </div>
                      <p className="text-sm text-muted-foreground/80 leading-relaxed pt-1.5">
                        {item.old.text}
                      </p>
                    </div>

                    {/* Right - VestaGrosir (vibrant) */}
                    <div className={`px-5 sm:px-7 py-4 sm:py-5 flex items-start gap-3.5 ${index < COMPARISONS.length - 1 ? "border-b border-border/30" : ""} bg-emerald-50/20`}>
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-vesta-emerald/10 text-vesta-emerald mt-0.5">
                        <item.new.icon className="h-4 w-4" />
                      </div>
                      <p className="text-sm text-foreground font-medium leading-relaxed pt-1.5">
                        {item.new.text}
                      </p>
                    </div>
                  </div>
                  {index < COMPARISONS.length - 1 && (
                    <div className="h-px bg-border/20 md:hidden" />
                  )}
                </motion.div>
              ))}
            </motion.div>
          </div>
        </RevealOnScroll>

        {/* CTA */}
        <RevealOnScroll delay={0.3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mt-10 sm:mt-12"
          >
            <Button
              size="lg"
              className="bg-vesta-emerald hover:bg-vesta-emerald-dark text-white font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-vesta-emerald/20 px-8"
              onClick={handleScrollToSearch}
            >
              Mulai Cari Sekarang
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </motion.div>
        </RevealOnScroll>
      </div>
    </section>
  );
}