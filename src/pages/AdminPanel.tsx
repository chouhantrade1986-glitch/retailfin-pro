import { useEffect, useState, type FormEvent } from "react";
import { Check, CircleAlert, Landmark, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDemoWallet } from "@/hooks/useDemoWallet";

type ReviewStatus = "Pending Verification" | "Pending" | "Approved" | "Rejected";

interface KycRequest {
  id: string;
  name: string;
  maskedId: string;
  status: ReviewStatus;
  documents?: {
    pan?: { name: string; size: number; type: string; lastModified: number };
    shop?: { name: string; size: number; type: string; lastModified: number };
    bank?: { name: string; size: number; type: string; lastModified: number };
    gst?: { name: string; size: number; type: string; lastModified: number };
  };
  gstin?: string;
  gstStateCode?: string;
  gstinStatus?: "Pending GST Verification" | "Verified" | "Rejected" | "Not Applicable";
}

interface FundRequest {
  id: string;
  retailer: string;
  amount: number;
  status: ReviewStatus;
}

interface Ticket {
  id: string;
  subject: string;
  status: "Open" | "Resolved";
  note: string;
}

const initialKyc: KycRequest[] = [
  { id: "KYC-1001", name: "Amit Sharma", maskedId: "[Aadhaar Redacted]", status: "Pending" },
  { id: "KYC-1002", name: "Sunita Verma", maskedId: "Aadhaar ending 4821", status: "Pending" },
];

const initialFunds: FundRequest[] = [
  { id: "FUND-1001", retailer: "Amit Retail", amount: 15000, status: "Pending" },
  { id: "FUND-1002", retailer: "Verma Stores", amount: 5000, status: "Pending" },
];

function loadStored<T>(key: string, fallback: T[]): T[] {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) as T[] : fallback;
  } catch {
    return fallback;
  }
}

