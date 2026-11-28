import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function Modal({
  open, onOpenChange, title, description, icon, children, confirmLabel, onConfirm, confirmDisabled, cancelLabel = "Cancelar", wide,
}: {
  open: boolean; onOpenChange: (v: boolean) => void; title: string; description?: string; icon?: ReactNode;
  children?: ReactNode; confirmLabel?: string; onConfirm?: () => void; confirmDisabled?: boolean; cancelLabel?: string; wide?: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`bg-card ${wide ? "sm:max-w-2xl" : "sm:max-w-lg"}`}>
        <DialogHeader>
          <div className="flex items-center gap-3">
            {icon}
            <div className="text-left">
              <DialogTitle className="font-display text-xl text-deep">{title}</DialogTitle>
              {description && <DialogDescription className="mt-1">{description}</DialogDescription>}
            </div>
          </div>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto">{children}</div>
        <DialogFooter className="gap-2">
          <button type="button" onClick={() => onOpenChange(false)} className="rounded-lg border px-4 py-2 text-sm font-medium text-deep hover:bg-soft">
            {onConfirm ? cancelLabel : "Cerrar"}
          </button>
          {onConfirm && (
            <button type="button" disabled={confirmDisabled} onClick={onConfirm}
              className="rounded-lg bg-deep px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-cta disabled:cursor-not-allowed disabled:opacity-50">
              {confirmLabel}
            </button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border bg-card ${className}`}>{children}</div>;
}

export function Pill({ children, tone = "green" }: { children: ReactNode; tone?: "green" | "amber" | "red" | "blue" | "orange" | "gray" }) {
  const t = {
    green: "bg-soft text-deep",
    amber: "bg-warn/30 text-foreground",
    red: "bg-amanita/10 text-amanita",
    blue: "bg-cordy/10 text-cordy",
    orange: "bg-bolete/15 text-bolete",
    gray: "bg-muted text-muted-foreground",
  }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[13px] font-semibold ${t}`}>{children}</span>;
}

export function MockTag() {
  return <span className="rounded-md border border-dashed border-cta/50 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-cta">Datos simulados</span>;
}
