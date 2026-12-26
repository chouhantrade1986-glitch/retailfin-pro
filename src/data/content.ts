import type { LucideIcon } from "lucide-react";
import {
  Send,
  CreditCard,
  ArrowDownToLine,
  Landmark,
  Receipt,
  IdCard,
  Wallet,
  Smartphone,
  Zap,
  Droplets,
  Flame,
  Tv,
  Wifi,
  SmartphoneCharging,
} from "lucide-react";

export interface ServiceItem {
  id: string;
  icon: LucideIcon;
  title: string;
  desc: string;
  tag: string;
  details: string[];
  earningNote: string;
}

export const services: ServiceItem[] = [
  {
    id: "dmt",
    icon: Send,
    title: "Domestic Money Transfer",
    desc: "Instant IMPS and NEFT bank transfers to any Indian bank account with live status tracking.",
    tag: "High demand",
    details: [
      "Instant bank-to-bank transfers across all major Indian banks",
      "Saved beneficiary list for repeat customers in one tap",
      "Real-time transaction status with reference (RRN) numbers",
      "Instant downloadable and SMS-ready payment receipts",
    ],
    earningNote: "Slab-based commission on every successful transfer, credited to your ledger.",
  },
  {
    id: "card-cash",
    icon: CreditCard,
    title: "Card Cash Services",
    desc: "Assisted debit and credit card cash withdrawal and collection flows for retail counters.",
    tag: "Counter favourite",
    details: [
      "Guided counter flow for debit and credit card transactions",
      "Clear customer charge preview before confirmation",
      "Daily settlement summary with transaction-level reconciliation",
      "Role-based access so only approved operators can process payments",
    ],
    earningNote: "Earn service-based margins with transparent settlement reports.",
  },
  {
    id: "deposit",
    icon: ArrowDownToLine,
    title: "Wallet Top-up & Deposit",
    desc: "Simple deposit requests and wallet loading options for retailers and distributors.",
    tag: "Easy funding",
    details: [
      "Raise wallet top-up requests directly from the dashboard",
      "Track deposit approval status with timestamps and remarks",
      "Distributor-to-retailer wallet fund transfer support",
      "Complete passbook entry for every credit and debit",
    ],
    earningNote: "Keep counter liquidity healthy with low-balance alerts.",
  },
  {
    id: "aeps",
    icon: Landmark,
    title: "AEPS Banking",
    desc: "Aadhaar Enabled Payment System for cash withdrawal, balance enquiry and mini statements.",
    tag: "Assisted banking",
    details: [
      "Aadhaar-based cash withdrawal at your shop counter",
      "Balance enquiry and last 10 mini statement view",
      "Multi-bank customer support via Aadhaar authentication",
      "Biometric status guidance and clear failure reason codes",
    ],
    earningNote: "Competitive AEPS commission slabs plus micro-ATM style customer convenience.",
  },
  {
    id: "bbps",
    icon: Receipt,
    title: "BBPS Bill Payments",
    desc: "Electricity, water, gas, mobile, DTH, broadband and hundreds of billers on one screen.",
    tag: "100+ billers",
    details: [
      "Consumer number-based bill fetch with exact due amount",
      "Instant confirmation and downloadable customer receipt",
      "Repeat payment shortcuts for regular monthly customers",
      "Support for electricity, water, gas, LPG, DTH, broadband and more",
    ],
    earningNote: "Earn commission on every bill paid — recurring monthly footfall for your shop.",
  },
  {
    id: "pan",
    icon: IdCard,
    title: "PAN & Assisted Services",
    desc: "New PAN card applications, corrections and status tracking for local customers.",
    tag: "Document services",
    details: [
      "Step-by-step guided PAN application form",
      "PAN correction and update request workflow",
      "Application acknowledgement number and status tracking",
      "Clear document checklist to reduce customer rejections",
    ],
    earningNote: "Add high-margin assisted document services to your counter.",
  },
  {
    id: "wallet",
    icon: Wallet,
    title: "Wallet Management",
    desc: "Real-time wallet balance, passbook, top-up requests and low-balance alerts in one place.",
    tag: "Full control",
    details: [
      "Live available balance with one-tap balance visibility toggle",
      "Filterable passbook and transaction ledger export",
      "Custom low-balance alerts so you never pause counter service",
      "Dedicated dispute reference for any wallet discrepancy",
    ],
    earningNote: "Every rupee of commission and settlement tracked transparently.",
  },
  {
    id: "mobile",
    icon: Smartphone,
    title: "Works on Every Device",
    desc: "Fast, responsive portal that runs smoothly on your shop desktop, tablet or smartphone.",
    tag: "Any device",
    details: [
      "Clean interface built for small counter screens and big desktops",
      "Quick-load pages designed for shop internet connections",
      "Role-specific views for retailer, distributor and admin",
      "Secure session controls and instant operator logout",
    ],
    earningNote: "Run your business from the counter or on the go.",
  },
];

