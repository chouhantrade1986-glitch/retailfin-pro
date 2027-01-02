import { Link, NavLink, Outlet } from "react-router";
import {
  Banknote,
  FileCheck2,
  Headphones,
  LayoutDashboard,
  Layers3,
  LogOut,
  Menu,
  ReceiptText,
  Smartphone,
  ShieldCheck,
  Store,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const navItems = [
  { to: "/app", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/app/retailer", label: "Retailer Overview", icon: Store, end: true },
  { to: "/app/retailer/banking", label: "DMT / AEPS", icon: Banknote },
  { to: "/app/retailer/recharge", label: "Recharge", icon: Smartphone },
  { to: "/app/retailer/ledger", label: "Payout / Passbook", icon: ReceiptText },
  { to: "/app/kyc", label: "Digital KYC", icon: FileCheck2 },
  { to: "/app/extended", label: "Extended Services", icon: Layers3 },
  { to: "/app/support", label: "Support Tickets", icon: Headphones },
  { to: "/app/distributor", label: "Distributor", icon: Users },
  { to: "/app/admin", label: "Admin", icon: ShieldCheck },
];

export function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <Link to="/" className="font-display text-lg font-extrabold text-slate-950">
            RetailFin <span className="text-blue-600">Pro</span>
          </Link>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 p-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                }`
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-200 p-3">
          <Link
            to="/"
            className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-950"
          >
            <LogOut className="h-4 w-4" />
            Back to website
          </Link>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Demo workspace</div>
              <div className="font-display text-sm font-bold text-slate-950">RetailFin Pro Dashboard</div>
            </div>
          </div>
          <Button asChild variant="outline" className="h-10 rounded-xl">
            <Link to="/">Visit website</Link>
          </Button>
        </header>

        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
