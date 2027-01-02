import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router";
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
import { clearApiSession, isApiSessionExpired } from "@/lib/apiClient";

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

function RoleRoute({
  allowedRoles,
  children,
  sessionReady,
  user,
  onSwitchAdmin,
}: {
  allowedRoles: AppRole[];
  children: ReactNode;
  sessionReady: boolean;
  user: SessionUser | null;
  onSwitchAdmin: () => void;
}) {
  if (!sessionReady) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div role="status" className="rounded-2xl border border-slate-200 bg-white px-6 py-5 text-sm font-semibold text-slate-600 shadow-sm">
          Loading demo session…
        </div>
      </div>
    );
  }

  const role = user?.role as AppRole | undefined;
  if (!role || !allowedRoles.includes(role)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-4">
        <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <h1 className="font-display text-xl font-bold text-slate-950">Admin access required</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {user ? `This demo session is signed in as ${user.role}.` : "No demo session is active."}
            {" "}This page remains available for role verification instead of redirecting immediately.
          </p>
          {allowedRoles.includes("Admin") && (
            <button
              type="button"
              onClick={onSwitchAdmin}
              className="mt-5 h-11 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Switch to Admin Demo
            </button>
          )}
          <Link to="/app" className="mt-3 block text-sm font-semibold text-blue-600">Back to dashboard</Link>
        </div>
      </div>
    );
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
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(getInitialUser);
  const sessionReady = true;

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!isApiSessionExpired()) return;
      clearApiSession();
      setSessionUser(null);
      try {
        localStorage.removeItem("rfp_user");
      } catch {
        // Demo session storage is optional.
      }
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  function switchToAdminDemo() {
    const adminUser: SessionUser = {
      name: "Admin Demo",
      mobile: "9000000000",
      role: "Admin",
    };
    setSessionUser(adminUser);
    try {
      localStorage.setItem("rfp_user", JSON.stringify(adminUser));
    } catch {
      // Demo session remains usable for this render.
    }
  }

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
            <Route path="kyc" element={<RoleRoute allowedRoles={["Retailer", "Distributor", "Admin"]} sessionReady={sessionReady} user={sessionUser} onSwitchAdmin={switchToAdminDemo}><KycOnboarding /></RoleRoute>} />
            <Route path="extended" element={<ExtendedServices />} />
            <Route path="support" element={<SupportTickets />} />
            <Route path="distributor" element={<RoleRoute allowedRoles={["Distributor", "Admin"]} sessionReady={sessionReady} user={sessionUser} onSwitchAdmin={switchToAdminDemo}><DistributorPanel /></RoleRoute>} />
            <Route path="admin" element={<RoleRoute allowedRoles={["Admin"]} sessionReady={sessionReady} user={sessionUser} onSwitchAdmin={switchToAdminDemo}><AdminPanel /></RoleRoute>} />
            <Route path="*" element={<Navigate to="/app" replace />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </DemoWalletProvider>
  );
}
