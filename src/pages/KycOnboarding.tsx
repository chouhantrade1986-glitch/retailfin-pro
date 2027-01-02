import { useState, type FormEvent } from "react";
import { FileCheck2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GSTIN_PATTERN, gstStateCode } from "@/lib/gst";

interface KycFileMetadata {
  name: string;
  size: number;
  type: string;
  lastModified: number;
}

interface KycRequest {
  id: string;
  name: string;
  maskedId: string;
  status: "Pending Verification" | "Pending" | "Approved" | "Rejected";
  documents: {
    pan?: KycFileMetadata;
    shop?: KycFileMetadata;
    bank?: KycFileMetadata;
    gst?: KycFileMetadata;
  };
  gstin?: string;
  gstStateCode?: string;
  gstinStatus?: "Pending GST Verification" | "Not Applicable";
  submittedAt: string;
}

function metadata(file: File | undefined): KycFileMetadata | undefined {
  if (!file) return undefined;
  return { name: file.name, size: file.size, type: file.type, lastModified: file.lastModified };
}

export function KycOnboarding() {
  const [name, setName] = useState("");
  const [panFile, setPanFile] = useState<File>();
  const [shopFile, setShopFile] = useState<File>();
  const [bankFile, setBankFile] = useState<File>();
  const [gstFile, setGstFile] = useState<File>();
  const [gstin, setGstin] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (name.trim().length < 2) {
      setError("Enter the applicant name.");
      return;
    }
    const normalizedGstin = gstin.trim().toUpperCase();
    if (normalizedGstin && !GSTIN_PATTERN.test(normalizedGstin)) {
      setError("Enter a valid 15-character GSTIN.");
      return;
    }
    if (!panFile || !shopFile || !bankFile) {
      setError("Upload PAN, shop photo and bank passbook documents.");
      return;
    }

    const request: KycRequest = {
      id: `KYC-${Date.now().toString().slice(-8)}`,
      name: name.trim(),
      maskedId: "[Aadhaar Redacted]",
      status: "Pending Verification",
      documents: {
        pan: metadata(panFile),
        shop: metadata(shopFile),
        bank: metadata(bankFile),
        ...(gstFile ? { gst: metadata(gstFile) } : {}),
      },
      ...(normalizedGstin ? {
        gstin: `${normalizedGstin.slice(0, 2)}••••••••••`,
        gstStateCode: gstStateCode(normalizedGstin),
        gstinStatus: "Pending GST Verification" as const,
      } : { gstinStatus: "Not Applicable" as const }),
      submittedAt: new Date().toISOString(),
    };

    try {
      const stored = localStorage.getItem("rfp_kyc");
      const existing = stored ? JSON.parse(stored) as KycRequest[] : [];
      localStorage.setItem("rfp_kyc", JSON.stringify([request, ...existing]));
      const profileStored = localStorage.getItem("rfp_gst_profile");
      const profiles = profileStored ? JSON.parse(profileStored) as object[] : [];
      localStorage.setItem("rfp_gst_profile", JSON.stringify(normalizedGstin ? [{
        gstin: `${normalizedGstin.slice(0, 2)}••••••••••`,
        stateCode: gstStateCode(normalizedGstin),
        status: "Pending GST Verification",
        entityName: name.trim(),
        entityType: "Seller/Retailer",
      }, ...profiles] : profiles));
    } catch {
      setError("Unable to save the demo KYC request in this browser.");
      return;
    }

    setSubmitted(true);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <FileCheck2 className="h-6 w-6" />
        </div>
        <h1 className="font-display mt-5 text-3xl font-extrabold text-slate-950">Digital KYC onboarding</h1>
        <p className="mt-2 text-slate-600">Demo upload flow. Government IDs are never stored; Aadhaar is always masked.</p>

        {submitted ? (
          <div role="status" className="mt-6 rounded-2xl bg-emerald-50 p-5 text-emerald-800">
            <div className="font-bold">KYC submitted</div>
            <p className="mt-1 text-sm">Status: Pending Verification. The request is available in the Admin KYC queue.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-5">
            <div>
              <Label htmlFor="kyc-name" className="mb-2 block text-sm font-semibold">Applicant name</Label>
              <Input id="kyc-name" value={name} onChange={(event) => setName(event.target.value)} className="h-11 rounded-xl" />
            </div>
            <div>
              <Label htmlFor="kyc-aadhaar" className="mb-2 block text-sm font-semibold">Aadhaar identity</Label>
              <Input id="kyc-aadhaar" readOnly value="[Aadhaar Redacted]" className="h-11 rounded-xl bg-slate-50 text-slate-500" />
            </div>
            <div>
              <Label htmlFor="kyc-gstin" className="mb-2 block text-sm font-semibold">GSTIN (optional)</Label>
              <Input id="kyc-gstin" value={gstin} onChange={(event) => setGstin(event.target.value.toUpperCase())} placeholder="Leave blank if not registered" className="h-11 rounded-xl" />
              <p className="mt-1 text-xs text-slate-500">Detected state code: {gstStateCode(gstin) || "—"}</p>
            </div>
            <UploadField id="kyc-pan" label="PAN document" file={panFile} onChange={setPanFile} />
            <UploadField id="kyc-gst-certificate" label="GST certificate (optional)" file={gstFile} onChange={setGstFile} accept="image/*,.pdf" />
            <UploadField id="kyc-shop" label="Shop photo" file={shopFile} onChange={setShopFile} accept="image/*" />
            <UploadField id="kyc-bank" label="Bank passbook" file={bankFile} onChange={setBankFile} accept="image/*,.pdf" />

            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
            <Button type="submit" className="h-11 w-full rounded-xl bg-blue-600">
              <UploadCloud className="mr-2 h-4 w-4" /> Submit for verification
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

interface UploadFieldProps {
  id: string;
  label: string;
  file?: File;
  accept?: string;
  onChange: (file: File | undefined) => void;
}

function UploadField({ id, label, file, accept, onChange }: UploadFieldProps) {
  return (
    <div>
      <Label htmlFor={id} className="mb-2 block text-sm font-semibold">{label}</Label>
      <Input
        id={id}
        type="file"
        accept={accept}
        onChange={(event) => onChange(event.target.files?.[0])}
        className="h-11 rounded-xl pt-2"
      />
      {file && <p className="mt-1 text-xs text-slate-500">Selected: {file.name} ({file.size} bytes)</p>}
    </div>
  );
}
