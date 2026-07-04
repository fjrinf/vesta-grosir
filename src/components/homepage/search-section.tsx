"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Search, SlidersHorizontal, X, MapPin, Eye, Loader2, ChevronDown, FileSearch, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { useFavorites } from "@/hooks/use-favorites";

const JABODETABEK_CITIES = ["Jakarta", "Bogor", "Depok", "Tangerang", "Bekasi"];

const CATEGORY_GRADIENTS: Record<string, string> = {
  "Bahan Tepung": "from-amber-100 via-amber-50 to-orange-50",
  "Gula & Pemanis": "from-pink-100 via-rose-50 to-pink-50",
  "Minyak & Lemak": "from-yellow-100 via-yellow-50 to-amber-50",
  "Bumbu & Rempah": "from-red-100 via-red-50 to-orange-50",
  "Susu & Turunannya": "from-sky-100 via-blue-50 to-cyan-50",
  "Telur & Olahan": "from-amber-100 via-yellow-50 to-orange-50",
  "Daging & Unggas": "from-rose-100 via-pink-50 to-red-50",
  "Seafood": "from-cyan-100 via-teal-50 to-sky-50",
  "Sayuran Segar": "from-emerald-100 via-green-50 to-lime-50",
  "Buah & Olahan": "from-purple-100 via-fuchsia-50 to-pink-50",
  "Pengemas & Kemasan": "from-slate-100 via-gray-50 to-zinc-50",
  "Bahan Tambahan": "from-violet-100 via-purple-50 to-indigo-50",
};

const SORT_LABELS: Record<string, string> = {
  newest: "Terbaru",
  price_asc: "Harga Terendah",
  price_desc: "Harga Tertinggi",
  popular: "Terpopuler",
};

const LIMIT = 12;

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  moq: number | null;
  price: number | null;
  unit: string | null;
  isHalal: boolean;
  isBpom: boolean;
  city: string | null;
  category: { name: string };
  supplier: { companyName: string | null; city: string | null; isVerified: boolean; phone: string | null };
  views: number;
}

interface SearchSectionProps {
  categories: Category[];
  initialProducts: Product[];
  totalProducts: number;
  onProductClick: (slug: string) => void;
  initialCategorySlug?: string;
}