export const billerCategories: {
  id: string;
  icon: LucideIcon;
  title: string;
  desc: string;
  operator: string;
  baseAmount: number;
  placeholder: string;
}[] = [
  {
    id: "electricity",
    icon: Zap,
    title: "Electricity",
    desc: "State-wise electricity boards with instant consumer bill fetch.",
    operator: "State Electricity Distribution Co.",
    baseAmount: 1280,
    placeholder: "e.g. 1023456789",
  },
  {
    id: "water",
    icon: Droplets,
    title: "Water Bills",
    desc: "Municipal and urban water board bill collection support.",
    operator: "Municipal Water Supply Board",
    baseAmount: 640,
    placeholder: "e.g. WTR-45821",
  },
  {
    id: "gas",
    icon: Flame,
    title: "Gas Bills",
    desc: "PNG piped gas and LPG bill payment journeys for retailers.",
    operator: "City Piped Gas Network",
    baseAmount: 1150,
    placeholder: "e.g. BP-903412",
  },
  {
    id: "dth",
    icon: Tv,
    title: "DTH & Cable",
    desc: "All major DTH operators and local cable bill payments.",
    operator: "SkyView DTH (Demo Operator)",
    baseAmount: 399,
    placeholder: "e.g. 304589210",
  },
  {
    id: "broadband",
    icon: Wifi,
    title: "Broadband",
    desc: "Internet and fiber broadband bills with quick repeat flow.",
    operator: "FiberNet Broadband",
    baseAmount: 849,
    placeholder: "e.g. BB-772190",
  },
  {
    id: "mobile",
    icon: SmartphoneCharging,
    title: "Mobile Recharge",
    desc: "Prepaid recharge and postpaid mobile bill payments.",
    operator: "National Mobile Prepaid",
    baseAmount: 299,
    placeholder: "e.g. 9876543210",
  },
];

export const features = [
  {
    icon: Receipt,
    title: "All Utility Bills, One Dashboard",
    desc: "Electricity, water, gas, broadband, mobile, DTH and more — no switching between multiple apps.",
  },
  {
    icon: IdCard,
    title: "Simple Digital KYC",
    desc: "Register online, upload your KYC documents and get your account activated after quick review.",
  },
  {
    icon: Wallet,
    title: "Smart Retailer Dashboard",
    desc: "Wallet balance, today's earnings, transaction success rate and pending requests at a glance.",
  },
  {
    icon: CreditCard,
    title: "Card Cash Workflows",
    desc: "Dedicated screens for debit and credit card assisted services with clean customer receipts.",
  },
  {
    icon: Landmark,
    title: "Instant Transaction Alerts",
    desc: "Clear notifications for transaction status, low wallet balance and KYC approval updates.",
  },
  {
    icon: Send,
    title: "Actionable Business Reports",
    desc: "Filter commission, service-wise and daily sales reports by date and export them for your records.",
  },
];

export interface RoleTab {
  id: string;
  label: string;
  title: string;
  desc: string;
  points: string[];
  metrics: { label: string; value: string; change: string }[];
  tableTitle: string;
  rows: string[][];
}

