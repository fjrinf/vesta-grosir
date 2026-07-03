"use client";

import { useCallback } from "react";

const MAX_RECENT = 8;
const STORAGE_KEY = "vesta-recently-viewed";

export interface RecentlyViewedItem {
  id: string;
  name: string;
  slug: string;
  price: number | null;
  unit: string | null;
  cityName: string | null;
  categoryName: string;
  viewedAt: number;
}

interface ProductInput {
  id: string;
  name: string;
  slug: string;
  price: number | null;
  unit: string | null;
  city: string | null;
  category: { name: string };
}

function getRecentFromStorage(): RecentlyViewedItem[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function useRecentlyViewed() {
  const getRecent = useCallback((): RecentlyViewedItem[] => {
    return getRecentFromStorage();
  }, []);

  const addRecent = useCallback((product: ProductInput) => {
    const existing = getRecentFromStorage().filter((i) => i.id !== product.id);
    existing.unshift({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      unit: product.unit,
      cityName: product.city,
      categoryName: product.category.name,
      viewedAt: Date.now(),
    });
    const updated = existing.slice(0, MAX_RECENT);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  return { getRecent, addRecent };
}