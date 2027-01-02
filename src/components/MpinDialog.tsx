import { useState, type FormEvent } from "react";
import { LockKeyhole } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface MpinDialogProps {
  open: boolean;
  title: string;
  amount: number;
  onOpenChange: (open: boolean) => void;
  onConfirmed: () => void;
}

export function MpinDialog({ open, title, amount, onOpenChange, onConfirmed }: MpinDialogProps) {
  const [mpin, setMpin] = useState("");
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!/^\d{4}$/.test(mpin)) {
      setError("Enter a 4-digit demo MPIN.");
      return;
    }
    setError("");
    setMpin("");
    onOpenChange(false);
    onConfirmed();
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => {
      setError("");
      if (!nextOpen) setMpin("");
      onOpenChange(nextOpen);
    }}>
      <DialogContent className="max-w-sm rounded-2xl">
        <DialogHeader>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <LockKeyhole className="h-5 w-5" />
          </div>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Confirm ₹{amount.toLocaleString("en-IN")} with a 4-digit demo MPIN. No real credential is stored or transmitted.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div>
            <Label htmlFor="demo-mpin" className="mb-2 block text-sm font-semibold">Demo MPIN</Label>
            <Input
              id="demo-mpin"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={mpin}
              onChange={(event) => setMpin(event.target.value.replace(/\D/g, "").slice(0, 4))}
              className="h-11 rounded-xl"
            />
          </div>
          {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
          <Button type="submit" className="h-11 w-full rounded-xl bg-blue-600">Confirm transaction</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
