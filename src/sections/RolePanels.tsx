import { useState } from "react";
import { ArrowRight, CheckCircle2, LayoutDashboard } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { roleTabs } from "@/data/content";

interface RolePanelsProps {
  onOpenSignup: () => void;
  onContactTeam: () => void;
}

export function RolePanels({ onOpenSignup, onContactTeam }: RolePanelsProps) {
  const [active, setActive] = useState(roleTabs[0].id);

  return (
    <section id="panels" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mb-10 max-w-2xl">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">Role-Based Dashboards</div>
        <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          The right tools for every level of your network
        </h2>
        <p className="mt-4 text-base leading-7 text-slate-600">
          Retailers focus on serving customers. Distributors focus on network growth. Admins keep everything compliant and running smoothly.
        </p>
      </div>

      <Tabs value={active} onValueChange={setActive}>
        <TabsList className="grid h-auto w-full max-w-xl grid-cols-3 rounded-2xl bg-slate-200/70 p-1.5">
          {roleTabs.map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className="cursor-pointer rounded-xl py-2.5 text-xs font-semibold data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-sm sm:text-sm"
            >
              {tab.label.replace(" Panel", "")}
            </TabsTrigger>
          ))}
        </TabsList>

        {roleTabs.map((tab) => (
          <TabsContent key={tab.id} value={tab.id} className="mt-6 focus-visible:outline-none">
            <div className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <h3 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                  {tab.title}
                </h3>
                <p className="mt-3 text-base leading-7 text-slate-600">{tab.desc}</p>
                <ul className="mt-6 space-y-3">
                  {tab.points.map((p) => (
                    <li key={p} className="flex items-start gap-3 text-sm text-slate-700 sm:text-base">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={tab.id === "admin" ? onContactTeam : onOpenSignup}
                  className="mt-8 h-11 cursor-pointer rounded-xl bg-blue-600 px-6 font-semibold text-white hover:bg-blue-700"
                >
                  {tab.id === "admin" ? "Contact Partnership Team" : `Apply as ${tab.label.replace(" Panel", "")}`}{" "}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>

              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_20px_50px_-24px_rgba(15,23,42,0.25)]">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-5 py-3.5 text-white">
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <LayoutDashboard className="h-4 w-4 text-blue-400" /> {tab.label}
                  </span>
                  <span className="text-xs text-slate-400">Illustrative data</span>
                </div>
                <div className="p-5 sm:p-6">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {tab.metrics.map((m, idx) => (
                      <div
                        key={m.label}
                        className={`rounded-2xl border p-4 ${
                          idx === 0 ? "border-blue-200 bg-blue-50/70" : "border-slate-200 bg-slate-50"
                        }`}
                      >
                        <div className="text-xs font-medium text-slate-500">{m.label}</div>
                        <div className="font-display mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">{m.value}</div>
                        <div className="mt-1 text-[11px] font-semibold text-emerald-700">{m.change}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5">
                    <div className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">{tab.tableTitle}</div>
                    <div className="space-y-2">
                      {tab.rows.map((row) => (
                        <div
                          key={row[0]}
                          className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2.5 text-xs"
                        >
                          <span className="col-span-3 font-semibold text-slate-600">{row[0]}</span>
                          <span className="col-span-4 font-medium text-slate-800">{row[1]}</span>
                          <span className="col-span-3 font-semibold text-slate-900">{row[2]}</span>
                          <span className="col-span-2 text-right font-semibold text-emerald-600">{row[3]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}
