# Task 8 - Homepage Testimonials + FAQ Sections

## Files Created
- `src/components/homepage/testimonials-section.tsx` — Testimonials section with 4 cards, star ratings, Framer Motion staggered entrance
- `src/components/homepage/faq-section.tsx` — FAQ section with 6 accordion items, HelpCircle icons, Framer Motion entrance

## Files Modified
- `src/components/homepage/home-page-client.tsx` — Added imports + inserted TestimonialsSection and FAQSection between AboutSection and BackToTop
- `src/components/layout/navbar.tsx` — Added "Testimoni" nav link with href="#testimoni" after "Tentang"
- `src/components/layout/footer.tsx` — Added "Testimoni" (#testimoni) and "FAQ" (#faq) links to Navigasi column

## Verification
- ESLint: 0 errors
- Dev server: compiles successfully, no runtime errors
- Both sections render on homepage with proper scroll-to anchors from navbar and footer