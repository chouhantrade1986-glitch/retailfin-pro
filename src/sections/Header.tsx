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
              <span className="flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-800">
                <UserCircle2 className="h-4 w-4" />
                {user.name}
                <span className="text-xs font-normal text-blue-600">· {user.role}</span>
              </span>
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
                    <div className="rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-800">
                      {user.name} ({user.role})
                    </div>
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
    </header>
  );
}
