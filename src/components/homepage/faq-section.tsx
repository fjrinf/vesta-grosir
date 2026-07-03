"use client";

import { HelpCircle } from "lucide-react";
import { motion } from "framer-motion";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const FAQS = [
  {
    q: "Apakah VestaGrosir membebankan komisi kepada supplier?",
    a: "Tidak. VestaGrosir adalah platform direktori 100% gratis untuk supplier. Tidak ada biaya pendaftaran, tidak ada komisi per transaksi. Semua negosiasi dan pembayaran terjadi langsung antara pembeli dan supplier.",
  },
  {
    q: "Bagaimana cara mendaftar sebagai supplier?",
    a: "Klik tombol 'Daftar Gratis' di navbar, isi formulir pendaftaran dengan data usaha Anda, dan tim kami akan memverifikasi data dalam 1x24 jam. Setelah diverifikasi, Anda bisa langsung menambahkan produk.",
  },
  {
    q: "Apa itu Iklan Sorot dan berapa biayanya?",
    a: "Iklan Sorot adalah fitur berbayar yang menampilkan produk Anda di bagian atas halaman dan carousel khusus. Biayanya hanya Rp15.000/hari. Produk Anda akan tampil lebih menonjol dan mendapat lebih banyak klik dari calon pembeli.",
  },
  {
    q: "Apakah semua supplier sudah terverifikasi?",
    a: "Ya, semua supplier di VestaGrosir menjalani proses verifikasi oleh tim kami. Kami memverifikasi dokumen usaha, lokasi, dan kualitas produk. Supplier terverifikasi ditandai dengan badge khusus.",
  },
  {
    q: "Area layanan VestaGrosir mencakup mana saja?",
    a: "Saat ini VestaGrosir melayani area Jabodetabek (Jakarta, Bogor, Depok, Tangerang, dan Bekasi). Kami akan segera memperluas ke kota-kota besar lainnya di Indonesia.",
  },
  {
    q: "Bagaimana jika terjadi masalah dengan supplier?",
    a: "VestaGrosir menyediakan fitur pelaporan. Jika Anda mengalami masalah dengan supplier, silakan hubungi tim kami melalui halaman 'Pusat Bantuan' atau email ke info@vestagrosir.com. Kami akan membantu menyelesaikan masalah tersebut.",
  },
];

export function FAQSection() {
  return (
    <section id="faq" className="py-16 sm:py-20 lg:py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-12 lg:mb-16"
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-vesta-emerald/10 text-vesta-emerald text-xs font-semibold tracking-wide uppercase mb-4">
            <HelpCircle className="h-3.5 w-3.5" />
            FAQ
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
            Pertanyaan Umum
          </h2>
          <p className="mt-3 text-muted-foreground text-base sm:text-lg">
            Jawaban untuk pertanyaan yang sering diajukan
          </p>
        </motion.div>

        {/* FAQ Accordion */}
        <RevealOnScroll delay={0.15}>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-3xl"
          >
            <div className="rounded-2xl border border-border/60 bg-white overflow-hidden">
              <Accordion type="single" collapsible className="w-full">
                {FAQS.map((faq, index) => (
                  <AccordionItem
                    key={index}
                    value={`faq-${index}`}
                    className="border-b border-border/40 last:border-b-0 px-6 sm:px-8"
                  >
                    <AccordionTrigger className="hover:bg-vesta-sage-light/50 hover:no-underline transition-colors rounded-lg py-5 text-left text-sm sm:text-base font-medium text-foreground group">
                      <span className="flex items-center gap-3 pr-4">
                        <HelpCircle className="h-4 w-4 shrink-0 text-vesta-emerald/60 group-hover:text-vesta-emerald transition-colors" />
                        {faq.q}
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-sm sm:text-base leading-relaxed pl-7 sm:pl-11">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </motion.div>
        </RevealOnScroll>
      </div>
    </section>
  );
}