import { useMemo, useState, type FormEvent } from "react";
import { Download, Printer, Search, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDemoWallet } from "@/hooks/useDemoWallet";

export function RetailerLedger() {
  const { balance, ledger, debit } = useDemoWallet();
  const [account, setAccount] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [mode, setMode] = useState("IMPS");
  const [payoutAmount, setPayoutAmount] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");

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
    if (value > balance) {
      setError("Insufficient wallet balance.");
      return;
    }
    const utr = `PAYOUT${Date.now().toString().slice(-9)}`;
    debit(value, `${mode} Bank Payout`, "PAYOUT");
    setReceipt(`Payout submitted — ₹${value.toLocaleString("en-IN")} via ${mode}. UTR ${utr}.`);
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
              <tr><th className="py-3">Transaction</th><th>Service</th><th>Amount</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
              {filtered.map((entry) => (
                <tr key={`${entry.id}-${entry.at}`} className="border-b border-slate-100">
                  <td className="py-3 font-semibold">{entry.id}</td><td>{entry.name}</td>
                  <td className={entry.type === "credit" ? "font-semibold text-emerald-700" : "font-semibold text-slate-900"}>{entry.type === "credit" ? "+" : "-"} ₹{entry.amount.toLocaleString("en-IN")}</td>
                  <td><span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">{entry.status}</span></td>
                  <td className="text-slate-500">{entry.at ? new Date(entry.at).toLocaleString("en-IN") : "Previous demo"}</td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-slate-500">No transactions match your filter.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