export function SearchSection({ categories, initialProducts, totalProducts, onProductClick, initialCategorySlug }: SearchSectionProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [total, setTotal] = useState(totalProducts);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedCity, setSelectedCity] = useState<string>("all");
  const [halalOnly, setHalalOnly] = useState(false);
  const [bpomOnly, setBpomOnly] = useState(false);
  const [sortBy, setSortBy] = useState<string>("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Sync external category slug changes
  useEffect(() => {
    if (initialCategorySlug && initialCategorySlug !== "all") {
      setSelectedCategory(initialCategorySlug);
    }
  }, [initialCategorySlug]);

  const fetchProducts = useCallback(async (pageNum: number, signal?: AbortSignal) => {
    const isFirstPage = pageNum === 1;
    if (isFirstPage) setLoading(true);
    else setLoadingMore(true);

    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set("q", searchQuery);
      if (selectedCategory !== "all") params.set("category", selectedCategory);
      if (selectedCity !== "all") params.set("city", selectedCity);
      if (halalOnly) params.set("halal", "true");
      if (bpomOnly) params.set("bpom", "true");
      params.set("sort", sortBy);
      params.set("page", String(pageNum));
      params.set("limit", String(LIMIT));

      const res = await fetch(`/api/products?${params.toString()}`, { signal });
      if (res.ok) {
        const data = await res.json();
        if (isFirstPage) {
          setProducts(data.products);
        } else {
          setProducts((prev) => [...prev, ...data.products]);
        }
        setTotal(data.total);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
    } finally {
      if (isFirstPage) setLoading(false);
      else setLoadingMore(false);
    }
  }, [searchQuery, selectedCategory, selectedCity, halalOnly, bpomOnly, sortBy]);

  // Reset page and fetch when filters change
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      setPage(1);
      fetchProducts(1, controller.signal);
    }, 300);
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [fetchProducts]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchProducts(nextPage);
  };

  const hasMore = products.length < total;

  const activeFilterCount = [
    selectedCategory !== "all",
    selectedCity !== "all",
    halalOnly,
    bpomOnly,
    sortBy !== "newest",
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedCity("all");
    setHalalOnly(false);
    setBpomOnly(false);
    setSortBy("newest");
  };

  const formatPrice = (price: number | null) => {
    if (!price) return null;
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Category Filter */}
      <div>
        <h4 className="text-sm font-semibold text-foreground mb-3">Kategori</h4>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Semua Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kategori</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* City Filter */}
      <div>
        <h4 className="text-sm font-semibold text-foreground mb-3">Lokasi</h4>
        <Select value={selectedCity} onValueChange={setSelectedCity}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Semua Lokasi" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Lokasi</SelectItem>
            {JABODETABEK_CITIES.map((city) => (
              <SelectItem key={city} value={city}>{city}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Certification Filters */}
      <div>
        <h4 className="text-sm font-semibold text-foreground mb-3">Sertifikasi</h4>
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer group">
            <Checkbox
              checked={halalOnly}
              onCheckedChange={(checked) => setHalalOnly(checked === true)}
              className="data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600"
            />
            <div>
              <span className="text-sm text-foreground group-hover:text-vesta-emerald transition-colors">Halal Certified</span>
              <p className="text-xs text-muted-foreground">Produk bersertifikat halal</p>
            </div>
          </label>
          <label className="flex items-center gap-3 cursor-pointer group">
            <Checkbox
              checked={bpomOnly}
              onCheckedChange={(checked) => setBpomOnly(checked === true)}
              className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
            />
            <div>
              <span className="text-sm text-foreground group-hover:text-vesta-emerald transition-colors">Sertifikasi BPOM</span>
              <p className="text-xs text-muted-foreground">Terdaftar di BPOM RI</p>
            </div>
          </label>
        </div>
      </div>

      {/* Sort */}
      <div>
        <h4 className="text-sm font-semibold text-foreground mb-3">Urutkan</h4>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Terbaru</SelectItem>
            <SelectItem value="price_asc">Harga Terendah</SelectItem>
            <SelectItem value="price_desc">Harga Tertinggi</SelectItem>
            <SelectItem value="popular">Terpopuler</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Clear Filters */}
      {activeFilterCount > 0 && (
        <Button variant="ghost" size="sm" onClick={clearFilters} className="w-full text-muted-foreground hover:text-destructive">
          <X className="h-4 w-4 mr-1.5" />
          Hapus Semua Filter ({activeFilterCount})
        </Button>
      )}
    </div>
  );

  return (
    <RevealOnScroll>
      <section id="search" className="py-16 sm:py-20 relative">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
          backgroundSize: '24px 24px',
        }} />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
          {/* Section Header */}
          <div className="text-center mb-8 sm:mb-10">
            {/* Decorative divider */}
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="h-px w-8 bg-vesta-emerald/40" />
              <div className="h-1.5 w-1.5 rounded-full bg-vesta-emerald/60" />
              <div className="h-px w-16 bg-gradient-to-r from-vesta-emerald/60 to-vesta-emerald/20" />
              <div className="h-1.5 w-1.5 rounded-full bg-vesta-emerald/40" />
              <div className="h-px w-8 bg-vesta-emerald/20" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight mb-3">
              Cari Bahan Baku
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Temukan produk yang tepat untuk kebutuhan bisnis F&B-mu dari supplier terpercaya
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-3xl mx-auto mb-8">
            <div className="relative flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Cari nama produk, bahan baku..."
                  className="pl-10 h-11 bg-white"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Desktop Filter Button */}
              <Button
                variant="outline"
                className="h-11 relative hidden sm:flex"
                onClick={() => setFiltersOpen(true)}
              >
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                Filter
                {activeFilterCount > 0 && (
                  <span className="ml-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-vesta-emerald text-white text-[10px] font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </Button>

              {/* Mobile Filter Button */}
              <Button
                variant="outline"
                size="sm"
                className="h-11 px-3 relative sm:hidden gap-1.5"
                onClick={() => setFiltersOpen(true)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span className="text-xs font-medium">Filter</span>
                {activeFilterCount > 0 && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-vesta-emerald text-white text-[10px] font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </Button>

              {/* Single Filter Sheet (controlled, no SheetTrigger needed) */}
              <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                <SheetContent side="right" className="w-[340px] overflow-y-auto">
                  <SheetTitle className="text-lg font-bold mb-6">Filter Pencarian</SheetTitle>
                  <FilterContent />
                </SheetContent>
              </Sheet>
            </div>

            {/* Active Filters */}
            <AnimatePresence>
              {activeFilterCount > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex flex-wrap items-center gap-1.5 mt-3"
                >
                  {selectedCategory !== "all" && (
                    <Badge variant="secondary" className="gap-1 pr-1">
                      {categories.find(c => c.slug === selectedCategory)?.name || selectedCategory}
                      <button onClick={() => setSelectedCategory("all")} className="ml-0.5 rounded-full p-0.5 hover:bg-muted-foreground/10">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {selectedCity !== "all" && (
                    <Badge variant="secondary" className="gap-1 pr-1">
                      <MapPin className="h-3 w-3" />
                      {selectedCity}
                      <button onClick={() => setSelectedCity("all")} className="ml-0.5 rounded-full p-0.5 hover:bg-muted-foreground/10">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {halalOnly && (
                    <Badge variant="secondary" className="gap-1 pr-1 bg-emerald-50 text-emerald-700 border-emerald-200">
                      Halal
                      <button onClick={() => setHalalOnly(false)} className="ml-0.5 rounded-full p-0.5 hover:bg-emerald-100">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {bpomOnly && (
                    <Badge variant="secondary" className="gap-1 pr-1 bg-blue-50 text-blue-700 border-blue-200">
                      BPOM
                      <button onClick={() => setBpomOnly(false)} className="ml-0.5 rounded-full p-0.5 hover:bg-blue-100">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {sortBy !== "newest" && (
                    <Badge variant="secondary" className="gap-1 pr-1 bg-violet-50 text-violet-700 border-violet-200">
                      Urutkan: {SORT_LABELS[sortBy] || sortBy}
                      <button onClick={() => setSortBy("newest")} className="ml-0.5 rounded-full p-0.5 hover:bg-violet-100">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Results count & Sort */}
          <div className="flex items-center justify-between mb-5">
            <p className="text-sm text-muted-foreground">
              Menampilkan <span className="font-semibold text-foreground">{products.length}</span> dari <span className="font-semibold text-foreground">{total}</span> produk
            </p>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px] h-11 text-xs rounded-lg border-border/80">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Terbaru</SelectItem>
                <SelectItem value="price_asc">Harga Terendah</SelectItem>
                <SelectItem value="price_desc">Harga Tertinggi</SelectItem>
                <SelectItem value="popular">Terpopuler</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            <AnimatePresence mode="popLayout">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <Card key={`skeleton-${i}`} className="overflow-hidden">
                      <Skeleton className="h-40 w-full" />
                      <CardContent className="p-4 space-y-3">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                        <Skeleton className="h-8 w-full" />
                      </CardContent>
                    </Card>
                  ))
                : products.map((product, index) => {
                    const gradientClass = CATEGORY_GRADIENTS[product.category.name] || "from-gray-100 via-gray-50 to-slate-50";
                    return (
                      <motion.div
                        key={product.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.3) }}
                      >
                        <Card
                          className="group relative overflow-hidden hover:shadow-lg transition-all duration-300 border-border/80 hover:border-vesta-emerald/40 hover:border-l-2 hover:border-l-vesta-emerald hover:-translate-y-0.5 cursor-pointer"
                          onClick={() => onProductClick(product.slug)}
                        >
                          {/* Shimmer/shine effect on hover */}
                          <div className="absolute inset-0 z-10 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out" />
                          </div>

                          {/* Favorite heart button */}
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite({
                                id: product.id,
                                name: product.name,
                                slug: product.slug,
                                price: product.price || 0,
                                unit: product.unit || "",
                                city: product.city || "",
                                category: product.category.name,
                                addedAt: 0,
                              });
                            }}
                            whileTap={{ scale: 1.3 }}
                            className={`absolute top-2.5 left-2.5 z-20 h-8 w-8 flex items-center justify-center rounded-full backdrop-blur-sm transition-all duration-200 shadow-sm ${
                              isFavorite(product.id)
                                ? "bg-red-50 text-red-500"
                                : "bg-white/90 text-gray-400 hover:text-red-400"
                            }`}
                            aria-label={isFavorite(product.id) ? "Hapus dari favorit" : "Tambah ke favorit"}
                          >
                            <Heart className={`h-4 w-4 ${isFavorite(product.id) ? "fill-red-500" : ""}`} />
                          </motion.button>

                          {/* Image placeholder with category-specific gradient */}
                          <div className={`relative h-44 bg-gradient-to-br ${gradientClass} flex items-center justify-center overflow-hidden`}>
                            <div className="text-center text-foreground/30 group-hover:scale-105 transition-transform duration-500">
                              <div className="h-14 w-14 mx-auto mb-2 rounded-2xl bg-white/60 backdrop-blur-sm flex items-center justify-center shadow-sm">
                                <span className="text-2xl font-bold text-foreground/30">
                                  {product.name.charAt(0)}
                                </span>
                              </div>
                              <p className="text-[10px] font-medium tracking-wide uppercase text-foreground/30">{product.category.name}</p>
                            </div>
                            {/* Verified overlay */}
                            {product.supplier.isVerified && (
                              <div className="absolute top-2.5 right-2.5">
                                <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-[9px] font-medium text-emerald-700">
                                  <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.15.1.31.24.459.374a3.066 3.066 0 010 4.691c-.15.134-.31.274-.459.374a3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 01-4.691 0 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 01-.459-.374 3.066 3.066 0 010-4.691c.15-.1.31-.274.459-.374a3.066 3.066 0 012.812-2.812 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723z" clipRule="evenodd" /><path fillRule="evenodd" d="M8.5 11.5a.5.5 0 00.708 0l3-3a.5.5 0 00-.708-.708L9.5 10.293V4.5a.5.5 0 00-1 0v5.793l-2-2a.5.5 0 00-.708.708l3 3z" clipRule="evenodd" /></svg>
                                  Terverifikasi
                                </div>
                              </div>
                            )}
                            {/* Badges overlay */}
                            <div className="absolute bottom-2.5 left-2.5 flex flex-wrap gap-1">
                              {product.isHalal && (
                                <Badge className="bg-emerald-600/90 backdrop-blur-sm text-white text-[9px] py-0 px-1.5 border-0">Halal</Badge>
                              )}
                              {product.isBpom && (
                                <Badge className="bg-blue-600/90 backdrop-blur-sm text-white text-[9px] py-0 px-1.5 border-0">BPOM</Badge>
                              )}
                            </div>
                          </div>

                          <CardContent className="p-4">
                            {/* Supplier */}
                            <div className="flex items-center gap-1.5 mb-1.5">
                              <span className="text-[11px] text-muted-foreground truncate">
                                {product.supplier.companyName}
                              </span>
                              {product.supplier.isVerified && (
                                <span className="text-emerald-500 text-xs">&#10003;</span>
                              )}
                              {product.city && (
                                <span className="text-[10px] text-muted-foreground/70 flex items-center gap-0.5 ml-auto shrink-0">
                                  <MapPin className="h-3 w-3" />
                                  {product.city}
                                </span>
                              )}
                            </div>

                            {/* Product Name */}
                            <h3 className="text-sm font-semibold text-foreground leading-snug mb-1.5 line-clamp-2 group-hover:text-vesta-emerald transition-colors">
                              {product.name}
                            </h3>

                            {/* Description */}
                            <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                              {product.description}
                            </p>

                            {/* Price & MOQ — more prominent price */}
                            <div className="flex items-end justify-between mb-3">
                              <div>
                                {product.price ? (
                                  <p className="text-lg font-bold text-vesta-emerald inline-block px-2 py-0.5 -ml-2 rounded-md bg-vesta-emerald/8 transition-colors group-hover:bg-vesta-emerald/12">
                                    {formatPrice(product.price)}
                                    {product.unit && (
                                      <span className="text-[10px] font-normal text-muted-foreground">/{product.unit}</span>
                                    )}
                                  </p>
                                ) : (
                                  <p className="text-sm font-semibold text-vesta-emerald">Hubungi Supplier</p>
                                )}
                                {product.moq && (
                                  <p className="text-[10px] text-muted-foreground mt-0.5">MOQ: {product.moq} {product.unit || "unit"}</p>
                                )}
                              </div>
                              <p className="text-[10px] text-muted-foreground">{product.views}x dilihat</p>
                            </div>

                            {/* CTA — smooth color change on card hover */}
                            <Button
                              size="sm"
                              className="w-full bg-vesta-emerald/10 hover:bg-vesta-emerald text-vesta-emerald group-hover:bg-vesta-emerald group-hover:text-white text-xs font-medium rounded-lg transition-all duration-300"
                              onClick={(e) => {
                                e.stopPropagation();
                                onProductClick(product.slug);
                              }}
                            >
                              <Eye className="h-3.5 w-3.5 mr-1.5" />
                              Lihat Detail
                            </Button>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })
              }
            </AnimatePresence>
          </div>

          {/* Load More Button */}
          {!loading && products.length > 0 && hasMore && (
            <div className="flex justify-center mt-8">
              <Button
                variant="outline"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="border-dashed border-2 border-muted-foreground/30 hover:border-vesta-emerald hover:text-vesta-emerald hover:bg-vesta-emerald/5 rounded-xl px-8 h-11 text-sm font-medium transition-all duration-200"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Memuat...
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4 mr-2" />
                    Muat Lebih Banyak
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Empty state */}
          {!loading && products.length === 0 && (
            <div className="text-center py-16 sm:py-20">
              <div className="relative w-24 h-24 mx-auto mb-6">
                <div className="absolute inset-0 rounded-3xl bg-vesta-sage-light rotate-6 scale-90 opacity-60" />
                <div className="absolute inset-0 rounded-3xl bg-vesta-emerald/5 -rotate-3 scale-95" />
                <div className="relative h-full w-full rounded-3xl bg-gradient-to-br from-vesta-sage-light to-vesta-emerald/10 flex items-center justify-center">
                  <FileSearch className="h-10 w-10 text-vesta-emerald/50" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Produk tidak ditemukan</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-5">
                Tidak ada produk yang sesuai dengan pencarian dan filter saat ini. Coba ubah kata kunci atau hapus beberapa filter untuk melihat lebih banyak hasil.
              </p>
              <Button variant="outline" onClick={clearFilters} className="rounded-lg">
                <X className="h-4 w-4 mr-1.5" />
                Hapus Semua Filter
              </Button>
            </div>
          )}
        </div>
      </section>
    </RevealOnScroll>
  );
}