export const roleTabs: RoleTab[] = [
  {
    id: "retailer",
    label: "Retailer Panel",
    title: "Everything your counter needs, on one screen",
    desc: "Built for shopkeepers who serve walk-in customers all day and want zero confusion.",
    points: [
      "Live wallet balance and quick top-up requests",
      "Send money, pay bills and process card cash services",
      "Saved beneficiaries and one-tap repeat payments",
      "Downloadable customer receipts and daily reports",
      "Built-in support tickets with live status tracking",
    ],
    metrics: [
      { label: "Wallet Balance", value: "₹48,650", change: "Available to use" },
      { label: "Today's Earnings", value: "₹1,280", change: "+18% vs yesterday" },
      { label: "Transactions Today", value: "86", change: "98.8% success rate" },
    ],
    tableTitle: "Recent counter transactions",
    rows: [
      ["TXN-90412", "Money Transfer", "₹5,000", "Success"],
      ["BBPS-8821", "Electricity Bill", "₹1,200", "Paid"],
      ["AEPS-4410", "Cash Withdrawal", "₹4,000", "Success"],
      ["PAN-2214", "New PAN Application", "₹107", "Submitted"],
    ],
  },
  {
    id: "distributor",
    label: "Distributor Panel",
    title: "Grow and manage your retailer network",
    desc: "Onboard new shops, manage liquidity and track team performance from a single console.",
    points: [
      "Digital retailer onboarding and KYC status tracking",
      "Instant wallet fund transfer to your retailers",
      "Network commission and incentive reports",
      "Retailer-wise transaction volume and growth insights",
      "Team hierarchy and operator access controls",
    ],
    metrics: [
      { label: "Active Retailers", value: "142", change: "12 added this month" },
      { label: "Network Volume", value: "₹84.6L", change: "Last 30 days" },
      { label: "Commission Payout", value: "₹1.42L", change: "Settled monthly" },
    ],
    tableTitle: "Top performing retailers",
    rows: [
      ["RET-1024", "Sharma Telecom, Pune", "₹3.8L", "Active"],
      ["RET-1089", "Gupta Enterprises, Surat", "₹3.1L", "Active"],
      ["RET-1112", "Verma Mobile Point, Lucknow", "₹2.7L", "Active"],
      ["RET-1140", "Patel Kirana & Services, Rajkot", "₹2.2L", "Active"],
    ],
  },
  {
    id: "admin",
    label: "Admin Panel",
    title: "Full operational control and compliance oversight",
    desc: "Designed for operations teams to manage users, approvals, services and audit trails.",
    points: [
      "KYC review queue with document preview and approval notes",
      "User management, service toggles and role permissions",
      "Live transaction monitoring and dispute management",
      "Commission slab configuration and CMS banner controls",
      "Complete audit logs for every sensitive action",
    ],
    metrics: [
      { label: "Pending KYC", value: "28", change: "Avg review: 2 hrs" },
      { label: "Platform Uptime", value: "99.95%", change: "Last 30 days" },
      { label: "Live Txns / min", value: "1,240", change: "All channels normal" },
    ],
    tableTitle: "Operations activity log",
    rows: [
      ["LOG-7712", "KYC Approved — RET-1192", "12:42 PM", "Verified"],
      ["LOG-7711", "Commission slab updated", "12:15 PM", "Logged"],
      ["LOG-7710", "Dispute resolved — TXN-90011", "11:58 AM", "Closed"],
      ["LOG-7709", "Service toggle: BBPS Gas", "11:40 AM", "Enabled"],
    ],
  },
];

export const steps = [
  {
    title: "Register Online",
    desc: "Sign up as a Retailer or Distributor in under two minutes.",
  },
  {
    title: "Complete KYC",
    desc: "Upload PAN, Aadhaar and shop details for verification.",
  },
  {
    title: "Load Your Wallet",
    desc: "Add funds via bank transfer or a simple deposit request.",
  },
  {
    title: "Enable Services",
    desc: "Activate DMT, AEPS, BBPS bill pay and card services.",
  },
  {
    title: "Start Earning",
    desc: "Serve customers daily and track commission in real time.",
  },
];

export const stats = [
  { value: "8+", label: "Core financial services" },
  { value: "100+", label: "Bill payment categories" },
  { value: "24×7", label: "Transaction monitoring" },
  { value: "99.9%", label: "Portal uptime target" },
];

