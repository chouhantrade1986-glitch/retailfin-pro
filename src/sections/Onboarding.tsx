import { steps } from "@/data/content";

export function Onboarding() {
  return (
    <section id="onboarding" className="border-y border-slate-200 bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">How It Works</div>
          <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            From registration to your first transaction in 5 steps
          </h2>
        </div>

        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="relative rounded-2xl border border-slate-200 bg-slate-50/70 p-6"
            >
              <div className="font-display flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
                {i + 1}
              </div>
              <h3 className="font-display mt-4 text-base font-bold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{step.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
