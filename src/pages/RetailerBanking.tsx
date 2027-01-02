import { useState, type FormEvent } from "react";
import { Fingerprint, Send, ScanLine, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDemoWallet } from "@/hooks/useDemoWallet";
import { MpinDialog } from "@/components/MpinDialog";

export function RetailerBanking() {
  const { balance, debit, credit, addLedgerEntry } = useDemoWallet();
  const [beneficiary, setBeneficiary] = useState("");
  const [account, setAccount] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [amount, setAmount] = useState("");
  const [aepsMobile, setAepsMobile] = useState("");
  const [bank, setBank] = useState("State Bank of India");
  const [operation, setOperation] = useState("Cash Withdrawal");
  const [scanComplete, setScanComplete] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [mpinOpen, setMpinOpen] = useState(false);
  const [aepsMpinOpen, setAepsMpinOpen] = useState(false);

  function submitDmt(event: FormEvent) {
    event.preventDefault();
    setError("");
    const value = Number(amount);
    if (!beneficiary.trim() || account.replace(/\D/g,"").length < 8 || !/^[A-Z]{4}0[A-Z0-9]{6}$/i.test(ifsc)) {
      setError("Enter beneficiary name, a valid account number and IFSC.");
      return;
    }
    if (!value || value <= 0) {
      setError("Enter a valid transfer amount.");
      return;
    }
    if (value > balance) {
      setError("Insufficient wallet balance.");
      return;
    }
    setMpinOpen(true);
  }

  function executeDmt() {
    const value = Number(amount);
    const utr = `UTR${Date.now().toString().slice(-10)}`;
    debit(value, "DMT Money Transfer", "DMT");
    const commission = Math.max(3, Math.round(value * 0.004));
    credit(commission, "DMT Commission", "COM");
    addLedgerEntry({ id: utr, name: "DMT Receipt", amount: value, status: "Success", type: "debit" });
    setResult(`DMT successful — UTR ${utr}; commission ₹${commission} credited.`);
  }

  function simulateAeps(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!/^[6-9]\d{9}$/.test(aepsMobile.replace(/\D/g, "")) || !scanComplete) {
      setError("Enter a valid mobile number and complete the fingerprint scan.");
      return;
    }
    const value = Number(amount);
    if (operation === "Balance Enquiry") {
      setResult(`Balance enquiry successful for ${bank}. Available demo balance: ₹${balance.toLocaleString("en-IN")}. Aadhaar: [Aadhaar Redacted]`);
      addLedgerEntry({ id: `AEPS-${Date.now().toString().slice(-6)}`, name: "AEPS Balance Enquiry", amount: 0, status: "Success", type: "credit" });
      return;
    }
    if (operation === "Mini Statement") {
      setResult(`Mini statement generated for ${bank}. Aadhaar: [Aadhaar Redacted]`);
      addLedgerEntry({ id: `AEPS-${Date.now().toString().slice(-6)}`, name: "AEPS Mini Statement", amount: 0, status: "Success", type: "credit" });
      return;
    }
    if (!value || value <= 0) {
      setError("Enter a valid cash withdrawal amount.");
      return;
    }
    setAepsMpinOpen(true);
  }

  function executeAepsWithdrawal() {
    const value = Number(amount);
    const utr = `AEPS${Date.now().toString().slice(-10)}`;
    credit(value, "AEPS Cash Withdrawal", "AEPS");
    addLedgerEntry({ id: utr, name: "AEPS Cash Withdrawal", amount: value, status: "Success", type: "credit" });
    setResult(`Cash withdrawal simulated — ₹${value.toLocaleString("en-IN")} credited. UTR ${utr}. Aadhaar: [Aadhaar Redacted]`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-slate-950">Retailer banking</h1>
        <p className="mt-2 text-slate-600">Shared demo wallet: ₹{balance.toLocaleString("en-IN")}</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <form onSubmit={submitDmt} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Send className="h-5 w-5" /></span>
            <h2 className="font-display text-xl font-bold">DMT Money Transfer</h2>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Beneficiary name" id="dmt-name" value={beneficiary} onChange={setBeneficiary} />
            <Field label="Account number" id="dmt-account" value={account} onChange={setAccount} inputMode="numeric" />
            <Field label="IFSC" id="dmt-ifsc" value={ifsc} onChange={(v) => setIfsc(v.toUpperCase())} />
            <Field label="Amount (₹)" id="dmt-amount" value={amount} onChange={setAmount} inputMode="decimal" type="number" />
          </div>
          <Button type="submit" className="mt-5 h-11 w-full rounded-xl bg-blue-600">Transfer securely (Demo)</Button>
        </form>

        <form onSubmit={simulateAeps} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Fingerprint className="h-5 w-5" /></span>
            <h2 className="font-display text-xl font-bold">AEPS</h2>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Mobile number" id="aeps-mobile" value={aepsMobile} onChange={setAepsMobile} inputMode="numeric" />
            <div>
              <Label htmlFor="aeps-bank" className="mb-2 block text-sm font-semibold">Bank</Label>
              <select id="aeps-bank" value={bank} onChange={(e) => setBank(e.target.value)} className="h-11 w-full rounded-xl border border-slate-300 px-3">
                <option>State Bank of India</option><option>HDFC Bank</option><option>ICICI Bank</option>
              </select>
            </div>
            <div>
              <Label htmlFor="aeps-operation" className="mb-2 block text-sm font-semibold">Operation</Label>
              <select id="aeps-operation" value={operation} onChange={(e) => setOperation(e.target.value)} className="h-11 w-full rounded-xl border border-slate-300 px-3">
                <option>Cash Withdrawal</option><option>Balance Enquiry</option><option>Mini Statement</option>
              </select>
            </div>
            {operation === "Cash Withdrawal" && <Field label="Amount (₹)" id="aeps-amount" value={amount} onChange={setAmount} inputMode="decimal" type="number" />}
          </div>
          <button type="button" onClick={() => setScanComplete(true)} className="mt-4 flex h-20 w-full items-center justify-center gap-3 rounded-xl border border-dashed border-blue-300 bg-blue-50 text-sm font-semibold text-blue-700">
            {scanComplete ? <Wallet className="h-6 w-6" /> : <ScanLine className="h-6 w-6" />}
            {scanComplete ? "Fingerprint scan complete (simulated)" : "Tap to simulate fingerprint scan"}
          </button>
          <p className="mt-2 text-xs text-slate-500">Aadhaar is never collected or displayed. Masked identity: [Aadhaar Redacted]</p>
          <Button type="submit" className="mt-4 h-11 w-full rounded-xl bg-emerald-600">Submit AEPS (Demo)</Button>
        </form>
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
      {result && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">{result}</p>}
      <MpinDialog open={mpinOpen} title="Confirm DMT transfer" amount={Number(amount) || 0} onOpenChange={setMpinOpen} onConfirmed={executeDmt} />
      <MpinDialog open={aepsMpinOpen} title="Confirm AEPS withdrawal" amount={Number(amount) || 0} onOpenChange={setAepsMpinOpen} onConfirmed={executeAepsWithdrawal} />
    </div>
  );
}

interface FieldProps {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  inputMode?: "numeric" | "decimal";
  type?: "text" | "number";
}

function Field({ label, id, value, onChange, inputMode, type = "text" }: FieldProps) {
  return (
    <div>
      <Label htmlFor={id} className="mb-2 block text-sm font-semibold">{label}</Label>
      <Input id={id} type={type} inputMode={inputMode} value={value} onChange={(e) => onChange(e.target.value)} className="h-11 rounded-xl" />
    </div>
  );
}
