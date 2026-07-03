"use client";

import { Clock, MapPin, ArrowRight, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { useRecentlyViewed, type RecentlyViewedItem } from "@/hooks/use-recently-viewed";

function formatPrice(price: number | null): string | null {
  if (!price) return null;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

const CATEGORY_GRADIENTS: Record<string, string> = {
  "Bahan Tepung": "from-amber-100 via-amber-50 to-orange-50",
  "Gula & Pemanis": "from-pink-100 via-rose-50 to-pink-50",
  "Minyak & Lemak": "from-yellow-100 via-yellow-50 to-amber-50",
  "Bumbu & Rempah": "from-red-100 via-red-50 to-orange-50",
  "Susu & Turunannya": "from-sky-100 via-blue-50 to-cyan-50",
  "Telur & Olahan": "from-amber-100 via-yellow-50 to-orange-50",
  "Daging & Unggas": "from-rose-100 via-pink-50 to-red-50",
  Seafood: "from-cyan-100 via-teal-50 to-sky-50",
  "Sayuran Segar": "from-emerald-100 via-green-50 to-lime-50",
  "Buah & Olahan": "from-purple-100 via-fuchsia-50 to-pink-50",
  "Pengemas & Kemasan": "from-slate-100 via-gray-50 to-zinc-50",
  "Bahan Tambahan": "from-violet-100 via-purple-50 to-indigo-50",
};

function RecentProductCard({
  item,
  onClick,
}: {
  item: RecentlyViewedItem;
  onClick: (slug: string) => void;
}) {
  const gradientClass =
    CATEGORY_GRADIENTS[item.categoryName] ||
    "from-gray-100 via-gray-50 to-slate-50";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.25 }}
      className="shrink-0 w-[180px] sm:w-[200px] snap-start"
    >
      <Card
        className="group overflow-hidden h-full hover:shadow-lg transition-all duration-300 border-border/80 hover:border-vesta-emerald/40 cursor-pointer"
        onClick={() => onClick(item.slug)}
      >
        {/* Compact gradient image area */}
        <div
          className={`relative h-24 bg-gradient-to-br ${gradientClass} flex items-center justify-center overflow-hidden`}
        >
          <div className="text-center text-foreground/25">
            <div className="h-10 w-10 mx-auto rounded-xl bg-white/60 backdrop-blur-sm flex items-center justify-center shadow-sm">
              <span className="text-lg font-bold text-foreground/25">
                {item.name.charAt(0)}
              </span>
            </div>
          </div>
          {/* Category badge overlay */}
          <div className="absolute bottom-2 left-2">
            <Badge className="bg-white/90 backdrop-blur-sm text-[9px] font-medium text-vesta-emerald border-0 px-1.5 py-0">
              {item.categoryName}
            </Badge>
          </div>
        </div>

        <CardContent className="p-3 space-y-1.5">
          {/* Product Name */}
          <h4 className="text-sm font-semibold text-foreground leading-snug line-clamp-1 group-hover:text-vesta-emerald transition-colors">
            {item.name}
          </h4>

          {/* Price */}
          {item.price ? (
            <p className="text-sm font-bold text-vesta-emerald">
              {formatPrice(item.price)}
              {item.unit && (
                <span className="text-[10px] font-normal text-muted-foreground">
                  /{item.unit}
                </span>
              )}
            </p>
          ) : (
            <p className="text-xs font-semibold text-vesta-emerald">
              Hubungi Supplier
            </p>
          )}

          {/* City */}
          {item.cityName && (
            <div className="flex items-center gap-0.5 text-[11px] text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{item.cityName}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

interface RecentlyViewedSectionProps {
  onProductClick: (slug: string) => void;
}

export function RecentlyViewedSection({ onProductClick }: RecentlyViewedSectionProps) {
  const { getRecent } = useRecentlyViewed();
  const items = getRecent();

  // Don't render the section if no items
  if (items.length === 0) return null;

  return (
    <section id="recently-viewed" className="py-12 sm:py-16 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center justify-between mb-6 sm:mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-vesta-emerald/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-vesta-emerald" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                Produk Terakhir Dilihat
              </h2>
              <p className="text-sm text-muted-foreground hidden sm:block">
                Barang yang Anda lihat baru-baru ini
              </p>
            </div>
          </div>

          <button
            onClick={() =>
              document
                .getElementById("search")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="inline-flex items-center gap-1.5 text-sm font-medium text-vesta-emerald hover:text-vesta-emerald-dark transition-colors group"
          >
            <Package className="h-4 w-4" />
            <span className="hidden sm:inline">Cari Lagi</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </motion.div>

        {/* Horizontal Scrollable Row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <div
            className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory scroll-smooth
              scrollbar-thin scrollbar-thumb-vesta-emerald/20 scrollbar-track-transparent
              [&::-webkit-scrollbar]:hidden
              [scrollbar-width:thin]
              [scrollbar-color:theme(colors.vesta-emerald/20)_transparent]
              sm:[&::-webkit-scrollbar]:h-1.5
              sm:[&::-webkit-scrollbar-track]:bg-transparent
              sm:[&::-webkit-scrollbar-thumb]:rounded-full
              sm:[&::-webkit-scrollbar-thumb]:bg-vesta-emerald/20
              sm:[&::-webkit-scrollbar-thumb:hover]:bg-vesta-emerald/40"
          >
            {items.map((item) => (
              <RecentProductCard
                key={`${item.id}-${item.viewedAt}`}
                item={item}
                onClick={onProductClick}
              />
            ))}

            {/* "Lihat Semua" card at the end */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="shrink-0 w-[180px] sm:w-[200px] snap-start"
            >
              <Card
                className="h-full flex flex-col items-center justify-center border-dashed border-2 border-border hover:border-vesta-emerald/40 cursor-pointer bg-transparent hover:bg-muted/30 transition-all group"
                onClick={() =>
                  document
                    .getElementById("search")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-vesta-emerald/10 flex items-center justify-center group-hover:bg-vesta-emerald/20 transition-colors">
                    <Package className="h-5 w-5 text-vesta-emerald" />
                  </div>
                  <p className="text-sm font-medium text-muted-foreground group-hover:text-vesta-emerald transition-colors">
                    Lihat Semua
                  </p>
                  <p className="text-[11px] text-muted-foreground/70">
                    Jelajahi katalog
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