export const earningTiers = [
  { title: "Starter Retailer", txnsPerDay: 20, avgCommission: 6, label: "₹6 avg / txn" },
  { title: "Growing Outlet", txnsPerDay: 45, avgCommission: 8, label: "₹8 avg / txn" },
  { title: "Busy Counter", txnsPerDay: 80, avgCommission: 10, label: "₹10 avg / txn" },
];

export const faqs = [
  {
    q: "Who can register as a Retailer or Distributor?",
    a: "Shop owners, mobile recharge stores, travel agents, Kirana stores and banking correspondents can apply as retailers. Businesses that want to build and manage a network of retail shops can apply as distributors. Both require valid KYC documents such as PAN, Aadhaar and business/shop proof.",
  },
  {
    q: "Which services can I offer my customers from day one?",
    a: "Once your KYC is approved and your wallet is funded, you can offer Domestic Money Transfer (DMT), AEPS cash withdrawal and balance enquiry, BBPS electricity/water/gas/mobile/DTH/broadband bill payments, PAN assisted services and card-based counter services.",
  },
  {
    q: "How and when do I receive my commission?",
    a: "Commission is calculated automatically on every successful transaction and credited to your commission/wallet ledger. Rates depend on the service type and monthly volume slab. You can view and export daily or monthly commission reports anytime from the dashboard.",
  },
  {
    q: "How do I add balance to my retailer wallet?",
    a: "You can raise a wallet top-up request using bank transfer (IMPS/NEFT) or submit a deposit request from the dashboard. Distributors can also transfer funds directly to their retailers' wallets. Every credit is recorded in your wallet passbook.",
  },
  {
    q: "What happens if a transaction fails or stays pending?",
    a: "Transactions go through automated status reconciliation with banking and biller networks. If a transaction fails, the debit is reversed to the wallet ledger as per settlement timelines. Every transaction carries a unique reference ID so you or our support team can track it instantly.",
  },
  {
    q: "Can I use RetailFin Pro on my mobile phone?",
    a: "Yes. The portal is fully responsive and works on Android and iOS browsers as well as desktop and tablet computers, so you can serve customers at the counter or manage your shop remotely.",
  },
];

export const policyContent: Record<
  "privacy" | "terms" | "refund",
  { title: string; sections: { heading: string; body: string }[] }
> = {
  privacy: {
    title: "Privacy Policy",
    sections: [
      {
        heading: "Information we collect",
        body: "We collect business and KYC information (such as name, mobile number, PAN, Aadhaar and shop address) required to onboard retailers and distributors and to comply with applicable Know Your Customer norms.",
      },
      {
        heading: "How information is used",
        body: "Your information is used only to provide financial and bill payment services, verify transactions, prevent fraud, resolve disputes and meet regulatory reporting obligations.",
      },
      {
        heading: "Data protection",
        body: "Sensitive data is encrypted in transit using industry-standard TLS and access is restricted to authorised personnel with role-based permissions. We never sell customer personal data to third-party advertisers.",
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    sections: [
      {
        heading: "Eligibility and KYC",
        body: "Retailer and distributor accounts are subject to successful KYC verification. You must keep your login credentials confidential and are responsible for transactions initiated from your account.",
      },
      {
        heading: "Wallet and settlement",
        body: "Wallet balances are used solely to settle transactions on the platform. Commission rates and service limits may be updated with prior notice on the dashboard.",
      },
      {
        heading: "Acceptable use",
        body: "Any fraudulent activity, misuse of customer identity or attempt to manipulate wallet balances will result in immediate account suspension and legal action as applicable.",
      },
    ],
  },
  refund: {
    title: "Refund & Reversal Policy",
    sections: [
      {
        heading: "Failed transactions",
        body: "If a money transfer or bill payment fails and the amount is debited from your wallet, an automatic reversal is initiated after status confirmation from the bank or biller switch.",
      },
      {
        heading: "Timelines",
        body: "Most failed transaction reversals reflect in the wallet passbook within 24–48 hours. Cases requiring bank-side reconciliation may take up to 5 working days.",
      },
      {
        heading: "Support escalation",
        body: "If a refund is delayed beyond the expected timeline, raise a support ticket with the transaction reference ID (RRN) from the Reports section for priority resolution.",
      },
    ],
  },
};
