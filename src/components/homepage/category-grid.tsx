"use client";

import {
  Wheat, Candy, Droplets, Flame, Milk, Egg, Beef,
  Fish, Leaf, Cherry, Package, FlaskConical, type LucideIcon
} from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const ICON_MAP: Record<string, LucideIcon> = {
  Wheat, Candy, Droplets, Flame, Milk, Egg, Beef,
  Fish, Leaf, Cherry, Package, FlaskConical,
};

const CATEGORY_ACCENTS = [
  { accent: "bg-amber-400",        iconBg: "bg-amber-50",       badge: "bg-amber-100 text-amber-700",  cardBg: "bg-white" },
  { accent: "bg-orange-400",       iconBg: "bg-orange-50",      badge: "bg-orange-100 text-orange-700", cardBg: "bg-white" },
  { accent: "bg-yellow-400",       iconBg: "bg-yellow-50",      badge: "bg-yellow-100 text-yellow-700", cardBg: "bg-white" },
  { accent: "bg-red-400",          iconBg: "bg-red-50",         badge: "bg-red-100 text-red-700",       cardBg: "bg-white" },
  { accent: "bg-sky-400",          iconBg: "bg-sky-50",         badge: "bg-sky-100 text-sky-700",       cardBg: "bg-white" },
  { accent: "bg-amber-500",        iconBg: "bg-amber-100",      badge: "bg-amber-100 text-amber-700",  cardBg: "bg-white" },
  { accent: "bg-rose-400",         iconBg: "bg-rose-50",        badge: "bg-rose-100 text-rose-700",     cardBg: "bg-white" },
  { accent: "bg-cyan-400",         iconBg: "bg-cyan-50",        badge: "bg-cyan-100 text-cyan-700",     cardBg: "bg-white" },
  { accent: "bg-emerald-400",      iconBg: "bg-emerald-50",     badge: "bg-emerald-100 text-emerald-700", cardBg: "bg-white" },
  { accent: "bg-pink-400",         iconBg: "bg-pink-50",        badge: "bg-pink-100 text-pink-700",     cardBg: "bg-white" },
  { accent: "bg-slate-400",        iconBg: "bg-slate-50",       badge: "bg-slate-100 text-slate-600",   cardBg: "bg-white" },
  { accent: "bg-violet-400",       iconBg: "bg-violet-50",      badge: "bg-violet-100 text-violet-700", cardBg: "bg-white" },
] as const;

// Icon background opacity levels — cycle through 3 tiers for visual variety
const ICON_OPACITY = [60, 50, 70, 60, 50, 70, 60, 50, 70, 60, 50, 70] as const;

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  description: string | null;
  productCount?: number;
}

interface CategoryGridProps {
  categories: Category[];
  onCategoryClick?: (slug: string) => void;
}

export function CategoryGrid({ categories, onCategoryClick }: CategoryGridProps) {
  return (
    <section id="kategori" className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll>
          {/* Section Header */}
          <div className="text-center mb-10 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight mb-3">
              Jelajahi Kategori
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Temukan bahan baku berdasarkan kategori yang kamu butuhkan untuk bisnis F&B-mu
            </p>
          </div>
        </RevealOnScroll>

        {/* Category Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {categories.map((category, index) => {
            const IconComponent = ICON_MAP[category.icon || "Package"] || Package;
            const accent = CATEGORY_ACCENTS[index % CATEGORY_ACCENTS.length];
            const iconOpacity = ICON_OPACITY[index % ICON_OPACITY.length];
            const isEmpty = (category.productCount ?? 0) === 0;

            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.04 }}
                whileHover={{ scale: 1.04 }}
              >
                <Link
                  href="#search"
                  onClick={(e) => {
                    if (onCategoryClick && !isEmpty) {
                      e.preventDefault();
                      onCategoryClick(category.slug);
                    }
                  }}
                  className={`group relative flex flex-col items-center gap-2.5 p-4 sm:p-5 rounded-xl border border-gray-100 bg-white transition-all duration-300 hover:shadow-lg hover:shadow-black/5 hover:translate-y-[-2px] ${isEmpty ? "opacity-50 grayscale-[20%] pointer-events-none" : ""} active:scale-[0.97] sm:active:scale-100`}
                >
                  {/* Top accent stripe — widens on hover */}
                  <div className={`absolute inset-x-0 top-0 h-[3px] rounded-t-xl transition-all duration-300 group-hover:h-[4px] group-hover:inset-x-[-2px] ${accent.accent}`} />

                  {/* Icon with per-category background shade — rotates on hover */}
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-lg ${accent.iconBg} shadow-sm group-hover:shadow-md transition-all duration-300 group-hover:rotate-3`}
                    style={{ backgroundColor: `color-mix(in oklch, currentColor ${iconOpacity}%, white)` }}
                  >
                    <IconComponent className="h-5 w-5 text-foreground/80 group-hover:text-foreground transition-colors duration-300" />
                  </div>

                  <div className="text-center">
                    <h3 className="text-xs sm:text-sm font-semibold leading-tight text-foreground">
                      {category.name}
                    </h3>

                    {isEmpty ? (
                      <span className="inline-block mt-1.5 text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 tracking-wide">
                        Segera Hadir
                      </span>
                    ) : category.productCount !== undefined ? (
                      <span className={`inline-block mt-1.5 text-[10px] font-medium px-2 py-0.5 rounded-full ${accent.badge}`}>
                        {category.productCount} produk
                      </span>
                    ) : null}
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}