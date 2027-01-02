import { useState, type FormEvent } from "react";
import { Smartphone, Tv } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDemoWallet } from "@/hooks/useDemoWallet";

const plans = [199, 299, 399, 599];

export function RetailerRecharge() {
  const { balance, debit } = useDemoWallet();
  const [type, setType] = useState<"Mobile" | "DTH">("Mobile");
  const [number, setNumber] = useState("");
  const [operator, setOperator] = useState("Jio");
  const [circle, setCircle] = useState("All India");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const value = Number(amount);
    if (number.trim().length < (type === "Mobile" ? 10 : 8) || !value || value <= 0) {
      setError("Enter a valid subscriber number and amount.");
      return;
    }
    if (value > balance) {
      setError("Insufficient wallet balance.");
      return;
    }
    debit(value, `${type} Recharge - ${operator}`, type === "Mobile" ? "RCH" : "DTH");
    setResult(`${type} recharge successful for ${number}. Transaction added to shared ledger.`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-slate-950">Mobile & DTH Recharge</h1>
        <p className="mt-2 text-slate-600">Wallet balance: ₹{balance.toLocaleString("en-IN")}</p>
      </div>
      <form onSubmit={submit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          {(["Mobile", "DTH"] as const).map((item) => (
            <button key={item} type="button" onClick={() => { setType(item); setOperator(item === "Mobile" ? "Jio" : "Tata Play"); setAmount(""); }} className={`h-11 rounded-lg text-sm font-semibold ${type === item ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"}`}>
              {item}
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="recharge-number" className="mb-2 block text-sm font-semibold">{type === "Mobile" ? "Mobile number" : "Subscriber ID"}</Label>
            <Input id="recharge-number" value={number} onChange={(e) => setNumber(e.target.value)} className="h-11 rounded-xl" />
          </div>
          <div>
            <Label htmlFor="recharge-operator" className="mb-2 block text-sm font-semibold">Operator</Label>
            <select id="recharge-operator" value={operator} onChange={(e) => setOperator(e.target.value)} className="h-11 w-full rounded-xl border border-slate-300 px-3">
              {(type === "Mobile" ? ["Jio", "Airtel", "Vi", "BSNL"] : ["Tata Play", "Dish TV", "Sun Direct", "Airtel Digital"]).map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
          {type === "Mobile" && <div>
            <Label htmlFor="recharge-circle" className="mb-2 block text-sm font-semibold">Circle</Label>
            <select id="recharge-circle" value={circle} onChange={(e) => setCircle(e.target.value)} className="h-11 w-full rounded-xl border border-slate-300 px-3">
              {["All India", "Delhi NCR", "Mumbai", "Karnataka", "Rajasthan"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>}
          <div>
            <Label htmlFor="recharge-amount" className="mb-2 block text-sm font-semibold">Amount (₹)</Label>
            <Input id="recharge-amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="h-11 rounded-xl" />
          </div>
        </div>
        <div className="mt-5">
          <div className="mb-2 text-sm font-semibold">Sample plans</div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {plans.map((plan) => (
              <button key={plan} type="button" onClick={() => setAmount(String(plan))} className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-left">
                <span className="font-bold text-blue-700">₹{plan}</span>
                <span className="block text-xs text-slate-500">{type === "Mobile" ? "28-day demo plan" : "Monthly demo pack"}</span>
              </button>
            ))}
          </div>
        </div>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
        {result && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">{result}</p>}
        <Button type="submit" className="mt-5 h-11 w-full rounded-xl bg-blue-600">{type === "Mobile" ? <Smartphone className="mr-2 h-4 w-4" /> : <Tv className="mr-2 h-4 w-4" />} Submit Recharge</Button>
      </form>
    </div>
  );
}
