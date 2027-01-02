import { useState, type FormEvent } from "react";
import { ArrowRight, BookOpen, CreditCard, Plane, ShieldCheck, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ServiceType = "Credit Card" | "Education" | "Travel" | "Insurance" | "Loan";

export function ExtendedServices() {
  const [service, setService] = useState<ServiceType>("Credit Card");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [amount, setAmount] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [error, setError] = useState("");

  function submitLead(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (name.trim().length < 2 || !/^[6-9]\d{9}$/.test(mobile.replace(/\D/g, ""))) {
      setError("Enter a valid name and 10-digit mobile number.");
      return;
    }
    setSubmitted(`${service} demo request submitted successfully. Reference: DEMO-${Date.now().toString().slice(-6)}.`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-slate-950">Extended services</h1>
        <p className="mt-2 text-slate-600">Demo BBPS and lead-assistance modules.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {([
          ["Credit Card", CreditCard],
          ["Education", BookOpen],
          ["Travel", Plane],
          ["Insurance", ShieldCheck],
          ["Loan", WalletCards],
        ] as const).map(([label, Icon]) => (
          <button key={label} type="button" onClick={() => { setService(label); setSubmitted(""); }} className={`rounded-2xl border p-4 text-left ${service === label ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 bg-white"}`}>
            <Icon className="h-5 w-5" />
            <span className="mt-2 block text-sm font-semibold">{label}</span>
          </button>
        ))}
      </div>

      {service === "Credit Card" || service === "Education" ? (
        <form onSubmit={submitLead} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold">{service} BBPS demo</h2>
          <p className="mt-1 text-sm text-slate-600">{service === "Credit Card" ? "Card bill fetch and demo payment." : "Education fee / institutional bill demo."}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Customer / Student name" id="extended-name" value={name} onChange={setName} />
            <Field label="Mobile number" id="extended-mobile" value={mobile} onChange={(v) => setMobile(v.replace(/\D/g, "").slice(0, 10))} inputMode="numeric" />
            <Field label="Amount (₹)" id="extended-amount" value={amount} onChange={setAmount} inputMode="decimal" type="number" />
          </div>
          <Button type="submit" className="mt-5 h-11 rounded-xl bg-blue-600">Submit demo {service === "Credit Card" ? "payment" : "fee"}</Button>
        </form>
      ) : (
        <form onSubmit={submitLead} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold">{service} lead demo</h2>
          <p className="mt-1 text-sm text-slate-600">Submit a demo enquiry. No real application is created.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" id="lead-name" value={name} onChange={setName} />
            <Field label="Mobile number" id="lead-mobile" value={mobile} onChange={(v) => setMobile(v.replace(/\D/g, "").slice(0, 10))} inputMode="numeric" />
            <Field label={service === "Travel" ? "Budget (₹)" : "Requested amount (₹)"} id="lead-amount" value={amount} onChange={setAmount} inputMode="decimal" type="number" />
          </div>
          <Button type="submit" className="mt-5 h-11 rounded-xl bg-blue-600">Submit demo lead <ArrowRight className="ml-2 h-4 w-4" /></Button>
        </form>
      )}

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
      {submitted && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">{submitted}</p>}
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
  return <div><Label htmlFor={id} className="mb-2 block text-sm font-semibold">{label}</Label><Input id={id} type={type} inputMode={inputMode} value={value} onChange={(event) => onChange(event.target.value)} className="h-11 rounded-xl" /></div>;
}
