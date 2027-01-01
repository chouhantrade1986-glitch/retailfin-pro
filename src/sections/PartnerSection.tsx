import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Clock, Loader2, Mail, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { services } from "@/data/content";

interface PartnerSectionProps {
  interest: string;
  onSubmitted: (message: string) => void;
}

export function PartnerSection({ interest, onSubmitted }: PartnerSectionProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [bizType, setBizType] = useState("Retailer");
  const [serviceInterest, setServiceInterest] = useState(interest);
  const [prevInterest, setPrevInterest] = useState(interest);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [refId, setRefId] = useState<string | null>(null);
  const submitTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimeoutRef.current !== null) {
        window.clearTimeout(submitTimeoutRef.current);
      }
    };
  }, []);

  if (interest !== prevInterest) {
    setPrevInterest(interest);
    if (interest) setServiceInterest(interest);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone.replace(/\D/g, ""))) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (city.trim().length < 2) {
      setError("Please enter your city or state.");
      return;
    }
    setSubmitting(true);
    submitTimeoutRef.current = window.setTimeout(() => {
      const id = `RFP-${Date.now().toString().slice(-6)}`;
      try {
        const prev = JSON.parse(localStorage.getItem("rfp_leads") || "[]");
        localStorage.setItem(
          "rfp_leads",
          JSON.stringify([...prev, { id, name: name.trim(), phone, city, bizType, serviceInterest, at: new Date().toISOString() }]),
        );
      } catch {
        // localStorage unavailable — still show confirmation for this session
      }
      setRefId(id);
      setSubmitting(false);
      onSubmitted(`Thank you, ${name.trim()}! Your callback request (${id}) is registered.`);
    }, 650);
  }

  return (
    <section id="partner" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="pt-2">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">Partner With Us</div>
          <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Ready to turn your shop into a neighbourhood financial hub?
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
            Fill in your details and our onboarding team will walk you through KYC, wallet setup and service activation. No complicated paperwork.
          </p>

          <div className="mt-8 space-y-4">
            {[
              "Free guided onboarding and KYC assistance",
              "Start with zero lock-in on your retail network",
              "Commission credited transparently on every transaction",
            ].map((b) => (
              <div key={b} className="flex items-center gap-3 text-sm font-medium text-slate-800 sm:text-base">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" /> {b}
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <PhoneCall className="h-5 w-5 text-blue-600" />
              <div className="mt-2 text-xs font-semibold text-slate-900">Partner Helpline</div>
              <div className="text-xs text-slate-500">Available in app</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <Clock className="h-5 w-5 text-blue-600" />
              <div className="mt-2 text-xs font-semibold text-slate-900">Quick Callbacks</div>
              <div className="text-xs text-slate-500">Within 24 working hours</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <Mail className="h-5 w-5 text-blue-600" />
              <div className="mt-2 text-xs font-semibold text-slate-900">Email Support</div>
              <div className="text-xs text-slate-500">From dashboard</div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_50px_-30px_rgba(15,23,42,0.2)] sm:p-8">
          {refId ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h3 className="font-display mt-5 text-2xl font-bold text-slate-900">Request Received!</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Thanks <strong>{name}</strong>. Your callback request as a <strong>{bizType}</strong> has been recorded on this device.
              </p>
              <div className="mt-5 inline-block rounded-xl bg-slate-100 px-5 py-3 text-sm font-bold text-slate-800">
                Reference ID: {refId}
              </div>
              <p className="mt-3 text-xs text-slate-500">
                (Demo form — submissions are saved locally in your browser only.)
              </p>
              <div className="mt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setRefId(null);
                    setName("");
                    setPhone("");
                    setCity("");
                    setServiceInterest("");
                  }}
                  className="cursor-pointer rounded-xl"
                >
                  Submit another request
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="text-xs font-bold uppercase tracking-wider text-blue-600">Partner Lead Form</div>
              <h3 className="font-display mt-1.5 text-2xl font-bold text-slate-900">Request a callback</h3>

              <div className="mt-6 space-y-4">
                <div>
                  <Label className="mb-2 block text-sm font-semibold text-slate-700">I want to join as</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {["Retailer", "Distributor"].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setBizType(r)}
                        aria-pressed={bizType === r}
                        className={`cursor-pointer rounded-xl border py-2.5 text-sm font-semibold transition ${
                          bizType === r
                            ? "border-blue-600 bg-blue-50 text-blue-700"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="lead-name" className="mb-1.5 block text-sm font-semibold text-slate-700">Full name</Label>
                  <Input
                    id="lead-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="h-11 rounded-xl"
                    autoComplete="name"
                  />
                </div>
                <div>
                  <Label htmlFor="lead-phone" className="mb-1.5 block text-sm font-semibold text-slate-700">Mobile number</Label>
                  <Input
                    id="lead-phone"
                    inputMode="numeric"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="10-digit mobile number"
                    className="h-11 rounded-xl"
                    autoComplete="tel"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="lead-city" className="mb-1.5 block text-sm font-semibold text-slate-700">City / State</Label>
                    <Input
                      id="lead-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Indore, MP"
                      className="h-11 rounded-xl"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lead-interest" className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Interested service
                    </Label>
                    <select
                      id="lead-interest"
                      value={serviceInterest}
                      onChange={(e) => setServiceInterest(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-600"
                    >
                      <option value="">All services</option>
                      {services.map((s) => (
                        <option key={s.id} value={s.title}>{s.title}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {serviceInterest && (
                  <div className="text-xs text-blue-700">
                    Selected focus: <strong>{serviceInterest}</strong>
                  </div>
                )}

                {error && (
                  <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={submitting}
                  className="h-12 w-full cursor-pointer rounded-xl bg-blue-600 text-base font-semibold text-white hover:bg-blue-700"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting…
                    </>
                  ) : (
                    <>
                      Submit Interest <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
