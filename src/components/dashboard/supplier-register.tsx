"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Building2, MapPin, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

const CITIES = ["Jakarta", "Bogor", "Depok", "Tangerang", "Bekasi"] as const;

const PRODUCT_CATEGORIES = [
  "Bahan Tepung & Tapioka",
  "Gula & Pemanis",
  "Minyak & Lemak Nabati",
  "Susu & Produk Susu",
  "Telur & Olahan Telur",
  "Daging & Olahan Daging",
  "Seafood & Ikan",
  "Bumbu & Rempah",
  "Saus & Kecap",
  "Cokelat & Kakao",
  "Buah Segar & Olahan",
  "Pengawet & Penstabil",
] as const;

interface FormData {
  companyName: string;
  contactName: string;
  email: string;
  whatsapp: string;
  phone: string;
  city: string;
  address: string;
  categories: string[];
  description: string;
  website: string;
}

interface FormErrors {
  companyName?: string;
  contactName?: string;
  email?: string;
  whatsapp?: string;
  phone?: string;
  city?: string;
  categories?: string;
  website?: string;
}

interface SupplierRegisterProps {
  onBack: () => void;
}

export function SupplierRegister({ onBack }: SupplierRegisterProps) {
  const [formData, setFormData] = useState<FormData>({
    companyName: "",
    contactName: "",
    email: "",
    whatsapp: "",
    phone: "",
    city: "",
    address: "",
    categories: [],
    description: "",
    website: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<keyof FormData, boolean>>>({});

  const updateField = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (touched[field]) {
      validateField(field, value);
    }
  };

  const handleBlur = (field: keyof FormData) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field, formData[field] as string);
  };

  const toggleCategory = (category: string) => {
    setFormData((prev) => {
      const next = prev.categories.includes(category)
        ? prev.categories.filter((c) => c !== category)
        : [...prev.categories, category];
      return { ...prev, categories: next };
    });
    if (touched.categories) {
      if (formData.categories.length === 0 && formData.categories.length === 0) {
        // still 0, will validate below
      }
      setErrors((prev) => ({ ...prev, categories: undefined }));
    }
  };

  const validateField = (field: keyof FormData, value: string) => {
    const newErrors: FormErrors = {};

    switch (field) {
      case "companyName":
        if (!value.trim()) newErrors.companyName = "Nama perusahaan wajib diisi";
        break;
      case "contactName":
        if (!value.trim()) newErrors.contactName = "Nama PIC wajib diisi";
        break;
      case "email":
        if (!value.trim()) {
          newErrors.email = "Email wajib diisi";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          newErrors.email = "Format email tidak valid";
        }
        break;
      case "whatsapp":
        if (!value.trim()) {
          newErrors.whatsapp = "Nomor WhatsApp wajib diisi";
        } else if (!value.startsWith("08")) {
          newErrors.whatsapp = "Nomor harus diawali dengan 08";
        } else if (!/^[0-9]{10,13}$/.test(value.replace(/\s|-/g, ""))) {
          newErrors.whatsapp = "Nomor WhatsApp tidak valid (10-13 digit)";
        }
        break;
      case "phone":
        if (value.trim() && !/^[0-9\-+() ]{8,15}$/.test(value)) {
          newErrors.phone = "Nomor telepon tidak valid";
        }
        break;
      case "city":
        if (!value) newErrors.city = "Kota wajib dipilih";
        break;
      case "website":
        if (value.trim() && !/^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/.test(value)) {
          newErrors.website = "Format URL tidak valid";
        }
        break;
    }

    setErrors((prev) => ({ ...prev, ...newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  const validateAll = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.companyName.trim()) newErrors.companyName = "Nama perusahaan wajib diisi";
    if (!formData.contactName.trim()) newErrors.contactName = "Nama PIC wajib diisi";
    if (!formData.email.trim()) {
      newErrors.email = "Email wajib diisi";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Format email tidak valid";
    }
    if (!formData.whatsapp.trim()) {
      newErrors.whatsapp = "Nomor WhatsApp wajib diisi";
    } else if (!formData.whatsapp.startsWith("08")) {
      newErrors.whatsapp = "Nomor harus diawali dengan 08";
    } else if (!/^[0-9]{10,13}$/.test(formData.whatsapp.replace(/\s|-/g, ""))) {
      newErrors.whatsapp = "Nomor WhatsApp tidak valid (10-13 digit)";
    }
    if (!formData.city) newErrors.city = "Kota wajib dipilih";
    if (formData.categories.length === 0) newErrors.categories = "Pilih minimal 1 kategori produk";
    if (formData.phone.trim() && !/^[0-9\-+() ]{8,15}$/.test(formData.phone)) {
      newErrors.phone = "Nomor telepon tidak valid";
    }
    if (formData.website.trim() && !/^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/.test(formData.website)) {
      newErrors.website = "Format URL tidak valid";
    }

    setErrors(newErrors);
    setTouched({
      companyName: true,
      contactName: true,
      email: true,
      whatsapp: true,
      phone: true,
      city: true,
      address: true,
      categories: true,
      description: true,
      website: true,
    });

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll()) return;

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/supplier/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (res.ok) {
        setIsSubmitting(false);
        toast.success(data.message || "Pendaftaran berhasil! Tim kami akan menghubungi Anda dalam 1x24 jam.");
        onBack();
      } else {
        setIsSubmitting(false);
        if (data.errors) {
          setErrors((prev) => ({ ...prev, ...data.errors }));
        }
        toast.error(data.error || "Gagal mendaftar. Silakan coba lagi.");
      }
    } catch {
      setIsSubmitting(false);
      toast.error("Terjadi kesalahan jaringan. Silakan coba lagi.");
    }
  };

  const sectionVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.4, ease: "easeOut" },
    }),
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-vesta-sage-light/30">
      {/* Header */}
      <div className="bg-vesta-emerald text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm text-white/80 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </button>
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm">
              <Building2 className="h-5 w-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Daftar Supplier</h1>
          </div>
          <p className="text-white/80 text-sm sm:text-base max-w-xl">
            Bergabunglah dengan VestaGrosir dan jangkau ribuan pelaku usaha F&B di Jabodetabek. Gratis, tanpa komisi.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} noValidate className="space-y-8">
          {/* Section 1: Informasi Dasar */}
          <motion.div
            custom={0}
            initial="hidden"
            animate="visible"
            variants={sectionVariants}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-vesta-emerald/10 text-vesta-emerald">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Informasi Dasar</CardTitle>
                    <CardDescription>Data perusahaan dan kontak utama</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Company Name */}
                  <div className="space-y-2">
                    <Label htmlFor="companyName">
                      Nama Perusahaan / Usaha <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="companyName"
                      placeholder="PT. Contoh Makanan Sejahtera"
                      value={formData.companyName}
                      onChange={(e) => updateField("companyName", e.target.value)}
                      onBlur={() => handleBlur("companyName")}
                      aria-invalid={!!errors.companyName}
                      className={errors.companyName && touched.companyName ? "border-destructive" : ""}
                    />
                    {errors.companyName && touched.companyName && (
                      <p className="text-xs text-destructive">{errors.companyName}</p>
                    )}
                  </div>

                  {/* Contact Name */}
                  <div className="space-y-2">
                    <Label htmlFor="contactName">
                      Nama PIC / Penanggung Jawab <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="contactName"
                      placeholder="Budi Santoso"
                      value={formData.contactName}
                      onChange={(e) => updateField("contactName", e.target.value)}
                      onBlur={() => handleBlur("contactName")}
                      aria-invalid={!!errors.contactName}
                      className={errors.contactName && touched.contactName ? "border-destructive" : ""}
                    />
                    {errors.contactName && touched.contactName && (
                      <p className="text-xs text-destructive">{errors.contactName}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <Label htmlFor="email">
                      Email Bisnis <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="info@contohmakanan.com"
                      value={formData.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      onBlur={() => handleBlur("email")}
                      aria-invalid={!!errors.email}
                      className={errors.email && touched.email ? "border-destructive" : ""}
                    />
                    {errors.email && touched.email && (
                      <p className="text-xs text-destructive">{errors.email}</p>
                    )}
                  </div>

                  {/* WhatsApp */}
                  <div className="space-y-2">
                    <Label htmlFor="whatsapp">
                      Nomor WhatsApp <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="whatsapp"
                      type="tel"
                      placeholder="081234567890"
                      value={formData.whatsapp}
                      onChange={(e) => updateField("whatsapp", e.target.value)}
                      onBlur={() => handleBlur("whatsapp")}
                      aria-invalid={!!errors.whatsapp}
                      className={errors.whatsapp && touched.whatsapp ? "border-destructive" : ""}
                    />
                    {errors.whatsapp && touched.whatsapp && (
                      <p className="text-xs text-destructive">{errors.whatsapp}</p>
                    )}
                  </div>

                  {/* Phone (optional) */}
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="phone">
                      Nomor Telepon <span className="text-muted-foreground text-xs font-normal">(opsional)</span>
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="021 1234 5678"
                      value={formData.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      onBlur={() => handleBlur("phone")}
                      aria-invalid={!!errors.phone}
                      className={errors.phone && touched.phone ? "border-destructive" : ""}
                    />
                    {errors.phone && touched.phone && (
                      <p className="text-xs text-destructive">{errors.phone}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Section 2: Lokasi & Kategori */}
          <motion.div
            custom={1}
            initial="hidden"
            animate="visible"
            variants={sectionVariants}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-vesta-emerald/10 text-vesta-emerald">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Lokasi &amp; Kategori</CardTitle>
                    <CardDescription>Lokasi usaha dan kategori produk yang dijual</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* City */}
                  <div className="space-y-2">
                    <Label htmlFor="city">
                      Kota / Lokasi <span className="text-destructive">*</span>
                    </Label>
                    <Select value={formData.city} onValueChange={(val) => { updateField("city", val); setTouched((p) => ({ ...p, city: true })); }}>
                      <SelectTrigger id="city" className={`w-full ${errors.city && touched.city ? "border-destructive" : ""}`}>
                        <SelectValue placeholder="Pilih kota" />
                      </SelectTrigger>
                      <SelectContent>
                        {CITIES.map((city) => (
                          <SelectItem key={city} value={city}>
                            {city}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.city && touched.city && (
                      <p className="text-xs text-destructive">{errors.city}</p>
                    )}
                  </div>

                  {/* Address (optional) */}
                  <div className="space-y-2">
                    <Label htmlFor="address">
                      Alamat Lengkap <span className="text-muted-foreground text-xs font-normal">(opsional)</span>
                    </Label>
                    <Input
                      id="address"
                      placeholder="Jl. Raya Industri No. 123, Kawasan Industri"
                      value={formData.address}
                      onChange={(e) => updateField("address", e.target.value)}
                    />
                  </div>
                </div>

                <Separator />

                {/* Categories */}
                <div className="space-y-3">
                  <Label>
                    Kategori Produk Utama <span className="text-destructive">*</span>
                  </Label>
                  <p className="text-xs text-muted-foreground">Pilih minimal 1 kategori yang sesuai dengan produk Anda</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {PRODUCT_CATEGORIES.map((category) => {
                      const isChecked = formData.categories.includes(category);
                      return (
                        <label
                          key={category}
                          className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border cursor-pointer transition-all text-sm ${
                            isChecked
                              ? "border-vesta-emerald bg-vesta-emerald/5 text-vesta-emerald-dark"
                              : "border-border hover:border-vesta-emerald/40 hover:bg-muted/50"
                          }`}
                        >
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={() => toggleCategory(category)}
                            className="data-[state=checked]:bg-vesta-emerald data-[state=checked]:border-vesta-emerald"
                          />
                          {category}
                        </label>
                      );
                    })}
                  </div>
                  {errors.categories && touched.categories && (
                    <p className="text-xs text-destructive">{errors.categories}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Section 3: Tentang Usaha */}
          <motion.div
            custom={2}
            initial="hidden"
            animate="visible"
            variants={sectionVariants}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-vesta-emerald/10 text-vesta-emerald">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Tentang Usaha</CardTitle>
                    <CardDescription>Deskripsi dan informasi tambahan usaha Anda</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="description">
                    Deskripsi Usaha <span className="text-muted-foreground text-xs font-normal">(opsional)</span>
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Ceritakan sedikit tentang usaha Anda, produk unggulan, dan pengalaman di industri F&B..."
                    value={formData.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    rows={4}
                    className="resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="website">
                    Website <span className="text-muted-foreground text-xs font-normal">(opsional)</span>
                  </Label>
                  <Input
                    id="website"
                    type="url"
                    placeholder="https://www.contohmakanan.com"
                    value={formData.website}
                    onChange={(e) => updateField("website", e.target.value)}
                    onBlur={() => handleBlur("website")}
                    aria-invalid={!!errors.website}
                    className={errors.website && touched.website ? "border-destructive" : ""}
                  />
                  {errors.website && touched.website && (
                    <p className="text-xs text-destructive">{errors.website}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Submit Area */}
          <motion.div
            custom={3}
            initial="hidden"
            animate="visible"
            variants={sectionVariants}
            className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-8"
          >
            <button
              type="button"
              onClick={onBack}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Beranda
            </button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto bg-vesta-emerald hover:bg-vesta-emerald-dark text-white px-8 h-11 text-base font-semibold"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Mendaftar...
                </>
              ) : (
                "Daftar Sekarang"
              )}
            </Button>
          </motion.div>
        </form>
      </div>
    </div>
  );
}