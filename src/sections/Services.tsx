import { ArrowRight } from "lucide-react";
import { services, type ServiceItem } from "@/data/content";

interface ServicesProps {
  onSelectService: (service: ServiceItem) => void;
}

export function Services({ onSelectService }: ServicesProps) {
  return (
    <section id="services" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mb-10 max-w-2xl">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">Our Products</div>
        <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          One platform. Every service your customers ask for.
        </h2>
        <p className="mt-4 text-base leading-7 text-slate-600">
          Replace multiple portals and SIM-based apps with a single, fast dashboard built for daily retail counter operations.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((service) => (
          <div
            key={service.id}
            className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-[0_12px_30px_-16px_rgba(11,94,215,0.25)]"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                <service.icon className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                {service.tag}
              </span>
            </div>
            <h3 className="font-display mt-5 text-lg font-bold tracking-tight text-slate-900">{service.title}</h3>
            <p className="mt-2.5 flex-1 text-sm leading-6 text-slate-600">{service.desc}</p>
            <button
              type="button"
              onClick={() => onSelectService(service)}
              className="mt-5 inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg text-sm font-semibold text-blue-600 transition hover:text-blue-800"
            >
              Explore service <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
