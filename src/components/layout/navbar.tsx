"use client";

import { useState, useEffect } from "react";
import { Menu, X, Store, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { useAppStore } from "@/stores/app-store";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { view, setView, supplierName } = useAppStore();
  const isDashboard = view === "supplier-dashboard" || view === "admin-dashboard";
  const isDashboardOrRegister = view !== "home";
  const showNavLinks = !isDashboardOrRegister;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = showNavLinks ? [
    { label: "Beranda", href: "#beranda" },
    { label: "Kategori", href: "#kategori" },
    { label: "Iklan Sorot", href: "#iklan-sorot" },
    { label: "Tentang", href: "#tentang" },
    { label: "Keunggulan", href: "#keunggulan" },
    { label: "Testimoni", href: "#testimoni" },
  ] : [];

  const handleSupplierLogin = () => {
    const savedId = localStorage.getItem("supplierId");
    const savedName = localStorage.getItem("supplierName");
    if (savedId && savedName) {
      useAppStore.getState().setSupplier(savedId, savedName);
    } else {
      setView("supplier-login");
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-500 ease-in-out ${
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-md border-b border-vesta-emerald/20"
          : "bg-white/80 backdrop-blur-sm"
      }`}
    >
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className={`flex items-center justify-between transition-all duration-500 ease-in-out ${scrolled ? "h-12" : "h-16"}`}>
          <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="flex items-center gap-2.5 shrink-0 group">
            <div className={`flex items-center justify-center rounded-lg bg-vesta-emerald text-white font-bold transition-all duration-500 ease-in-out group-hover:scale-105 ${scrolled ? "h-7 w-7 text-xs" : "h-9 w-9 text-sm"}`}>
              V
            </div>
            <div className="flex flex-col leading-tight">
              <span className={`font-bold tracking-tight text-foreground transition-all duration-500 ease-in-out ${scrolled ? "text-base" : "text-lg"}`}>
                Vesta<span className="text-vesta-emerald">Grosir</span>
              </span>
              <span className={`text-muted-foreground tracking-wide uppercase transition-all duration-500 ease-in-out overflow-hidden hidden sm:block ${scrolled ? "opacity-0 h-0" : "opacity-100 h-auto text-[10px]"}`}>
                {isDashboard ? (view === "supplier-dashboard" ? `Dashboard — ${supplierName}` : "Admin Dashboard") : view === "supplier-register" ? "Daftar Supplier" : "Direktori Bahan Baku F&B"}
              </span>
            </div>
          </a>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} className={`px-3.5 py-2 font-medium text-muted-foreground rounded-lg transition-all duration-500 ease-in-out hover:text-vesta-emerald hover:bg-vesta-sage-light ${scrolled ? "text-xs" : "text-sm"}`}>
                {link.label}
              </a>
            ))}
          </div>

          {/* Desktop Actions */}
          {!isDashboardOrRegister && (
            <div className="hidden md:flex items-center gap-2">
              <Button variant="ghost" size="sm" className={`text-muted-foreground hover:text-vesta-emerald transition-all duration-500 ease-in-out ${scrolled ? "text-xs h-8 px-2.5" : "h-9"}`} onClick={handleSupplierLogin}>
                <Store className="h-4 w-4 mr-1.5" />
                <span className="hidden lg:inline">Masuk Supplier</span>
              </Button>
              <Button size="sm" className={`bg-vesta-emerald hover:bg-vesta-emerald-dark text-white transition-all duration-500 ease-in-out ${scrolled ? "text-xs h-8 px-3" : "h-9"}`} onClick={() => setView("supplier-register")}>
                <User className="h-4 w-4 mr-1.5" />
                <span className="hidden lg:inline">Daftar Gratis</span>
              </Button>
            </div>
          )}

          {/* Mobile Menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" className="text-muted-foreground">
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                <span className="sr-only">Menu navigasi</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] p-0">
              <SheetTitle className="sr-only">Menu Navigasi</SheetTitle>
              <div className="flex flex-col h-full">
                <div className="flex items-center gap-2.5 px-5 py-4 border-b border-border">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-vesta-emerald text-white font-bold text-xs">V</div>
                  <span className="text-lg font-bold">Vesta<span className="text-vesta-emerald">Grosir</span></span>
                </div>
                <div className="flex-1 overflow-y-auto py-3">
                  <div className="px-3 space-y-1">
                    {navLinks.map((link) => (
                      <a key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className="flex items-center px-3 py-2.5 text-sm font-medium text-muted-foreground rounded-lg transition-colors hover:text-vesta-emerald hover:bg-vesta-sage-light">
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
                {!isDashboardOrRegister && (
                  <div className="p-4 border-t border-border space-y-2">
                    <Button variant="outline" className="w-full justify-center" onClick={() => { setMobileOpen(false); handleSupplierLogin(); }}>
                      <Store className="h-4 w-4 mr-2" /> Masuk Supplier
                    </Button>
                    <Button className="w-full justify-center bg-vesta-emerald hover:bg-vesta-emerald-dark text-white" onClick={() => { setMobileOpen(false); setView("supplier-register"); }}>
                      <User className="h-4 w-4 mr-2" /> Daftar Gratis
                    </Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}