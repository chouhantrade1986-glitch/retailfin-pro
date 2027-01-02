import { useMemo, useState, type FormEvent } from "react";
import { Download, Printer, Search, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDemoWallet } from "@/hooks/useDemoWallet";
import { INDIAN_STATE_CODES } from "@/lib/gst";
import { MpinDialog } from "@/components/MpinDialog";
import { ThermalReceipt, type ThermalReceiptData } from "@/components/ThermalReceipt";

function getSellerStateCode() {
  try {
    const stored = localStorage.getItem("rfp_gst_profile");
    const profiles = stored ? JSON.parse(stored) as Array<{ stateCode?: string }> : [];
    return profiles[0]?.stateCode ?? "27";
  } catch {
    return "27";
  }
}

function hasGstProfile() {
  try {
    const stored = localStorage.getItem("rfp_gst_profile");
    const profiles = stored ? JSON.parse(stored) as Array<{ gstin?: string }> : [];
    return profiles.some((profile) => Boolean(profile.gstin));
  } catch {
    return false;
  }
}

export function RetailerLedger() {
  const { balance, ledger, debitWithStatus, reconcileEntry } = useDemoWallet();
  const [account, setAccount] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [mode, setMode] = useState("IMPS");
  const [payoutAmount, setPayoutAmount] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");
  const [thermalReceipt, setThermalReceipt] = useState<ThermalReceiptData | null>(null);
  const [mpinOpen, setMpinOpen] = useState(false);
  const [hsnSac, setHsnSac] = useState("998431");
  const [taxableValue, setTaxableValue] = useState("1000");
  const [destinationStateCode, setDestinationStateCode] = useState(getSellerStateCode);
  const [gstOptional] = useState(hasGstProfile);
  const sellerStateCode = getSellerStateCode();
  const supplyType = sellerStateCode === destinationStateCode ? "Intra-State" : "Inter-State";
  const taxable = Math.round((Math.max(0, Number(taxableValue) || 0) + Number.EPSILON) * 100) / 100;
  const gstRate = 0.18;
  const igst = supplyType === "Inter-State" ? taxable * gstRate : 0;
  const cgst = supplyType === "Intra-State" ? taxable * gstRate / 2 : 0;
  const sgst = cgst;
  const tds = Math.round((taxable * 0.01 + Number.EPSILON) * 100) / 100;
  const tcs = Math.round((taxable * 0.005 + Number.EPSILON) * 100) / 100;

  const filtered = useMemo(() => ledger.filter((entry) => {
    const matchesSearch = `${entry.id} ${entry.name}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = status === "All" || entry.status === status;
    return matchesSearch && matchesStatus;
  }), [ledger, search, status]);

  function submitPayout(event: FormEvent) {
    event.preventDefault();
    setError("");
    const value = Number(payoutAmount);
    if (account.replace(/\D/g, "").length < 8 || !/^[A-Z]{4}0[A-Z0-9]{6}$/i.test(ifsc)) {
      setError("Enter a valid bank account and IFSC.");
      return;
    }
    if (!value || value <= 0) {
      setError("Enter a valid payout amount.");
      return;
    }
    const commission = Math.max(5, Math.min(25, Math.round(value * 0.001)));
    if (value + commission > balance) {
      setError("Insufficient wallet balance for payout plus commission.");
      return;
    }
    setMpinOpen(true);
  }

  function executePayout() {
    const value = Number(payoutAmount);
    const commission = Math.max(5, Math.min(25, Math.round(value * 0.001)));
    const netDebit = value + commission;
    const utr = `PAYOUT${Date.now().toString().slice(-9)}`;
    const existing = ledger.find((entry) => entry.name === `${mode} Bank Payout` && entry.amount === netDebit && entry.at.startsWith(new Date().toISOString().slice(0, 10)));
    if (existing) {
      setError("Duplicate payout blocked. Open the existing entry or retry only after settlement changes.");
      return;
    }
    const payout = debitWithStatus(netDebit, `${mode} Bank Payout`, "PAYOUT", "Pending", {
      beneficiaryName: "Bank Settlement",
      bankAccountLast4: account.replace(/\D/g, "").slice(-4),
      utr,
    });
    if (!payout) {
      setError("Insufficient wallet balance for payout plus commission.");
      return;
    }
    setReceipt(`Payout queued — ₹${value.toLocaleString("en-IN")} via ${mode}; commission ₹${commission}. UTR ${utr}.`);
    setThermalReceipt({
      transactionId: payout.id,
      mode,
      agentName: "Chouhan Trade",
      beneficiaryName: "Bank Settlement",
      bankAccountLast4: account.replace(/\D/g, "").slice(-4),
      utr: payout.utr,
      amount: value,
      commission,
      netDebit,
      status: "Pending",
      createdAt: new Date().toLocaleString("en-IN"),
    });
    window.setTimeout(() => reconcileEntry(payout.id, "Success"), 1200);
  }

  function openThermalReceipt(entry: (typeof ledger)[number]) {
    setThermalReceipt({
      transactionId: entry.id,
      mode: entry.name.includes("IMPS") ? "IMPS" : entry.name.includes("NEFT") ? "NEFT" : "Payout",
      agentName: "Chouhan Trade",
      beneficiaryName: entry.name,
      bankAccountLast4: "----",
      mobile: entry.mobile,
      reference: entry.reference,
      utr: entry.utr || entry.id,
      amount: entry.amount,
      commission: 0,
      netDebit: entry.amount,
      status: entry.status === "Success" ? "Success" : entry.status === "Failed" ? "Failed" : "Pending",
      createdAt: entry.at ? new Date(entry.at).toLocaleString("en-IN") : "Previous demo",
    });
  }

  function downloadCsv() {
    const rows = [
      ["Transaction ID", "Service", "Amount", "Type", "Status", "Date"],
      ...filtered.map((entry) => [entry.id, entry.name, String(entry.amount), entry.type, entry.status, entry.at]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "RetailFin-Pro-Passbook.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function printReceipt() {
    const content = filtered.map((entry) => `${entry.id} | ${entry.name} | ₹${entry.amount} | ${entry.status}`).join("\n");
    const popup = window.open("", "_blank");
    if (!popup) return;
    popup.document.write(`<pre>RetailFin Pro Passbook\n\n${content}</pre>`);
    popup.document.close();
    popup.print();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-slate-950">Move-to-Bank & Passbook</h1>
        <p className="mt-2 text-slate-600">Wallet balance: ₹{balance.toLocaleString("en-IN")}</p>
      </div>

      <form onSubmit={submitPayout} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Wallet className="h-5 w-5" /></span>
          <h2 className="font-display text-xl font-bold">Move-to-Bank Payout</h2>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label htmlFor="payout-account" className="mb-2 block text-sm font-semibold">Bank account</Label>
            <Input id="payout-account" value={account} onChange={(e) => setAccount(e.target.value)} inputMode="numeric" className="h-11 rounded-xl" />
          </div>
          <div>
            <Label htmlFor="payout-ifsc" className="mb-2 block text-sm font-semibold">IFSC</Label>
            <Input id="payout-ifsc" value={ifsc} onChange={(e) => setIfsc(e.target.value.toUpperCase())} className="h-11 rounded-xl" />
          </div>
          <div>
            <Label htmlFor="payout-mode" className="mb-2 block text-sm font-semibold">Mode</Label>
            <select id="payout-mode" value={mode} onChange={(e) => setMode(e.target.value)} className="h-11 w-full rounded-xl border border-slate-300 px-3">
              <option>IMPS</option><option>NEFT</option>
            </select>
          </div>
          <div>
            <Label htmlFor="payout-amount" className="mb-2 block text-sm font-semibold">Amount (₹)</Label>
            <Input id="payout-amount" type="number" value={payoutAmount} onChange={(e) => setPayoutAmount(e.target.value)} className="h-11 rounded-xl" />
          </div>
        </div>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
        {receipt && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">{receipt}</p>}
        <Button type="submit" className="mt-5 h-11 rounded-xl bg-blue-600">Submit Payout</Button>
      </form>
      <MpinDialog
        open={mpinOpen}
        title="Confirm bank payout"
        amount={(Number(payoutAmount) || 0) + Math.max(5, Math.min(25, Math.round((Number(payoutAmount) || 0) * 0.001)))}
        onOpenChange={setMpinOpen}
        onConfirmed={executePayout}
      />
      {thermalReceipt && <ThermalReceipt receipt={thermalReceipt} />}

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl font-bold">GST invoice preview</h2>
        <p className="mt-1 text-sm text-slate-500">Demo tax breakdown only — not a statutory invoice.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="hsn-sac" className="mb-2 block text-sm font-semibold">HSN / SAC</Label>
            <Input id="hsn-sac" value={hsnSac} onChange={(e) => setHsnSac(e.target.value)} className="h-11 rounded-xl" />
          </div>
          <div>
            <Label htmlFor="taxable-value" className="mb-2 block text-sm font-semibold">Taxable value (₹)</Label>
            <Input
              id="taxable-value"
              type="number"
              min={0}
              step="0.01"
              value={taxableValue}
              onChange={(e) => setTaxableValue(String(Math.max(0, Number(e.target.value) || 0)))}
              className="h-11 rounded-xl"
            />
          </div>
          <div>
            <Label htmlFor="destination-state" className="mb-2 block text-sm font-semibold">Destination state</Label>
            <select id="destination-state" value={destinationStateCode} onChange={(e) => setDestinationStateCode(e.target.value)} className="h-11 w-full rounded-xl border border-slate-300 px-3">
              {INDIAN_STATE_CODES.map(([code, name]) => <option key={code} value={code}>{code} · {name}</option>)}
            </select>
          </div>
        </div>
        {gstOptional ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <TaxSummary label="Supply" value={supplyType} />
            <TaxSummary label="CGST (9%)" value={`₹${cgst.toFixed(2)}`} />
            <TaxSummary label="SGST (9%)" value={`₹${sgst.toFixed(2)}`} />
            <TaxSummary label="IGST (18%)" value={`₹${igst.toFixed(2)}`} />
            <TaxSummary label="TDS / TCS demo" value={`₹${tds.toFixed(2)} / ₹${tcs.toFixed(2)}`} />
          </div>
        ) : (
          <div className="mt-5 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
            GST-free counter profile — no GST charge or GSTIN block is applied. Commission/TDS remains in the passbook.
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold">Filterable Passbook</h2>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={downloadCsv} className="rounded-xl"><Download className="mr-2 h-4 w-4" /> CSV</Button>
            <Button type="button" variant="outline" onClick={printReceipt} className="rounded-xl"><Printer className="mr-2 h-4 w-4" /> Print</Button>
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input aria-label="Search transactions" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search service or transaction ID" className="h-11 rounded-xl pl-9" />
          </div>
          <select aria-label="Filter status" value={status} onChange={(e) => setStatus(e.target.value)} className="h-11 rounded-xl border border-slate-300 px-3">
            <option>All</option><option>Success</option><option>Pending</option><option>Failed</option>
          </select>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
              <tr><th className="py-3">Transaction</th><th>Service</th><th>Amount</th><th>Status</th><th>Date</th><th>Receipt</th></tr>
            </thead>
            <tbody>
              {filtered.map((entry) => (
                <tr key={`${entry.id}-${entry.at}`} className="border-b border-slate-100">
                  <td className="py-3 font-semibold">{entry.id}</td><td>{entry.name}</td>
                  <td className={entry.type === "credit" ? "font-semibold text-emerald-700" : "font-semibold text-slate-900"}>{entry.type === "credit" ? "+" : "-"} ₹{entry.amount.toLocaleString("en-IN")}</td>
                  <td><span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">{entry.status}</span></td>
                  <td className="text-slate-500">{entry.at ? new Date(entry.at).toLocaleString("en-IN") : "Previous demo"}</td>
                  <td className="py-3">
                    {(entry.name.includes("Payout") || entry.name.includes("Money Transfer")) && (
                      <Button type="button" variant="outline" size="sm" onClick={() => openThermalReceipt(entry)} className="rounded-lg">
                        <Printer className="mr-1 h-3.5 w-3.5" /> Receipt
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-slate-500">No transactions match your filter.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function TaxSummary({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-slate-50 p-3"><div className="text-xs text-slate-500">{label}</div><div className="mt-1 font-semibold">{value}</div></div>;
}
