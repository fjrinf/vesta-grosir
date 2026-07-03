"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Store, ArrowLeft, Shield } from "lucide-react";
import { useAppStore } from "@/stores/app-store";

interface SupplierLoginProps {
  onLogin: (supplierId: string) => void;
  onBack: () => void;
}

const TEST_ACCOUNTS = [
  { email: "pt.sumber-pangan@email.com", name: "PT Sumber Pangan Jaya" },
  { email: "cv.bahari-makmur@email.com", name: "CV Bahari Makmur" },
  { email: "ud.tani-sejahtera@email.com", name: "UD Tani Sejahtera" },
  { email: "pt.gula-nusantara@email.com", name: "PT Gula Nusantara" },
  { email: "cv.spice-king@email.com", name: "CV Spice King Indonesia" },
];

export function SupplierLogin({ onLogin, onBack }: SupplierLoginProps) {
  const [email, setEmail] = useState("pt.sumber-pangan@email.com");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/supplier/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("supplierId", data.token);
        localStorage.setItem("supplierName", data.user.companyName || data.user.name || "");
        onLogin(data.token);
      } else {
        setError(data.error || "Login gagal");
      }
    } catch {
      setError("Terjadi kesalahan jaringan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Button variant="ghost" onClick={onBack} className="mb-6 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali ke Beranda
        </Button>

        <Card className="border-vesta-sage">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-vesta-emerald/10">
              <Store className="h-6 w-6 text-vesta-emerald" />
            </div>
            <CardTitle className="text-xl">Masuk Supplier</CardTitle>
            <CardDescription>
              Kelola produk dan pantau performa bisnis Anda
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Email</label>
              <Input
                type="email"
                placeholder="email@perusahaan.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Password</label>
              <Input
                type="password"
                placeholder="Masukkan password"
                defaultValue="password123"
              />
            </div>
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
            <Button
              className="w-full bg-vesta-emerald hover:bg-vesta-emerald-dark text-white"
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? "Memproses..." : "Masuk"}
            </Button>

            {/* Quick login */}
            <div className="pt-3 border-t border-border">
              <p className="text-xs text-muted-foreground text-center mb-2">
                Login cepat (Demo MVP):
              </p>
              <div className="space-y-1.5">
                {TEST_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    onClick={() => setEmail(acc.email)}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-vesta-sage-light transition-colors flex items-center gap-2"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-vesta-emerald shrink-0" />
                    <span className="truncate">{acc.name}</span>
                    <span className="text-muted-foreground ml-auto shrink-0">{acc.email.split("@")[0]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Admin link */}
            <button
              onClick={() => useAppStore.getState().setView("admin-login")}
              className="w-full text-center text-xs text-muted-foreground hover:text-vesta-emerald transition-colors py-2 flex items-center justify-center gap-1.5"
            >
              <Shield className="h-3 w-3" />
              Login sebagai Admin
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}