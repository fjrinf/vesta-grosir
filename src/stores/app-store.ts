import { create } from "zustand";

type AppView = "home" | "supplier-login" | "supplier-register" | "supplier-dashboard" | "admin-login" | "admin-dashboard";

interface AppState {
  view: AppView;
  supplierId: string | null;
  supplierName: string;
  adminId: string | null;
  selectedProductSlug: string | null;
  setView: (view: AppView) => void;
  setSupplier: (id: string, name: string) => void;
  setAdmin: (id: string) => void;
  setSelectedProduct: (slug: string | null) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  view: "home",
  supplierId: null,
  supplierName: "",
  adminId: null,
  selectedProductSlug: null,
  setView: (view) => set({ view }),
  setSupplier: (id, name) => set({ supplierId: id, supplierName: name, view: "supplier-dashboard" }),
  setAdmin: (id) => set({ adminId: id, view: "admin-dashboard" }),
  setSelectedProduct: (slug) => set({ selectedProductSlug: slug }),
  logout: () => set({ view: "home", supplierId: null, supplierName: "", adminId: null }),
}));