"use client";

import { useState, useEffect, useCallback } from "react";
import {
  X,
  MapPin,
  Phone,
  Globe,
  ShieldCheck,
  Package,
  Tag,
  Hash,
  Eye,
  Building2,
  Share2,
  Clock,
  ArrowRight,
  MessageSquare,
  Send,
  ChevronDown,
  Loader2,
  Wheat,
  Candy,
  Droplets,
  Flame,
  Milk,
  Egg,
  Beef,
  Fish,
  Leaf,
  Cherry,
  PackageIcon,
  FlaskConical,
  Heart,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useRecentlyViewed } from "@/hooks/use-recently-viewed";
import { useFavorites } from "@/hooks/use-favorites";

// Category icon map (shared with category-grid)
const ICON_MAP: Record<string, LucideIcon> = {
  Wheat, Candy, Droplets, Flame, Milk, Egg, Beef,
  Fish, Leaf, Cherry, Package: PackageIcon, FlaskConical,
};

// Category-specific gradient system
const CATEGORY_GRADIENTS: Record<string, { from: string; via: string; to: string; iconBg: string }> = {
  default: { from: "from-vesta-sage", via: "via-vesta-sage-light", to: "to-emerald-50", iconBg: "bg-white/70" },
};

// Fallback icon
const FallbackIcon = PackageIcon;

function getCategoryIcon(categorySlug: string): LucideIcon {
  // Try to match slug to icon name (e.g., "tepung" → "Wheat")
  const iconNames = Object.keys(ICON_MAP);
  for (const name of iconNames) {
    if (categorySlug.toLowerCase().includes(name.toLowerCase())) {
      return ICON_MAP[name];
    }
  }
  return FallbackIcon;
}

function getRelativeTime(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);

  if (diffMinutes < 1) return "Baru saja";
  if (diffMinutes < 60) return `${diffMinutes} menit lalu`;
  if (diffHours < 24) return `${diffHours} jam lalu`;
  if (diffDays < 7) return `${diffDays} hari lalu`;
  if (diffWeeks < 5) return `${diffWeeks} minggu lalu`;
  if (diffMonths < 12) return `${diffMonths} bulan lalu`;
  return `${Math.floor(diffMonths / 12)} tahun lalu`;
}

interface SupplierData {
  id: string;
  companyName: string | null;
  city: string | null;
  phone: string | null;
  website: string | null;
  isVerified: boolean;
}

interface ProductData {
  id: string;
  supplierId: string;
  name: string;
  slug: string;
  description: string | null;
  categoryId: string;
  price: number | null;
  unit: string | null;
  moq: number | null;
  isHalal: boolean;
  isBpom: boolean;
  imageUrl: string | null;
  city: string | null;
  website: string | null;
  whatsapp: string | null;
  phone: string | null;
  views: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  category: { name: string; slug: string };
  supplier: SupplierData;
}

interface ProductDetailModalProps {
  productSlug: string | null;
  onClose: () => void;
}

function formatPrice(price: number | null): string | null {
  if (!price) return null;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

function LoadingSkeleton() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-48 w-full rounded-xl" />
      <div className="space-y-2">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-14 rounded-full" />
        </div>
        <Skeleton className="h-6 w-3/4" />
      </div>
      <Skeleton className="h-16 w-full" />
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-20 w-full rounded-lg" />
      <div className="space-y-2">
        <Skeleton className="h-12 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
    </div>
  );
}

function trackClick(
  supplierId: string,
  productId: string,
  clickType: "wa" | "phone" | "website"
) {
  fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ supplierId, productId, clickType }),
  }).catch(() => {
    // Silently fail - analytics shouldn't block user action
  });
}

