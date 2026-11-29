import type { ReactNode } from "react";
import { Check, Users } from "lucide-react";
import logo from "@/assets/brand/logo.png.asset.json";
import { SCREEN_TITLES, type ScreenId } from "./state";

/** Marco común de los pasos 05–06: sidebar, encabezado con progreso y pie. */
export function OnboardingFrame({
  step, compact, crumb, tag, title, intro, children, footer,
}: {
  step: number; compact: boolean; crumb: string; tag: string; title: string; intro: ReactNode; children: ReactNode; footer: ReactNode;
}) {
  return (
    <div className={`flex w-full bg-background text-foreground ${compact ? "min-h-screen" : "h-full"}`}>
      {!compact && <aside className="flex w-[280px] shrink-0 flex-col border-r bg-card px-6 py-7">
        <img src={logo.url} alt="Mycelium" className="h-[64px] w-auto self-start" />
        <p className="mt-10 text-[13px] font-semibold uppercase text-muted-foreground">Tu espacio, paso a paso</p>
        <ol className="mt-5 space-y-3">{([1, 2, 3, 4, 5, 6, 7] as ScreenId[]).map((id) => <li key={id} aria-current={id === step ? "step" : undefined} className={`flex items-center gap-3 rounded-lg px-3 py-3 text-[16px] ${id === step ? "bg-soft font-semibold text-deep" : "text-muted-foreground"}`}>
          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] ${id <= step ? "bg-deep text-primary-foreground" : "border"}`}>{id < step ? <Check className="h-4 w-4" /> : id}</span>{SCREEN_TITLES[id]}
        </li>)}</ol>
        <div className="mt-auto border-t pt-5"><p className="text-[16px] font-semibold text-deep">Andina Tech</p><p className="mt-1 text-[14px] text-muted-foreground">Empresa ficticia · 28 personas</p><p className="mt-2 flex items-center gap-2 text-[14px] text-cordy"><Users className="h-4 w-4" /> Ingeniería · 12 personas</p></div>
      </aside>}
      <main className={`flex min-w-0 flex-1 flex-col ${compact ? "px-4 py-5" : "px-10 py-6"}`}>
        <header>
          {compact && <img src={logo.url} alt="Mycelium" className="mb-5 h-12 w-auto" />}
          <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-[15px] text-muted-foreground">Configuración / <span className="font-semibold text-deep">{crumb}</span></p><span className="rounded-full border bg-card px-3 py-1 text-[13px] text-muted-foreground">{tag}</span></div>
          <div className="mt-4 flex items-center gap-4"><span className="shrink-0 text-[15px] font-semibold text-deep">Paso {step} de 7</span><div className="flex w-full max-w-[420px] gap-2" aria-label={`Paso ${step} de 7`}>{[1, 2, 3, 4, 5, 6, 7].map((id) => <span key={id} className={`h-2 flex-1 rounded-full ${id <= step ? "bg-cta" : "bg-border"}`} />)}</div></div>
          <h1 className={`mt-4 font-display font-extrabold leading-tight text-deep ${compact ? "text-[28px]" : "text-[36px]"}`}>{title}</h1>
          <div className="mt-1 text-[16px] leading-relaxed text-muted-foreground">{intro}</div>
        </header>
        <div className={`mt-5 min-h-0 flex-1 ${compact ? "" : "overflow-hidden"}`}>{children}</div>
        <footer className={`mt-4 flex shrink-0 gap-4 border-t pt-4 ${compact ? "flex-col" : "items-center justify-between"}`}>{footer}</footer>
      </main>
    </div>
  );
}
