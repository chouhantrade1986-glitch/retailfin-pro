# RetailFin Pro — Fintech Partner Website

A responsive fintech marketing and interactive demo website for an assisted-banking platform (DMT money transfer, AEPS, BBPS utility bill payments, PAN services and retailer wallet).

Built from the concept file `audited_fintech_website_best_design.jsx` — redesigned with customer-facing copy (all internal design-audit commentary removed), real brand typography and interactive flows.

## Tech Stack
- React 19 + TypeScript + Vite
- Tailwind CSS v3 + shadcn/ui (Radix UI primitives)
- Lucide icons + Sonner toast notifications

## Getting Started
```bash
npm install
npm run dev      # start dev server (supports --host and --port flags)
npm run build    # type-check and build production bundle to dist/
npm run preview  # preview production build locally
```

## Sections & Interactive Features
- **Header** — sticky navigation, mobile slide-over menu, demo Login / Sign Up modal with validation and local session persistence.
- **Hero + Live Dashboard Preview** — try demo DMT money transfers (updates wallet balance, commission earnings and activity feed), card cash collection, wallet top-up and balance hide/show toggle.
- **Services Grid** — 8 core services; "Explore service" opens a detail dialog with features and partner benefits.
- **BBPS Bill Payment Demo** — select biller category, fetch simulated bill, pay and download a `.txt` customer receipt. No real money is charged.
- **Role-Based Panels** — Retailer, Distributor and Admin tabs with illustrative dashboards.
- **Earnings Calculator** — interactive sliders for daily transaction count and average commission plus quick outlet presets.
- **Partner Lead Form** — client-side validation; submissions are stored in the browser's `localStorage` (`rfp_leads`) with a reference ID.
- **FAQ Accordion & Policy Dialogs** — accessible keyboard-operable disclosure and modal components.

## Project Structure
```
src/
  components/    # AuthDialog, ServiceDialog, PolicyDialog + shadcn/ui primitives
  data/          # content.ts — services, billers, roles, steps, FAQs, policy text
  sections/      # Header, Hero, Services, BillPayments, RolePanels, Earnings,
                 # Features, Onboarding, PartnerSection, FaqSection, Footer
  App.tsx        # Page composition and shared modal/session state
```

## Notes
- This is a frontend-only demo. Login, transactions and lead forms are simulated in the browser; connect a backend API for real KYC, payments and lead persistence.
- Fonts (`Plus Jakarta Sans` and `DM Sans`) are loaded from Google Fonts with system fallbacks.
