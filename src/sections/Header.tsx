import { useState } from "react";
import { IndianRupee, LogOut, Menu, UserCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { SessionUser } from "@/components/AuthDialog";

interface HeaderProps {
  user: SessionUser | null;
  onOpenAuth: (mode: "login" | "signup") => void;
  onLogout: () => void;
}

const navItems = [
  { label: "Services", href: "#services" },
  { label: "Bill Payments", href: "#bbps" },
  { label: "Panels", href: "#panels" },
  { label: "Earnings", href: "#earn" },
  { label: "FAQ", href: "#faq" },
];

export function Header({ user, onOpenAuth, onLogout }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-3 rounded-lg" aria-label="RetailFin Pro home">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <IndianRupee className="h-5 w-5" />
          </span>
          <span>
            <span className="font-display block text-lg font-extrabold leading-tight tracking-tight text-slate-900">
              RetailFin Pro
            </span>
            <span className="block text-xs font-medium text-slate-500">Assisted Fintech Platform</span>
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-md py-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => setAccountOpen(true)}
                className="flex cursor-pointer items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-100"
                aria-label="Open My Account"
              >
                <UserCircle2 className="h-4 w-4" />
                {user.name}
                <span className="text-xs font-normal text-blue-600">· {user.role}</span>
              </button>
              <Button
                variant="outline"
                onClick={onLogout}
                className="cursor-pointer rounded-xl"
                aria-label="Logout"
              >
                <LogOut className="mr-1.5 h-4 w-4" /> Logout
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={() => onOpenAuth("login")}
                className="cursor-pointer rounded-xl border-slate-300 bg-white px-5 text-slate-800 hover:bg-slate-50"
              >
                Login
              </Button>
              <Button
                onClick={() => onOpenAuth("signup")}
                className="cursor-pointer rounded-xl bg-blue-600 px-5 text-white hover:bg-blue-700"
              >
                Start Now
              </Button>
            </>
          )}
        </div>

        <div className="lg:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="h-11 w-11 cursor-pointer rounded-xl" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] p-6">
              <SheetHeader>
                <SheetTitle className="font-display flex items-center gap-2 text-left text-lg">
                  <IndianRupee className="h-5 w-5 text-blue-600" /> RetailFin Pro
                </SheetTitle>
                <SheetDescription className="text-left">
                  Money transfer, AEPS and utility bill payments.
                </SheetDescription>
              </SheetHeader>
              <nav aria-label="Mobile" className="mt-6 flex flex-col gap-1">
                {navItems.map((item) => (
                  <SheetClose asChild key={item.href}>
                    <a
                      href={item.href}
                      className="rounded-xl px-3 py-3 text-base font-medium text-slate-700 hover:bg-slate-100"
                    >
                      {item.label}
                    </a>
                  </SheetClose>
                ))}
              </nav>
              <div className="mt-6 space-y-3 border-t border-slate-200 pt-6">
                {user ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        setAccountOpen(true);
                      }}
                      className="w-full rounded-xl bg-blue-50 px-4 py-3 text-left text-sm font-semibold text-blue-800"
                    >
                      {user.name} ({user.role})
                    </button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        onLogout();
                        setMobileOpen(false);
                      }}
                      className="w-full cursor-pointer rounded-xl"
                    >
                      Logout
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenAuth("login");
                      }}
                      className="h-11 w-full cursor-pointer rounded-xl"
                    >
                      Login
                    </Button>
                    <Button
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenAuth("signup");
                      }}
                      className="h-11 w-full cursor-pointer rounded-xl bg-blue-600 text-white hover:bg-blue-700"
                    >
                      Create Partner Account
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <Sheet open={accountOpen} onOpenChange={setAccountOpen}>
        <SheetContent side="right" className="w-[340px] p-6">
          <SheetHeader>
            <SheetTitle className="font-display text-left text-xl">My Account</SheetTitle>
            <SheetDescription className="text-left">Your RetailFin Pro demo partner profile.</SheetDescription>
          </SheetHeader>
          {user && (
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl bg-blue-50 p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-blue-600">Shop</div>
                <div className="font-display mt-1 text-xl font-bold text-slate-950">Chouhan Trade</div>
              </div>
              <dl className="space-y-3 rounded-2xl border border-slate-200 p-4 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Partner</dt><dd className="font-semibold">{user.name}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Partner ID</dt><dd className="font-semibold">Partner {user.mobile.slice(-4)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Role</dt><dd className="font-semibold">{user.role}</dd></div>
                {user.city && <div className="flex justify-between gap-3"><dt className="text-slate-500">City</dt><dd className="font-semibold">{user.city}</dd></div>}
              </dl>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setAccountOpen(false);
                  onLogout();
                }}
                className="h-11 w-full rounded-xl"
              >
                <LogOut className="mr-2 h-4 w-4" /> Logout
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </header>
  );
}
