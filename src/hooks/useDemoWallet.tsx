import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface LedgerEntry {
  id: string;
  name: string;
  amount: number;
  status: string;
  type: "credit" | "debit";
  at: string;
  retryOf?: string;
  settlement?: "Settled" | "Pending" | "Failed";
  beneficiaryName?: string;
  bankAccountLast4?: string;
  mobile?: string;
  reference?: string;
  utr?: string;
}

interface DemoWalletContextValue {
  balance: number;
  ledger: LedgerEntry[];
  credit: (amount: number, name: string, idPrefix?: string) => boolean;
  debit: (amount: number, name: string, idPrefix?: string) => boolean;
  debitWithStatus: (
    amount: number,
    name: string,
    idPrefix: string,
    status: "Success" | "Pending" | "Failed",
    details?: Partial<Pick<LedgerEntry, "beneficiaryName" | "bankAccountLast4" | "mobile" | "reference" | "utr">>,
  ) => LedgerEntry | null;
  reconcileEntry: (id: string, status: "Success" | "Pending" | "Failed") => void;
  addLedgerEntry: (entry: Omit<LedgerEntry, "at">) => void;
}

const DemoWalletContext = createContext<DemoWalletContextValue | null>(null);
const INITIAL_BALANCE = 48650;

const initialLedger: LedgerEntry[] = [
  { id: "TXN-1021", name: "Money Transfer", amount: 2500, status: "Success", type: "debit", at: "" },
  { id: "BILL-304", name: "Electricity Bill", amount: 1200, status: "Paid", type: "debit", at: "" },
  { id: "AEPS-551", name: "Cash Withdrawal", amount: 4000, status: "Success", type: "debit", at: "" },
];

function loadBalance() {
  try {
    const stored = localStorage.getItem("rfp_wallet");
    const value = stored ? Number(JSON.parse(stored)) : INITIAL_BALANCE;
    return Number.isFinite(value) && value >= 0 ? value : INITIAL_BALANCE;
  } catch {
    return INITIAL_BALANCE;
  }
}

function loadLedger() {
  try {
    const stored = localStorage.getItem("rfp_ledger");
    return stored ? (JSON.parse(stored) as LedgerEntry[]) : initialLedger;
  } catch {
    return initialLedger;
  }
}

export function DemoWalletProvider({ children }: { children: ReactNode }) {
  const [balance, setBalance] = useState(loadBalance);
  const [ledger, setLedger] = useState<LedgerEntry[]>(loadLedger);
  const balanceRef = useRef(balance);

  useEffect(() => {
    function syncStorage(event: StorageEvent) {
      if (event.key === "rfp_wallet") {
        const nextBalance = loadBalance();
        balanceRef.current = nextBalance;
        setBalance(nextBalance);
      }
      if (event.key === "rfp_ledger") {
        setLedger(loadLedger());
      }
    }

    window.addEventListener("storage", syncStorage);
    return () => window.removeEventListener("storage", syncStorage);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("rfp_wallet", JSON.stringify(balance));
    } catch {
      // Storage is optional for the demo session.
    }
  }, [balance]);

  useEffect(() => {
    try {
      localStorage.setItem("rfp_ledger", JSON.stringify(ledger));
    } catch {
      // Storage is optional for the demo session.
    }
  }, [ledger]);

  const addLedgerEntry = useCallback((entry: Omit<LedgerEntry, "at">) => {
    const nextEntry = { ...entry, at: new Date().toISOString() };
    setLedger((current) => [nextEntry, ...current].slice(0, 50));
  }, []);

  const debitWithStatus = useCallback((
    amount: number,
    name: string,
    idPrefix: string,
    status: "Success" | "Pending" | "Failed",
    details?: Partial<Pick<LedgerEntry, "beneficiaryName" | "bankAccountLast4" | "mobile" | "reference" | "utr">>,
  ) => {
    if (!Number.isFinite(amount) || amount <= 0 || balanceRef.current < amount) return null;
    const entry: LedgerEntry = {
      id: `${idPrefix}-${Math.floor(1000 + Math.random() * 8999)}`,
      name,
      amount,
      status,
      settlement: status === "Success" ? "Settled" : status,
      type: "debit",
      at: new Date().toISOString(),
      ...details,
    };
    balanceRef.current -= amount;
    setBalance(balanceRef.current);
    setLedger((current) => [entry, ...current].slice(0, 50));
    return entry;
  }, []);

  const reconcileEntry = useCallback((id: string, status: "Success" | "Pending" | "Failed") => {
    setLedger((current) => current.map((entry) => entry.id === id ? {
      ...entry,
      status,
      settlement: status === "Success" ? "Settled" : status,
    } : entry));
  }, []);

  const credit = useCallback((amount: number, name: string, idPrefix = "CR") => {
    if (!Number.isFinite(amount) || amount <= 0) return false;
    const nextBalance = balanceRef.current + amount;
    balanceRef.current = nextBalance;
    setBalance(nextBalance);
    addLedgerEntry({
      id: `${idPrefix}-${Math.floor(100 + Math.random() * 899)}`,
      name,
      amount,
      status: "Credited",
      type: "credit",
    });
    return true;
  }, [addLedgerEntry]);

  const debit = useCallback((amount: number, name: string, idPrefix = "TXN") => {
    if (!Number.isFinite(amount) || amount <= 0 || balanceRef.current < amount) return false;
    const nextBalance = balanceRef.current - amount;
    balanceRef.current = nextBalance;
    setBalance(nextBalance);
    addLedgerEntry({
      id: `${idPrefix}-${Math.floor(1000 + Math.random() * 8999)}`,
      name,
      amount,
      status: "Success",
      type: "debit",
    });
    return true;
  }, [addLedgerEntry]);

  return (
    <DemoWalletContext.Provider value={{ balance, ledger, credit, debit, debitWithStatus, reconcileEntry, addLedgerEntry }}>
      {children}
    </DemoWalletContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDemoWallet() {
  const context = useContext(DemoWalletContext);
  if (!context) {
    throw new Error("useDemoWallet must be used within DemoWalletProvider");
  }
  return context;
}
