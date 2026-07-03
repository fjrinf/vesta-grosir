"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Package, Eye, Phone, MessageCircle, Globe, Clock,
  Sparkles, Plus, BarChart3, TrendingUp, User, LogOut, Inbox,
  Pencil, Trash2, Loader2, Mail, MailOpen, CheckCheck, Send
} from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface Product {
  id: string; name: string; slug: string; description: string | null; price: number | null; unit: string | null;
  moq: number | null; views: number; isHalal: boolean; isBpom: boolean;
  category: { id: string; name: string }; city: string | null;
  whatsapp: string | null; phone: string | null; website: string | null; imageUrl: string | null;
}

interface Category {
  id: string; name: string; slug: string;
}

interface AnalyticsData {
  stats: { waClicks: number; phoneClicks: number; websiteClicks: number; totalProductViews: number; totalProducts: number };
  recentClicks: { id: string; clickType: string; productName: string; createdAt: string }[];
}

interface HighlightAd {
  id: string; productId: string; status: string; createdAt: string; expiresAt: string | null;
  product: { name: string; slug: string };
}

interface SupplierProfile {
  id: string; email: string; name: string | null; companyName: string | null;
  phone: string | null; whatsapp: string | null; city: string | null;
  address: string | null; website: string | null; isVerified: boolean;
  role: string; imageLogoUrl: string | null; productCount: number;
  createdAt?: string;
}

interface Inquiry {
  id: string; productId: string; supplierId: string;
  buyerName: string | null; buyerPhone: string | null; buyerEmail: string | null;
  message: string; isRead: boolean; repliedAt: string | null;
  reply: string | null; createdAt: string; updatedAt: string;
  product: { id: string; name: string; slug: string };
}

interface SupplierDashboardProps {
  supplierId: string;
  supplierName: string;
  onLogout: () => void;
  onBack: () => void;
}

const CLICK_TYPE_LABELS: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  wa: { label: "WhatsApp", icon: <MessageCircle className="h-3.5 w-3.5" />, color: "text-green-600 bg-green-50" },
  phone: { label: "Telepon", icon: <Phone className="h-3.5 w-3.5" />, color: "text-sky-600 bg-sky-50" },
  website: { label: "Website", icon: <Globe className="h-3.5 w-3.5" />, color: "text-violet-600 bg-violet-50" },
  product_view: { label: "Dilihat", icon: <Eye className="h-3.5 w-3.5" />, color: "text-gray-600 bg-gray-50" },
};

const CATEGORY_BORDER_COLORS: Record<string, string> = {
  "Tepung": "border-l-amber-400",
  "Gula": "border-l-pink-400",
  "Minyak": "border-l-yellow-400",
  "Bumbu & Rempah": "border-l-red-400",
  "Susu & Tepung Susu": "border-l-sky-300",
  "Telur": "border-l-orange-300",
  "Mentega & Margarin": "border-l-yellow-300",
  "Cokelat & Kakao": "border-l-amber-700",
  "Pengawet & Pewarna": "border-l-teal-400",
  "Kemasan": "border-l-slate-400",
  "Bahan Kue": "border-l-rose-400",
  "Minuman & Sirup": "border-l-cyan-400",
};

const CATEGORY_GRADIENTS: Record<string, string> = {
  "Tepung": "from-amber-100 to-orange-50",
  "Gula": "from-pink-100 to-rose-50",
  "Minyak": "from-yellow-100 to-amber-50",
  "Bumbu & Rempah": "from-red-100 to-orange-50",
  "Susu & Tepung Susu": "from-sky-100 to-blue-50",
  "Telur": "from-orange-100 to-amber-50",
  "Mentega & Margarin": "from-yellow-100 to-lime-50",
  "Cokelat & Kakao": "from-amber-200 to-yellow-100",
  "Pengawet & Pewarna": "from-teal-100 to-cyan-50",
  "Kemasan": "from-slate-100 to-gray-50",
  "Bahan Kue": "from-rose-100 to-pink-50",
  "Minuman & Sirup": "from-cyan-100 to-sky-50",
};

const CITIES = ["Jakarta", "Bogor", "Depok", "Tangerang", "Bekasi"];

const tabVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
  exit: { opacity: 0, y: -4, transition: { duration: 0.15 } },
};

const EMPTY_PRODUCT_FORM = {
  name: "", description: "", categoryId: "", price: "", unit: "", moq: "",
  city: "", whatsapp: "", phone: "", website: "", imageUrl: "",
  isHalal: false, isBpom: false,
};

type ProductFormErrors = Partial<Record<keyof typeof EMPTY_PRODUCT_FORM | "root", string>>;

