"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Star, MapPin, Sparkles, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

interface HighlightProduct {
  id: string;
  productName: string;
  productDescription: string | null;
  productImage: string | null;
  supplierName: string | null;
  supplierCity: string | null;
  isVerified: boolean;
  isHalal: boolean;
  isBpom: boolean;
  price: number | null;
  unit: string | null;
  moq: number | null;
  productSlug: string;
}

interface HighlightAdsBannerProps {
  ads: HighlightProduct[];
  onProductClick?: (slug: string) => void;
}

const AUTO_ADVANCE_MS = 5000;

export function HighlightAdsBanner({ ads, onProductClick }: HighlightAdsBannerProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const progressRef = useRef<ReturnType<typeof requestAnimationFrame>>();
  const startTimeRef = useRef<number>(0);

  // Reset progress timer when slide changes
  const resetProgress = useCallback(() => {
    setProgress(0);
    startTimeRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (!api) return;
    const handleSelect = () => {
      const newIndex = api.selectedScrollSnap();
      setDirection(newIndex > current ? 1 : -1);
      setCurrent(newIndex);
      resetProgress();
    };
    handleSelect();
    api.on("select", handleSelect);
    return () => {
      api.off("select", handleSelect);
    };
  }, [api, current, resetProgress]);

  // Auto-advance with progress tracking
  useEffect(() => {
    if (!api || ads.length <= 1) return;

    // Progress bar animation
    const animate = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.min((elapsed / AUTO_ADVANCE_MS) * 100, 100);
      setProgress(pct);
      progressRef.current = requestAnimationFrame(animate);
    };

    if (!isHovering) {
      startTimeRef.current = Date.now();
      progressRef.current = requestAnimationFrame(animate);
    }

    const interval = setInterval(() => {
      if (!isHovering) {
        api.scrollNext();
      }
    }, AUTO_ADVANCE_MS);

    return () => {
      clearInterval(interval);
      if (progressRef.current) cancelAnimationFrame(progressRef.current);
    };
  }, [api, ads.length, isHovering]);

  if (ads.length === 0) return null;

  const formatPrice = (price: number | null) => {
    if (!price) return "Hubungi Supplier";
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <section id="iklan-sorot" className="py-16 sm:py-20 bg-gradient-to-b from-vesta-sage-light/50 to-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-center gap-3 mb-8 sm:mb-10">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-vesta-amber/15">
            <Sparkles className="h-5 w-5 text-vesta-amber" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                Iklan Sorot
              </h2>
              <Badge variant="secondary" className="bg-vesta-amber/15 text-vesta-amber-dark border-vesta-amber/30 text-[10px] font-semibold uppercase tracking-wider">
                Sponsored
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">
              Produk pilihan dari supplier terbaik di Jabodetabek
            </p>
          </div>
        </div>

        {/* Carousel wrapped in RevealOnScroll */}
        <RevealOnScroll>
          <div
            className="relative group"
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => {
              setIsHovering(false);
              // Resume progress from current position
              startTimeRef.current = Date.now() - (progress / 100) * AUTO_ADVANCE_MS;
            }}
          >
            <Carousel
              setApi={setApi}
              opts={{ loop: true, align: "center" }}
              className="w-full"
            >
              <CarouselContent className="-ml-4">
                {ads.map((ad, index) => (
                  <CarouselItem key={ad.id} className="pl-4 md:basis-[70%] lg:basis-[55%]">
                    <motion.div
                      initial={{ opacity: 0, x: direction * 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                      className="relative overflow-hidden rounded-2xl bg-white/80 backdrop-blur-xl border border-white/50 shadow-[0_8px_32px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.6)] hover:shadow-[0_16px_48px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.6)] hover:scale-[1.01] transition-all duration-500 ease-out"
                    >
                      {/* Gradient top bar */}
                      <div className="h-1.5 bg-gradient-to-r from-vesta-amber via-vesta-amber-dark to-vesta-amber" />

                      <div className="p-5 sm:p-6">
                        <div className="flex flex-col sm:flex-row gap-4 sm:gap-5">
                          {/* Product Image Placeholder - stacked on mobile */}
                          <div className="shrink-0 w-full sm:w-40 h-40 sm:h-40 rounded-xl bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 flex items-center justify-center overflow-hidden relative">
                            {/* Subtle dot pattern overlay */}
                            <div
                              className="absolute inset-0 opacity-[0.07]"
                              style={{
                                backgroundImage: "radial-gradient(circle, #d97706 1px, transparent 1px)",
                                backgroundSize: "12px 12px",
                              }}
                            />
                            <div className="text-center p-4 relative z-10">
                              <div className="h-16 w-16 mx-auto mb-2 rounded-xl bg-white/70 shadow-sm flex items-center justify-center group-hover:rotate-12 transition-transform duration-500">
                                <Star className="h-8 w-8 text-vesta-amber" />
                              </div>
                              <p className="text-[10px] text-vesta-amber-dark/70 font-medium">Produk Sorot</p>
                            </div>
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            {/* Supplier info */}
                            <div className="flex items-center gap-2 mb-2">
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                {ad.isVerified && (
                                  <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] py-0">
                                    Terverifikasi
                                  </Badge>
                                )}
                                {ad.supplierCity && (
                                  <span className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {ad.supplierCity}
                                  </span>
                                )}
                              </div>
                            </div>

                            <h3 className="text-base sm:text-lg font-bold text-foreground leading-snug mb-1.5 line-clamp-2">
                              {ad.productName}
                            </h3>

                            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                              {ad.productDescription}
                            </p>

                            {/* Badges */}
                            <div className="flex flex-wrap gap-1.5 mb-3">
                              {ad.isHalal && (
                                <Badge variant="outline" className="text-[10px] border-emerald-300 text-emerald-700 bg-emerald-50/50">
                                  Halal
                                </Badge>
                              )}
                              {ad.isBpom && (
                                <Badge variant="outline" className="text-[10px] border-blue-300 text-blue-700 bg-blue-50/50">
                                  BPOM
                                </Badge>
                              )}
                              {ad.moq && (
                                <Badge variant="outline" className="text-[10px]">
                                  MOQ: {ad.moq} {ad.unit || "unit"}
                                </Badge>
                              )}
                            </div>

                            {/* Price & CTA */}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                              <div>
                                <p className="text-xs text-muted-foreground">Mulai dari</p>
                                <p className="text-lg font-bold text-vesta-emerald">
                                  {formatPrice(ad.price)}
                                  {ad.unit && ad.price && (
                                    <span className="text-xs font-normal text-muted-foreground">/{ad.unit}</span>
                                  )}
                                </p>
                              </div>
                              <div className="flex flex-col gap-2 w-full sm:w-auto">
                                {onProductClick && ad.productSlug && (
                                  <button
                                    onClick={() => onProductClick(ad.productSlug)}
                                    className="inline-flex items-center justify-center gap-1 text-sm font-medium text-vesta-emerald hover:text-vesta-emerald-dark transition-colors group/link"
                                  >
                                    Lihat Detail
                                    <ArrowRight className="h-3.5 w-3.5 group-hover/link:translate-x-0.5 transition-transform duration-200" />
                                  </button>
                                )}
                                <Button
                                  size="sm"
                                  className="bg-[#25D366] hover:bg-[#1EB954] text-white font-medium rounded-lg transition-colors w-full sm:w-auto"
                                >
                                  <svg className="h-4 w-4 mr-1.5" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                  </svg>
                                  Hubungi WhatsApp
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>

            {/* Prev/Next Arrow Buttons - desktop only, appear on hover */}
            {ads.length > 1 && (
              <>
                <button
                  onClick={() => api?.scrollPrev()}
                  className="absolute left-1 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full bg-white/90 backdrop-blur-md shadow-lg border border-border/30 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-white hover:shadow-xl transition-all duration-200 opacity-0 group-hover:opacity-100 focus:opacity-100 pointer-events-none group-hover:pointer-events-auto focus:pointer-events-auto"
                  aria-label="Slide sebelumnya"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={() => api?.scrollNext()}
                  className="absolute right-1 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full bg-white/90 backdrop-blur-md shadow-lg border border-border/30 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-white hover:shadow-xl transition-all duration-200 opacity-0 group-hover:opacity-100 focus:opacity-100 pointer-events-none group-hover:pointer-events-auto focus:pointer-events-auto"
                  aria-label="Slide berikutnya"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            {/* Progress Bar */}
            {ads.length > 1 && (
              <div className="mt-4 h-1 w-full rounded-full bg-vesta-sage/30 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-vesta-amber to-vesta-amber-dark transition-none"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}

            {/* Navigation Dots */}
            <div className="flex items-center justify-center gap-1.5 mt-3">
              {ads.map((_, index) => (
                <button
                  key={index}
                  onClick={() => api?.scrollTo(index)}
                  className={`h-2 rounded-full transition-all duration-500 ease-out ${
                    index === current
                      ? "w-6 bg-vesta-amber"
                      : "w-2 bg-vesta-sage hover:bg-vesta-emerald/30"
                  }`}
                  aria-label={`Slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}