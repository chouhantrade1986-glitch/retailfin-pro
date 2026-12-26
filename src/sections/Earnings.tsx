import { useState } from "react";
import { IndianRupee, TrendingUp } from "lucide-react";
import { earningTiers } from "@/data/content";

export function Earnings() {
  const [dailyTxns, setDailyTxns] = useState(45);
  const [avgCommission, setAvgCommission] = useState(8);

  const monthly = dailyTxns * avgCommission * 30;

  return (
    <section id="earn" className="border-y border-slate-200 bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">Retailer Earnings</div>
            <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Calculate your monthly counter income
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Move the sliders to see how daily transactions and average commission add up over a 30-day month. Real rates depend on service type and volume slab.
            </p>

            <div className="mt-8 space-y-7">
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="txns-slider" className="text-sm font-semibold text-slate-800">
                    Transactions per day
                  </label>
                  <span className="rounded-lg bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">{dailyTxns}</span>
                </div>
                <input
                  id="txns-slider"
                  type="range"
                  min={5}
                  max={150}
                  step={5}
                  value={dailyTxns}
                  onChange={(e) => setDailyTxns(Number(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer accent-blue-600"
                />
                <div className="mt-1 flex justify-between text-xs text-slate-400">
                  <span>5 / day</span>
                  <span>150 / day</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="comm-slider" className="text-sm font-semibold text-slate-800">
                    Average commission per transaction
                  </label>
                  <span className="rounded-lg bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">₹{avgCommission}</span>
                </div>
                <input
                  id="comm-slider"
                  type="range"
                  min={3}
                  max={25}
                  step={1}
                  value={avgCommission}
                  onChange={(e) => setAvgCommission(Number(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer accent-blue-600"
                />
                <div className="mt-1 flex justify-between text-xs text-slate-400">
                  <span>₹3 (bills)</span>
                  <span>₹25 (high value)</span>
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-2xl bg-slate-900 p-6 text-white sm:flex sm:items-center sm:justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-blue-300">Estimated Monthly Income</div>
                <div className="font-display mt-2 text-4xl font-extrabold" data-testid="monthly-estimate">
                  ₹{monthly.toLocaleString("en-IN")}
                </div>
              </div>
              <div className="mt-4 rounded-xl bg-white/10 px-4 py-3 text-right sm:mt-0">
                <div className="text-xs text-slate-300">Daily commission</div>
                <div className="font-display text-xl font-bold">₹{(dailyTxns * avgCommission).toLocaleString("en-IN")}</div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-600">
              <TrendingUp className="h-4 w-4 text-blue-600" /> Or start from a typical outlet profile:
            </div>
            {earningTiers.map((tier) => {
              const isActive = tier.txnsPerDay === dailyTxns && tier.avgCommission === avgCommission;
              return (
                <button
                  key={tier.title}
                  type="button"
                  onClick={() => {
                    setDailyTxns(tier.txnsPerDay);
                    setAvgCommission(tier.avgCommission);
                  }}
                  aria-pressed={isActive}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border p-6 text-left transition ${
                    isActive
                      ? "border-blue-600 bg-blue-50/60 shadow-sm"
                      : "border-slate-200 bg-slate-50/50 hover:border-blue-300 hover:bg-white"
                  }`}
                >
                  <div>
                    <div className="font-display text-lg font-bold text-slate-900">{tier.title}</div>
                    <div className="mt-1 text-sm text-slate-600">
                      {tier.txnsPerDay} transactions/day · {tier.label}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Est. / month</div>
                    <div className="font-display flex items-center justify-end text-xl font-extrabold text-blue-700">
                      <IndianRupee className="h-4 w-4" />
                      {(tier.txnsPerDay * tier.avgCommission * 30).toLocaleString("en-IN")}
                    </div>
                  </div>
                </button>
              );
            })}
            <p className="pt-2 text-xs leading-5 text-slate-500">
              Illustrative estimates only. Actual earnings vary by service mix, customer demand and prevailing commission slabs.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
