import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface ThermalReceiptData {
  transactionId: string;
  mode: string;
  agentName?: string;
  beneficiaryName?: string;
  bankAccountLast4: string;
  mobile?: string;
  reference?: string;
  utr?: string;
  amount: number;
  commission: number;
  netDebit: number;
  status: "Success" | "Pending" | "Failed";
  createdAt: string;
}

interface ThermalReceiptProps {
  receipt: ThermalReceiptData;
}

export function ThermalReceipt({ receipt }: ThermalReceiptProps) {
  function printReceipt() {
    window.print();
  }

  return (
    <>
      <style>{`
        @media print {
          @page { size: 58mm auto; margin: 3mm; }
          body * { visibility: hidden !important; }
          #thermal-payout-receipt, #thermal-payout-receipt * { visibility: visible !important; }
          #thermal-payout-receipt {
            position: absolute;
            left: 0;
            top: 0;
            width: 52mm;
            color: #000;
            background: #fff;
            font-family: monospace;
            font-size: 10px;
            line-height: 1.35;
          }
          #thermal-payout-receipt .thermal-print-actions { display: none !important; }
        }
      `}</style>

      <div id="thermal-payout-receipt" className="mt-5 rounded-xl border border-slate-300 bg-white p-4 text-sm">
        <div className="text-center">
          <div className="font-display text-lg font-extrabold">{receipt.agentName || "Chouhan Trade"}</div>
          <div className="text-xs">RetailFin Pro · Counter Receipt</div>
          <div className="mt-1 text-xs">{receipt.createdAt}</div>
        </div>
        <div className="my-3 border-t border-dashed border-slate-400" />
        <ReceiptRow label="Txn ID" value={receipt.transactionId} />
        <ReceiptRow label="Mode" value={receipt.mode} />
        {receipt.beneficiaryName && <ReceiptRow label="Beneficiary" value={receipt.beneficiaryName} />}
        <ReceiptRow label="Account" value={`****${receipt.bankAccountLast4}`} />
        {receipt.mobile && <ReceiptRow label="Mobile" value={receipt.mobile} />}
        {receipt.reference && <ReceiptRow label="Reference" value={receipt.reference} />}
        {receipt.utr && <ReceiptRow label="UTR/RRN" value={receipt.utr} />}
        <ReceiptRow label="Amount" value={`₹${receipt.amount.toLocaleString("en-IN")}`} />
        <ReceiptRow label="Commission" value={`₹${receipt.commission.toLocaleString("en-IN")}`} />
        <ReceiptRow label="Net debit" value={`₹${receipt.netDebit.toLocaleString("en-IN")}`} />
        <ReceiptRow label="Status" value={receipt.status} />
        <div className="my-3 border-t border-dashed border-slate-400" />
        <div className="text-center text-xs">Demo receipt — no real money moved</div>
        <div className="thermal-print-actions mt-4">
          <Button type="button" onClick={printReceipt} className="h-10 w-full rounded-xl bg-slate-950">
            <Printer className="mr-2 h-4 w-4" /> Print 58mm Receipt
          </Button>
        </div>
      </div>
    </>
  );
}

function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 py-0.5">
      <span>{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
