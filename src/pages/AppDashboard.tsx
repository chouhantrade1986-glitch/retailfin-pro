import { ArrowRight, Banknote, LayoutDashboard, ReceiptText, ShieldCheck, Smartphone, Store, Users } from "lucide-react";
import { Link, useLocation } from "react-router";

const rolePages = [
  { path: "/app/retailer", title: "Retailer", description: "Retailer transaction and service workspace.", icon: Store },
  { path: "/app/distributor", title: "Distributor", description: "Retailer onboarding and fund management workspace.", icon: Users },
  { path: "/app/admin", title: "Admin", description: "KYC, fund request and dispute management workspace.", icon: ShieldCheck },
];

export function AppDashboard() {
  const { pathname } = useLocation();
  const rolePage = rolePages.find((page) => page.path === pathname);

  if (pathname === "/app/retailer") {
    const retailerPages = [
      { path: "/app/retailer/banking", title: "DMT / AEPS", description: "Money transfer, cash withdrawal and balance enquiry demos.", icon: Banknote },
      { path: "/app/retailer/recharge", title: "Recharge", description: "Mobile and DTH recharge demos.", icon: Smartphone },
      { path: "/app/retailer/ledger", title: "Payout / Passbook", description: "Move-to-Bank payout and filterable ledger.", icon: ReceiptText },
    ];
    return (
      <section>
        <h1 className="font-display text-3xl font-extrabold text-slate-950">Retailer workspace</h1>
        <p className="mt-2 text-slate-600">Choose a working demo service.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {retailerPages.map((page) => (
            <Link key={page.path} to={page.path} className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-300">
              <page.icon className="h-5 w-5 text-blue-600" />
              <h2 className="font-display mt-4 text-lg font-bold">{page.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{page.description}</p>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  if (rolePage) {
    const RoleIcon = rolePage.icon;
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <RoleIcon className="h-6 w-6" />
        </div>
        <h1 className="font-display mt-5 text-3xl font-extrabold text-slate-950">{rolePage.title} workspace</h1>
        <p className="mt-3 max-w-2xl text-slate-600">{rolePage.description}</p>
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
          This role module is planned for Phase 2. The shared app shell and routing are ready.
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="rounded-3xl bg-slate-950 p-6 text-white sm:p-8">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600">
          <LayoutDashboard className="h-5 w-5" />
        </div>
        <h1 className="font-display mt-5 text-3xl font-extrabold">RetailFin Pro overview</h1>
        <p className="mt-3 max-w-2xl text-slate-300">
          Demo dashboard shell for retailer, distributor and admin workspaces.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {rolePages.map((page) => (
          <Link
            key={page.path}
            to={page.path}
            className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm"
          >
            <page.icon className="h-5 w-5 text-blue-600" />
            <h2 className="font-display mt-4 text-lg font-bold text-slate-950">{page.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{page.description}</p>
            <span className="mt-4 inline-flex items-center text-sm font-semibold text-blue-600">
              Open workspace <ArrowRight className="ml-1 h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
