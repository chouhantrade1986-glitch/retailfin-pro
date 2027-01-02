import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Receipt,
  Send,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { stats } from "@/data/content";
import { useDemoWallet } from "@/hooks/useDemoWallet";
import { MpinDialog } from "@/components/MpinDialog";
import { ThermalReceipt, type ThermalReceiptData } from "@/components/ThermalReceipt";

export function Hero() {
  const { balance, ledger, credit, debitWithStatus } = useDemoWallet();
  const [earnings, setEarnings] = useState(1280);
  const [hideBalance, setHideBalance] = useState(false);
  const [view, setView] = useState<"overview" | "transfer" | "card" | "wallet">("overview");
  const [amount, setAmount] = useState("2500");
  const [beneficiary, setBeneficiary] = useState("Ramesh Kumar · SBI ****4412");
  const [processing, setProcessing] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [mpinOpen, setMpinOpen] = useState(false);
  const [beneficiaryMobile, setBeneficiaryMobile] = useState("");
  const [reference, setReference] = useState("");
  const [thermalReceipt, setThermalReceipt] = useState<ThermalReceiptData | null>(null);
  const timeoutRefs = useRef<Set<number>>(new Set());

  useEffect(() => {
    const timeoutIds = timeoutRefs.current;
    return () => {
      timeoutIds.forEach((timeoutId) => window.clearTimeout(timeoutId));
      timeoutIds.clear();
    };
  }, []);

  function scheduleTimeout(callback: () => void, delay: number) {
    const timeoutId = window.setTimeout(() => {
      timeoutRefs.current.delete(timeoutId);
      callback();
    }, delay);
    timeoutRefs.current.add(timeoutId);
  }

  const fmt = (n: number) =>
    n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

  function handleTransfer() {
    setError("");
    const val = Number(amount);
    if (!val || val < 100) {
      setError("Enter an amount of at least ₹100.");
      return;
    }
    if (val > balance) {
      setError("Amount exceeds available wallet balance.");
      return;
    }
    setMpinOpen(true);
  }

  function executeTransfer() {
    const val = Number(amount);
    const [beneficiaryName, accountText] = beneficiary.split(" · ");
    const utr = `UTR${Date.now().toString().slice(-10)}`;
    setProcessing(true);
    scheduleTimeout(() => {
      const commission = Math.max(3, Math.round(val * 0.004));
      const transaction = debitWithStatus(val, "Money Transfer", "TXN", "Success", {
        beneficiaryName,
        bankAccountLast4: accountText?.match(/\*+(\d{4})/)?.[1] ?? "----",
        mobile: beneficiaryMobile,
        reference,
        utr,
      });
      setEarnings((e) => e + commission);
      setFeedback(`₹${fmt(val)} sent to ${beneficiaryName}. You earned ₹${commission} commission.`);
      if (transaction) {
        setThermalReceipt({
          transactionId: utr,
          mode: "DMT",
          agentName: "Chouhan Trade",
          beneficiaryName,
          bankAccountLast4: accountText?.match(/\*+(\d{4})/)?.[1] ?? "----",
          mobile: beneficiaryMobile,
          reference,
          utr,
          amount: val,
          commission,
          netDebit: val,
          status: "Success",
          createdAt: new Date().toLocaleString("en-IN"),
        });
      }
      setProcessing(false);
    }, 700);
  }

  function handleCardCash() {
    setError("");
    const val = Number(amount);
    if (!val || val < 100) {
      setError("Enter an amount of at least ₹100.");
      return;
    }
    setProcessing(true);
    scheduleTimeout(() => {
      credit(val, "Card Cash Deposit", "CARD");
      setFeedback(`₹${fmt(val)} card collection settled to your wallet.`);
      setProcessing(false);
    }, 700);
  }

  function handleTopUp(value: number) {
    credit(value, "Wallet Top-up", "TOP");
    setFeedback(`₹${fmt(value)} added to your demo wallet.`);
  }

  return (
    <section id="top" className="relative overflow-hidden border-b border-slate-200 bg-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-72 w-72 rounded-full bg-blue-50/70 blur-3xl sm:h-96 sm:w-96"
      />
      <div className="relative mx-auto grid max-w-7xl items-start gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700">
            <ShieldCheck className="h-3.5 w-3.5" /> Built for Indian Retailers &amp; Distributors
          </span>
          <h1 className="font-display mt-6 max-w-2xl text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.5rem]">
            Every financial service your counter needs.{" "}
            <span className="text-blue-600">One powerful platform.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            Offer money transfers, AEPS cash withdrawal, 100+ utility bill payments and assisted PAN services from a single dashboard — with transparent commissions and instant receipts.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#partner"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-blue-600 px-6 text-base font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Become a Partner <ArrowUpRight className="ml-2 h-4 w-4" />
            </a>
            <a
              href="#bbps"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-6 text-base font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Try Bill Pay Demo
            </a>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-600">
            {["Paperless KYC onboarding", "Instant payment receipts", "Dedicated partner support"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {t}
              </span>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((item) => (
              <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="font-display text-2xl font-extrabold tracking-tight text-slate-950">{item.value}</div>
                <div className="mt-1 text-xs font-medium leading-5 text-slate-600">{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Dashboard Preview */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.2)] sm:p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Interactive Preview</div>
              <div className="font-display text-lg font-bold text-slate-900">Retailer Dashboard</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live demo
              </span>
              <button
                type="button"
                onClick={() => setHideBalance((v) => !v)}
                aria-label={hideBalance ? "Show balance" : "Hide balance"}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                {hideBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-blue-600 p-4 text-white">
              <div className="text-xs font-medium text-blue-100">Wallet Balance</div>
              <div className="font-display mt-1.5 text-2xl font-bold">
                {hideBalance ? "₹ ••••••" : `₹ ${fmt(balance)}`}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-medium text-slate-600">Today&apos;s Earnings</div>
              <div className="font-display mt-1.5 text-2xl font-bold text-slate-900">
                {hideBalance ? "₹ ••••" : `₹ ${fmt(earnings)}`}
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-2">
            {[
              { id: "transfer", label: "Transfer", icon: Send },
              { id: "bill", label: "Bill Pay", icon: Receipt, href: "#bbps" },
              { id: "card", label: "Card Cash", icon: CreditCard },
              { id: "wallet", label: "Wallet", icon: Wallet },
            ].map((action) =>
              action.href ? (
                <a
                  key={action.id}
                  href={action.href}
                  className="flex cursor-pointer flex-col items-center rounded-xl border border-slate-200 bg-white p-3 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                >
                  <action.icon className="mb-1.5 h-5 w-5 text-blue-600" />
                  {action.label}
                </a>
              ) : (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => {
                    setView(action.id as "transfer" | "card" | "wallet");
                    setFeedback("");
                    setError("");
                    setAmount("2500");
                  }}
                  aria-pressed={view === action.id}
                  className={`flex cursor-pointer flex-col items-center rounded-xl border p-3 text-xs font-semibold transition ${
                    view === action.id
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50"
                  }`}
                >
                  <action.icon className="mb-1.5 h-5 w-5 text-blue-600" />
                  {action.label}
                </button>
              ),
            )}
          </div>

          {feedback && (
            <div role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium leading-5 text-emerald-800">
              {feedback}
            </div>
          )}

          {view === "overview" && (
            <div className="mt-4">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">Recent Activity</span>
                <span className="text-xs text-slate-500">Updates as you try actions</span>
              </div>
              <div className="space-y-2">
                {ledger.slice(0, 4).map((entry) => (
                  <div key={entry.id} className="grid grid-cols-12 items-center rounded-xl bg-slate-50 px-3 py-2.5 text-xs">
                    <span className="col-span-3 font-semibold text-slate-700">{entry.id}</span>
                    <span className="col-span-4 text-slate-600">{entry.name}</span>
                    <span className="col-span-3 font-semibold text-slate-900">
                      {entry.type === "credit" ? "+ " : "- "}₹ {fmt(entry.amount)}
                    </span>
                    <span className="col-span-2 text-right font-semibold text-emerald-600">{entry.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(view === "transfer" || view === "card") && (
            <div className="mt-4 rounded-2xl border border-slate-200 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-display text-sm font-bold text-slate-900">
                  {view === "transfer" ? "Send Money (Demo DMT)" : "Card Collection (Demo)"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setView("overview");
                    setFeedback("");
                  }}
                  className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                >
                  <ArrowLeft className="h-3 w-3" /> Back
                </button>
              </div>
              {view === "transfer" && (
                <div className="mb-3">
                  <Label htmlFor="demo-beneficiary" className="mb-1 block text-xs font-medium text-slate-600">
                    Beneficiary
                  </Label>
                  <select
                    id="demo-beneficiary"
                    value={beneficiary}
                    onChange={(e) => setBeneficiary(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-800 outline-none focus:border-blue-600"
                  >
                    <option>Ramesh Kumar · SBI ****4412</option>
                    <option>Priya Sharma · HDFC ****8820</option>
                    <option>Imran Khan · ICICI ****3310</option>
                  </select>
                </div>
              )}
              {view === "transfer" && (
                <div className="mb-3 grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="dmt-mobile" className="mb-1 block text-xs font-medium text-slate-600">Customer mobile (optional)</Label>
                    <Input id="dmt-mobile" inputMode="numeric" maxLength={10} value={beneficiaryMobile} onChange={(e) => setBeneficiaryMobile(e.target.value.replace(/\D/g, ""))} className="h-10 rounded-lg text-sm" />
                  </div>
                  <div>
                    <Label htmlFor="dmt-reference" className="mb-1 block text-xs font-medium text-slate-600">Reference (optional)</Label>
                    <Input id="dmt-reference" value={reference} onChange={(e) => setReference(e.target.value)} className="h-10 rounded-lg text-sm" />
                  </div>
                </div>
              )}
              <div>
                <Label htmlFor="demo-amount" className="mb-1 block text-xs font-medium text-slate-600">
                  Amount (₹)
                </Label>
                <Input
                  id="demo-amount"
                  type="number"
                  min={100}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="h-10 rounded-lg text-sm"
                />
              </div>
              {error && <p role="alert" className="mt-2 text-xs font-medium text-red-600">{error}</p>}
              <Button
                type="button"
                disabled={processing}
                onClick={view === "transfer" ? handleTransfer : handleCardCash}
                className="mt-3 h-10 w-full cursor-pointer rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700"
              >
                {processing ? (
                  <>
                    <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> Processing…
                  </>
                ) : view === "transfer" ? (
                  "Send Money Now"
                ) : (
                  "Record Card Collection"
                )}
              </Button>
            </div>
          )}

          {view === "wallet" && (
            <div className="mt-4 rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold text-slate-900">Quick Wallet Top-up</span>
                <button
                  type="button"
                  onClick={() => {
                    setView("overview");
                    setFeedback("");
                  }}
                  className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                >
                  <ArrowLeft className="h-3 w-3" /> Back
                </button>
              </div>
              <p className="mt-1 text-xs text-slate-500">Tap an amount to simulate adding balance instantly.</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {[1000, 5000, 10000].map((v) => (
                  <Button
                    key={v}
                    type="button"
                    variant="outline"
                    onClick={() => handleTopUp(v)}
                    className="cursor-pointer rounded-lg border-blue-200 bg-blue-50/50 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                  >
                    <Plus className="mr-1 h-3 w-3" /> {fmt(v)}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <MpinDialog
            open={mpinOpen}
            title="Confirm demo money transfer"
            amount={Number(amount) || 0}
            onOpenChange={setMpinOpen}
            onConfirmed={executeTransfer}
          />
          {thermalReceipt && (
            <ThermalReceipt receipt={thermalReceipt} />
          )}
        </div>
      </div>

      <div className="relative border-t border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            [ShieldCheck, "Bank-grade data encryption"],
            [CheckCircle2, "KYC-verified partner access"],
            [Wallet, "Transparent commission ledger"],
            [CreditCard, "Multi-bank payment support"],
          ].map(([Icon, label]) => {
            const I = Icon as typeof ShieldCheck;
            return (
              <div key={label as string} className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                <I className="h-4 w-4 shrink-0 text-blue-600" />
                <span>{label as string}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
