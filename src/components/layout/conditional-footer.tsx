"use client";

import { Footer } from "@/components/layout/footer";
import { useAppStore } from "@/stores/app-store";

export function ConditionalFooter() {
  const { view } = useAppStore();
  // Only show footer on the homepage
  if (view !== "home") return null;
  return <Footer />;
}