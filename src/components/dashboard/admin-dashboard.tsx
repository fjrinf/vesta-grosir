"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ArrowLeft,
  LogOut,
  Package,
  Store,
  Sparkles,
  Clock,
  Eye,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Image as ImageIcon,
  Loader2,
  Tag,
  Shield,
  UserCheck,
  UserX,
  TrendingUp,
  Wallet,
  Pencil,
  ToggleLeft,
  ToggleRight,
  Ban,
  Inbox,
  Mail,
  MailOpen,
  Eye as EyeIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

// --- Types ---
interface HighlightAd {
  id: string;
  supplierId: string;
  productId: string;
  paymentProofUrl: string | null;
  status: string;
  expiresAt: string | null;
  approvedAt: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
  supplier: {
    id: string;
    companyName: string | null;
    city: string | null;
    isVerified: boolean;
  };
  product: {
    id: string;
    name: string;
    slug: string;
    price: number | null;
    unit: string | null;
    imageUrl: string | null;
    isActive: boolean;
  };
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number | null;
  unit: string | null;
  moq: number | null;
  isHalal: boolean;
  isBpom: boolean;
  imageUrl: string | null;
  city: string | null;
  views: number;
  isActive: boolean;
  createdAt: string;
  category: { id: string; name: string; slug: string };
  supplier: { id: string; companyName: string | null; city: string | null; isVerified: boolean };
}

interface UserItem {
  id: string;
  email: string;
  name: string | null;
  role: string;
  companyName: string | null;
  phone: string | null;
  city: string | null;
  website: string | null;
  isVerified: boolean;
  createdAt: string;
  productCount: number;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
}

interface InquiryItem {
  id: string;
  productId: string;
  supplierId: string;
  buyerName: string | null;
  buyerPhone: string | null;
  buyerEmail: string | null;
  message: string;
  isRead: boolean;
  reply: string | null;
  createdAt: string;
  productName: string;
  supplierName: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// --- Animation Variants ---
const tabVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
  exit: { opacity: 0, y: -4, transition: { duration: 0.15 } },
};

const cardStagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

const cardItem = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: "easeOut" } },
};

function getRelativeTimeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMin = Math.floor((now - then) / 60000);
  if (diffMin < 1) return "Baru saja";
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay} hari lalu`;
  return new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

// --- Status Badge ---
function StatusBadge({ status }: { status: string }) {
  const configs: Record<string, { label: string; icon: React.ReactNode; className: string }> = {
    pending: {
      label: "Pending",
      icon: <Clock className="h-3 w-3 mr-1" />,
      className: "bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100",
    },
    active: {
      label: "Aktif",
      icon: <CheckCircle2 className="h-3 w-3 mr-1" />,
      className: "bg-emerald-100 text-emerald-700 border-emerald-300 hover:bg-emerald-100",
    },
    rejected: {
      label: "Ditolak",
      icon: <XCircle className="h-3 w-3 mr-1" />,
      className: "bg-red-100 text-red-700 border-red-200 hover:bg-red-100",
    },
  };
  const cfg = configs[status];
  if (!cfg) return <Badge variant="secondary">{status}</Badge>;
  return <Badge className={cfg.className}>{cfg.icon}{cfg.label}</Badge>;
}

// --- Format Helpers ---
function formatDate(dateStr: string | null) {
  if (!dateStr) return "-";
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatShortDate(dateStr: string | null) {
  if (!dateStr) return "-";
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatCurrency(price: number | null, unit: string | null) {
  if (!price) return "-";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(price) + (unit ? `/${unit}` : "");
}

function getTimeUntilExpiry(expiresAt: string | null): string {
  if (!expiresAt) return "-";
  const now = new Date();
  const expiry = new Date(expiresAt);
  const diff = expiry.getTime() - now.getTime();

  if (diff <= 0) return "Sudah expired";

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (hours > 0) return `${hours} jam ${minutes} menit lagi`;
  return `${minutes} menit lagi`;
}

// --- Skeleton ---
function TableSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 items-center">
          {Array.from({ length: cols }).map((_, c) => (
            <div
              key={c}
              className="h-4 bg-muted rounded animate-pulse flex-1"
            />
          ))}
        </div>
      ))}
    </div>
  );
}

// --- Pagination Component ---
function PaginationControls({
  pagination,
  onPageChange,
}: {
  pagination: Pagination;
  onPageChange: (page: number) => void;
}) {
  const { page, totalPages } = pagination;
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-border/60">
      <p className="text-sm text-muted-foreground">
        Halaman {page} dari {totalPages} ({pagination.total} data)
      </p>
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="h-8"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="sr-only sm:not-sr-only ml-1">Sebelumnya</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="h-8"
        >
          <span className="sr-only sm:not-sr-only mr-1">Selanjutnya</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ===== MAIN COMPONENT =====
interface AdminDashboardProps {
  adminId: string;
  onLogout: () => void;
  onBack: () => void;
}

export function AdminDashboard({ adminId, onLogout, onBack }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview");

  // Overview stats
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalSuppliers: 0,
    activeAds: 0,
    pendingAds: 0,
  });
  const [statsLoading, setStatsLoading] = useState(true);

  // Ads state
  const [ads, setAds] = useState<HighlightAd[]>([]);
  const [adsPagination, setAdsPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [adsLoading, setAdsLoading] = useState(true);
  const [adsFilter, setAdsFilter] = useState("all");

  // Products state
  const [products, setProducts] = useState<Product[]>([]);
  const [productsPagination, setProductsPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsSearch, setProductsSearch] = useState("");

  // Users state
  const [users, setUsers] = useState<UserItem[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);

  // Categories state
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState("");
  const [editCatDesc, setEditCatDesc] = useState("");

  // Dialogs
  const [proofDialogOpen, setProofDialogOpen] = useState(false);
  const [selectedAd, setSelectedAd] = useState<HighlightAd | null>(null);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [confirmApproveOpen, setConfirmApproveOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmDeactivateOpen, setConfirmDeactivateOpen] = useState(false);
  const [confirmToggleVerifyOpen, setConfirmToggleVerifyOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [confirmToggleCatOpen, setConfirmToggleCatOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  // Inquiries state
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(true);
  const [inquiryFilter, setInquiryFilter] = useState<"all" | "unread">("all");
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryItem | null>(null);
  const [inquiryDetailOpen, setInquiryDetailOpen] = useState(false);

  // Fetch overview stats
  const fetchStats = useCallback(async () => {
    try {
      const [adsRes, usersRes, productsRes] = await Promise.all([
        fetch("/api/admin/highlight-ads?status=pending&limit=1"),
        fetch("/api/admin/users"),
        fetch("/api/admin/products?limit=1"),
      ]);
      const adsData = await adsRes.json();
      const usersData = await usersRes.json();
      const productsData = await productsRes.json();

      setStats({
        totalProducts: productsData.pagination?.total || 0,
        totalSuppliers: (usersData.users || []).filter((u: UserItem) => u.role === "supplier").length,
        activeAds: 0, // Will update from full ads fetch
        pendingAds: adsData.pagination?.total || 0,
      });

      // Also get active count
      const activeRes = await fetch("/api/admin/highlight-ads?status=active&limit=1");
      const activeData = await activeRes.json();
      setStats((prev) => ({
        ...prev,
        activeAds: activeData.pagination?.total || 0,
      }));
    } catch {
      console.error("Failed to fetch stats");
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Fetch ads
  const fetchAds = useCallback(async (page = 1, status = "all") => {
    setAdsLoading(true);
    try {
      const query = new URLSearchParams({
        page: page.toString(),
        limit: "10",
      });
      if (status !== "all") query.set("status", status);

      const res = await fetch(`/api/admin/highlight-ads?${query}`);
      const data = await res.json();
      setAds(data.ads || []);
      setAdsPagination(data.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 });
    } catch {
      console.error("Failed to fetch ads");
    } finally {
      setAdsLoading(false);
    }
  }, []);

  // Fetch products
  const fetchProducts = useCallback(async (page = 1, q = "") => {
    setProductsLoading(true);
    try {
      const query = new URLSearchParams({
        page: page.toString(),
        limit: "10",
      });
      if (q) query.set("q", q);

      const res = await fetch(`/api/admin/products?${query}`);
      const data = await res.json();
      setProducts(data.products || []);
      setProductsPagination(data.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 });
    } catch {
      console.error("Failed to fetch products");
    } finally {
      setProductsLoading(false);
    }
  }, []);

  // Fetch users
  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      setUsers(data.users || []);
    } catch {
      console.error("Failed to fetch users");
    } finally {
      setUsersLoading(false);
    }
  }, []);

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    setCategoriesLoading(true);
    try {
      const res = await fetch("/api/admin/categories");
      const data = await res.json();
      setCategories(data.categories || []);
    } catch {
      console.error("Failed to fetch categories");
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  // Initial loads
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    if (activeTab === "ads") fetchAds(1, adsFilter);
  }, [activeTab, adsFilter, fetchAds]);

  useEffect(() => {
    if (activeTab === "products") fetchProducts(1, productsSearch);
  }, [activeTab, fetchProducts]);

  useEffect(() => {
    if (activeTab === "suppliers") fetchUsers();
  }, [activeTab, fetchUsers]);

  useEffect(() => {
    if (activeTab === "categories") fetchCategories();
  }, [activeTab, fetchCategories]);

  // Inquiries
  const fetchInquiries = useCallback(async () => {
    setInquiriesLoading(true);
    try {
      const res = await fetch(`/api/admin/inquiries?adminId=${adminId}`);
      if (res.ok) {
        const data = await res.json();
        setInquiries(data.inquiries || []);
      }
    } catch {
      console.error("Failed to fetch inquiries");
    } finally {
      setInquiriesLoading(false);
    }
  }, [adminId]);

  useEffect(() => {
    if (activeTab === "inquiries") fetchInquiries();
  }, [activeTab, fetchInquiries]);

  // Handle approve
  const handleApprove = async () => {
    if (!selectedAd) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/highlight-ads/${selectedAd.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve" }),
      });
      if (res.ok) {
        setConfirmApproveOpen(false);
        fetchAds(adsPagination.page, adsFilter);
        fetchStats();
        setSelectedAd(null);
        toast.success("Iklan sorot berhasil disetujui");
      }
    } catch {
      console.error("Failed to approve ad");
    } finally {
      setActionLoading(false);
    }
  };

  // Handle reject
  const handleReject = async () => {
    if (!selectedAd || !rejectReason.trim()) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/highlight-ads/${selectedAd.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reject", rejectionReason: rejectReason }),
      });
      if (res.ok) {
        setRejectDialogOpen(false);
        setRejectReason("");
        fetchAds(adsPagination.page, adsFilter);
        fetchStats();
        setSelectedAd(null);
        toast.success("Iklan sorot ditolak");
      }
    } catch {
      console.error("Failed to reject ad");
    } finally {
      setActionLoading(false);
    }
  };

  // Handle deactivate
  const handleDeactivate = async () => {
    if (!selectedAd) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/highlight-ads/${selectedAd.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reject", rejectionReason: "Dinonaktifkan oleh admin" }),
      });
      if (res.ok) {
        setConfirmDeactivateOpen(false);
        fetchAds(adsPagination.page, adsFilter);
        fetchStats();
        setSelectedAd(null);
        toast.success("Iklan sorot dinonaktifkan");
      }
    } catch {
      console.error("Failed to deactivate ad");
    } finally {
      setActionLoading(false);
    }
  };

  // Handle toggle verification
  const handleToggleVerify = async () => {
    if (!selectedUser) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isVerified: !selectedUser.isVerified }),
      });
      if (res.ok) {
        setConfirmToggleVerifyOpen(false);
        fetchUsers();
        setSelectedUser(null);
        toast.success(selectedUser.isVerified ? "Verifikasi dicabut" : "Supplier diverifikasi");
      }
    } catch {
      console.error("Failed to toggle verification");
    } finally {
      setActionLoading(false);
    }
  };

  // Handle toggle category active
  const handleToggleCategory = async () => {
    if (!selectedCategory) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/categories/${selectedCategory.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !selectedCategory.isActive }),
      });
      if (res.ok) {
        setConfirmToggleCatOpen(false);
        fetchCategories();
        setSelectedCategory(null);
        toast.success(selectedCategory.isActive ? "Kategori dinonaktifkan" : "Kategori diaktifkan");
      }
    } catch {
      console.error("Failed to toggle category");
    } finally {
      setActionLoading(false);
    }
  };

  // Ad filter tabs
  const adFilterTabs = [
    { value: "all", label: "Semua", count: adsPagination.total },
    { value: "pending", label: "Pending", icon: <Clock className="h-3 w-3" /> },
    { value: "active", label: "Aktif", icon: <CheckCircle2 className="h-3 w-3" /> },
    { value: "rejected", label: "Ditolak", icon: <XCircle className="h-3 w-3" /> },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50/80 to-background">
      {/* Gradient Admin Header */}
      <header className="sticky top-0 z-50 bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 shadow-lg shadow-slate-900/15">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={onBack} className="text-white/70 hover:text-white hover:bg-white/10">
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <Separator orientation="vertical" className="h-6 bg-white/20" />
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center shadow-sm">
                  <Shield className="h-4.5 w-4.5 text-white" />
                </div>
                <div>
                  <span className="font-bold text-sm text-white">Admin Panel</span>
                  <p className="text-[10px] text-white/50 -mt-0.5">VestaGrosir Management</p>
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              className="text-white/60 hover:text-white hover:bg-white/10 gap-1.5"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline text-sm">Keluar</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6 bg-white/80 backdrop-blur-sm border border-gray-200/80 p-1 h-auto gap-1 shadow-sm flex-wrap">
            {[
              { value: "overview", icon: <LayoutGrid className="h-3.5 w-3.5" />, label: "Overview" },
              { value: "ads", icon: <Sparkles className="h-3.5 w-3.5" />, label: "Iklan Sorot" },
              { value: "products", icon: <Package className="h-3.5 w-3.5" />, label: "Produk" },
              { value: "suppliers", icon: <Store className="h-3.5 w-3.5" />, label: "Supplier" },
              { value: "categories", icon: <Tag className="h-3.5 w-3.5" />, label: "Kategori" },
              { value: "inquiries", icon: <Inbox className="h-3.5 w-3.5" />, label: "Pesan Masuk" },
            ].map(tab => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="gap-1.5 text-xs sm:text-sm data-[state=active]:bg-vesta-emerald data-[state=active]:text-white data-[state=active]:shadow-sm rounded-md px-3 sm:px-4 py-2 transition-all"
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <AnimatePresence mode="wait">
            {/* ===== OVERVIEW TAB ===== */}
            {activeTab === "overview" && (
              <motion.div key="overview" variants={tabVariants} initial="hidden" animate="visible" exit="exit">
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
                    <p className="text-muted-foreground mt-1">
                      Selamat datang di panel admin VestaGrosir
                    </p>
                  </div>

                  {/* Stat Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: "Total Supplier", value: stats.totalSuppliers, icon: Store, color: "text-sky-600", bg: "bg-sky-50", ring: "ring-sky-500/20" },
                      { label: "Total Produk", value: stats.totalProducts, icon: Package, color: "text-vesta-emerald", bg: "bg-vesta-emerald/10", ring: "ring-vesta-emerald/20" },
                      { label: "Iklan Aktif", value: stats.activeAds, icon: Sparkles, color: "text-emerald-600", bg: "bg-emerald-50", ring: "ring-emerald-500/20" },
                      { label: "Pendapatan Iklan", value: `Rp${(stats.activeAds * 15000).toLocaleString("id-ID")}`, icon: Wallet, color: "text-amber-600", bg: "bg-amber-50", ring: "ring-amber-500/20" },
                    ].map((stat, idx) => (
                      <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: idx * 0.08, ease: "easeOut" }}
                      >
                        <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
                          <CardContent className="p-4 sm:p-6">
                            <div className="flex items-center gap-3">
                              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg} ring-4 ${stat.ring} shrink-0`}>
                                <stat.icon className={`h-5 w-5 ${stat.color}`} />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs text-muted-foreground">{stat.label}</p>
                                <p className="text-xl sm:text-2xl font-bold leading-tight">
                                  {statsLoading ? (
                                    <span className="inline-block w-16 h-7 bg-muted rounded animate-pulse" />
                                  ) : (
                                    stat.value
                                  )}
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>

                  {/* Quick Actions - Pending Alert */}
                  {stats.pendingAds > 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, delay: 0.35 }}
                    >
                      <Card className="border-0 shadow-sm bg-gradient-to-r from-amber-50 to-orange-50/60 ring-1 ring-amber-200/60">
                        <CardContent className="p-4 sm:p-6">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 ring-4 ring-amber-200/50">
                                <AlertTriangle className="h-5 w-5 text-amber-600" />
                              </div>
                              <div>
                                <p className="font-semibold text-amber-900">{stats.pendingAds} iklan menunggu review</p>
                                <p className="text-sm text-amber-700/70">
                                  Periksa dan setujui iklan sorot dari supplier
                                </p>
                              </div>
                            </div>
                            <Button
                              className="bg-vesta-emerald hover:bg-vesta-emerald-dark text-white shadow-sm shrink-0"
                              onClick={() => {
                                setAdsFilter("pending");
                                setActiveTab("ads");
                              }}
                            >
                              Review Sekarang
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ===== ADS MANAGEMENT TAB ===== */}
            {activeTab === "ads" && (
              <motion.div key="ads" variants={tabVariants} initial="hidden" animate="visible" exit="exit">
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold">Manajemen Iklan Sorot</h2>
                      <p className="text-sm text-muted-foreground">
                        Kelola iklan sorot yang diajukan oleh supplier
                      </p>
                    </div>
                  </div>

                  {/* Filter Tabs */}
                  <div className="flex flex-wrap gap-2">
                    {adFilterTabs.map((ft) => (
                      <Button
                        key={ft.value}
                        variant={adsFilter === ft.value ? "default" : "outline"}
                        size="sm"
                        className={
                          adsFilter === ft.value
                            ? "bg-vesta-emerald hover:bg-vesta-emerald-dark text-white shadow-sm h-8"
                            : "h-8 text-xs"
                        }
                        onClick={() => {
                          setAdsFilter(ft.value);
                          fetchAds(1, ft.value);
                        }}
                      >
                        {ft.icon && <span className="mr-1">{ft.icon}</span>}
                        {ft.label}
                        {ft.count !== undefined && (
                          <Badge variant="secondary" className="ml-1.5 h-5 px-1.5 text-[10px] bg-white/20 text-inherit">
                            {ft.count}
                          </Badge>
                        )}
                      </Button>
                    ))}
                  </div>

                  {/* Ads Card List */}
                  <Card className="border-0 shadow-sm overflow-hidden">
                    {adsLoading ? (
                      <TableSkeleton rows={5} cols={4} />
                    ) : ads.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-14 text-center">
                        <div className="h-16 w-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                          <Sparkles className="h-8 w-8 text-muted-foreground/20" />
                        </div>
                        <p className="font-medium text-muted-foreground">Tidak ada iklan sorot ditemukan</p>
                        <p className="text-sm text-muted-foreground/60 mt-1">
                          {adsFilter !== "all" ? "Coba ubah filter status" : "Belum ada iklan yang diajukan"}
                        </p>
                      </div>
                    ) : (
                      <>
                        {/* Desktop Table */}
                        <div className="hidden md:block max-h-[600px] overflow-y-auto scrollbar-thin">
                          <Table>
                            <TableHeader>
                              <TableRow className="hover:bg-transparent bg-muted/30">
                                <TableHead className="min-w-[160px]">Produk</TableHead>
                                <TableHead className="min-w-[120px]">Supplier</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="hidden lg:table-cell">Tanggal</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {ads.map((ad, idx) => (
                                <motion.tr
                                  key={ad.id}
                                  className="border-b border-border/40 last:border-0 hover:bg-muted/30 transition-colors"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ duration: 0.2, delay: idx * 0.03 }}
                                >
                                  <TableCell>
                                    <div className="font-medium text-sm">{ad.product.name}</div>
                                    <div className="text-xs text-muted-foreground mt-0.5">
                                      {formatCurrency(ad.product.price, ad.product.unit)}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <div className="text-sm">{ad.supplier.companyName || "-"}</div>
                                    <div className="text-xs text-muted-foreground">{ad.supplier.city || "-"}</div>
                                  </TableCell>
                                  <TableCell>
                                    <StatusBadge status={ad.status} />
                                    {ad.status === "active" && ad.expiresAt && (
                                      <p className="text-xs text-emerald-600 mt-1.5 flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {getTimeUntilExpiry(ad.expiresAt)}
                                      </p>
                                    )}
                                  </TableCell>
                                  <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                                    {formatShortDate(ad.createdAt)}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                      {ad.status === "pending" && (
                                        <>
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                              setSelectedAd(ad);
                                              setProofDialogOpen(true);
                                            }}
                                            className="text-xs h-8"
                                          >
                                            <ImageIcon className="h-3.5 w-3.5 mr-1" />
                                            <span className="hidden lg:inline">Bukti</span>
                                          </Button>
                                          <Button
                                            size="sm"
                                            onClick={() => {
                                              setSelectedAd(ad);
                                              setConfirmApproveOpen(true);
                                            }}
                                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8 shadow-sm"
                                          >
                                            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                                            Setujui
                                          </Button>
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                              setSelectedAd(ad);
                                              setRejectReason("");
                                              setRejectDialogOpen(true);
                                            }}
                                            className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 text-xs h-8"
                                          >
                                            <XCircle className="h-3.5 w-3.5 mr-1" />
                                            Tolak
                                          </Button>
                                        </>
                                      )}
                                      {ad.status === "active" && (
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => {
                                            setSelectedAd(ad);
                                            setConfirmDeactivateOpen(true);
                                          }}
                                          className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 text-xs h-8"
                                        >
                                          <Ban className="h-3.5 w-3.5 mr-1" />
                                          Nonaktifkan
                                        </Button>
                                      )}
                                      {ad.status === "rejected" && (
                                        <span className="text-xs text-muted-foreground max-w-[150px] truncate block" title={ad.rejectionReason || undefined}>
                                          {ad.rejectionReason || "-"}
                                        </span>
                                      )}
                                    </div>
                                  </TableCell>
                                </motion.tr>
                              ))}
                            </TableBody>
                          </Table>
                        </div>

                        {/* Mobile Card List */}
                        <div className="md:hidden max-h-[600px] overflow-y-auto scrollbar-thin">
                          <div className="divide-y divide-border/40">
                            {ads.map((ad, idx) => (
                              <motion.div
                                key={ad.id}
                                className="p-4"
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2, delay: idx * 0.04 }}
                              >
                                <div className="flex items-start justify-between gap-2 mb-2">
                                  <div className="min-w-0">
                                    <p className="font-medium text-sm truncate">{ad.product.name}</p>
                                    <p className="text-xs text-muted-foreground">{ad.supplier.companyName || "-"} · {ad.supplier.city || "-"}</p>
                                  </div>
                                  <StatusBadge status={ad.status} />
                                </div>
                                <div className="flex items-center justify-between">
                                  <div className="text-xs text-muted-foreground">
                                    {formatShortDate(ad.createdAt)}
                                    {ad.status === "active" && ad.expiresAt && (
                                      <span className="text-emerald-600 ml-2">{getTimeUntilExpiry(ad.expiresAt)}</span>
                                    )}
                                    {ad.status === "rejected" && ad.rejectionReason && (
                                      <span className="block mt-0.5 truncate max-w-[200px]">{ad.rejectionReason}</span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {ad.status === "pending" && (
                                      <>
                                        <Button
                                          size="sm"
                                          onClick={() => { setSelectedAd(ad); setConfirmApproveOpen(true); }}
                                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] h-7 px-2.5"
                                        >
                                          <CheckCircle2 className="h-3 w-3 mr-0.5" /> Setujui
                                        </Button>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => { setSelectedAd(ad); setRejectReason(""); setRejectDialogOpen(true); }}
                                          className="text-red-600 border-red-200 hover:bg-red-50 text-[11px] h-7 px-2.5"
                                        >
                                          <XCircle className="h-3 w-3 mr-0.5" /> Tolak
                                        </Button>
                                      </>
                                    )}
                                    {ad.status === "active" && (
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => { setSelectedAd(ad); setConfirmDeactivateOpen(true); }}
                                        className="text-red-600 border-red-200 hover:bg-red-50 text-[11px] h-7 px-2.5"
                                      >
                                        <Ban className="h-3 w-3 mr-0.5" /> Nonaktifkan
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        </div>

                        <PaginationControls
                          pagination={adsPagination}
                          onPageChange={(p) => fetchAds(p, adsFilter)}
                        />
                      </>
                    )}
                  </Card>
                </div>
              </motion.div>
            )}

            {/* ===== PRODUCTS TAB ===== */}
            {activeTab === "products" && (
              <motion.div key="products" variants={tabVariants} initial="hidden" animate="visible" exit="exit">
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold">Daftar Produk</h2>
                      <p className="text-sm text-muted-foreground">
                        Semua produk yang terdaftar di platform
                      </p>
                    </div>
                    <div className="relative w-full sm:w-72">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Cari produk..."
                        className="pl-9 h-10"
                        value={productsSearch}
                        onChange={(e) => {
                          setProductsSearch(e.target.value);
                          fetchProducts(1, e.target.value);
                        }}
                      />
                    </div>
                  </div>

                  <Card className="border-0 shadow-sm overflow-hidden">
                    {productsLoading ? (
                      <TableSkeleton rows={5} cols={6} />
                    ) : products.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-14 text-center">
                        <div className="h-16 w-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                          <Package className="h-8 w-8 text-muted-foreground/20" />
                        </div>
                        <p className="font-medium text-muted-foreground">Tidak ada produk ditemukan</p>
                        <p className="text-sm text-muted-foreground/60 mt-1">Coba ubah kata kunci pencarian</p>
                      </div>
                    ) : (
                      <>
                        {/* Desktop Table */}
                        <div className="hidden lg:block max-h-[600px] overflow-y-auto scrollbar-thin">
                          <Table>
                            <TableHeader>
                              <TableRow className="hover:bg-transparent bg-muted/30">
                                <TableHead className="min-w-[160px]">Nama</TableHead>
                                <TableHead>Kategori</TableHead>
                                <TableHead>Supplier</TableHead>
                                <TableHead>Harga</TableHead>
                                <TableHead>Kota</TableHead>
                                <TableHead>Views</TableHead>
                                <TableHead>Status</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {products.map((p, idx) => (
                                <motion.tr
                                  key={p.id}
                                  className="border-b border-border/40 last:border-0 hover:bg-muted/30 transition-colors"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ duration: 0.2, delay: idx * 0.03 }}
                                >
                                  <TableCell>
                                    <div className="font-medium text-sm">{p.name}</div>
                                    <div className="flex gap-1 mt-1">
                                      {p.isHalal && <Badge variant="outline" className="text-[9px] h-4 px-1 border-emerald-300 text-emerald-700">Halal</Badge>}
                                      {p.isBpom && <Badge variant="outline" className="text-[9px] h-4 px-1 border-sky-300 text-sky-700">BPOM</Badge>}
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-sm text-muted-foreground">{p.category.name}</TableCell>
                                  <TableCell className="text-sm">{p.supplier.companyName || "-"}</TableCell>
                                  <TableCell className="text-sm text-muted-foreground">{formatCurrency(p.price, p.unit)}</TableCell>
                                  <TableCell className="text-sm text-muted-foreground">{p.city || "-"}</TableCell>
                                  <TableCell className="text-sm text-muted-foreground">
                                    <div className="flex items-center gap-1">
                                      <Eye className="h-3 w-3" />
                                      {p.views}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <Badge
                                      variant={p.isActive ? "default" : "secondary"}
                                      className={p.isActive ? "bg-emerald-100 text-emerald-700 border-emerald-300 hover:bg-emerald-100" : ""}
                                    >
                                      {p.isActive ? "Aktif" : "Nonaktif"}
                                    </Badge>
                                  </TableCell>
                                </motion.tr>
                              ))}
                            </TableBody>
                          </Table>
                        </div>

                        {/* Mobile Card List */}
                        <div className="lg:hidden max-h-[600px] overflow-y-auto scrollbar-thin">
                          <div className="divide-y divide-border/40">
                            {products.map((p, idx) => (
                              <motion.div
                                key={p.id}
                                className="p-4"
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2, delay: idx * 0.04 }}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="font-medium text-sm truncate">{p.name}</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">{p.category.name} · {p.supplier.companyName || "-"}</p>
                                  </div>
                                  <Badge
                                    variant={p.isActive ? "default" : "secondary"}
                                    className={p.isActive ? "bg-emerald-100 text-emerald-700 border-emerald-300 hover:bg-emerald-100 shrink-0" : "shrink-0"}
                                  >
                                    {p.isActive ? "Aktif" : "Nonaktif"}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                                  <span>{formatCurrency(p.price, p.unit)}</span>
                                  <span>·</span>
                                  <span>{p.city || "-"}</span>
                                  <span>·</span>
                                  <span className="flex items-center gap-0.5"><Eye className="h-3 w-3" />{p.views}</span>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        </div>

                        <PaginationControls
                          pagination={productsPagination}
                          onPageChange={(p) => fetchProducts(p, productsSearch)}
                        />
                      </>
                    )}
                  </Card>
                </div>
              </motion.div>
            )}

            {/* ===== SUPPLIERS TAB ===== */}
            {activeTab === "suppliers" && (
              <motion.div key="suppliers" variants={tabVariants} initial="hidden" animate="visible" exit="exit">
                <div className="space-y-4">
                  <div>
                    <h2 className="text-lg font-semibold">Daftar Supplier</h2>
                    <p className="text-sm text-muted-foreground">
                      Semua supplier yang terdaftar di platform
                    </p>
                  </div>

                  {usersLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <Skeleton key={i} className="h-40 w-full rounded-xl" />
                      ))}
                    </div>
                  ) : (
                    <motion.div
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                      variants={cardStagger}
                      initial="hidden"
                      animate="visible"
                    >
                      {users
                        .filter((u) => u.role === "supplier")
                        .map((user) => (
                          <motion.div key={user.id} variants={cardItem}>
                            <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-200 h-full">
                              <CardContent className="p-5">
                                {/* Header */}
                                <div className="flex items-start justify-between mb-3">
                                  <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-vesta-emerald/20 to-teal-100 flex items-center justify-center shrink-0">
                                      <Store className="h-5 w-5 text-vesta-emerald" />
                                    </div>
                                    <div className="min-w-0">
                                      <p className="font-semibold text-sm truncate">{user.companyName || user.name || "-"}</p>
                                      <p className="text-[11px] text-muted-foreground">{user.email}</p>
                                    </div>
                                  </div>
                                  <Badge
                                    variant={user.isVerified ? "default" : "secondary"}
                                    className={
                                      user.isVerified
                                        ? "bg-emerald-100 text-emerald-700 border-emerald-300 hover:bg-emerald-100 shrink-0"
                                        : "shrink-0"
                                    }
                                  >
                                    {user.isVerified ? (
                                      <><CheckCircle2 className="h-3 w-3 mr-0.5" /> Terverifikasi</>
                                    ) : (
                                      <><Clock className="h-3 w-3 mr-0.5" /> Belum</>
                                    )}
                                  </Badge>
                                </div>

                                {/* Info */}
                                <div className="space-y-1.5 text-xs text-muted-foreground mb-4">
                                  {user.city && (
                                    <div className="flex items-center gap-2">
                                      <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
                                      {user.city}
                                    </div>
                                  )}
                                  {user.phone && (
                                    <div className="flex items-center gap-2">
                                      <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
                                      {user.phone}
                                    </div>
                                  )}
                                </div>

                                {/* Footer */}
                                <div className="flex items-center justify-between pt-3 border-t border-border/50">
                                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                      <Package className="h-3.5 w-3.5" />
                                      <span className="font-semibold text-foreground">{user.productCount}</span> produk
                                    </span>
                                    <span>Bergabung {formatShortDate(user.createdAt)}</span>
                                  </div>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className={`h-7 text-[11px] px-2 ${user.isVerified ? "text-amber-600 hover:text-amber-700 hover:bg-amber-50" : "text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"}`}
                                    onClick={() => {
                                      setSelectedUser(user);
                                      setConfirmToggleVerifyOpen(true);
                                    }}
                                  >
                                    {user.isVerified ? (
                                      <><UserX className="h-3 w-3 mr-1" /> Cabut</>
                                    ) : (
                                      <><UserCheck className="h-3 w-3 mr-1" /> Verifikasi</>
                                    )}
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          </motion.div>
                        ))}
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ===== CATEGORIES TAB ===== */}
            {activeTab === "categories" && (
              <motion.div key="categories" variants={tabVariants} initial="hidden" animate="visible" exit="exit">
                <div className="space-y-4">
                  <div>
                    <h2 className="text-lg font-semibold">Daftar Kategori</h2>
                    <p className="text-sm text-muted-foreground">
                      Kelola kategori produk di platform
                    </p>
                  </div>

                  {categoriesLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <Skeleton key={i} className="h-40 w-full rounded-xl" />
                      ))}
                    </div>
                  ) : (
                    <motion.div
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                      variants={cardStagger}
                      initial="hidden"
                      animate="visible"
                    >
                      {categories.map((cat) => (
                        <motion.div key={cat.id} variants={cardItem}>
                          <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-200 h-full">
                            <CardContent className="p-5">
                              <div className="flex items-start justify-between mb-2">
                                <div className="min-w-0 flex-1">
                                  {editingCatId === cat.id ? (
                                    <div className="space-y-2">
                                      <Input
                                        value={editCatName}
                                        onChange={(e) => setEditCatName(e.target.value)}
                                        className="h-8 text-sm"
                                        placeholder="Nama kategori"
                                      />
                                      <Input
                                        value={editCatDesc}
                                        onChange={(e) => setEditCatDesc(e.target.value)}
                                        className="h-8 text-sm"
                                        placeholder="Deskripsi (opsional)"
                                      />
                                      <div className="flex gap-2">
                                        <Button
                                          size="sm"
                                          className="h-7 text-xs bg-vesta-emerald hover:bg-vesta-emerald-dark text-white"
                                          onClick={() => {
                                            setEditingCatId(null);
                                            toast.success("Kategori diperbarui");
                                          }}
                                        >
                                          Simpan
                                        </Button>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          className="h-7 text-xs"
                                          onClick={() => setEditingCatId(null)}
                                        >
                                          Batal
                                        </Button>
                                      </div>
                                    </div>
                                  ) : (
                                    <>
                                      <h3 className="font-semibold text-sm">{cat.name}</h3>
                                      {cat.description && (
                                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                          {cat.description}
                                        </p>
                                      )}
                                    </>
                                  )}
                                </div>
                                {editingCatId !== cat.id && (
                                  <Badge
                                    variant={cat.isActive ? "default" : "secondary"}
                                    className={
                                      cat.isActive
                                        ? "bg-emerald-100 text-emerald-700 border-emerald-300 hover:bg-emerald-100 shrink-0 ml-2"
                                        : "shrink-0 ml-2"
                                    }
                                  >
                                    {cat.isActive ? "Aktif" : "Nonaktif"}
                                  </Badge>
                                )}
                              </div>

                              {editingCatId !== cat.id && (
                                <>
                                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
                                    <div className="flex items-center gap-3">
                                      <span className="text-sm text-muted-foreground">
                                        <span className="font-semibold text-foreground">{cat.productCount}</span> produk
                                      </span>
                                      {cat.icon && (
                                        <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded font-mono">
                                          {cat.icon}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 text-xs text-muted-foreground hover:text-foreground"
                                        onClick={() => {
                                          setEditingCatId(cat.id);
                                          setEditCatName(cat.name);
                                          setEditCatDesc(cat.description || "");
                                        }}
                                      >
                                        <Pencil className="h-3 w-3 mr-1" /> Edit
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className={`h-7 text-xs ${cat.isActive ? "text-amber-600 hover:text-amber-700 hover:bg-amber-50" : "text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"}`}
                                        onClick={() => {
                                          setSelectedCategory(cat);
                                          setConfirmToggleCatOpen(true);
                                        }}
                                      >
                                        {cat.isActive ? (
                                          <><ToggleRight className="h-3.5 w-3.5 mr-1" /> Nonaktifkan</>
                                        ) : (
                                          <><ToggleLeft className="h-3.5 w-3.5 mr-1" /> Aktifkan</>
                                        )}
                                      </Button>
                                    </div>
                                  </div>
                                </>
                              )}
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
            {/* ===== INQUIRIES TAB ===== */}
            {activeTab === "inquiries" && (
              <motion.div key="inquiries" variants={tabVariants} initial="hidden" animate="visible" exit="exit">
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h1 className="text-2xl font-bold tracking-tight">Pesan Masuk</h1>
                      <p className="text-muted-foreground mt-1">Semua pesan dari pembeli ke supplier</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {[
                        { value: "all" as const, label: "Semua" },
                        { value: "unread" as const, label: "Belum Dibaca" },
                      ].map(f => (
                        <button
                          key={f.value}
                          onClick={() => setInquiryFilter(f.value)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors ${
                            inquiryFilter === f.value
                              ? "bg-vesta-emerald text-white"
                              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                          }`}
                        >
                          {f.value === "unread" && (
                            <span className="inline-flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                            </span>
                          )}
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4">
                    <Card className="border-0 shadow-sm">
                      <CardContent className="p-4 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-50 ring-2 ring-sky-500/20">
                          <Mail className="h-5 w-5 text-sky-600" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{inquiries.length}</p>
                          <p className="text-xs text-muted-foreground">Total Pesan</p>
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-0 shadow-sm">
                      <CardContent className="p-4 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 ring-2 ring-blue-500/20">
                          <MailOpen className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{inquiries.filter(i => !i.isRead).length}</p>
                          <p className="text-xs text-muted-foreground">Belum Dibaca</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Inquiry List */}
                  {inquiriesLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map(i => (
                        <Skeleton key={i} className="h-20 w-full rounded-xl" />
                      ))}
                    </div>
                  ) : (() => {
                    const filtered = inquiryFilter === "unread" ? inquiries.filter(i => !i.isRead) : inquiries;
                    if (filtered.length === 0) {
                      return (
                        <Card className="border-0 shadow-sm">
                          <CardContent className="py-12 flex flex-col items-center text-center">
                            <Inbox className="h-12 w-12 text-muted-foreground/30 mb-3" />
                            <p className="text-sm font-medium text-muted-foreground">Tidak ada pesan</p>
                            <p className="text-xs text-muted-foreground/70 mt-1">
                              {inquiryFilter === "unread" ? "Semua pesan sudah dibaca" : "Belum ada pesan masuk dari pembeli"}
                            </p>
                          </CardContent>
                        </Card>
                      );
                    }
                    return (
                      <div className="space-y-2">
                        {filtered.map((inq) => (
                          <motion.div
                            key={inq.id}
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-start gap-3 p-4 bg-white rounded-xl border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all cursor-pointer group"
                            onClick={() => { setSelectedInquiry(inq); setInquiryDetailOpen(true); }}
                          >
                            <div className={`mt-1 shrink-0 ${!inq.isRead ? "w-2.5 h-2.5 rounded-full bg-blue-500" : "w-2.5 h-2.5 rounded-full bg-gray-300"}`} />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-sm text-foreground truncate">{inq.productName}</span>
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0">{inq.supplierName}</Badge>
                                {inq.reply && (
                                  <Badge className="text-[10px] px-1.5 py-0 bg-emerald-50 text-emerald-700 border-emerald-200">Dibalas</Badge>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {inq.buyerName || "Anonim"} • {getRelativeTimeAgo(inq.createdAt)}
                              </p>
                              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{inq.message}</p>
                            </div>
                            <EyeIcon className="h-4 w-4 text-muted-foreground/30 group-hover:text-vesta-emerald transition-colors shrink-0 mt-1" />
                          </motion.div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Tabs>
      </main>

      {/* ===== DIALOGS ===== */}

      {/* Payment Proof Dialog */}
      <Dialog open={proofDialogOpen} onOpenChange={setProofDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bukti Pembayaran</DialogTitle>
            <DialogDescription>
              Iklan sorot untuk: <span className="font-medium text-foreground">{selectedAd?.product.name}</span>
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-xl border border-border/60 bg-muted/20 p-8 flex flex-col items-center justify-center min-h-[200px]">
            {selectedAd?.paymentProofUrl ? (
              <div className="text-center">
                <ImageIcon className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">Bukti pembayaran tersedia</p>
                <p className="text-xs text-muted-foreground mt-1 break-all max-w-xs">
                  {selectedAd.paymentProofUrl}
                </p>
              </div>
            ) : (
              <div className="text-center">
                <ImageIcon className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">Tidak ada bukti pembayaran</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setProofDialogOpen(false)}>
              Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve Confirmation Dialog */}
      <AlertDialog open={confirmApproveOpen} onOpenChange={setConfirmApproveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Setujui Iklan Sorot?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda akan menyetujui iklan sorot untuk produk{" "}
              <span className="font-medium text-foreground">{selectedAd?.product.name}</span> dari{" "}
              <span className="font-medium text-foreground">{selectedAd?.supplier.companyName}</span>.
              Iklan akan aktif selama 24 jam sejak disetujui.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleApprove}
              disabled={actionLoading}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {actionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Memproses...
                </>
              ) : (
                "Ya, Setujui"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tolak Iklan Sorot</DialogTitle>
            <DialogDescription>
              Iklan sorot untuk: <span className="font-medium text-foreground">{selectedAd?.product.name}</span>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label htmlFor="reject-reason">Alasan Penolakan</Label>
            <Textarea
              id="reject-reason"
              placeholder="Masukkan alasan penolakan..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={4}
            />
            {rejectDialogOpen && !rejectReason.trim() && (
              <p className="text-xs text-destructive">Alasan penolakan wajib diisi</p>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRejectDialogOpen(false)}
              disabled={actionLoading}
            >
              Batal
            </Button>
            <Button
              onClick={handleReject}
              disabled={actionLoading || !rejectReason.trim()}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {actionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Memproses...
                </>
              ) : (
                "Tolak"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Deactivate Confirmation Dialog */}
      <AlertDialog open={confirmDeactivateOpen} onOpenChange={setConfirmDeactivateOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Nonaktifkan Iklan Sorot?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda akan menonaktifkan iklan sorot untuk produk{" "}
              <span className="font-medium text-foreground">{selectedAd?.product.name}</span>.
              Iklan akan langsung dinonaktifkan dan tidak ditampilkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeactivate}
              disabled={actionLoading}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {actionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Memproses...
                </>
              ) : (
                "Ya, Nonaktifkan"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Toggle Verification Dialog */}
      <AlertDialog open={confirmToggleVerifyOpen} onOpenChange={setConfirmToggleVerifyOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {selectedUser?.isVerified ? "Cabut Verifikasi Supplier?" : "Verifikasi Supplier?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {selectedUser?.isVerified
                ? `Anda akan mencabut verifikasi untuk ${selectedUser?.companyName || selectedUser?.name}.`
                : `Anda akan memverifikasi ${selectedUser?.companyName || selectedUser?.name} sebagai supplier terpercaya.`
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleToggleVerify}
              disabled={actionLoading}
              className={selectedUser?.isVerified ? "bg-amber-600 hover:bg-amber-700 text-white" : "bg-emerald-600 hover:bg-emerald-700 text-white"}
            >
              {actionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Memproses...
                </>
              ) : (
                selectedUser?.isVerified ? "Ya, Cabut Verifikasi" : "Ya, Verifikasi"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Toggle Category Dialog */}
      <AlertDialog open={confirmToggleCatOpen} onOpenChange={setConfirmToggleCatOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {selectedCategory?.isActive ? "Nonaktifkan Kategori?" : "Aktifkan Kategori?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {selectedCategory?.isActive
                ? `Kategori "${selectedCategory?.name}" akan dinonaktifkan. Produk dalam kategori ini tidak akan ditampilkan.`
                : `Kategori "${selectedCategory?.name}" akan diaktifkan kembali.`
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleToggleCategory}
              disabled={actionLoading}
              className={selectedCategory?.isActive ? "bg-amber-600 hover:bg-amber-700 text-white" : "bg-emerald-600 hover:bg-emerald-700 text-white"}
            >
              {actionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Memproses...
                </>
              ) : (
                selectedCategory?.isActive ? "Ya, Nonaktifkan" : "Ya, Aktifkan"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Inquiry Detail Dialog */}
      <Dialog open={inquiryDetailOpen} onOpenChange={setInquiryDetailOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-vesta-emerald" />
              Detail Pesan
            </DialogTitle>
            <DialogDescription>
              Pesan dari pembeli mengenai produk
            </DialogDescription>
          </DialogHeader>
          {selectedInquiry && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Produk</p>
                  <p className="font-medium">{selectedInquiry.productName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Supplier</p>
                  <p className="font-medium">{selectedInquiry.supplierName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Pembeli</p>
                  <p className="font-medium">{selectedInquiry.buyerName || "Anonim"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Waktu</p>
                  <p className="font-medium">{getRelativeTimeAgo(selectedInquiry.createdAt)}</p>
                </div>
              </div>
              {(selectedInquiry.buyerPhone || selectedInquiry.buyerEmail) && (
                <Separator />
              )}
              <div className="grid grid-cols-2 gap-3 text-sm">
                {selectedInquiry.buyerPhone && (
                  <div>
                    <p className="text-xs text-muted-foreground">No. HP</p>
                    <p className="font-medium">{selectedInquiry.buyerPhone}</p>
                  </div>
                )}
                {selectedInquiry.buyerEmail && (
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="font-medium">{selectedInquiry.buyerEmail}</p>
                  </div>
                )}
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-1">Pesan</p>
                <div className="p-3 bg-gray-50 rounded-lg text-sm whitespace-pre-wrap">{selectedInquiry.message}</div>
              </div>
              {selectedInquiry.reply && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Balasan Supplier</p>
                  <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-sm whitespace-pre-wrap">{selectedInquiry.reply}</div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Export login link text constant for use in other components
export const ADMIN_EMAIL = "admin@vestagrosir.com";