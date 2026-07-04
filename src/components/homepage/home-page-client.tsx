"use client";

import { useState, useCallback, useEffect } from "react";
import { HeroSection } from "@/components/homepage/hero-section";
import { CategoryGrid } from "@/components/homepage/category-grid";
import { HighlightAdsBanner } from "@/components/homepage/highlight-ads-banner";
import { SearchSection } from "@/components/homepage/search-section";
import { AboutSection } from "@/components/homepage/about-section";
import { ComparisonSection } from "@/components/homepage/comparison-section";
import { RecentlyViewedSection } from "@/components/homepage/recently-viewed-section";
import { FavoritesSection } from "@/components/homepage/favorites-section";
import { TestimonialsSection } from "@/components/homepage/testimonials-section";
import { FAQSection } from "@/components/homepage/faq-section";
import { NewsletterSection } from "@/components/homepage/newsletter-section";
import { BackToTop } from "@/components/layout/back-to-top";
import { WhatsAppFAB } from "@/components/layout/whatsapp-fab";
import { ProductDetailModal } from "@/components/homepage/product-detail-modal";
import { SupplierLogin } from "@/components/dashboard/supplier-login";
import { SupplierDashboard } from "@/components/dashboard/supplier-dashboard";
import { AdminLogin } from "@/components/dashboard/admin-login";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { SupplierRegister } from "@/components/dashboard/supplier-register";
import { useAppStore } from "@/stores/app-store";

interface Category {
  id: string; name: string; slug: string; icon?: string | null;
  description?: string | null; productCount: number;
}

interface HighlightAd {
  id: string; productName: string; productDescription: string | null;
  productImage: string | null; supplierName: string | null;
  supplierCity: string | null; isVerified: boolean; isHalal: boolean;
  isBpom: boolean; price: number | null; unit: string | null;
  moq: number | null; productSlug: string; whatsapp: string | null;
}

interface Product {
  id: string; name: string; slug: string; description: string | null;
  moq: number | null; price: number | null; unit: string | null;
  isHalal: boolean; isBpom: boolean; city: string | null;
  category: { name: string };
  supplier: { companyName: string | null; city: string | null; isVerified: boolean; phone: string | null; website: string | null };
  views: number;
}

interface HomePageClientProps {
  categories: Category[];
  ads: HighlightAd[];
  initialProducts: Product[];
  totalProducts: number;
}

export function HomePageClient({ categories, ads, initialProducts, totalProducts }: HomePageClientProps) {
  const { view, supplierId, supplierName, adminId, selectedProductSlug, setView, setSupplier, setAdmin, setSelectedProduct, logout } = useAppStore();

  // State for category → search integration
  const [categorySlug, setCategorySlug] = useState<string>("all");

  const handleCategoryClick = useCallback((slug: string) => {
    setCategorySlug(slug);
    // Scroll to search section
    setTimeout(() => {
      document.getElementById("search")?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  }, []);

  // Reset category filter when navigating back to home (derived from view)
  const effectiveCategorySlug = view === "home" ? categorySlug : "all";

  // Restore session from localStorage on mount
  useEffect(() => {
    const savedId = localStorage.getItem("supplierId");
    const savedName = localStorage.getItem("supplierName");
    if (savedId && savedName) {
      // Don't auto-login, just keep in storage for when user clicks "Masuk"
    }
  }, []);

  // Render based on current view
  if (view === "supplier-login") {
    return (
      <SupplierLogin
        onLogin={(id) => {
          const name = localStorage.getItem("supplierName") || "";
          setSupplier(id, name);
        }}
        onBack={() => setView("home")}
      />
    );
  }

  if (view === "supplier-register") {
    return <SupplierRegister onBack={() => setView("home")} />;
  }

  if (view === "supplier-dashboard" && supplierId) {
    return (
      <SupplierDashboard
        supplierId={supplierId}
        supplierName={supplierName}
        onLogout={() => { localStorage.removeItem("supplierId"); localStorage.removeItem("supplierName"); logout(); }}
        onBack={() => setView("home")}
      />
    );
  }

  if (view === "admin-login") {
    return (
      <AdminLogin
        onLogin={(id) => setAdmin(id)}
        onBack={() => setView("home")}
      />
    );
  }

  if (view === "admin-dashboard" && adminId) {
    return (
      <AdminDashboard
        adminId={adminId}
        onLogout={logout}
        onBack={() => setView("home")}
      />
    );
  }

  // Default: Homepage
  return (
    <>
      <HeroSection />
      <CategoryGrid categories={categories} onCategoryClick={handleCategoryClick} />
      {ads.length > 0 && <HighlightAdsBanner ads={ads} onProductClick={(slug) => setSelectedProduct(slug)} />}
      <SearchSection
        categories={categories}
        initialProducts={initialProducts}
        totalProducts={totalProducts}
        onProductClick={(slug) => setSelectedProduct(slug)}
        initialCategorySlug={effectiveCategorySlug}
      />
      <RecentlyViewedSection onProductClick={(slug) => setSelectedProduct(slug)} />
      <FavoritesSection onProductClick={(slug) => setSelectedProduct(slug)} />
      <AboutSection />
      <ComparisonSection />
      <TestimonialsSection />
      <FAQSection />
      <NewsletterSection />
      <WhatsAppFAB />
      <BackToTop />
      <ProductDetailModal
        productSlug={selectedProductSlug}
        onClose={() => setSelectedProduct(null)}
      />
    </>
  );
}