export function AdminPanel() {
  const { credit } = useDemoWallet();
  const [sessionRole, setSessionRole] = useState(() => {
    try {
      const stored = localStorage.getItem("rfp_user");
      const parsed = stored ? JSON.parse(stored) as { role?: string } : null;
      return parsed?.role ?? "";
    } catch {
      return "";
    }
  });
  const [kyc, setKyc] = useState<KycRequest[]>(() => loadStored("rfp_kyc", initialKyc));
  const [funds, setFunds] = useState<FundRequest[]>(() => loadStored("rfp_fund_requests", initialFunds));
  const [tickets, setTickets] = useState<Ticket[]>(() => loadStored("rfp_tickets", [
    { id: "TICKET-1001", subject: "Payment settlement delay", status: "Open", note: "" },
  ]));
  const [resolution, setResolution] = useState<Record<string, string>>({});

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === "rfp_tickets") {
        setTickets(loadStored("rfp_tickets", []));
      }
      if (event.key === "rfp_kyc") {
        setKyc(loadStored("rfp_kyc", []));
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    try { localStorage.setItem("rfp_kyc", JSON.stringify(kyc)); } catch { /* optional */ }
  }, [kyc]);

  useEffect(() => {
    try { localStorage.setItem("rfp_fund_requests", JSON.stringify(funds)); } catch { /* optional */ }
  }, [funds]);

  useEffect(() => {
    try { localStorage.setItem("rfp_tickets", JSON.stringify(tickets)); } catch { /* optional */ }
  }, [tickets]);

  function updateKyc(id: string, status: "Approved" | "Rejected") {
    const selected = kyc.find((item) => item.id === id);
    setKyc((current) => current.map((item) => item.id === id ? {
      ...item,
      status,
      gstinStatus: status === "Approved" ? "Verified" : "Rejected",
    } : item));
    if (selected?.gstin) {
      try {
        const stored = localStorage.getItem("rfp_gst_profile");
        const profiles = stored ? JSON.parse(stored) as Array<{ gstin?: string; status?: string }> : [];
        localStorage.setItem("rfp_gst_profile", JSON.stringify(profiles.map((profile) =>
          profile.gstin === selected.gstin
            ? { ...profile, status: status === "Approved" ? "Verified" : "Rejected" }
            : profile,
        )));
        const networkStored = localStorage.getItem("rfp_network");
        const network = networkStored ? JSON.parse(networkStored) as Array<{ gstin?: string; gstinStatus?: string }> : [];
        localStorage.setItem("rfp_network", JSON.stringify(network.map((retailer) =>
          retailer.gstin === selected.gstin
            ? { ...retailer, gstinStatus: status === "Approved" ? "Verified" : "Rejected" }
            : retailer,
        )));
      } catch {
        // Storage is optional for the demo.
      }
    }
  }

  function approveFund(id: string) {
    const request = funds.find((item) => item.id === id);
    if (!request || request.status !== "Pending") return;
    credit(request.amount, `Fund Request ${request.retailer}`, "FUND");
    setFunds((current) => current.map((item) => item.id === id ? { ...item, status: "Approved" } : item));
  }

  function resolveTicket(event: FormEvent, id: string) {
    event.preventDefault();
    const note = resolution[id]?.trim();
    if (!note) return;
    setTickets((current) => current.map((item) => item.id === id ? { ...item, status: "Resolved", note } : item));
  }

  if (sessionRole !== "Admin") {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <h1 className="font-display text-2xl font-bold text-slate-950">Admin access required</h1>
        <p className="mt-2 text-sm text-slate-600">The demo session is not currently assigned the Admin role.</p>
        <Button
          type="button"
          onClick={() => {
            const demoUser = { name: "Admin Demo", mobile: "9000000000", role: "Admin" };
            localStorage.setItem("rfp_user", JSON.stringify(demoUser));
            setSessionRole("Admin");
          }}
          className="mt-5 h-11 rounded-xl bg-blue-600"
        >
          Switch to Admin Demo
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-slate-950">Admin dashboard</h1>
        <p className="mt-2 text-slate-600">KYC, fund requests and dispute operations demo.</p>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-blue-600" /><h2 className="font-display text-xl font-bold">KYC approval queue</h2></div>
        <div className="mt-5 space-y-3">
          {kyc.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
              <div>
                <div className="font-semibold">{item.name}</div>
                <div className="text-xs text-slate-500">{item.maskedId} · {item.status}</div>
                {item.gstin && <div className="mt-1 text-xs text-slate-500">GSTIN {item.gstin.slice(0, 2)}••••••••• · State {item.gstStateCode} · {item.gstinStatus}</div>}
                {item.documents?.gst && <div className="mt-1 text-xs text-slate-500">GST certificate: {item.documents.gst.name}</div>}
              </div>
              {(item.status === "Pending" || item.status === "Pending Verification") && <div className="flex gap-2">
                <Button type="button" size="sm" onClick={() => updateKyc(item.id, "Approved")} className="bg-emerald-600"><Check className="mr-1 h-4 w-4" /> Approve</Button>
                <Button type="button" size="sm" variant="outline" onClick={() => updateKyc(item.id, "Rejected")}><X className="mr-1 h-4 w-4" /> Reject</Button>
              </div>}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3"><Landmark className="h-5 w-5 text-blue-600" /><h2 className="font-display text-xl font-bold">Fund request approval</h2></div>
        <div className="mt-5 space-y-3">
          {funds.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
              <div><div className="font-semibold">{item.retailer}</div><div className="text-xs text-slate-500">₹{item.amount.toLocaleString("en-IN")} · {item.status}</div></div>
              {item.status === "Pending" && <Button type="button" size="sm" onClick={() => approveFund(item.id)} className="bg-blue-600">Approve & Credit</Button>}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3"><CircleAlert className="h-5 w-5 text-blue-600" /><h2 className="font-display text-xl font-bold">Dispute tickets</h2></div>
        <div className="mt-5 space-y-4">
          {tickets.map((item) => (
            <form key={item.id} onSubmit={(event) => resolveTicket(event, item.id)} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between"><div className="font-semibold">{item.subject}</div><span className="text-xs font-semibold text-slate-500">{item.status}</span></div>
              {item.status === "Resolved" ? (
                <p className="mt-3 text-sm text-slate-600">Resolution: {item.note}</p>
              ) : (
                <div className="mt-3">
                  <Label htmlFor={`resolution-${item.id}`} className="mb-2 block text-sm font-semibold">Resolution note</Label>
                  <Input id={`resolution-${item.id}`} value={resolution[item.id] ?? ""} onChange={(e) => setResolution((current) => ({ ...current, [item.id]: e.target.value }))} className="h-11 rounded-xl" />
                  <Button type="submit" size="sm" className="mt-3 rounded-xl bg-blue-600">Resolve ticket</Button>
                </div>
              )}
            </form>
          ))}
        </div>
      </section>
    </div>
  );
}
