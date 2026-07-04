"use client";

import { useMemo } from "react";
import { Heart, MapPin, Trash2, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { motion, AnimatePresence } from "framer-motion";
import { useFavorites, type FavoriteItem } from "@/hooks/use-favorites";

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

function FavoriteProductCard({
  item,
  onClick,
  onRemove,
}: {
  item: FavoriteItem;
  onClick: (slug: string) => void;
  onRemove: (id: string) => void;
}) {
  const gradientClass =
    CATEGORY_GRADIENTS[item.category] ||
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
        {/* Gradient image area */}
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

          {/* Category badge */}
          <div className="absolute bottom-2 left-2">
            <Badge className="bg-white/90 backdrop-blur-sm text-[9px] font-medium text-vesta-emerald border-0 px-1.5 py-0">
              {item.category}
            </Badge>
          </div>

          {/* Remove heart button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove(item.id);
            }}
            className="absolute top-2 right-2 h-7 w-7 flex items-center justify-center rounded-full bg-white/90 backdrop-blur-sm text-red-500 hover:bg-red-50 transition-all duration-200 shadow-sm"
            aria-label="Hapus dari favorit"
          >
            <Heart className="h-3.5 w-3.5 fill-red-500" />
          </button>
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
          {item.city && (
            <div className="flex items-center gap-0.5 text-[11px] text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{item.city}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

interface FavoritesSectionProps {
  onProductClick: (slug: string) => void;
}

export function FavoritesSection({ onProductClick }: FavoritesSectionProps) {
  const { getFavorites, removeFavorite, clearFavorites, favoriteCount } =
    useFavorites();

  // Derive items reactively from favoriteCount
  const items = useMemo(() => getFavorites(), [favoriteCount, getFavorites]);

  // Don't render if no favorites — show empty state hint only if user has interacted before
  // Actually, per spec: return null if empty
  if (items.length === 0) return null;

  const handleRemove = (id: string) => {
    removeFavorite(id);
  };

  const handleClearAll = () => {
    clearFavorites();
  };

  return (
    <section id="favorites" className="py-12 sm:py-16 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center justify-between mb-6 sm:mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-red-50 flex items-center justify-center">
              <Heart className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                Produk Favorit
              </h2>
              <p className="text-sm text-muted-foreground hidden sm:block">
                Simpan produk yang Anda minati untuk dibandingkan nanti
              </p>
            </div>
            <Badge
              variant="secondary"
              className="ml-1 bg-vesta-emerald/10 text-vesta-emerald text-xs font-semibold"
            >
              {items.length}
            </Badge>
          </div>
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
            <AnimatePresence>
              {items.map((item) => (
                <FavoriteProductCard
                  key={item.id}
                  item={item}
                  onClick={onProductClick}
                  onRemove={handleRemove}
                />
              ))}
            </AnimatePresence>

            {/* "Hapus Semua" card at the end */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="shrink-0 w-[180px] sm:w-[200px] snap-start"
            >
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Card
                    className="h-full flex flex-col items-center justify-center border-dashed border-2 border-border hover:border-red-300 cursor-pointer bg-transparent hover:bg-red-50/30 transition-all group"
                  >
                    <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-2">
                      <div className="h-10 w-10 rounded-full bg-red-50 flex items-center justify-center group-hover:bg-red-100 transition-colors">
                        <Trash2 className="h-5 w-5 text-red-400 group-hover:text-red-500 transition-colors" />
                      </div>
                      <p className="text-sm font-medium text-muted-foreground group-hover:text-red-500 transition-colors">
                        Hapus Semua
                      </p>
                      <p className="text-[11px] text-muted-foreground/70">
                        {items.length} produk
                      </p>
                    </CardContent>
                  </Card>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Hapus Semua Favorit?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Tindakan ini akan menghapus semua {items.length} produk
                      favorit Anda. Anda tidak dapat membatalkan tindakan ini.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Batal</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleClearAll}
                      className="bg-red-500 hover:bg-red-600 text-white"
                    >
                      Hapus Semua
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}