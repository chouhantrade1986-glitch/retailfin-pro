import { useEffect, useRef, useState, type FormEvent } from "react";
import { Loader2, ShieldCheck, Store } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface SessionUser {
  name: string;
  mobile: string;
  role: string;
  city?: string;
}

interface AuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialMode: "login" | "signup";
  onAuthenticated: (user: SessionUser) => void;
}

export function AuthDialog({
  open,
  onOpenChange,
  initialMode,
  onAuthenticated,
}: AuthDialogProps) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [role, setRole] = useState("Retailer");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [prevOpen, setPrevOpen] = useState(open);
  const [prevInitialMode, setPrevInitialMode] = useState(initialMode);
  const submitTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimeoutRef.current !== null) {
        window.clearTimeout(submitTimeoutRef.current);
      }
    };
  }, []);

  if (open !== prevOpen || initialMode !== prevInitialMode) {
    setPrevOpen(open);
    setPrevInitialMode(initialMode);
    if (open) {
      setMode(initialMode);
      setError("");
      setSubmitting(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const cleanMobile = mobile.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (mode === "signup" && name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (password.trim().length < 4) {
      setError("Password / PIN must be at least 4 characters.");
      return;
    }
    setSubmitting(true);
    submitTimeoutRef.current = window.setTimeout(() => {
      const displayName = mode === "signup" ? name.trim() : `Partner ${cleanMobile.slice(-4)}`;
      onAuthenticated({
        name: displayName,
        mobile: cleanMobile,
        role,
        ...(mode === "signup" ? { city: city.trim() } : {}),
      });
      setSubmitting(false);
      setPassword("");
      onOpenChange(false);
    }, 600);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl p-6 sm:p-8">
        <DialogHeader>
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Store className="h-5 w-5" />
          </div>
          <DialogTitle className="font-display text-2xl font-bold tracking-tight">
            {mode === "login" ? "Log in to RetailFin Pro" : "Create your partner account"}
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-600">
            {mode === "login"
              ? "Access your retailer or distributor dashboard securely."
              : "Start your KYC application as a retailer or distributor."}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Account mode">
          {(["login", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => {
                setMode(m);
                setError("");
              }}
              className={`cursor-pointer rounded-lg py-2 text-sm font-semibold transition ${
                mode === m ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {m === "login" ? "Login" : "Sign Up"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
          <div>
            <Label className="mb-1.5 block text-sm font-medium">Account type</Label>
            <div className="grid grid-cols-2 gap-2">
              {["Retailer", "Distributor"].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  aria-pressed={role === r}
                  className={`cursor-pointer rounded-xl border px-3 py-2 text-sm font-medium transition ${
                    role === r
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {mode === "signup" && (
            <>
              <div>
                <Label htmlFor="auth-name" className="mb-1.5 block text-sm font-medium">Full name</Label>
                <Input
                  id="auth-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="h-11 rounded-xl"
                  autoComplete="name"
                />
              </div>
              <div>
                <Label htmlFor="auth-city" className="mb-1.5 block text-sm font-medium">City (optional)</Label>
                <Input
                  id="auth-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Jaipur"
                  className="h-11 rounded-xl"
                />
              </div>
            </>
          )}

          <div>
            <Label htmlFor="auth-mobile" className="mb-1.5 block text-sm font-medium">Mobile number</Label>
            <div className="flex items-center rounded-xl border border-input bg-white focus-within:ring-2 focus-within:ring-blue-600/30">
              <span className="border-r border-slate-200 px-3 text-sm font-medium text-slate-500">+91</span>
              <input
                id="auth-mobile"
                inputMode="numeric"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                placeholder="9876543210"
                className="h-11 w-full bg-transparent px-3 text-sm outline-none"
                autoComplete="tel"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="auth-password" className="mb-1.5 block text-sm font-medium">
              {mode === "login" ? "Password or MPIN" : "Create password / MPIN"}
            </Label>
            <Input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 4 characters"
              className="h-11 rounded-xl"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="h-11 w-full rounded-xl bg-blue-600 text-base font-semibold text-white hover:bg-blue-700"
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait…
              </>
            ) : mode === "login" ? (
              "Login to Dashboard"
            ) : (
              "Continue to KYC"
            )}
          </Button>

          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
            Demo preview — details stay only in this browser.
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
