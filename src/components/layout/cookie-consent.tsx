"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Cookie, Settings2, ShieldCheck, BarChart3, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { motion, AnimatePresence } from "framer-motion";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";

interface CookiePreferences {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
}

const COOKIE_KEY = "vesta-cookies-accepted";

const COOKIE_TYPES = [
  {
    key: "essential" as const,
    label: "Cookie Esensial",
    description: "Diperlukan agar situs berfungsi dengan baik.",
    icon: ShieldCheck,
    disabled: true,
  },
  {
    key: "analytics" as const,
    label: "Cookie Analitik",
    description: "Membantu kami memahami penggunaan situs.",
    icon: BarChart3,
    disabled: false,
  },
  {
    key: "marketing" as const,
    label: "Cookie Pemasaran",
    description: "Digunakan untuk menampilkan iklan yang relevan.",
    icon: Megaphone,
    disabled: false,
  },
];

export function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const hasCheckedRef = useRef(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    essential: true,
    analytics: true,
    marketing: false,
  });

  useEffect(() => {
    if (hasCheckedRef.current) return;
    hasCheckedRef.current = true;
    const accepted = localStorage.getItem(COOKIE_KEY);
    if (!accepted) {
      // Small delay so the page renders first
      const timer = setTimeout(() => setIsVisible(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const acceptAll = useCallback(() => {
    localStorage.setItem(
      COOKIE_KEY,
      JSON.stringify({ essential: true, analytics: true, marketing: true })
    );
    setIsExiting(true);
    setTimeout(() => setIsVisible(false), 300);
  }, []);

  const acceptSelected = useCallback(() => {
    localStorage.setItem(COOKIE_KEY, JSON.stringify(preferences));
    setIsExiting(true);
    setTimeout(() => setIsVisible(false), 300);
  }, [preferences]);

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      {!isExiting && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.21, 0.47, 0.32, 0.98] }}
          className="fixed bottom-0 left-0 right-0 z-50 p-3 sm:p-4"
        >
          <div className="mx-auto max-w-4xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-white/90 backdrop-blur-xl border border-white/50 shadow-2xl rounded-2xl p-4 sm:p-5">
              {/* Left: Icon + Text */}
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-vesta-amber/10 shrink-0">
                  <Cookie className="h-5 w-5 text-vesta-amber" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-foreground text-sm sm:text-base">
                    Kami menggunakan cookie
                  </p>
                  <p className="mt-0.5 text-muted-foreground text-xs sm:text-sm leading-relaxed">
                    Untuk meningkatkan pengalaman Anda, menganalisis trafik, dan
                    menampilkan konten yang relevan.
                  </p>
                </div>
              </div>

              {/* Right: Buttons */}
              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                <Button
                  onClick={acceptAll}
                  className="bg-vesta-emerald hover:bg-vesta-emerald-dark text-white rounded-xl px-4 h-10 text-sm font-semibold flex-1 sm:flex-none transition-colors"
                >
                  Terima Semua
                </Button>

                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="rounded-xl px-4 h-10 text-sm font-medium border-border/60 hover:bg-accent flex-1 sm:flex-none"
                    >
                      <Settings2 className="h-3.5 w-3.5 mr-1.5" />
                      Pengaturan
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-80 rounded-xl border-border/60 p-4"
                    side="top"
                    align="end"
                  >
                    <p className="font-semibold text-foreground text-sm mb-3">
                      Pengaturan Cookie
                    </p>
                    <div className="space-y-3">
                      {COOKIE_TYPES.map((cookie) => {
                        const Icon = cookie.icon;
                        return (
                          <div
                            key={cookie.key}
                            className="flex items-start justify-between gap-3"
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <Icon className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-foreground">
                                  {cookie.label}
                                </p>
                                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                                  {cookie.description}
                                </p>
                              </div>
                            </div>
                            <Switch
                              checked={preferences[cookie.key]}
                              disabled={cookie.disabled}
                              onCheckedChange={(checked) => {
                                if (!cookie.disabled) {
                                  setPreferences((prev) => ({
                                    ...prev,
                                    [cookie.key]: checked,
                                  }));
                                }
                              }}
                              className="shrink-0 data-[state=checked]:bg-vesta-emerald"
                            />
                          </div>
                        );
                      })}
                    </div>
                    <Button
                      onClick={acceptSelected}
                      size="sm"
                      className="w-full mt-4 bg-vesta-emerald hover:bg-vesta-emerald-dark text-white rounded-lg text-sm font-semibold transition-colors"
                    >
                      Simpan Preferensi
                    </Button>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}