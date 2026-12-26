import { CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { features } from "@/data/content";

const trustPoints = [
  "Transparent commission slabs — no hidden deductions",
  "Instant wallet passbook with downloadable ledger",
  "Secure sessions and role-based operator access",
  "Step-by-step onboarding help and video guides",
];

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mb-10 max-w-2xl">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">Why RetailFin Pro</div>
        <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          Designed to earn your trust — and keep your counter running
        </h2>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl bg-slate-900 p-8 text-white lg:col-span-5 lg:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-200">
            <ShieldCheck className="h-3.5 w-3.5" /> Secure &amp; Reliable
          </div>
          <h3 className="font-display mt-5 text-2xl font-extrabold leading-snug sm:text-3xl">
            Built on clarity, security and fair commissions.
          </h3>
          <p className="mt-4 text-sm leading-7 text-slate-300">
            Every rupee moving through your shop matters. We focus on reliable payment rails, clear transaction states and instant support so your customers keep coming back.
          </p>
          <div className="mt-7 space-y-3">
            {trustPoints.map((point) => (
              <div key={point} className="flex items-start gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm text-slate-100">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{point}</span>
              </div>
            ))}
          </div>
          <div className="mt-7 flex items-center gap-2 text-xs text-slate-400">
            <Lock className="h-3.5 w-3.5" /> TLS encrypted connections · Session timeout protection
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-200 hover:shadow-sm"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <feature.icon className="h-5 w-5" />
              </div>
              <h4 className="font-display mt-4 text-lg font-bold text-slate-900">{feature.title}</h4>
              <p className="mt-2 text-sm leading-6 text-slate-600">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
