import { useEffect, useState, type FormEvent } from "react";
import { Headphones, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Ticket {
  id: string;
  subject: string;
  status: "Open" | "Resolved";
  note: string;
}

function loadTickets(): Ticket[] {
  try {
    const stored = localStorage.getItem("rfp_tickets");
    return stored ? JSON.parse(stored) as Ticket[] : [];
  } catch {
    return [];
  }
}

export function SupportTickets() {
  const [tickets, setTickets] = useState<Ticket[]>(loadTickets);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === "rfp_tickets") setTickets(loadTickets());
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  function createTicket(event: FormEvent) {
    event.preventDefault();
    if (!subject.trim() || !description.trim()) return;
    const ticket: Ticket = {
      id: `TICKET-${Date.now().toString().slice(-8)}`,
      subject: subject.trim(),
      status: "Open",
      note: description.trim(),
    };
    const next = [ticket, ...tickets];
    setTickets(next);
    try {
      localStorage.setItem("rfp_tickets", JSON.stringify(next));
    } catch {
      // Storage is optional for the demo.
    }
    setSubject("");
    setDescription("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-slate-950">Support tickets</h1>
        <p className="mt-2 text-slate-600">Create and track demo support requests.</p>
      </div>
      <form onSubmit={createTicket} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3"><Headphones className="h-5 w-5 text-blue-600" /><h2 className="font-display text-xl font-bold">Create ticket</h2></div>
        <div className="mt-5 grid gap-4">
          <div><Label htmlFor="ticket-subject" className="mb-2 block text-sm font-semibold">Subject</Label><Input id="ticket-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="h-11 rounded-xl" /></div>
          <div><Label htmlFor="ticket-description" className="mb-2 block text-sm font-semibold">Description</Label><textarea id="ticket-description" value={description} onChange={(e) => setDescription(e.target.value)} className="min-h-24 w-full rounded-xl border border-slate-300 p-3 text-sm" /></div>
        </div>
        <Button type="submit" className="mt-5 h-11 rounded-xl bg-blue-600"><Plus className="mr-2 h-4 w-4" /> Create ticket</Button>
      </form>
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl font-bold">Ticket status</h2>
        <div className="mt-4 space-y-3">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3"><span className="font-semibold">{ticket.subject}</span><span className="text-xs font-semibold text-blue-700">{ticket.status}</span></div>
              <div className="mt-1 text-xs text-slate-500">{ticket.id}</div>
              {ticket.note && <p className="mt-2 text-sm text-slate-600">{ticket.note}</p>}
            </div>
          ))}
          {tickets.length === 0 && <p className="py-6 text-center text-sm text-slate-500">No support tickets yet.</p>}
        </div>
      </section>
    </div>
  );
}
