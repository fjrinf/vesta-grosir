"use client";

import { Star, MapPin, Quote } from "lucide-react";
import { motion } from "framer-motion";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const TESTIMONIALS = [
  {
    name: "Budi Santoso",
    role: "Pemilik Bakmi Gang Kelinci",
    city: "Jakarta Selatan",
    quote:
      "Sejak pakai VestaGrosir, saya bisa bandingkan harga tepung dari 3 supplier sekaligus. Hemat waktu dan biaya logistik karena supplier sudah di area Jabodetabek.",
    avatar: "B",
    rating: 5,
  },
  {
    name: "Siti Rahayu",
    role: "Owner SR Catering",
    city: "Bekasi",
    quote:
      "Dulu susah cari supplier bumbu yang konsisten. Di VestaGrosir semua info lengkap — dari MOQ sampai sertifikasi halal. Langsung WhatsApp, done!",
    avatar: "S",
    rating: 5,
  },
  {
    name: "Ahmad Fauzi",
    role: "Manager Procurement, Restoran Cepat Saji",
    city: "Tangerang",
    quote:
      "Kami butuh daging dan seafood dalam jumlah besar. VestaGrosir membantu kami menemukan supplier dengan harga grosir terbaik tanpa komisi tambahan.",
    avatar: "A",
    rating: 5,
  },
  {
    name: "Linda Wijaya",
    role: "Pemilik Toko Kue Lindasari",
    city: "Depok",
    quote:
      "Fitur Iklan Sorot sangat membantu produk saya lebih dilihat. Dalam seminggu, permintaan WhatsApp naik 3x lipat. Sangat recommended!",
    avatar: "L",
    rating: 4,
  },
];

const AVATAR_COLORS = [
  "bg-vesta-emerald",
  "bg-vesta-amber",
  "bg-emerald-600",
  "bg-amber-600",
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < rating
              ? "fill-vesta-amber text-vesta-amber"
              : "text-gray-200"
          }`}
        />
      ))}
    </div>
  );
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
};

export function TestimonialsSection() {
  return (
    <section id="testimoni" className="py-16 sm:py-20 lg:py-24 bg-vesta-sage-light/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-12 lg:mb-16"
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-vesta-amber/10 text-vesta-amber-dark text-xs font-semibold tracking-wide uppercase mb-4">
            <Star className="h-3.5 w-3.5" />
            Testimoni
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
            Testimoni Pelaku Usaha F&amp;B
          </h2>
          <p className="mt-3 text-muted-foreground text-base sm:text-lg">
            Apa kata mereka yang sudah menggunakan VestaGrosir
          </p>
        </motion.div>

        {/* Testimonials Grid / Carousel */}
        <RevealOnScroll delay={0.1}>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
          >
            {TESTIMONIALS.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                variants={cardVariants}
                className={`${
                  index >= 3 ? "md:col-span-1 lg:col-span-1" : ""
                }`}
              >
                <div className="relative h-full bg-white rounded-2xl border border-border/60 p-6 sm:p-7 transition-shadow duration-300 hover:shadow-lg group flex flex-col">
                  {/* Quote decoration */}
                  <Quote className="h-8 w-8 text-vesta-sage/40 mb-3 shrink-0" />

                  {/* Quote text */}
                  <blockquote className="text-sm sm:text-base text-foreground/80 leading-relaxed italic flex-1 mb-5">
                    &ldquo;{testimonial.quote}&rdquo;
                  </blockquote>

                  {/* Rating */}
                  <div className="mb-4">
                    <StarRating rating={testimonial.rating} />
                  </div>

                  {/* Author info */}
                  <div className="flex items-center gap-3 pt-4 border-t border-border/40">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full text-white font-bold text-sm shrink-0 ${
                        AVATAR_COLORS[index % AVATAR_COLORS.length]
                      }`}
                    >
                      {testimonial.avatar}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {testimonial.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {testimonial.role}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground/70 mt-0.5">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {testimonial.city}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </RevealOnScroll>

        {/* Mobile scroll hint - hidden on md+ */}
        <div className="md:hidden mt-6 text-center">
          <p className="text-xs text-muted-foreground/50">
            Geser ke kanan untuk melihat lebih banyak testimoni
          </p>
        </div>
      </div>
    </section>
  );
}