export function SupplierDashboard({ supplierId, supplierName, onLogout, onBack }: SupplierDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [ads, setAds] = useState<HighlightAd[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingAd, setSubmittingAd] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState("");

  // Profile state
  const [profile, setProfile] = useState<SupplierProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: "", companyName: "", phone: "", whatsapp: "", city: "", address: "", website: "",
  });

  // Inquiries state
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [inquiryDialogOpen, setInquiryDialogOpen] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replySending, setReplySending] = useState(false);
  const [markingRead, setMarkingRead] = useState(false);

  // Product form state
  const [categories, setCategories] = useState<Category[]>([]);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [productFormErrors, setProductFormErrors] = useState<ProductFormErrors>({});
  const [productFormSubmitting, setProductFormSubmitting] = useState(false);

  // Delete confirmation state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const supplierHeaders = () => ({
    'Content-Type': 'application/json',
    'X-Supplier-Id': supplierId,
  });

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || []);
      }
    } catch {
      // silent fail
    }
  }, []);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [analyticsRes, productsRes, adsRes] = await Promise.all([
        fetch(`/api/supplier/analytics?supplierId=${supplierId}`),
        fetch(`/api/products?supplierId=${supplierId}&limit=100&sort=newest`),
        fetch(`/api/supplier/highlight-ads?supplierId=${supplierId}`),
      ]);
      if (analyticsRes.ok) {
        const data = await analyticsRes.json();
        setAnalytics(data);
      }
      if (productsRes.ok) {
        const data = await productsRes.json();
        setProducts(data.products || []);
      }
      if (adsRes.ok) {
        const data = await adsRes.json();
        setAds(data.ads || []);
      }
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, [supplierId]);

  // Profile fetch
  const fetchProfile = useCallback(async () => {
    setProfileLoading(true);
    try {
      const res = await fetch(`/api/supplier/profile?supplierId=${supplierId}`);
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setProfileForm({
          name: data.name || "",
          companyName: data.companyName || "",
          phone: data.phone || "",
          whatsapp: data.whatsapp || "",
          city: data.city || "",
          address: data.address || "",
          website: data.website || "",
        });
      }
    } catch {
      // silent fail
    } finally {
      setProfileLoading(false);
    }
  }, [supplierId]);

  // Inquiries fetch
  const fetchInquiries = useCallback(async () => {
    setInquiriesLoading(true);
    try {
      const res = await fetch(`/api/supplier/inquiries?supplierId=${supplierId}`);
      if (res.ok) {
        const data = await res.json();
        setInquiries(data.inquiries || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch {
      // silent fail
    } finally {
      setInquiriesLoading(false);
    }
  }, [supplierId]);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);
  useEffect(() => { fetchDashboardData(); }, [fetchDashboardData]);
  useEffect(() => { fetchProfile(); }, [fetchProfile]);
  useEffect(() => { fetchInquiries(); }, [fetchInquiries]);

  // ===== Product Form Logic =====
  const openAddProduct = () => {
    setEditingProduct(null);
    setProductForm({ ...EMPTY_PRODUCT_FORM });
    setProductFormErrors({});
    setProductDialogOpen(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description || "",
      categoryId: product.category.id,
      price: product.price != null ? String(product.price) : "",
      unit: product.unit || "",
      moq: product.moq != null ? String(product.moq) : "",
      city: product.city || "",
      whatsapp: product.whatsapp || "",
      phone: product.phone || "",
      website: product.website || "",
      imageUrl: product.imageUrl || "",
      isHalal: product.isHalal,
      isBpom: product.isBpom,
    });
    setProductFormErrors({});
    setProductDialogOpen(true);
  };

  const validateProductForm = (): boolean => {
    const errors: ProductFormErrors = {};
    if (!productForm.name.trim()) errors.name = "Nama produk wajib diisi";
    if (!productForm.categoryId) errors.categoryId = "Kategori wajib dipilih";
    if (!productForm.whatsapp.trim()) {
      errors.whatsapp = "Nomor WhatsApp wajib diisi";
    } else if (!productForm.whatsapp.startsWith("08")) {
      errors.whatsapp = "Nomor harus diawali dengan 08";
    }
    if (productForm.price && isNaN(Number(productForm.price))) errors.price = "Harga harus berupa angka";
    if (productForm.moq && isNaN(Number(productForm.moq))) errors.moq = "MOQ harus berupa angka";
    setProductFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProductSubmit = async () => {
    if (!validateProductForm()) return;

    setProductFormSubmitting(true);
    try {
      const payload = {
        name: productForm.name.trim(),
        description: productForm.description.trim() || null,
        categoryId: productForm.categoryId,
        price: productForm.price ? Number(productForm.price) : null,
        unit: productForm.unit.trim() || null,
        moq: productForm.moq ? Number(productForm.moq) : null,
        isHalal: productForm.isHalal,
        isBpom: productForm.isBpom,
        city: productForm.city || null,
        whatsapp: productForm.whatsapp.trim(),
        phone: productForm.phone.trim() || null,
        website: productForm.website.trim() || null,
        imageUrl: productForm.imageUrl.trim() || null,
      };

      const url = editingProduct
        ? `/api/supplier/products/${editingProduct.id}`
        : '/api/supplier/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: supplierHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(editingProduct ? "Produk berhasil diperbarui!" : "Produk berhasil ditambahkan!");
        setProductDialogOpen(false);
        fetchDashboardData();
      } else {
        if (data.errors) {
          setProductFormErrors(data.errors as ProductFormErrors);
        } else {
          toast.error(data.error || "Gagal menyimpan produk");
        }
      }
    } catch {
      toast.error("Terjadi kesalahan jaringan");
    } finally {
      setProductFormSubmitting(false);
    }
  };

  const openDeleteConfirm = (product: Product) => {
    setDeletingProduct(product);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingProduct) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/supplier/products/${deletingProduct.id}`, {
        method: 'DELETE',
        headers: supplierHeaders(),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Produk berhasil dihapus");
        setDeleteDialogOpen(false);
        setDeletingProduct(null);
        fetchDashboardData();
      } else {
        toast.error(data.error || "Gagal menghapus produk");
      }
    } catch {
      toast.error("Terjadi kesalahan jaringan");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAdSubmit = async () => {
    if (!selectedProduct) { toast.error("Pilih produk terlebih dahulu"); return; }
    setSubmittingAd(true);
    try {
      const res = await fetch("/api/supplier/highlight-ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ supplierId, productId: selectedProduct }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Iklan sorot berhasil diajukan!");
        setSelectedProduct("");
        fetchDashboardData();
      } else {
        toast.error(data.error || "Gagal mengajukan iklan");
      }
    } catch {
      toast.error("Terjadi kesalahan");
    } finally {
      setSubmittingAd(false);
    }
  };

  // ===== Profile Save Handler =====
  const handleProfileSave = async () => {
    if (!profileForm.name.trim()) { toast.error("Nama PIC wajib diisi"); return; }
    setProfileSaving(true);
    try {
      const res = await fetch("/api/supplier/profile", {
        method: "PUT",
        headers: supplierHeaders(),
        body: JSON.stringify({
          name: profileForm.name.trim(),
          companyName: profileForm.companyName.trim() || null,
          phone: profileForm.phone.trim() || null,
          whatsapp: profileForm.whatsapp.trim() || null,
          city: profileForm.city || null,
          address: profileForm.address.trim() || null,
          website: profileForm.website.trim() || null,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Profil berhasil diperbarui!");
        setProfile(data.user);
      } else {
        toast.error(data.error || "Gagal memperbarui profil");
      }
    } catch {
      toast.error("Terjadi kesalahan jaringan");
    } finally {
      setProfileSaving(false);
    }
  };

  // ===== Inquiry Handlers =====
  const openInquiryDialog = (inquiry: Inquiry) => {
    setSelectedInquiry(inquiry);
    setReplyText(inquiry.reply || "");
    setInquiryDialogOpen(true);
  };

  const handleMarkAsRead = async () => {
    if (!selectedInquiry || selectedInquiry.isRead) return;
    setMarkingRead(true);
    try {
      const res = await fetch(`/api/supplier/inquiries/${selectedInquiry.id}`, {
        method: "PUT",
        headers: supplierHeaders(),
        body: JSON.stringify({ isRead: true }),
      });
      if (res.ok) {
        setInquiries((prev) =>
          prev.map((i) => (i.id === selectedInquiry.id ? { ...i, isRead: true } : i))
        );
        setUnreadCount((prev) => Math.max(prev - 1, 0));
        setSelectedInquiry((prev) => (prev ? { ...prev, isRead: true } : null));
        toast.success("Pesan ditandai sudah dibaca");
      }
    } catch {
      toast.error("Gagal menandai pesan");
    } finally {
      setMarkingRead(false);
    }
  };

  const handleReplySend = async () => {
    if (!selectedInquiry || !replyText.trim()) { toast.error("Balasan tidak boleh kosong"); return; }
    setReplySending(true);
    try {
      const res = await fetch(`/api/supplier/inquiries/${selectedInquiry.id}`, {
        method: "PUT",
        headers: supplierHeaders(),
        body: JSON.stringify({ isRead: true, reply: replyText.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setInquiries((prev) =>
          prev.map((i) =>
            i.id === selectedInquiry.id
              ? { ...i, isRead: true, reply: replyText.trim(), repliedAt: new Date().toISOString() }
              : i
          )
        );
        setUnreadCount((prev) => {
          if (!selectedInquiry.isRead) return Math.max(prev - 1, 0);
          return prev;
        });
        setSelectedInquiry((prev) =>
          prev
            ? { ...prev, isRead: true, reply: replyText.trim(), repliedAt: new Date().toISOString() }
            : null
        );
        setReplyText("");
        toast.success("Balasan berhasil dikirim!");
      } else {
        toast.error(data.error || "Gagal mengirim balasan");
      }
    } catch {
      toast.error("Terjadi kesalahan jaringan");
    } finally {
      setReplySending(false);
    }
  };

  const formatPrice = (price: number | null) => {
    if (!price) return "Hubungi Supplier";
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(price);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const formatRelativeTime = (dateStr: string) => {
    const now = Date.now();
    const diff = now - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Baru saja";
    if (mins < 60) return `${mins} menit lalu`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} jam lalu`;
    const days = Math.floor(hours / 24);
    return `${days} hari lalu`;
  };

  const statusBadge = (status: string) => {
    const map: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; className?: string }> = {
      pending: { label: "Menunggu", variant: "secondary", className: "bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100" },
      active: { label: "Aktif", variant: "default", className: "bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100" },
      rejected: { label: "Ditolak", variant: "destructive", className: "bg-red-100 text-red-700 border-red-200 hover:bg-red-100" },
    };
    const s = map[status] || { label: status, variant: "outline" as const };
    return <Badge variant={s.variant} className={s.className}>{s.label}</Badge>;
  };

  const getDailyClickData = () => {
    if (!analytics?.recentClicks.length) return [];
    const dayMap: Record<string, number> = {};
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dayMap[key] = 0;
    }
    analytics.recentClicks.forEach((click) => {
      const key = new Date(click.createdAt).toISOString().slice(0, 10);
      if (key in dayMap) dayMap[key]++;
    });
    return Object.entries(dayMap).map(([date, count]) => ({
      date: new Date(date).toLocaleDateString("id-ID", { weekday: "short", day: "numeric" }),
      count,
    }));
  };

  const dailyData = getDailyClickData();
  const maxClicks = Math.max(...dailyData.map(d => d.count), 1);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50/80 to-background">
      {/* Gradient Header Bar */}
      <div className="sticky top-16 z-40 bg-gradient-to-r from-vesta-emerald via-emerald-600 to-teal-600 shadow-lg shadow-emerald-900/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-white/80 hover:text-white hover:bg-white/15"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center ring-2 ring-white/30">
                <User className="h-4.5 w-4.5 text-white" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-bold text-white">Dashboard Supplier</h1>
                <p className="text-[11px] sm:text-xs text-white/70">{supplierName}</p>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onLogout}
            className="text-white/70 hover:text-white hover:bg-white/15 gap-1.5"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline text-sm">Keluar</span>
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-28 w-full rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-72 w-full rounded-xl" />
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6 bg-white/80 backdrop-blur-sm border border-vesta-sage/60 p-1 h-auto gap-1 shadow-sm">
              <TabsTrigger value="overview" className="text-xs sm:text-sm data-[state=active]:bg-vesta-emerald data-[state=active]:text-white data-[state=active]:shadow-sm rounded-md px-3 sm:px-4 py-2 transition-all">
                <BarChart3 className="h-4 w-4 mr-1.5" />
                <span className="hidden xs:inline">Ringkasan</span>
              </TabsTrigger>
              <TabsTrigger value="profile" className="text-xs sm:text-sm data-[state=active]:bg-vesta-emerald data-[state=active]:text-white data-[state=active]:shadow-sm rounded-md px-3 sm:px-4 py-2 transition-all">
                <User className="h-4 w-4 mr-1.5" />
                <span className="hidden xs:inline">Profil</span>
              </TabsTrigger>
              <TabsTrigger value="products" className="text-xs sm:text-sm data-[state=active]:bg-vesta-emerald data-[state=active]:text-white data-[state=active]:shadow-sm rounded-md px-3 sm:px-4 py-2 transition-all">
                <Package className="h-4 w-4 mr-1.5" />
                <span className="hidden xs:inline">Produk</span>
              </TabsTrigger>
              <TabsTrigger value="ads" className="text-xs sm:text-sm data-[state=active]:bg-vesta-emerald data-[state=active]:text-white data-[state=active]:shadow-sm rounded-md px-3 sm:px-4 py-2 transition-all">
                <Sparkles className="h-4 w-4 mr-1.5" />
                <span className="hidden xs:inline">Iklan Sorot</span>
              </TabsTrigger>
              <TabsTrigger value="analytics" className="text-xs sm:text-sm data-[state=active]:bg-vesta-emerald data-[state=active]:text-white data-[state=active]:shadow-sm rounded-md px-3 sm:px-4 py-2 transition-all">
                <TrendingUp className="h-4 w-4 mr-1.5" />
                <span className="hidden xs:inline">Analitik</span>
              </TabsTrigger>
              <TabsTrigger value="inquiries" className="text-xs sm:text-sm data-[state=active]:bg-vesta-emerald data-[state=active]:text-white data-[state=active]:shadow-sm rounded-md px-3 sm:px-4 py-2 transition-all relative">
                <Inbox className="h-4 w-4 mr-1.5" />
                <span className="hidden xs:inline">Pesan</span>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>

            <AnimatePresence mode="wait">
              {/* Overview */}
              {activeTab === "overview" && (
                <motion.div key="overview" variants={tabVariants} initial="hidden" animate="visible" exit="exit">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    {[
                      { label: "Total Produk", value: analytics?.stats.totalProducts || 0, icon: Package, color: "text-vesta-emerald bg-vesta-emerald/10", ring: "ring-vesta-emerald/20" },
                      { label: "Total Tampilan", value: analytics?.stats.totalProductViews || 0, icon: Eye, color: "text-sky-600 bg-sky-50", ring: "ring-sky-500/20" },
                      { label: "Klik WhatsApp", value: analytics?.stats.waClicks || 0, icon: MessageCircle, color: "text-green-600 bg-green-50", ring: "ring-green-500/20" },
                      { label: "Klik Telepon", value: analytics?.stats.phoneClicks || 0, icon: Phone, color: "text-amber-600 bg-amber-50", ring: "ring-amber-500/20" },
                    ].map((stat, idx) => (
                      <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: idx * 0.08, ease: "easeOut" }}
                      >
                        <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
                          <CardContent className="p-4 sm:p-5">
                            <div className="flex items-center gap-3">
                              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color} ring-4 ${stat.ring} shrink-0`}>
                                <stat.icon className="h-5 w-5" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-2xl font-bold text-foreground leading-tight">{stat.value.toLocaleString("id-ID")}</p>
                                <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5 truncate">{stat.label}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>

                  {/* Recent Activity */}
                  <Card className="border-0 shadow-sm">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-semibold flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        Aktivitas Terkini
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {analytics?.recentClicks.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10 text-center">
                          <Inbox className="h-10 w-10 text-muted-foreground/20 mb-3" />
                          <p className="text-sm text-muted-foreground">Belum ada aktivitas</p>
                          <p className="text-xs text-muted-foreground/60 mt-1">Aktivitas akan muncul ketika pembeli melihat produk Anda</p>
                        </div>
                      ) : (
                        <div className="space-y-1 max-h-80 overflow-y-auto scrollbar-thin">
                          {analytics?.recentClicks.slice(0, 5).map((click, idx) => {
                            const ct = CLICK_TYPE_LABELS[click.clickType] || CLICK_TYPE_LABELS.product_view;
                            return (
                              <motion.div
                                key={click.id}
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.25, delay: idx * 0.05 }}
                                className="flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-muted/60 transition-colors group"
                              >
                                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${ct.color} shrink-0`}>
                                  {ct.icon}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium truncate group-hover:text-vesta-emerald transition-colors">{click.productName}</p>
                                  <p className="text-[11px] text-muted-foreground">{ct.label}</p>
                                </div>
                                <p className="text-[10px] text-muted-foreground/70 shrink-0">{formatRelativeTime(click.createdAt)}</p>
                              </motion.div>
                            );
                          })}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Profile */}
              {activeTab === "profile" && (
                <motion.div key="profile" variants={tabVariants} initial="hidden" animate="visible" exit="exit">
                  {profileLoading ? (
                    <div className="space-y-4">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <Skeleton key={i} className="h-12 w-full rounded-xl" />
                      ))}
                    </div>
                  ) : (
                    <>
                      {/* Verification Status & Quick Stats */}
                      <Card className="mb-6 border-0 shadow-sm">
                        <CardContent className="p-5 sm:p-6">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-vesta-emerald to-emerald-400 flex items-center justify-center ring-4 ring-vesta-emerald/10">
                                <User className="h-6 w-6 text-white" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="text-base font-semibold">{profile?.companyName || profile?.name || "Supplier"}</h3>
                                  {profile?.isVerified ? (
                                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100 text-[11px]">
                                      <CheckCheck className="h-3 w-3 mr-1" /> Terverifikasi ✓
                                    </Badge>
                                  ) : (
                                    <Badge className="bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100 text-[11px]">
                                      Menunggu Verifikasi
                                    </Badge>
                                  )}
                                </div>
                                {!profile?.isVerified && (
                                  <p className="text-[11px] text-amber-600 mt-0.5">Akun Anda sedang menunggu verifikasi oleh admin</p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1"><Package className="h-3.5 w-3.5" /> {analytics?.stats.totalProducts || 0} Produk</span>
                              <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {analytics?.stats.totalProductViews || 0} Tampilan</span>
                            </div>
                          </div>
                          {profile && (
                            <p className="text-[11px] text-muted-foreground/70 mt-3">Bergabung sejak {new Date(profile.createdAt || Date.now()).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</p>
                          )}
                        </CardContent>
                      </Card>

                      {/* Profile Form */}
                      <Card className="border-0 shadow-sm">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-semibold">Informasi Profil</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            {/* Name + Company */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="sp-name">Nama PIC <span className="text-destructive">*</span></Label>
                                <Input
                                  id="sp-name"
                                  placeholder="Nama penanggung jawab"
                                  value={profileForm.name}
                                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="sp-company">Nama Perusahaan</Label>
                                <Input
                                  id="sp-company"
                                  placeholder="Nama perusahaan/Usaha"
                                  value={profileForm.companyName}
                                  onChange={(e) => setProfileForm((p) => ({ ...p, companyName: e.target.value }))}
                                />
                              </div>
                            </div>

                            {/* Email (read-only) */}
                            <div className="space-y-2">
                              <Label htmlFor="sp-email">Email</Label>
                              <Input
                                id="sp-email"
                                value={profile?.email || ""}
                                disabled
                                className="bg-muted/50 cursor-not-allowed"
                              />
                              <p className="text-[11px] text-muted-foreground/60">Email tidak dapat diubah</p>
                            </div>

                            {/* Phone + WhatsApp */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="sp-phone">Telepon</Label>
                                <Input
                                  id="sp-phone"
                                  type="tel"
                                  placeholder="021 1234 5678"
                                  value={profileForm.phone}
                                  onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="sp-whatsapp">WhatsApp</Label>
                                <Input
                                  id="sp-whatsapp"
                                  type="tel"
                                  placeholder="081234567890"
                                  value={profileForm.whatsapp}
                                  onChange={(e) => setProfileForm((p) => ({ ...p, whatsapp: e.target.value }))}
                                />
                              </div>
                            </div>

                            {/* City */}
                            <div className="space-y-2">
                              <Label>Kota</Label>
                              <Select value={profileForm.city} onValueChange={(v) => setProfileForm((p) => ({ ...p, city: v }))}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Pilih kota" />
                                </SelectTrigger>
                                <SelectContent>
                                  {CITIES.map((c) => (
                                    <SelectItem key={c} value={c}>{c}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            {/* Address */}
                            <div className="space-y-2">
                              <Label htmlFor="sp-address">Alamat</Label>
                              <Textarea
                                id="sp-address"
                                placeholder="Alamat lengkap perusahaan"
                                value={profileForm.address}
                                onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                                rows={3}
                                className="resize-none"
                              />
                            </div>

                            {/* Website */}
                            <div className="space-y-2">
                              <Label htmlFor="sp-website">Website</Label>
                              <Input
                                id="sp-website"
                                placeholder="https://www.contoh.com"
                                value={profileForm.website}
                                onChange={(e) => setProfileForm((p) => ({ ...p, website: e.target.value }))}
                              />
                            </div>

                            <Separator />

                            <div className="flex justify-end">
                              <Button
                                className="bg-vesta-emerald hover:bg-vesta-emerald-dark text-white shadow-sm"
                                onClick={handleProfileSave}
                                disabled={profileSaving}
                              >
                                {profileSaving ? (
                                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Menyimpan...</>
                                ) : (
                                  "Simpan Perubahan"
                                )}
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </>
                  )}
                </motion.div>
              )}

              {/* Products */}
              {activeTab === "products" && (
                <motion.div key="products" variants={tabVariants} initial="hidden" animate="visible" exit="exit">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-semibold">Produk Saya <span className="text-muted-foreground font-normal">({products.length})</span></h3>
                    <Button size="sm" className="bg-vesta-emerald hover:bg-vesta-emerald-dark text-white shadow-sm"
                      onClick={openAddProduct}>
                      <Plus className="h-4 w-4 mr-1.5" /> Tambah Produk
                    </Button>
                  </div>

                  {products.length === 0 ? (
                    <Card className="border-0 shadow-sm">
                      <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="h-16 w-16 rounded-2xl bg-vesta-emerald/10 flex items-center justify-center mb-4">
                          <Package className="h-8 w-8 text-vesta-emerald/40" />
                        </div>
                        <p className="font-medium text-muted-foreground">Belum ada produk</p>
                        <p className="text-sm text-muted-foreground/60 mt-1 max-w-xs">Tambahkan produk pertama Anda untuk mulai mendapatkan order</p>
                        <Button size="sm" className="mt-4 bg-vesta-emerald hover:bg-vesta-emerald-dark text-white shadow-sm"
                          onClick={openAddProduct}>
                          <Plus className="h-4 w-4 mr-1.5" /> Tambah Produk
                        </Button>
                      </div>
                    </Card>
                  ) : (
                    <div className="space-y-3">
                      {products.map((product, idx) => {
                        const gradient = CATEGORY_GRADIENTS[product.category.name] || "from-gray-100 to-gray-50";
                        const borderCol = CATEGORY_BORDER_COLORS[product.category.name] || "border-l-gray-300";
                        return (
                          <motion.div
                            key={product.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: idx * 0.04 }}
                          >
                            <Card className={`hover:shadow-md transition-all duration-200 border-l-4 ${borderCol} border-t-0 border-r-0 border-b-0 group`}>
                              <CardContent className="p-4 flex gap-4 items-center">
                                {/* Image Placeholder */}
                                <div className={`h-14 w-14 sm:h-16 sm:w-16 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shrink-0 shadow-sm`}>
                                  <span className="text-xl sm:text-2xl font-bold text-foreground/20">
                                    {product.name.charAt(0)}
                                  </span>
                                </div>

                                {/* Product Info */}
                                <div className="flex-1 min-w-0">
                                  <h4 className="text-sm font-semibold truncate group-hover:text-vesta-emerald transition-colors">{product.name}</h4>
                                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                    <Badge variant="outline" className="text-[10px] h-5 font-medium">{product.category.name}</Badge>
                                    {product.isHalal && <Badge variant="outline" className="text-[10px] h-5 border-emerald-300 text-emerald-700">Halal</Badge>}
                                    {product.isBpom && <Badge variant="outline" className="text-[10px] h-5 border-sky-300 text-sky-700">BPOM</Badge>}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-[11px] text-muted-foreground">
                                    {product.city && <span className="flex items-center gap-1"><span className="inline-block h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />{product.city}</span>}
                                    {product.moq && <span>MOQ: {product.moq}{product.unit ? ` ${product.unit}` : ""}</span>}
                                  </div>
                                </div>

                                {/* Price & Views */}
                                <div className="text-right shrink-0 hidden sm:block">
                                  <p className="text-sm font-bold text-vesta-emerald">{formatPrice(product.price)}</p>
                                  <div className="flex items-center gap-1 justify-end mt-1 text-[11px] text-muted-foreground">
                                    <Eye className="h-3 w-3" />
                                    <span>{product.views}x dilihat</span>
                                  </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center gap-1 shrink-0 ml-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground hover:text-vesta-emerald hover:bg-vesta-emerald/10"
                                    onClick={() => openEditProduct(product)}
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground hover:text-red-600 hover:bg-red-50"
                                    onClick={() => openDeleteConfirm(product)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}

              {/* Iklan Sorot */}
              {activeTab === "ads" && (
                <motion.div key="ads" variants={tabVariants} initial="hidden" animate="visible" exit="exit">
                  {/* Submit Form */}
                  <Card className="mb-6 border-0 shadow-sm bg-gradient-to-r from-amber-50/80 to-orange-50/60 ring-1 ring-amber-200/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-vesta-amber/15 flex items-center justify-center">
                          <Sparkles className="h-4.5 w-4.5 text-vesta-amber-dark" />
                        </div>
                        Ajukan Iklan Sorot
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-1">
                          <label className="text-sm font-medium mb-1.5 block">Pilih Produk</label>
                          <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih produk..." />
                            </SelectTrigger>
                            <SelectContent>
                              {products.filter(p => !ads.some(a => a.productId === p.id && a.status !== 'rejected')).map((p) => (
                                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex flex-col justify-end">
                          <div className="p-4 rounded-xl bg-white border border-amber-100 text-center shadow-sm">
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Biaya per hari</p>
                            <p className="text-xl font-bold text-vesta-emerald">Rp15.000</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">Maks 5 produk</p>
                          </div>
                        </div>
                        <div className="flex flex-col justify-end gap-2">
                          {/* Dummy QR Code */}
                          <div className="h-16 rounded-xl bg-white flex items-center justify-center text-xs text-muted-foreground border border-amber-100 shadow-sm">
                            <div className="text-center">
                              <svg className="h-6 w-6 mx-auto mb-0.5 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="3" height="3"/><rect x="18" y="14" width="3" height="3"/><rect x="14" y="18" width="3" height="3"/><rect x="18" y="18" width="3" height="3"/></svg>
                              QR Code Pembayaran
                            </div>
                          </div>
                          <Button
                            className="bg-vesta-emerald hover:bg-vesta-emerald-dark text-white shadow-sm"
                            onClick={handleAdSubmit}
                            disabled={!selectedProduct || submittingAd}
                          >
                            {submittingAd ? "Mengajukan..." : "Ajukan Iklan"}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Ads List */}
                  <h3 className="text-base font-semibold mb-3">Riwayat Iklan Sorot</h3>
                  {ads.length === 0 ? (
                    <Card className="border-0 shadow-sm">
                      <div className="flex flex-col items-center justify-center py-14 text-center">
                        <div className="h-16 w-16 rounded-2xl bg-vesta-amber/10 flex items-center justify-center mb-4">
                          <Sparkles className="h-8 w-8 text-vesta-amber/30" />
                        </div>
                        <p className="font-medium text-muted-foreground">Belum ada iklan sorot</p>
                        <p className="text-sm text-muted-foreground/60 mt-1">Ajukan iklan sorot untuk menampilkan produk Anda di halaman utama</p>
                      </div>
                    </Card>
                  ) : (
                    <div className="space-y-3">
                      {ads.map((ad, idx) => {
                        const statusConfig: Record<string, { dotColor: string; lineColor: string; bgColor: string }> = {
                          pending: { dotColor: "bg-amber-400", lineColor: "bg-amber-200", bgColor: "from-amber-50/50" },
                          active: { dotColor: "bg-emerald-400", lineColor: "bg-emerald-200", bgColor: "from-emerald-50/50" },
                          rejected: { dotColor: "bg-red-400", lineColor: "bg-red-200", bgColor: "from-red-50/50" },
                        };
                        const cfg = statusConfig[ad.status] || statusConfig.pending;

                        return (
                          <motion.div
                            key={ad.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25, delay: idx * 0.05 }}
                          >
                            <Card className={`border-0 shadow-sm hover:shadow-md transition-all duration-200 bg-gradient-to-r ${cfg.bgColor} to-transparent`}>
                              <CardContent className="p-4 flex items-center gap-4">
                                {/* Status Timeline Indicator */}
                                <div className="flex flex-col items-center gap-0 shrink-0">
                                  <div className={`h-3 w-3 rounded-full ${cfg.dotColor} ring-4 ring-white`} />
                                  <div className={`w-0.5 h-8 ${cfg.lineColor}`} />
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                  <h4 className="text-sm font-semibold truncate">{ad.product.name}</h4>
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[11px] text-muted-foreground">
                                    <span>Diajukan: {formatDate(ad.createdAt)}</span>
                                    {ad.expiresAt && ad.status === "active" && (
                                      <span className="text-emerald-600 flex items-center gap-1">
                                        <Clock className="h-3 w-3" /> Sampai: {formatDate(ad.expiresAt)}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {statusBadge(ad.status)}
                              </CardContent>
                            </Card>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}

              {/* Analytics */}
              {activeTab === "analytics" && (
                <motion.div key="analytics" variants={tabVariants} initial="hidden" animate="visible" exit="exit">
                  {/* Visual Stat Cards */}
                  <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6">
                    {[
                      { label: "Klik WhatsApp", value: analytics?.stats.waClicks || 0, icon: MessageCircle, color: "text-green-600", bg: "bg-green-50", ring: "ring-green-500/20" },
                      { label: "Klik Telepon", value: analytics?.stats.phoneClicks || 0, icon: Phone, color: "text-sky-600", bg: "bg-sky-50", ring: "ring-sky-500/20" },
                      { label: "Klik Website", value: analytics?.stats.websiteClicks || 0, icon: Globe, color: "text-violet-600", bg: "bg-violet-50", ring: "ring-violet-500/20" },
                    ].map((stat, idx) => (
                      <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: idx * 0.08 }}
                      >
                        <Card className="border-0 shadow-sm text-center">
                          <CardContent className="p-4 sm:p-5">
                            <div className={`flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl ${stat.bg} ring-4 ${stat.ring} mx-auto mb-2`}>
                              <stat.icon className={`h-5 w-5 sm:h-6 sm:w-6 ${stat.color}`} />
                            </div>
                            <p className="text-2xl sm:text-3xl font-bold text-foreground">{stat.value.toLocaleString("id-ID")}</p>
                            <p className="text-[11px] text-muted-foreground mt-0.5">{stat.label}</p>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>

                  {/* Klik per Hari - CSS Bar Chart */}
                  {dailyData.length > 0 && (
                    <Card className="border-0 shadow-sm mb-6">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-semibold flex items-center gap-2">
                          <BarChart3 className="h-4 w-4 text-muted-foreground" />
                          Klik per Hari (7 Hari Terakhir)
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-end justify-between gap-2 sm:gap-3 h-36 sm:h-44">
                          {dailyData.map((day, idx) => (
                            <motion.div
                              key={day.date}
                              className="flex-1 flex flex-col items-center gap-2"
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.35, delay: idx * 0.06 }}
                            >
                              <span className="text-xs font-semibold text-foreground">{day.count}</span>
                              <div className="w-full max-w-[40px] rounded-t-lg bg-gradient-to-t from-vesta-emerald to-emerald-400 relative overflow-hidden" style={{ height: `${Math.max((day.count / maxClicks) * 100, 4)}%` }}>
                                <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent" />
                              </div>
                              <span className="text-[10px] sm:text-xs text-muted-foreground text-center leading-tight">{day.date}</span>
                            </motion.div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* All Activities */}
                  <Card className="border-0 shadow-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-semibold">
                        Semua Aktivitas <span className="text-muted-foreground font-normal">({analytics?.recentClicks.length || 0})</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-1 max-h-96 overflow-y-auto scrollbar-thin">
                        {analytics?.recentClicks.map((click) => {
                          const ct = CLICK_TYPE_LABELS[click.clickType] || CLICK_TYPE_LABELS.product_view;
                          return (
                            <div key={click.id} className="flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-muted/60 transition-colors border-b border-border/30 last:border-0">
                              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${ct.color} shrink-0`}>
                                {ct.icon}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{click.productName}</p>
                                <p className="text-[11px] text-muted-foreground">{ct.label}</p>
                              </div>
                              <p className="text-[10px] text-muted-foreground/60 shrink-0">{formatRelativeTime(click.createdAt)}</p>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Inquiries */}
              {activeTab === "inquiries" && (
                <motion.div key="inquiries" variants={tabVariants} initial="hidden" animate="visible" exit="exit">
                  <h3 className="text-base font-semibold mb-4">Pesan Masuk <span className="text-muted-foreground font-normal">({inquiries.length})</span></h3>
                  {inquiriesLoading ? (
                    <div className="space-y-3">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-24 w-full rounded-xl" />
                      ))}
                    </div>
                  ) : inquiries.length === 0 ? (
                    <Card className="border-0 shadow-sm">
                      <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="h-16 w-16 rounded-2xl bg-sky-50 flex items-center justify-center mb-4">
                          <Inbox className="h-8 w-8 text-sky-300" />
                        </div>
                        <p className="font-medium text-muted-foreground">Belum ada pesan masuk</p>
                        <p className="text-sm text-muted-foreground/60 mt-1">Pesan dari pembeli akan muncul di sini</p>
                      </div>
                    </Card>
                  ) : (
                    <div className="space-y-2 max-h-[600px] overflow-y-auto scrollbar-thin">
                      {inquiries.map((inquiry, idx) => (
                        <motion.div
                          key={inquiry.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.25, delay: idx * 0.03 }}
                        >
                          <Card
                            className={`border-0 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer ${!inquiry.isRead ? "bg-sky-50/40 ring-1 ring-sky-200/50" : ""}`}
                            onClick={() => openInquiryDialog(inquiry)}
                          >
                            <CardContent className="p-4 flex items-start gap-3">
                              {/* Read/Unread Indicator */}
                              <div className="mt-1.5 shrink-0">
                                {!inquiry.isRead ? (
                                  <div className="h-2.5 w-2.5 rounded-full bg-blue-500 ring-4 ring-blue-100" />
                                ) : (
                                  <div className="h-2.5 w-2.5 rounded-full bg-gray-300" />
                                )}
                              </div>

                              {/* Content */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <h4 className={`text-sm font-semibold truncate ${!inquiry.isRead ? "text-foreground" : "text-muted-foreground"}`}>
                                    {inquiry.product.name}
                                  </h4>
                                  <span className="text-[10px] text-muted-foreground/70 shrink-0">{formatRelativeTime(inquiry.createdAt)}</span>
                                </div>
                                <p className="text-[11px] text-muted-foreground mt-0.5">
                                  {inquiry.buyerName || "Anonim"}
                                </p>
                                <p className="text-xs text-muted-foreground/80 mt-1 line-clamp-2 leading-relaxed">
                                  {inquiry.message}
                                </p>
                                {inquiry.reply && (
                                  <div className="mt-2 flex items-start gap-1.5 bg-emerald-50/80 rounded-md px-2.5 py-1.5">
                                    <Send className="h-3 w-3 text-emerald-600 mt-0.5 shrink-0" />
                                    <p className="text-[11px] text-emerald-700 line-clamp-1">{inquiry.reply}</p>
                                  </div>
                                )}
                              </div>

                              {/* Icon */}
                              <div className="shrink-0 mt-0.5">
                                {inquiry.isRead ? (
                                  <MailOpen className="h-4 w-4 text-muted-foreground/40" />
                                ) : (
                                  <Mail className="h-4 w-4 text-blue-500" />
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </Tabs>
        )}
      </div>

      {/* ===== Product Form Dialog (Add / Edit) ===== */}
      <Dialog open={productDialogOpen} onOpenChange={(open) => {
        if (!open) { setProductFormErrors({}); }
        setProductDialogOpen(open);
      }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProduct ? "Edit Produk" : "Tambah Produk Baru"}</DialogTitle>
            <DialogDescription>
              {editingProduct ? "Ubah informasi produk Anda di bawah ini." : "Isi detail produk yang ingin Anda tambahkan."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="pf-name">Nama Produk <span className="text-destructive">*</span></Label>
              <Input
                id="pf-name"
                placeholder="contoh: Tepung Terigu Protein Tinggi"
                value={productForm.name}
                onChange={(e) => setProductForm((p) => ({ ...p, name: e.target.value }))}
                className={productFormErrors.name ? "border-destructive" : ""}
              />
              {productFormErrors.name && <p className="text-xs text-destructive">{productFormErrors.name}</p>}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="pf-desc">Deskripsi</Label>
              <Textarea
                id="pf-desc"
                placeholder="Jelaskan spesifikasi, kualitas, dan keunggulan produk..."
                value={productForm.description}
                onChange={(e) => setProductForm((p) => ({ ...p, description: e.target.value }))}
                rows={3}
                className="resize-none"
              />
            </div>

            {/* Category + City */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Kategori <span className="text-destructive">*</span></Label>
                <Select value={productForm.categoryId} onValueChange={(v) => setProductForm((p) => ({ ...p, categoryId: v }))}>
                  <SelectTrigger className={productFormErrors.categoryId ? "border-destructive" : ""}>
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {productFormErrors.categoryId && <p className="text-xs text-destructive">{productFormErrors.categoryId}</p>}
              </div>
              <div className="space-y-2">
                <Label>Kota</Label>
                <Select value={productForm.city} onValueChange={(v) => setProductForm((p) => ({ ...p, city: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kota" />
                  </SelectTrigger>
                  <SelectContent>
                    {CITIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Price + Unit + MOQ */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pf-price">Harga (Rp)</Label>
                <Input
                  id="pf-price"
                  type="number"
                  placeholder="0"
                  value={productForm.price}
                  onChange={(e) => setProductForm((p) => ({ ...p, price: e.target.value }))}
                  className={productFormErrors.price ? "border-destructive" : ""}
                />
                {productFormErrors.price && <p className="text-xs text-destructive">{productFormErrors.price}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="pf-unit">Satuan</Label>
                <Input
                  id="pf-unit"
                  placeholder="kg, liter, pack..."
                  value={productForm.unit}
                  onChange={(e) => setProductForm((p) => ({ ...p, unit: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pf-moq">MOQ</Label>
                <Input
                  id="pf-moq"
                  type="number"
                  placeholder="1"
                  value={productForm.moq}
                  onChange={(e) => setProductForm((p) => ({ ...p, moq: e.target.value }))}
                  className={productFormErrors.moq ? "border-destructive" : ""}
                />
                {productFormErrors.moq && <p className="text-xs text-destructive">{productFormErrors.moq}</p>}
              </div>
            </div>

            {/* WhatsApp + Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pf-wa">WhatsApp <span className="text-destructive">*</span></Label>
                <Input
                  id="pf-wa"
                  type="tel"
                  placeholder="081234567890"
                  value={productForm.whatsapp}
                  onChange={(e) => setProductForm((p) => ({ ...p, whatsapp: e.target.value }))}
                  className={productFormErrors.whatsapp ? "border-destructive" : ""}
                />
                {productFormErrors.whatsapp && <p className="text-xs text-destructive">{productFormErrors.whatsapp}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="pf-phone">Telepon</Label>
                <Input
                  id="pf-phone"
                  type="tel"
                  placeholder="021 1234 5678"
                  value={productForm.phone}
                  onChange={(e) => setProductForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
            </div>

            {/* Website */}
            <div className="space-y-2">
              <Label htmlFor="pf-website">Website</Label>
              <Input
                id="pf-website"
                placeholder="https://www.contoh.com"
                value={productForm.website}
                onChange={(e) => setProductForm((p) => ({ ...p, website: e.target.value }))}
              />
            </div>

            {/* Image URL */}
            <div className="space-y-2">
              <Label htmlFor="pf-image">URL Gambar</Label>
              <Input
                id="pf-image"
                placeholder="https://contoh.com/gambar-produk.jpg"
                value={productForm.imageUrl}
                onChange={(e) => setProductForm((p) => ({ ...p, imageUrl: e.target.value }))}
              />
            </div>

            {/* Checkboxes */}
            <div className="flex items-center gap-6 pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-sm">
                <Checkbox
                  checked={productForm.isHalal}
                  onCheckedChange={(checked) => setProductForm((p) => ({ ...p, isHalal: !!checked }))}
                  className="data-[state=checked]:bg-vesta-emerald data-[state=checked]:border-vesta-emerald"
                />
                Sertifikasi Halal
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-sm">
                <Checkbox
                  checked={productForm.isBpom}
                  onCheckedChange={(checked) => setProductForm((p) => ({ ...p, isBpom: !!checked }))}
                  className="data-[state=checked]:bg-vesta-emerald data-[state=checked]:border-vesta-emerald"
                />
                Terdaftar BPOM
              </label>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setProductDialogOpen(false)}
              disabled={productFormSubmitting}
            >
              Batal
            </Button>
            <Button
              className="bg-vesta-emerald hover:bg-vesta-emerald-dark text-white"
              onClick={handleProductSubmit}
              disabled={productFormSubmitting}
            >
              {productFormSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {editingProduct ? "Menyimpan..." : "Menambahkan..."}
                </>
              ) : (
                editingProduct ? "Simpan Perubahan" : "Tambah Produk"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== Delete Confirmation AlertDialog ===== */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Produk?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus <strong>{deletingProduct?.name}</strong>? Produk yang dihapus tidak dapat dikembalikan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Menghapus...
                </>
              ) : (
                "Hapus"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ===== Inquiry Detail Dialog ===== */}
      <Dialog open={inquiryDialogOpen} onOpenChange={setInquiryDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedInquiry?.isRead ? (
                <MailOpen className="h-5 w-5 text-muted-foreground" />
              ) : (
                <Mail className="h-5 w-5 text-blue-500" />
              )}
              Detail Pesan
            </DialogTitle>
            <DialogDescription>
              Pesan mengenai <strong>{selectedInquiry?.product.name}</strong>
            </DialogDescription>
          </DialogHeader>

          {selectedInquiry && (
            <div className="space-y-4">
              {/* Buyer Info */}
              <div className="rounded-xl bg-muted/50 p-3 space-y-1.5">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Info Pembeli</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                  <div>
                    <span className="text-[11px] text-muted-foreground">Nama</span>
                    <p className="font-medium">{selectedInquiry.buyerName || "Tidak disertakan"}</p>
                  </div>
                  <div>
                    <span className="text-[11px] text-muted-foreground">Telepon</span>
                    <p className="font-medium">{selectedInquiry.buyerPhone || "Tidak disertakan"}</p>
                  </div>
                  <div>
                    <span className="text-[11px] text-muted-foreground">Email</span>
                    <p className="font-medium truncate">{selectedInquiry.buyerEmail || "Tidak disertakan"}</p>
                  </div>
                </div>
              </div>

              {/* Message */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Pesan</p>
                <div className="rounded-xl bg-background border p-3">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{selectedInquiry.message}</p>
                  <p className="text-[10px] text-muted-foreground/60 mt-2">{formatDate(selectedInquiry.createdAt)}</p>
                </div>
              </div>

              {/* Existing Reply */}
              {selectedInquiry.reply && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Balasan Anda</p>
                  <div className="rounded-xl bg-emerald-50/60 border border-emerald-200/50 p-3">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap text-emerald-800">{selectedInquiry.reply}</p>
                    {selectedInquiry.repliedAt && (
                      <p className="text-[10px] text-emerald-600/60 mt-2">{formatDate(selectedInquiry.repliedAt)}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Reply Form */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Tulis Balasan</p>
                <Textarea
                  placeholder="Tulis balasan Anda di sini..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows={3}
                  className="resize-none"
                />
              </div>
            </div>
          )}

          <DialogFooter className="flex-col sm:flex-row gap-2">
            {!selectedInquiry?.isRead && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleMarkAsRead}
                disabled={markingRead}
                className="w-full sm:w-auto"
              >
                {markingRead ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <CheckCheck className="h-4 w-4 mr-1.5" />}
                Tandai Sudah Dibaca
              </Button>
            )}
            <div className="flex-1" />
            <Button
              className="bg-vesta-emerald hover:bg-vesta-emerald-dark text-white shadow-sm w-full sm:w-auto"
              onClick={handleReplySend}
              disabled={replySending || !replyText.trim()}
            >
              {replySending ? (
                <><Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> Mengirim...</>
              ) : (
                <><Send className="h-4 w-4 mr-1.5" /> Kirim Balasan</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}