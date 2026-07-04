"use client";

import { useState, useCallback, useEffect } from "react";

const MAX_FAVORITES = 20;
const STORAGE_KEY = "vesta-favorites";

export interface FavoriteItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  unit: string;
  city: string;
  category: string;
  addedAt: number;
}

function getFavoritesFromStorage(): FavoriteItem[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function readCount(): number {
  return getFavoritesFromStorage().length;
}

export function useFavorites() {
  // Lazy initializer reads from localStorage on mount (client only)
  const [favoriteCount, setFavoriteCount] = useState(readCount);

  // Listen for cross-tab storage changes and same-tab custom events
  useEffect(() => {
    const handleStorage = () => {
      setFavoriteCount(readCount());
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener("vesta-favorites-changed", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("vesta-favorites-changed", handleStorage);
    };
  }, []);

  const emitChange = useCallback(() => {
    setFavoriteCount(readCount());
    window.dispatchEvent(new Event("vesta-favorites-changed"));
  }, []);

  const getFavorites = useCallback((): FavoriteItem[] => {
    return getFavoritesFromStorage();
  }, []);

  const addFavorite = useCallback((item: FavoriteItem) => {
    const existing = getFavoritesFromStorage();
    // Dedup by id
    if (existing.some((f) => f.id === item.id)) return false;
    if (existing.length >= MAX_FAVORITES) return false;
    const updated = [...existing, { ...item, addedAt: Date.now() }];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    emitChange();
    return true;
  }, [emitChange]);

  const removeFavorite = useCallback((id: string) => {
    const existing = getFavoritesFromStorage();
    const updated = existing.filter((f) => f.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    emitChange();
  }, [emitChange]);

  const isFavorite = useCallback((id: string): boolean => {
    return getFavoritesFromStorage().some((f) => f.id === id);
  }, []);

  const toggleFavorite = useCallback((item: FavoriteItem) => {
    if (isFavorite(item.id)) {
      removeFavorite(item.id);
    } else {
      addFavorite(item);
    }
  }, [isFavorite, removeFavorite, addFavorite]);

  const clearFavorites = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    emitChange();
  }, [emitChange]);

  return {
    getFavorites,
    addFavorite,
    removeFavorite,
    isFavorite,
    toggleFavorite,
    clearFavorites,
    favoriteCount,
  };
}