---
Task ID: 8
Agent: Supplier Registration Page
Task: Create Supplier Registration Page with form, validation, and navigation integration

Work Log:
- Updated Zustand store (`src/stores/app-store.ts`) to add `"supplier-register"` to the `AppView` type union
- Created `src/components/dashboard/supplier-register.tsx` — a full registration form with:
  - 3 clear sections (Informasi Dasar, Lokasi & Kategori, Tentang Usaha) separated by Cards
  - Form fields: companyName, contactName, email, whatsapp (must start with 08), phone (optional), city (Select from 5 Jabodetabek cities), address (optional), categories (multi-select checkboxes from 12 product categories), description (optional textarea), website (optional with URL validation)
  - Two-column grid on desktop, single column on mobile (responsive)
  - Inline validation with touched state (errors show after blur, not before)
  - Framer Motion staggered animations for each section
  - Green header bar with VestaGrosir branding
  - "Daftar Sekarang" submit button with loading spinner
  - Toast notification via `sonner` on success
  - Auto-navigate back to home after 2 seconds
- Updated `src/components/homepage/home-page-client.tsx` to import SupplierRegister and route the `"supplier-register"` view
- Updated `src/components/layout/navbar.tsx` — both desktop and mobile "Daftar Gratis" buttons now navigate to `supplier-register` (instead of supplier-login); "Masuk Supplier" still goes to supplier-login
- Updated `src/components/layout/footer.tsx` — converted from server component to client component (`"use client"`); "Daftar Supplier" link now uses a `<button>` with `useAppStore.getState().setView("supplier-register")` onClick handler

Stage Summary:
- Supplier registration page is fully functional as a single-page form with 3 sections
- All navigation entry points (navbar desktop, navbar mobile, footer) correctly route to the new page
- ESLint passes with no errors
- Dev server compiles successfully