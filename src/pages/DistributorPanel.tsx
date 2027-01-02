import { useEffect, useState, type FormEvent } from "react";
import { ArrowRightLeft, UserPlus, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDemoWallet } from "@/hooks/useDemoWallet";
import { GSTIN_PATTERN, gstStateCode } from "@/lib/gst";
import { MpinDialog } from "@/components/MpinDialog";

interface NetworkRetailer {
  id: string;
  name: string;
  mobile: string;
  city: string;
  status: "Pending" | "Active";
  gstin: string;
  gstStateCode: string;
  gstinStatus: "Pending GST Verification" | "Verified" | "Rejected" | "Not Applicable";
}

function loadNetwork(): NetworkRetailer[] {
  try {
    const stored = localStorage.getItem("rfp_network");
    return stored ? JSON.parse(stored) as NetworkRetailer[] : [];
  } catch {
    return [];
  }
}

export function DistributorPanel() {
  const { balance, debit, ledger } = useDemoWallet();
  const [retailers, setRetailers] = useState<NetworkRetailer[]>(loadNetwork);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [city, setCity] = useState("");
  const [gstin, setGstin] = useState("");
  const [fundRetailer, setFundRetailer] = useState("");
  const [fundAmount, setFundAmount] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [mpinOpen, setMpinOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("rfp_network", JSON.stringify(retailers));
    } catch {
      // Storage is optional for the demo.
    }
  }, [retailers]);

  useEffect(() => {
    function syncGstStatus(event: StorageEvent) {
      if (event.key !== "rfp_gst_profile") return;
      try {
        const stored = localStorage.getItem("rfp_gst_profile");
        const profiles = stored ? JSON.parse(stored) as Array<{ gstin?: string; status?: string }> : [];
        setRetailers((current) => current.map((retailer) => {
          const profile = profiles.find((item) => item.gstin === retailer.gstin);
          if (!profile?.status) return retailer;
          return {
            ...retailer,
            gstinStatus: profile.status as NetworkRetailer["gstinStatus"],
          };
        }));
      } catch {
        // Storage is optional for the demo.
      }
    }

    window.addEventListener("storage", syncGstStatus);
    return () => window.removeEventListener("storage", syncGstStatus);
  }, []);

  function onboard(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    const normalizedGstin = gstin.trim().toUpperCase();
    if (name.trim().length < 2 || !/^[6-9]\d{9}$/.test(mobile) || city.trim().length < 2) {
      setError("Enter a valid name, 10-digit mobile number and city.");
      return;
    }
    if (normalizedGstin && !GSTIN_PATTERN.test(normalizedGstin)) {
      setError("Enter a valid 15-character GSTIN.");
      return;
    }
    setRetailers((current) => [{
      id: `RET-${Date.now().toString().slice(-8)}`,
      name: name.trim(),
      mobile,
      city: city.trim(),
      status: "Pending",
      gstin: normalizedGstin ? `${normalizedGstin.slice(0, 2)}••••••••••` : "",
      gstStateCode: gstStateCode(normalizedGstin),
      gstinStatus: normalizedGstin ? "Pending GST Verification" : "Not Applicable",
    }, ...current]);
    try {
      const stored = localStorage.getItem("rfp_gst_profile");
      const profiles = stored ? JSON.parse(stored) as object[] : [];
      localStorage.setItem("rfp_gst_profile", JSON.stringify(normalizedGstin ? [{
        gstin: `${normalizedGstin.slice(0, 2)}••••••••••`,
        stateCode: gstStateCode(normalizedGstin),
        status: "Pending GST Verification",
        entityName: name.trim(),
        entityType: "Seller/Retailer",
      }, ...profiles] : profiles));
    } catch {
      // Storage is optional for the demo.
    }
    setName("");
    setMobile("");
    setCity("");
    setGstin("");
    setMessage("Retailer onboarding request saved in rfp_network.");
  }

  function transferFunds(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    const amount = Number(fundAmount);
    if (!fundRetailer || !amount || amount <= 0) {
      setError("Select a retailer and enter a valid fund amount.");
      return;
    }
    if (amount > balance) {
      setError("Insufficient distributor wallet balance.");
      return;
    }
    setMpinOpen(true);
  }

  function executeFundTransfer() {
    const amount = Number(fundAmount);
    if (debit(amount, `Wallet Fund Transfer to ${fundRetailer}`, "FUND")) {
      setFundAmount("");
      setMessage(`₹${amount.toLocaleString("en-IN")} fund transfer recorded to ${fundRetailer}.`);
    }
  }

  const commission = ledger
    .filter((entry) => entry.name.includes("Commission"))
    .reduce((sum, entry) => sum + entry.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-slate-950">Distributor dashboard</h1>
        <p className="mt-2 text-slate-600">Network, wallet funding and commission demo.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Summary label="Wallet balance" value={`₹${balance.toLocaleString("en-IN")}`} />
        <Summary label="Retailers" value={String(retailers.length)} />
        <Summary label="Commission earned" value={`₹${commission.toLocaleString("en-IN")}`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <form onSubmit={onboard} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3"><UserPlus className="h-5 w-5 text-blue-600" /><h2 className="font-display text-xl font-bold">Retailer onboarding</h2></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Retailer name" id="retailer-name" value={name} onChange={setName} />
            <Field label="Mobile" id="retailer-mobile" value={mobile} onChange={(v) => setMobile(v.replace(/\D/g, "").slice(0, 10))} inputMode="numeric" />
            <Field label="City" id="retailer-city" value={city} onChange={setCity} />
            <div className="sm:col-span-2">
              <Field
                label="GSTIN (optional)"
                id="retailer-gstin"
                value={gstin}
                onChange={(value) => setGstin(value.toUpperCase())}
              />
              <p className="mt-1 text-xs text-slate-500">
                State code: {gstStateCode(gstin) || "—"} · Supply type is calculated from the transaction destination.
              </p>
            </div>
          </div>
          <Button type="submit" className="mt-5 h-11 w-full rounded-xl bg-blue-600">Save onboarding request</Button>
        </form>

        <form onSubmit={transferFunds} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3"><ArrowRightLeft className="h-5 w-5 text-blue-600" /><h2 className="font-display text-xl font-bold">Wallet fund transfer</h2></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="fund-retailer" className="mb-2 block text-sm font-semibold">Retailer</Label>
              <select id="fund-retailer" value={fundRetailer} onChange={(e) => setFundRetailer(e.target.value)} className="h-11 w-full rounded-xl border border-slate-300 px-3">
                <option value="">Select retailer</option>
                {retailers.map((retailer) => <option key={retailer.id} value={retailer.name}>{retailer.name}</option>)}
              </select>
            </div>
            <Field label="Amount (₹)" id="fund-amount" value={fundAmount} onChange={setFundAmount} inputMode="decimal" type="number" />
          </div>
          <Button type="submit" className="mt-5 h-11 w-full rounded-xl bg-blue-600"><Wallet className="mr-2 h-4 w-4" /> Transfer from wallet</Button>
        </form>
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
      {message && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">{message}</p>}
      <MpinDialog open={mpinOpen} title="Confirm wallet fund transfer" amount={Number(fundAmount) || 0} onOpenChange={setMpinOpen} onConfirmed={executeFundTransfer} />

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl font-bold">Retailer network</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b text-xs uppercase text-slate-500"><tr><th className="py-3">Retailer</th><th>Mobile</th><th>City</th><th>GSTIN / State</th><th>GST Status</th><th>Status</th></tr></thead>
            <tbody>
              {retailers.map((retailer) => (
                <tr key={retailer.id} className="border-b border-slate-100"><td className="py-3 font-semibold">{retailer.name}</td><td>{retailer.mobile}</td><td>{retailer.city}</td><td>{retailer.gstin ? `${retailer.gstin.slice(0, 2)}••••••••••` : "—"} / {retailer.gstStateCode || "—"}</td><td>{retailer.gstinStatus}</td><td>{retailer.status}</td></tr>
              ))}
              {retailers.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-slate-500">No retailers onboarded yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="text-xs font-semibold uppercase text-slate-500">{label}</div><div className="font-display mt-2 text-2xl font-bold">{value}</div></div>;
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
  return <div><Label htmlFor={id} className="mb-2 block text-sm font-semibold">{label}</Label><Input id={id} type={type} inputMode={inputMode} value={value} onChange={(e) => onChange(e.target.value)} className="h-11 rounded-xl" /></div>;
}
