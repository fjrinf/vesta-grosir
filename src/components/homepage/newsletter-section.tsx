"use client";

import { useState, FormEvent } from "react";
import { Mail, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { toast } from "sonner";

const FLOATING_CIRCLES = [
  { size: 12, top: "15%", left: "10%", delay: "0s", duration: "16s" },
  { size: 8, top: "25%", right: "8%", delay: "2s", duration: "20s" },
  { size: 16, top: "60%", left: "5%", delay: "5s", duration: "18s" },
  { size: 10, top: "70%", right: "12%", delay: "1s", duration: "22s" },
  { size: 6, top: "40%", left: "85%", delay: "4s", duration: "15s" },
  { size: 14, bottom: "20%", left: "15%", delay: "3s", duration: "19s" },
  { size: 8, bottom: "30%", right: "20%", delay: "6s", duration: "17s" },
];

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (!email.trim()) return;

    setIsLoading(true);

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        toast.success("Terima kasih! Anda berhasil berlangganan newsletter.");
        setEmail("");
      } else if (res.status === 409) {
        toast.error(data.message || "Email ini sudah terdaftar.");
      } else if (res.status === 400) {
        toast.error(data.message || "Format email tidak valid.");
      } else {
        toast.error(data.message || "Gagal berlangganan. Coba lagi.");
      }
    } catch {
      toast.error("Gagal menghubungi server. Coba lagi.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section
      id="newsletter"
      className="relative overflow-hidden bg-gradient-to-br from-vesta-emerald via-emerald-700 to-teal-800"
    >
      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Floating circles */}
      {FLOATING_CIRCLES.map((circle, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-white/20"
          style={{
            width: circle.size,
            height: circle.size,
            top: circle.top,
            left: circle.left,
            right: circle.right,
            bottom: circle.bottom,
          }}
          animate={{
            y: [0, -20, 0, 20, 0],
            x: [0, 10, 0, -10, 0],
          }}
          transition={{
            duration: parseFloat(circle.duration),
            delay: parseFloat(circle.delay),
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="relative z-10 mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24 text-center"
      >
        {/* Badge */}
        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold tracking-wide uppercase mb-6"
        >
          <Mail className="h-3.5 w-3.5" />
          Newsletter
        </motion.span>

        {/* Heading */}
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
          Tetap Update Harga Bahan Baku
        </h2>

        {/* Subtitle */}
        <p className="mt-4 text-white/80 text-base sm:text-lg leading-relaxed max-w-xl mx-auto">
          Dapatkan info harga terbaru, supplier baru, dan tips bisnis F&amp;B
          langsung di inbox Anda. Gratis, tanpa spam.
        </p>

        {/* Email Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-8 flex flex-col sm:flex-row items-center gap-3 max-w-md mx-auto"
        >
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Masukkan email Anda"
            required
            disabled={isLoading}
            className="h-12 rounded-xl bg-white text-foreground placeholder:text-muted-foreground border-0 focus-visible:ring-2 focus-visible:ring-white/40 px-4 w-full sm:flex-1"
          />
          <Button
            type="submit"
            disabled={isLoading || !email.trim()}
            className="h-12 px-6 rounded-xl bg-white text-vesta-emerald font-semibold hover:bg-white/90 transition-colors w-full sm:w-auto shrink-0"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Send className="h-4 w-4 mr-2" />
            )}
            Berlangganan
          </Button>
        </form>

        {/* Subscriber count */}
        <p className="mt-5 text-white/60 text-sm">
          Bergabung dengan 500+ pelaku usaha F&amp;B
        </p>

        {/* Privacy note */}
        <p className="mt-2 text-white/40 text-xs">
          Dengan berlangganan, Anda menyetujui kebijakan privasi kami.
        </p>
      </motion.div>
    </section>
  );
}