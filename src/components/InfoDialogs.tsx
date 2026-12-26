import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { policyContent } from "@/data/content";
import type { ServiceItem } from "@/data/content";

interface ServiceDialogProps {
  service: ServiceItem | null;
  onClose: () => void;
  onPartnerClick: (serviceTitle: string) => void;
}

export function ServiceDialog({ service, onClose, onPartnerClick }: ServiceDialogProps) {
  return (
    <Dialog open={Boolean(service)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg rounded-2xl p-6 sm:p-8">
        {service && (
          <>
            <DialogHeader>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <service.icon className="h-6 w-6" />
              </div>
              <span className="inline-flex w-fit items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                <Sparkles className="h-3 w-3" /> {service.tag}
              </span>
              <DialogTitle className="font-display mt-2 text-2xl font-bold tracking-tight">
                {service.title}
              </DialogTitle>
              <DialogDescription className="text-base leading-relaxed text-slate-600">
                {service.desc}
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4 space-y-2.5">
              {service.details.map((point) => (
                <div key={point} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
              <span className="font-semibold text-slate-900">Partner benefit: </span>
              {service.earningNote}
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Button variant="outline" onClick={onClose} className="cursor-pointer rounded-xl">
                Close
              </Button>
              <Button
                onClick={() => onPartnerClick(service.title)}
                className="cursor-pointer rounded-xl bg-blue-600 text-white hover:bg-blue-700"
              >
                Start with this service <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

interface PolicyDialogProps {
  policyKey: "privacy" | "terms" | "refund" | null;
  onClose: () => void;
}

export function PolicyDialog({ policyKey, onClose }: PolicyDialogProps) {
  const data = policyKey ? policyContent[policyKey] : null;
  return (
    <Dialog open={Boolean(data)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg rounded-2xl p-6 sm:p-8">
        {data && (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-2xl font-bold">{data.title}</DialogTitle>
              <DialogDescription>
                Last updated January 2026 · RetailFin Pro (demo concept policy summary)
              </DialogDescription>
            </DialogHeader>
            <div className="mt-2 space-y-4">
              {data.sections.map((s) => (
                <div key={s.heading}>
                  <h4 className="font-display text-sm font-bold text-slate-900">{s.heading}</h4>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{s.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 text-right">
              <Button variant="outline" onClick={onClose} className="cursor-pointer rounded-xl">
                Close
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
