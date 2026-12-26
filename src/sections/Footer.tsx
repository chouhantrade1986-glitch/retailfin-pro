import { IndianRupee, ShieldCheck } from "lucide-react";
import { services } from "@/data/content";
import type { ServiceItem } from "@/data/content";

interface FooterProps {
  onPolicyClick: (key: "privacy" | "terms" | "refund") => void;
  onSelectService: (service: ServiceItem) => void;
}

export function Footer({ onPolicyClick, onSelectService }: FooterProps) {
  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <IndianRupee className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-extrabold text-white">RetailFin Pro</span>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-400">
            Assisted fintech services for retailers and distributors — money transfer, AEPS, bill payments and wallet management on one platform.
          </p>
          <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400" /> KYC-driven secure access
          </div>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold text-white">Popular Services</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {services.slice(0, 6).map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onSelectService(s)}
                  className="cursor-pointer rounded text-left text-slate-400 transition hover:text-white"
                >
                  {s.title}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold text-white">Explore</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              ["Our Services", "#services"],
              ["Bill Payments Demo", "#bbps"],
              ["Role-Based Panels", "#panels"],
              ["Earnings Calculator", "#earn"],
              ["Partner With Us", "#partner"],
              ["FAQs", "#faq"],
            ].map(([label, href]) => (
              <li key={href}>
                <a href={href} className="rounded text-slate-400 transition hover:text-white">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold text-white">Legal &amp; Policies</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => onPolicyClick("privacy")}
                className="cursor-pointer rounded text-slate-400 transition hover:text-white"
              >
                Privacy Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onPolicyClick("terms")}
                className="cursor-pointer rounded text-slate-400 transition hover:text-white"
              >
                Terms &amp; Conditions
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onPolicyClick("refund")}
                className="cursor-pointer rounded text-slate-400 transition hover:text-white"
              >
                Refund &amp; Reversal Policy
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>© 2026 RetailFin Pro. All rights reserved.</div>
          <div>Demo website concept — illustrative content and simulated transactions only.</div>
        </div>
      </div>
    </footer>
  );
}
