import type { ReactNode } from "react";
import logo from "@/assets/brand/logo.png.asset.json";
import { QUESTION } from "@/lib/tickets-case";
import { Button } from "@/components/ui/button";

export function Avatar({ size = 40 }: { size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center overflow-hidden rounded-full border border-cta/30 bg-soft" style={{ width: size, height: size }}>
      <img src={logo.url} alt="" className="h-[85%] w-[85%] object-contain" />
    </span>
  );
}

export function UserMsg({ children }: { children: ReactNode }) {
  return (
    <div className="flex justify-end">
      <p className="max-w-[80%] rounded-2xl rounded-br-md bg-deep px-5 py-3 text-[17px] text-primary-foreground shadow-sm">{children}</p>
    </div>
  );
}

export function BotMsg({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <Avatar />
      <div className="min-w-0 flex-1 pt-1 text-[17px] leading-relaxed text-foreground">
        <p className="mb-1 text-sm font-semibold text-deep">Mycelium</p>
        {children}
      </div>
    </div>
  );
}

export function ThreadTop({ question = QUESTION }: { question?: string }) {
  return <UserMsg>{question}</UserMsg>;
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`min-w-0 rounded-2xl border border-border/80 bg-card p-4 shadow-xs sm:p-6 ${className}`}>{children}</section>;
}

export function Hyp({ children = "Hipótesis · datos ficticios" }: { children?: ReactNode }) {
  return <span className="inline-flex items-center rounded-full border border-warn bg-warn/20 px-2.5 py-0.5 text-xs font-semibold text-foreground">{children}</span>;
}

export function Btn({ children, onClick, variant = "primary", disabled, type = "button" }: {
  children: ReactNode; onClick?: () => void; variant?: "primary" | "ghost"; disabled?: boolean; type?: "button" | "submit";
}) {
  const base = "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-[15px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:cursor-not-allowed disabled:opacity-45";
  const v = variant === "primary"
    ? "bg-leaf text-primary-foreground shadow-sm hover:-translate-y-px hover:bg-deep"
    : "border border-leaf/40 bg-card text-deep hover:bg-soft";
  return <Button type={type} onClick={onClick} disabled={disabled} className={`h-auto whitespace-normal ${base} ${v}`}>{children}</Button>;
}

export function Kpi({ label, value, hint, tone = "deep", small = false }: { label: string; value: string; hint?: string; tone?: "deep" | "amanita" | "leaf"; small?: boolean }) {
  const color = tone === "amanita" ? "text-amanita" : tone === "leaf" ? "text-leaf" : "text-deep";
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-xs">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={`mt-1 whitespace-nowrap font-display font-bold ${small ? "text-[26px]" : "text-4xl"} ${color}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