// Animated pattern overlay component
function PatternOverlay() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Animated grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      {/* Floating light orbs */}
      <motion.div
        className="absolute -top-8 -right-8 h-32 w-32 rounded-full bg-white/10"
        animate={{ y: [0, -8, 0], x: [0, 4, 0], scale: [1, 1.05, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-6 -left-6 h-24 w-24 rounded-full bg-white/8"
        animate={{ y: [0, 6, 0], x: [0, -4, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      />
    </div>
  );
}

export function ProductDetailModal({
  productSlug,
  onClose,
}: ProductDetailModalProps) {
  const [product, setProduct] = useState<ProductData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { addRecent } = useRecentlyViewed();
  const { isFavorite, toggleFavorite } = useFavorites();

  // Inquiry form state
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({
    buyerName: "", buyerPhone: "", buyerEmail: "", message: "",
  });

  const handleSendInquiry = async () => {
    if (!product || !inquiryForm.message.trim()) return;
    setInquirySubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          supplierId: product.supplierId,
          buyerName: inquiryForm.buyerName.trim() || null,
          buyerPhone: inquiryForm.buyerPhone.trim() || null,
          buyerEmail: inquiryForm.buyerEmail.trim() || null,
          message: inquiryForm.message.trim(),
        }),
      });
      if (res.ok) {
        toast.success("Pesan berhasil dikirim!");
        setInquiryForm({ buyerName: "", buyerPhone: "", buyerEmail: "", message: "" });
        setInquiryOpen(false);
      } else {
        const data = await res.json();
        toast.error(data.error || "Gagal mengirim pesan");
      }
    } catch {
      toast.error("Gagal mengirim pesan. Coba lagi.");
    } finally {
      setInquirySubmitting(false);
    }
  };

  const fetchProduct = useCallback(async (slug: string) => {
    setLoading(true);
    setError(null);
    setProduct(null);
    try {
      const res = await fetch(`/api/products/${slug}`);
      if (res.ok) {
        const data = await res.json();
        setProduct(data.product);
        // Track this product as recently viewed
        addRecent({
          id: data.product.id,
          name: data.product.name,
          slug: data.product.slug,
          price: data.product.price,
          unit: data.product.unit,
          city: data.product.city,
          category: data.product.category,
        });
      } else {
        setError("Produk tidak ditemukan");
      }
    } catch {
      setError("Gagal memuat produk");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (productSlug) {
      fetchProduct(productSlug);
    } else {
      setProduct(null);
      setLoading(false);
      setError(null);
    }
  }, [productSlug, fetchProduct]);

  const handleWAClick = () => {
    if (!product) return;
    const phone = product.whatsapp || product.phone || product.supplier.phone || "";
    const cleanPhone = phone.replace(/^0/, "").replace(/\D/g, "");
    const message = encodeURIComponent(
      `Halo, saya tertarik dengan produk ${product.name} yang saya lihat di VestaGrosir. Mohon informasi lebih lanjut.`
    );
    trackClick(product.supplier.id, product.id, "wa");
    window.open(`https://wa.me/62${cleanPhone}?text=${message}`, "_blank", "noopener,noreferrer");
  };

  const handlePhoneClick = () => {
    if (!product) return;
    const phone = product.phone || product.whatsapp || product.supplier.phone || "";
    const cleanPhone = phone.replace(/\D/g, "");
    trackClick(product.supplier.id, product.id, "phone");
    window.open(`tel:${cleanPhone}`, "_blank");
  };

  const handleWebsiteClick = () => {
    if (!product) return;
    const website = product.website || product.supplier.website || "";
    trackClick(product.supplier.id, product.id, "website");
    window.open(website, "_blank", "noopener,noreferrer");
  };

  const handleShare = async () => {
    if (!product) return;
    const url = `${window.location.origin}/produk/${product.slug}`;
    const shareData = {
      title: product.name,
      text: `Lihat ${product.name} di VestaGrosir`,
      url,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link berhasil disalin!");
      }
    } catch (err) {
      // User cancelled share dialog — ignore
      if ((err as DOMException).name !== "AbortError") {
        try {
          await navigator.clipboard.writeText(url);
          toast.success("Link berhasil disalin!");
        } catch {
          toast.error("Gagal menyalin link");
        }
      }
    }
  };

  const open = !!productSlug;

  // Get category icon for the product
  const CategoryIcon = product ? getCategoryIcon(product.category.slug) : FallbackIcon;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent
        className="sm:max-w-lg max-h-[90vh] overflow-y-auto p-0 gap-0 rounded-xl"
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">
          {product?.name || "Detail Produk"}
        </DialogTitle>
        <DialogDescription className="sr-only">
          Detail produk dan informasi supplier
        </DialogDescription>

        {/* Top action buttons: favorite + share + close */}
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
          {product && !loading && !error && (
            <motion.button
              onClick={() => {
                const wasFavorite = isFavorite(product.id);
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
                if (!wasFavorite) {
                  toast.success("Disimpan", { description: `${product.name} ditambahkan ke favorit` });
                }
              }}
              whileTap={{ scale: 1.25 }}
              className={`h-8 w-8 flex items-center justify-center rounded-full backdrop-blur-md transition-all duration-200 ${
                isFavorite(product.id)
                  ? "bg-red-500/80 text-white hover:bg-red-500"
                  : "bg-black/20 text-white hover:bg-black/40"
              }`}
              aria-label={isFavorite(product.id) ? "Hapus dari favorit" : "Tambah ke favorit"}
            >
              <Heart className={`h-4 w-4 ${isFavorite(product.id) ? "fill-white" : ""}`} />
            </motion.button>
          )}
          {product && !loading && !error && (
            <button
              onClick={handleShare}
              className="h-8 w-8 flex items-center justify-center rounded-full bg-black/20 backdrop-blur-md text-white hover:bg-black/40 transition-all duration-200"
              aria-label="Bagikan produk"
            >
              <Share2 className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="h-8 w-8 flex items-center justify-center rounded-full bg-black/20 backdrop-blur-md text-white hover:bg-black/40 transition-all duration-200"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <AnimatePresence mode="wait">
          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-6"
            >
              <LoadingSkeleton />
            </motion.div>
          )}

          {error && !loading && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-6 text-center py-16"
            >
              <div className="h-14 w-14 mx-auto mb-3 rounded-full bg-destructive/10 flex items-center justify-center">
                <X className="h-7 w-7 text-destructive" />
              </div>
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={onClose}
                className="mt-4"
              >
                Tutup
              </Button>
            </motion.div>
          )}

          {product && !loading && !error && (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -10 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Product Image Placeholder with category gradient */}
              <div className="relative h-52 bg-gradient-to-br from-vesta-sage via-vesta-sage-light to-emerald-50 flex items-center justify-center rounded-t-xl overflow-hidden">
                <PatternOverlay />

                {/* Floating category icon */}
                <motion.div
                  className="relative z-10"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                >
                  <div className="h-20 w-20 rounded-2xl bg-white/80 shadow-lg flex items-center justify-center backdrop-blur-sm">
                    <CategoryIcon className="h-10 w-10 text-vesta-emerald-dark/70" />
                  </div>
                </motion.div>

                {/* Category name below icon */}
                <div className="absolute bottom-12 left-0 right-0 text-center z-10">
                  <p className="text-sm font-medium text-vesta-emerald-dark/50">
                    {product.category.name}
                  </p>
                </div>

                {/* Certification badges overlay */}
                <div className="absolute bottom-3 left-4 flex gap-1.5">
                  {product.isHalal && (
                    <Badge className="bg-emerald-600 text-white text-[10px] py-0.5 px-2 gap-1">
                      <ShieldCheck className="h-3 w-3" />
                      Halal
                    </Badge>
                  )}
                  {product.isBpom && (
                    <Badge className="bg-blue-600 text-white text-[10px] py-0.5 px-2 gap-1">
                      <ShieldCheck className="h-3 w-3" />
                      BPOM
                    </Badge>
                  )}
                </div>
              </div>

              <div className="p-5 space-y-5">
                {/* Views counter - prominent */}
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Eye className="h-4 w-4 text-vesta-emerald/60" />
                  <span className="font-medium text-foreground">{product.views}</span>
                  <span>kali dilihat</span>
                </div>

                {/* Category Badge */}
                <div>
                  <Badge
                    variant="secondary"
                    className="text-vesta-emerald bg-vesta-emerald/10 border-vesta-emerald/20 text-xs"
                  >
                    <Tag className="h-3 w-3 mr-1" />
                    {product.category.name}
                  </Badge>
                </div>

                {/* Product Name */}
                <h2 className="text-xl font-bold text-foreground leading-tight">
                  {product.name}
                </h2>

                {/* Description */}
                {product.description && (
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {product.description}
                  </p>
                )}

                <Separator />

                {/* Product Details Grid */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Price */}
                  <div className="rounded-lg border border-border/60 bg-muted/30 p-3">
                    <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                      <Package className="h-3.5 w-3.5" />
                      <span className="text-xs font-medium">Harga</span>
                    </div>
                    {product.price ? (
                      <p className="text-sm font-bold text-vesta-emerald">
                        {formatPrice(product.price)}
                        {product.unit && (
                          <span className="text-[10px] font-normal text-muted-foreground">
                            /{product.unit}
                          </span>
                        )}
                      </p>
                    ) : (
                      <p className="text-sm font-semibold text-vesta-emerald">
                        Hubungi Supplier
                      </p>
                    )}
                  </div>

                  {/* Unit */}
                  {product.unit && (
                    <div className="rounded-lg border border-border/60 bg-muted/30 p-3">
                      <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                        <Hash className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium">Satuan</span>
                      </div>
                      <p className="text-sm font-semibold text-foreground">
                        {product.unit}
                      </p>
                    </div>
                  )}

                  {/* MOQ */}
                  {product.moq && (
                    <div className="rounded-lg border border-border/60 bg-muted/30 p-3">
                      <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                        <Package className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium">Min. Pesanan</span>
                      </div>
                      <p className="text-sm font-semibold text-foreground">
                        {product.moq} {product.unit || "unit"}
                      </p>
                    </div>
                  )}

                  {/* City/Location */}
                  {product.city && (
                    <div className="rounded-lg border border-border/60 bg-muted/30 p-3">
                      <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                        <MapPin className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium">Lokasi</span>
                      </div>
                      <p className="text-sm font-semibold text-foreground">
                        {product.city}
                      </p>
                    </div>
                  )}

                  {/* Terdaftar sejak */}
                  <div className="rounded-lg border border-border/60 bg-muted/30 p-3">
                    <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                      <Clock className="h-3.5 w-3.5" />
                      <span className="text-xs font-medium">Terdaftar sejak</span>
                    </div>
                    <p className="text-sm font-semibold text-foreground">
                      {getRelativeTime(product.createdAt)}
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Supplier Info Card */}
                <Card className="border-vesta-sage/50">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="h-10 w-10 shrink-0 rounded-lg bg-vesta-sage-light flex items-center justify-center">
                          <Building2 className="h-5 w-5 text-vesta-emerald-dark/50" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-sm font-semibold text-foreground truncate">
                              {product.supplier.companyName || "Supplier"}
                            </h4>
                            {product.supplier.isVerified && (
                              <Badge
                                variant="secondary"
                                className="bg-emerald-100 text-emerald-700 border-emerald-200 text-[9px] py-0 px-1.5 shrink-0"
                              >
                                <ShieldCheck className="h-3 w-3 mr-0.5" />
                                Terverifikasi
                              </Badge>
                            )}
                          </div>
                          {product.supplier.city && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                              <MapPin className="h-3 w-3 shrink-0" />
                              {product.supplier.city}
                            </p>
                          )}
                          {product.supplier.phone && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Phone className="h-3 w-3 shrink-0" />
                              {product.supplier.phone}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* CTA Buttons */}
                <div className="space-y-2.5 pt-1">
                  {/* WhatsApp - with pulse animation */}
                  <motion.div
                    animate={{ scale: [1, 1.02, 1] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <Button
                      size="lg"
                      className="w-full h-12 bg-[#25D366] hover:bg-[#1EB954] text-white text-sm font-semibold rounded-xl gap-2 relative overflow-hidden"
                      onClick={handleWAClick}
                    >
                      {/* Subtle pulse ring */}
                      <span className="absolute inset-0 rounded-xl animate-ping bg-[#25D366]/20 pointer-events-none" />
                      <svg
                        className="h-5 w-5 relative z-10"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                      </svg>
                      <span className="relative z-10">Hubungi via WhatsApp</span>
                    </Button>
                  </motion.div>

                  {/* Phone */}
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full h-12 text-sm font-semibold rounded-xl gap-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                    onClick={handlePhoneClick}
                  >
                    <Phone className="h-4 w-4" />
                    Telepon Sekarang
                  </Button>

                  {/* Website - only show if supplier has a website */}
                  {(product.website || product.supplier.website) && (
                    <Button
                      size="lg"
                      variant="ghost"
                      className="w-full h-12 text-sm font-medium rounded-xl gap-2 text-muted-foreground hover:text-foreground hover:bg-muted"
                      onClick={handleWebsiteClick}
                    >
                      <Globe className="h-4 w-4" />
                      Kunjungi Website
                    </Button>
                  )}
                </div>

                {/* Inquiry Form - Collapsible */}
                <div className="pt-3">
                  <button
                    onClick={() => setInquiryOpen(!inquiryOpen)}
                    className="w-full flex items-center justify-between p-3 rounded-xl border border-dashed border-vesta-emerald/30 hover:border-vesta-emerald/50 hover:bg-vesta-emerald/5 transition-all duration-200 group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-vesta-emerald/10 group-hover:bg-vesta-emerald/20 transition-colors">
                        <MessageSquare className="h-4 w-4 text-vesta-emerald" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold text-foreground">Kirim Pesan ke Supplier</p>
                        <p className="text-xs text-muted-foreground">Tanya ketersediaan & harga langsung ke supplier</p>
                      </div>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-300 ${inquiryOpen ? "rotate-180" : ""}`} />
                  </button>
                  <AnimatePresence>
                    {inquiryOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <div className="pt-3 space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <Label htmlFor="inq-name" className="text-xs text-muted-foreground">Nama <span className="text-muted-foreground/50">(opsional)</span></Label>
                              <Input
                                id="inq-name"
                                placeholder="Nama Anda"
                                value={inquiryForm.buyerName}
                                onChange={(e) => setInquiryForm(p => ({ ...p, buyerName: e.target.value }))}
                                className="mt-1 h-9 text-sm"
                              />
                            </div>
                            <div>
                              <Label htmlFor="inq-phone" className="text-xs text-muted-foreground">No. HP / WhatsApp <span className="text-muted-foreground/50">(opsional)</span></Label>
                              <Input
                                id="inq-phone"
                                placeholder="08xxxxxxxxxx"
                                value={inquiryForm.buyerPhone}
                                onChange={(e) => setInquiryForm(p => ({ ...p, buyerPhone: e.target.value }))}
                                className="mt-1 h-9 text-sm"
                              />
                            </div>
                          </div>
                          <div>
                            <Label htmlFor="inq-email" className="text-xs text-muted-foreground">Email <span className="text-muted-foreground/50">(opsional)</span></Label>
                            <Input
                              id="inq-email"
                              placeholder="email@contoh.com"
                              type="email"
                              value={inquiryForm.buyerEmail}
                              onChange={(e) => setInquiryForm(p => ({ ...p, buyerEmail: e.target.value }))}
                              className="mt-1 h-9 text-sm"
                            />
                          </div>
                          <div>
                            <Label htmlFor="inq-msg" className="text-xs text-muted-foreground">Pesan <span className="text-vesta-emerald">*</span></Label>
                            <Textarea
                              id="inq-msg"
                              placeholder="Tanyakan ketersediaan, harga, atau negosiasi..."
                              value={inquiryForm.message}
                              onChange={(e) => setInquiryForm(p => ({ ...p, message: e.target.value }))}
                              className="mt-1 text-sm min-h-[80px] resize-none"
                              rows={3}
                            />
                          </div>
                          <Button
                            className="w-full h-10 text-sm font-semibold bg-vesta-emerald hover:bg-vesta-emerald-dark text-white gap-2"
                            onClick={handleSendInquiry}
                            disabled={inquirySubmitting || !inquiryForm.message.trim()}
                          >
                            {inquirySubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                            Kirim Pesan
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Supplier products link */}
                <div className="pt-1">
                  <button
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-vesta-emerald transition-colors group/supplier"
                  >
                    Lihat semua produk dari{" "}
                    <span className="font-medium text-foreground group-hover/supplier:text-vesta-emerald transition-colors">
                      {product.supplier.companyName || "supplier ini"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 group-hover/supplier:translate-x-0.5 transition-transform duration-200" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}