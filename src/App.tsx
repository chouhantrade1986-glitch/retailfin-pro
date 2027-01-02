import { lazy, Suspense, useState, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router";
import { Toaster, toast } from "sonner";
import { AuthDialog, type SessionUser } from "@/components/AuthDialog";
import { PolicyDialog, ServiceDialog } from "@/components/InfoDialogs";
import type { ServiceItem } from "@/data/content";
import { DemoWalletProvider } from "@/hooks/useDemoWallet";
import { Header } from "@/sections/Header";
import { Hero } from "@/sections/Hero";
import { Services } from "@/sections/Services";
import { BillPayments } from "@/sections/BillPayments";
import { RolePanels } from "@/sections/RolePanels";
import { Earnings } from "@/sections/Earnings";
import { Features } from "@/sections/Features";
import { Onboarding } from "@/sections/Onboarding";
import { PartnerSection } from "@/sections/PartnerSection";
import { FaqSection } from "@/sections/FaqSection";
import { Footer } from "@/sections/Footer";
import { AppLayout } from "@/layouts/AppLayout";

const AppDashboard = lazy(() => import("@/pages/AppDashboard").then((module) => ({ default: module.AppDashboard })));
const RetailerBanking = lazy(() => import("@/pages/RetailerBanking").then((module) => ({ default: module.RetailerBanking })));
const RetailerRecharge = lazy(() => import("@/pages/RetailerRecharge").then((module) => ({ default: module.RetailerRecharge })));
const RetailerLedger = lazy(() => import("@/pages/RetailerLedger").then((module) => ({ default: module.RetailerLedger })));
const DistributorPanel = lazy(() => import("@/pages/DistributorPanel").then((module) => ({ default: module.DistributorPanel })));
const AdminPanel = lazy(() => import("@/pages/AdminPanel").then((module) => ({ default: module.AdminPanel })));
const KycOnboarding = lazy(() => import("@/pages/KycOnboarding").then((module) => ({ default: module.KycOnboarding })));
const ExtendedServices = lazy(() => import("@/pages/ExtendedServices").then((module) => ({ default: module.ExtendedServices })));
const SupportTickets = lazy(() => import("@/pages/SupportTickets").then((module) => ({ default: module.SupportTickets })));

type AppRole = "Retailer" | "Distributor" | "Admin";

function RoleRoute({ allowedRoles, children }: { allowedRoles: AppRole[]; children: ReactNode }) {
  const location = useLocation();
  let role: AppRole | null = null;
  try {
    const stored = localStorage.getItem("rfp_user");
    const parsed = stored ? JSON.parse(stored) as { role?: string } : null;
    role = parsed?.role && allowedRoles.includes(parsed.role as AppRole) ? parsed.role as AppRole : null;
  } catch {
    role = null;
  }

  if (!role) {
    return <Navigate to="/" replace state={{ from: location.pathname }} />;
  }
  return children;
}

function getInitialUser(): SessionUser | null {
  try {
    const raw = localStorage.getItem("rfp_user");
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

function AppContent() {
  const [user, setUser] = useState<SessionUser | null>(getInitialUser);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [policyKey, setPolicyKey] = useState<"privacy" | "terms" | "refund" | null>(null);
  const [partnerInterest, setPartnerInterest] = useState("");

  function openAuth(mode: "login" | "signup") {
    setAuthMode(mode);
    setAuthOpen(true);
  }

  function handleAuthenticated(u: SessionUser) {
    setUser(u);
    try {
      localStorage.setItem("rfp_user", JSON.stringify(u));
    } catch {
      // ignore storage failure
    }
    toast.success(`Welcome, ${u.name}!`, {
      description: `Logged in as ${u.role} (demo session).`,
    });
  }

  function handleLogout() {
    setUser(null);
    try {
      localStorage.removeItem("rfp_user");
    } catch {
      // ignore
    }
    toast("Logged out successfully");
  }

  function scrollToPartner() {
    document.getElementById("partner")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header user={user} onOpenAuth={openAuth} onLogout={handleLogout} />
      <main>
        <Hero />
        <Services onSelectService={setSelectedService} />
        <BillPayments />
        <RolePanels
          onOpenSignup={() => openAuth("signup")}
          onContactTeam={scrollToPartner}
        />
        <Earnings />
        <Features />
        <Onboarding />
        <PartnerSection
          interest={partnerInterest}
          onSubmitted={(msg) => toast.success(msg)}
        />
        <FaqSection />
      </main>
      <Footer onPolicyClick={setPolicyKey} onSelectService={setSelectedService} />

      <AuthDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        initialMode={authMode}
        onAuthenticated={handleAuthenticated}
      />
      <ServiceDialog
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onPartnerClick={(title) => {
          setPartnerInterest(title);
          setSelectedService(null);
          window.setTimeout(scrollToPartner, 60);
        }}
      />
      <PolicyDialog policyKey={policyKey} onClose={() => setPolicyKey(null)} />
      <Toaster position="bottom-right" richColors closeButton />
    </div>
  );
}

export default function App() {
  return (
    <DemoWalletProvider>
      <BrowserRouter>
        <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-sm font-semibold text-slate-600">Loading dashboard…</div>}>
          <Routes>
          <Route path="/" element={<AppContent />} />
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<AppDashboard />} />
            <Route path="dashboard" element={<AppDashboard />} />
            <Route path="retailer" element={<AppDashboard />} />
            <Route path="retailer/banking" element={<RetailerBanking />} />
            <Route path="retailer/recharge" element={<RetailerRecharge />} />
            <Route path="retailer/ledger" element={<RetailerLedger />} />
            <Route path="banking" element={<RetailerBanking />} />
            <Route path="recharge" element={<RetailerRecharge />} />
            <Route path="ledger" element={<RetailerLedger />} />
            <Route path="kyc" element={<RoleRoute allowedRoles={["Retailer", "Distributor", "Admin"]}><KycOnboarding /></RoleRoute>} />
            <Route path="extended" element={<ExtendedServices />} />
            <Route path="support" element={<SupportTickets />} />
            <Route path="distributor" element={<RoleRoute allowedRoles={["Distributor", "Admin"]}><DistributorPanel /></RoleRoute>} />
            <Route path="admin" element={<RoleRoute allowedRoles={["Admin"]}><AdminPanel /></RoleRoute>} />
            <Route path="*" element={<Navigate to="/app" replace />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </DemoWalletProvider>
  );
}
