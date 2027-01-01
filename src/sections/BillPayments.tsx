import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { billerCategories } from "@/data/content";
import { useDemoWallet } from "@/hooks/useDemoWallet";

type BillState = "idle" | "fetching" | "fetched" | "paying" | "paid";

const sampleNames = ["Amit Sharma", "Sunita Verma", "Rajesh Patel", "Meena Devi", "Vikram Singh"];

const advantages = [
  "Consumer number based instant bill fetch",
  "100+ biller categories under one roof",
  "Instant downloadable customer receipt",
  "Commission credited on every successful bill",
  "Due-date friendly repeat customer flow",
  "Real-time operator settlement updates",
];

export function BillPayments() {
  const { balance, debit } = useDemoWallet();
  const [categoryId, setCategoryId] = useState("electricity");
  const [consumerNo, setConsumerNo] = useState("");
  const [mobileNo, setMobileNo] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<BillState>("idle");
  const [billInfo, setBillInfo] = useState<{ name: string; billNo: string; dueDate: string } | null>(null);
  const [receiptId, setReceiptId] = useState("");
  const [error, setError] = useState("");
  const consumerRef = useRef<HTMLInputElement>(null);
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

  const category = billerCategories.find((c) => c.id === categoryId) ?? billerCategories[0];

  function chooseCategory(id: string) {
    setCategoryId(id);
    setStatus("idle");
    setBillInfo(null);
    setError("");
    document.getElementById("bill-demo")?.scrollIntoView({ behavior: "smooth", block: "center" });
    scheduleTimeout(() => consumerRef.current?.focus(), 350);
  }

  function resetForm(nextCategoryId?: string) {
    if (nextCategoryId) setCategoryId(nextCategoryId);
    setConsumerNo("");
    setMobileNo("");
    setAmount("");
    setStatus("idle");
    setBillInfo(null);
    setError("");
  }

  function fetchBill() {
    setError("");
    const cleanConsumer = consumerNo.trim();
    if (cleanConsumer.length < 4) {
      setError("Please enter a valid consumer / customer number (at least 4 characters).");
      consumerRef.current?.focus();
      return;
    }
    const digitsMobile = mobileNo.replace(/\D/g, "");
    if (digitsMobile && digitsMobile.length !== 10) {
      setError("Mobile number should be 10 digits (or leave it blank).");
      return;
    }
    setStatus("fetching");
    scheduleTimeout(() => {
      const digitSum = cleanConsumer
        .split("")
        .reduce((acc, ch) => acc + (Number(ch) || ch.charCodeAt(0) % 10), 0);
      const computedAmount = category.baseAmount + (digitSum % 7) * 35;
      const due = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      setAmount(String(computedAmount));
      setBillInfo({
        name: sampleNames[digitSum % sampleNames.length],
        billNo: `BILL-${category.id.slice(0, 3).toUpperCase()}-${String(digitSum * 137).slice(0, 6)}`,
        dueDate: due,
      });
      setStatus("fetched");
    }, 850);
  }

  function payBill() {
    setError("");
    const val = Number(amount);
    if (!val || val <= 0) {
      setError("Please enter a valid bill amount.");
      return;
    }
    if (val > balance) {
      setError(`Insufficient wallet balance. Available balance: ₹${balance.toLocaleString("en-IN")}.`);
      setStatus("idle");
      return;
    }
    setStatus("paying");
    scheduleTimeout(() => {
      if (!debit(val, `${category.title} Bill Payment`, "BILL")) {
        setError("Insufficient wallet balance. Please top up your wallet.");
        setStatus("idle");
        return;
      }
      setReceiptId(`BBPS${Date.now().toString().slice(-10)}`);
      setStatus("paid");
    }, 1100);
  }

  function downloadReceipt() {
    const text = [
      "======================================",
      "        RetailFin Pro - Receipt       ",
      "======================================",
      `Transaction ID : ${receiptId}`,
      `Date           : ${new Date().toLocaleString("en-IN")}`,
      `Category       : ${category.title}`,
      `Operator       : ${category.operator}`,
      `Customer Name  : ${billInfo?.name ?? "Customer"}`,
      `Consumer No.   : ${consumerNo}`,
      `Amount Paid    : Rs. ${Number(amount).toLocaleString("en-IN")}`,
      "Status         : SUCCESS",
      "--------------------------------------",
      "  Demo receipt — no real payment made ",
      "  Thank you for using RetailFin Pro   ",
      "======================================",
    ].join("\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Receipt-${receiptId}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <section id="bbps" className="border-y border-slate-200 bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">BBPS Utility Bill Payments</div>
          <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Every bill your customer walks in with
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600">
            Select a biller category below to try our interactive bill payment flow — from bill fetch to receipt download.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {billerCategories.map((item) => {
            const selected = item.id === categoryId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => chooseCategory(item.id)}
                aria-pressed={selected}
                title={item.desc}
                className={`flex cursor-pointer flex-col items-start rounded-2xl border p-4 text-left transition ${
                  selected
                    ? "border-blue-600 bg-blue-50/80 ring-1 ring-blue-600/20"
                    : "border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50"
                }`}
              >
                <item.icon className={`h-6 w-6 ${selected ? "text-blue-600" : "text-slate-600"}`} />
                <span className="font-display mt-3 text-sm font-bold text-slate-900">{item.title}</span>
                <span className="mt-1 line-clamp-2 text-xs leading-4 text-slate-500">{item.desc}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div
            id="bill-demo"
            className="rounded-3xl border border-slate-200 bg-slate-50/60 p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Live Demo</span>
                <h3 className="font-display mt-1 text-2xl font-bold text-slate-900">Search and pay utility bills</h3>
              </div>
              <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                {category.title}
              </span>
            </div>

            {status === "paid" ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-white p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-6 w-6" />
                  </span>
                  <div>
                    <div className="font-display text-lg font-bold text-slate-900">Bill Payment Successful</div>
                    <div className="text-xs font-medium text-emerald-700">Demo bill paid — shared wallet balance updated</div>
                  </div>
                </div>
                <dl className="mt-5 space-y-2.5 rounded-xl bg-slate-50 p-4 text-sm">
                  {[
                    ["Receipt / Txn ID", receiptId],
                    ["Operator", category.operator],
                    ["Customer Name", billInfo?.name ?? "-"],
                    ["Consumer Number", consumerNo],
                    ["Amount Paid", `₹ ${Number(amount).toLocaleString("en-IN")}`],
                  ].map(([k, v]) => (
                    <div key={k} className="flex flex-wrap justify-between gap-2">
                      <dt className="text-slate-500">{k}</dt>
                      <dd className="font-semibold text-slate-900">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button
                    type="button"
                    onClick={downloadReceipt}
                    className="cursor-pointer rounded-xl bg-blue-600 text-white hover:bg-blue-700"
                  >
                    <Download className="mr-2 h-4 w-4" /> Download Receipt
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => resetForm()}
                    className="cursor-pointer rounded-xl"
                  >
                    <RefreshCw className="mr-2 h-4 w-4" /> Pay Another Bill
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="biller-cat" className="mb-2 block text-sm font-semibold text-slate-700">
                      Biller Category
                    </Label>
                    <select
                      id="biller-cat"
                      value={categoryId}
                      onChange={(e) => resetForm(e.target.value)}
                      disabled={status === "fetching" || status === "paying"}
                      className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-600"
                    >
                      {billerCategories.map((c) => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="operator-name" className="mb-2 block text-sm font-semibold text-slate-700">
                      Operator
                    </Label>
                    <div
                      id="operator-name"
                      className="flex h-11 items-center rounded-xl border border-slate-200 bg-slate-100/80 px-3 text-sm font-medium text-slate-700"
                    >
                      {category.operator}
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="consumer-no" className="mb-2 block text-sm font-semibold text-slate-700">
                      Consumer / Customer Number
                    </Label>
                    <Input
                      id="consumer-no"
                      ref={consumerRef}
                      value={consumerNo}
                      onChange={(e) => {
                        setConsumerNo(e.target.value);
                        if (status === "fetched") setStatus("idle");
                      }}
                      placeholder={category.placeholder}
                      className="h-11 rounded-xl bg-white"
                    />
                  </div>
                  <div>
                    <Label htmlFor="mobile-no" className="mb-2 block text-sm font-semibold text-slate-700">
                      Mobile Number <span className="font-normal text-slate-400">(for SMS receipt)</span>
                    </Label>
                    <Input
                      id="mobile-no"
                      inputMode="numeric"
                      maxLength={10}
                      value={mobileNo}
                      onChange={(e) => setMobileNo(e.target.value.replace(/\D/g, ""))}
                      placeholder="10-digit mobile number"
                      className="h-11 rounded-xl bg-white"
                    />
                  </div>
                </div>

                {billInfo && status !== "idle" && (
                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-xs sm:grid-cols-4">
                    <div>
                      <div className="text-slate-500">Customer</div>
                      <div className="mt-0.5 font-bold text-slate-900">{billInfo.name}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">Bill Number</div>
                      <div className="mt-0.5 font-bold text-slate-900">{billInfo.billNo}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">Due Date</div>
                      <div className="mt-0.5 font-bold text-slate-900">{billInfo.dueDate}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">Amount Due</div>
                      <div className="mt-0.5 font-bold text-blue-700">₹ {Number(amount || 0).toLocaleString("en-IN")}</div>
                    </div>
                  </div>
                )}

                <div className="mt-4">
                  <Label htmlFor="bill-amount" className="mb-2 block text-sm font-semibold text-slate-700">
                    Amount (₹)
                  </Label>
                  <Input
                    id="bill-amount"
                    type="number"
                    min={1}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Fetched automatically, or enter amount"
                    disabled={status === "fetching" || status === "paying"}
                    className="h-11 rounded-xl bg-white"
                  />
                </div>

                {error && (
                  <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {error}
                  </p>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    onClick={fetchBill}
                    disabled={status === "fetching" || status === "paying"}
                    className="h-11 cursor-pointer rounded-xl bg-white px-5 text-blue-700 ring-1 ring-blue-200 hover:bg-blue-50"
                    variant="outline"
                  >
                    {status === "fetching" ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Fetching Bill…
                      </>
                    ) : (
                      <>
                        <Search className="mr-2 h-4 w-4" /> Fetch Bill
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    onClick={payBill}
                    disabled={status === "fetching" || status === "paying"}
                    className="h-11 cursor-pointer rounded-xl bg-blue-600 px-6 font-semibold text-white hover:bg-blue-700"
                  >
                    {status === "paying" ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing Payment…
                      </>
                    ) : (
                      `Pay Bill${amount ? ` · ₹${Number(amount).toLocaleString("en-IN")}` : ""}`
                    )}
                  </Button>
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Tip: Enter a consumer number and click <strong>Fetch Bill</strong> — you can try paying directly too. This is a demo.
                </p>
              </>
            )}
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="text-xs font-bold uppercase tracking-wider text-blue-600">Why Retailers Love Bill Pay</div>
            <h3 className="font-display mt-2 text-2xl font-bold text-slate-900">Recurring customers, steady commissions</h3>
            <div className="mt-6 space-y-3">
              {advantages.map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-2xl bg-slate-900 p-6 text-white">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-300">
                <ShieldCheck className="h-4 w-4" /> Retailer Earning Potential
              </div>
              <div className="font-display mt-3 text-3xl font-extrabold">₹3 – ₹25</div>
              <div className="mt-1 text-sm text-slate-300">average commission range per utility bill transaction</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
