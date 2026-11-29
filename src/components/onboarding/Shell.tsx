import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, BarChart3, BookOpen, CheckCircle2, ChevronRight, ClipboardList, Home, Layers, Settings, ShieldCheck, Trash2 } from "lucide-react";
import logo from "@/assets/brand/logo.png.asset.json";
import { FINDING_OF, SCREEN_TITLES, useOnboarding, type ScreenId } from "./state";
import { MockTag, Modal } from "./ui";

const NAV: { label: string; icon: typeof Home; to: ScreenId }[] = [
  { label: "Inicio", icon: Home, to: 8 },
  { label: "Herramientas", icon: Layers, to: 4 },
  { label: "Conocimiento", icon: BookOpen, to: 6 },
  { label: "Operaciones", icon: BarChart3, to: 13 },
  { label: "Configuración", icon: Settings, to: 5 },
];

function Decor() {
  return (
    <svg aria-hidden className="pointer-events-none absolute right-0 top-0" width="300" height="240" viewBox="0 0 300 240">
      <g className="stroke-cta/40" strokeWidth="2" fill="none">
        <path d="M40 40 L120 80 L180 35 L240 95 L300 130" />
        <path d="M70 140 L160 165 L240 95 L215 215" />
      </g>
      <g className="fill-cta/45">
        <circle cx="40" cy="40" r="14" /><circle cx="120" cy="80" r="9" /><circle cx="180" cy="35" r="15" />
        <circle cx="240" cy="95" r="19" /><circle cx="70" cy="140" r="15" /><circle cx="160" cy="165" r="8" /><circle cx="215" cy="215" r="12" />
      </g>
    </svg>
  );
}

export type Action = { label: string; onClick: () => void; icon?: "next" | "back" | "none"; disabled?: boolean };

export function Shell({
  title, subtitle, children, primary, secondary, spaceEntry = false, note = "Tus datos se analizan con permisos de solo lectura.", minimalHeader = false, footerActions,
}: {
  title: string; subtitle: ReactNode; children: ReactNode; primary?: Action; secondary?: Action; spaceEntry?: boolean; note?: string;
  /** Encabezado compacto (solo pantalla 08): sin barra de hallazgos ni insignias repetidas. */
  minimalHeader?: boolean; footerActions?: ReactNode;
}) {
  const { screen, go, plan, setPlanOpen } = useOnboarding();
  const finding = FINDING_OF[screen];
  const active = screen === 13 ? "Operaciones" : "Inicio";
  return (
    <div className="relative flex h-full w-full bg-background text-foreground">
      <aside className="w-[270px] shrink-0 border-r bg-card/60 px-4 pt-6">
        <img src={logo.url} alt="Mycelium" className="ml-1 h-[70px] w-auto" />
        <nav aria-label="Principal" className="mt-10 space-y-2">
          {NAV.map((n) => {
            const on = n.label === active;
            return (
              <button key={n.label} type="button" onClick={() => go(n.to)} aria-current={on ? "page" : undefined}
                className={`flex w-full items-center gap-5 rounded-xl px-7 py-4 text-left text-[19px] transition-colors ${on ? "bg-soft font-semibold text-deep" : "text-foreground hover:bg-soft/60"}`}>
                <n.icon className={`h-7 w-7 ${on ? "fill-deep/90 text-deep" : ""}`} strokeWidth={1.8} />
                {n.label}
              </button>
            );
          })}
        </nav>
        <div className="absolute bottom-8 left-4 w-[238px] rounded-xl bg-soft p-4">
          <p className="text-[13px] text-muted-foreground">Empresa</p>
          <p className="text-[16px] font-semibold text-deep">Andina Tech</p>
          <p className="text-[13px] text-muted-foreground">Ingeniería · 12 personas</p>
        </div>
      </aside>

      <main className="relative flex min-w-0 flex-1 flex-col px-10 pt-7">
        <Decor />
        <div className="relative flex items-center justify-between pr-[250px]">
          <nav aria-label="Ruta" className="flex items-center gap-2 text-[15px] text-muted-foreground">
            <button type="button" onClick={() => go(8)} className="hover:text-deep hover:underline">Inicio</button>
            <ChevronRight className="h-4 w-4" />
            {screen === 8 ? (
              <span className="font-semibold text-deep">Radiografía Inteligente</span>
            ) : (
              <>
                <button type="button" onClick={() => go(8)} className="hover:text-deep hover:underline">Radiografía Inteligente</button>
                <ChevronRight className="h-4 w-4" />
                <span className="font-semibold text-deep">{SCREEN_TITLES[screen]}</span>
              </>
            )}
          </nav>
          <div className="flex items-center gap-3">
            {!minimalHeader && <span className="inline-flex items-center gap-2 rounded-full bg-soft px-4 py-2 text-[14px] font-semibold text-deep">
              <CheckCircle2 className="h-4 w-4" /> Onboarding completado
            </span>}
            <button type="button" onClick={() => setPlanOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-[14px] font-semibold text-deep hover:bg-soft">
              <ClipboardList className="h-4 w-4" /> Plan de mejora ({plan.length})
            </button>
          </div>
        </div>

        {!minimalHeader && <div className="relative mt-4 flex items-center gap-4">
          <p className="text-[18px] font-bold text-foreground">{finding ? `Hallazgo ${finding} de 4` : "Radiografía lista"}</p>
          <div className="flex w-[420px] gap-1.5">
            {[1, 2, 3, 4].map((i) => (
              <span key={i} className={`h-[9px] flex-1 rounded-full ${!finding || i <= finding ? "bg-cta" : "bg-border"}`} />
            ))}
          </div>
          <MockTag />
        </div>}

        <h1 className="relative mt-4 font-display text-[44px] font-extrabold leading-tight tracking-tight text-deep">{title}</h1>
        <div className="relative mt-1 max-w-[1000px] text-[18px] leading-snug text-muted-foreground">{subtitle}</div>

        <div className="relative mt-5 min-h-0 flex-1">{children}</div>

        <footer className="mb-6 mt-4 flex items-center justify-between border-t pt-5">
          <p className="flex items-center gap-2 text-[17px]">
            <ShieldCheck className="h-7 w-7 text-cta" />
            <span className="font-bold text-deep">Protegido por Amanita</span>
            <span className="text-muted-foreground">· {note}</span>
          </p>
          {footerActions ?? <div className="flex gap-4">
            {secondary && (
              <button type="button" onClick={secondary.onClick}
                className="flex h-[54px] items-center gap-3 rounded-xl border-2 border-deep/60 bg-card px-7 text-[19px] font-semibold text-deep hover:bg-soft">
                {secondary.icon !== "none" && <ArrowLeft className="h-5 w-5" />} {secondary.label}
              </button>
            )}
            {spaceEntry && <Button asChild className="h-[54px] whitespace-normal bg-deep px-6 text-[18px] hover:bg-cta"><Link to="/casos/tickets" search={{ etapa: 1 }}>Entrar a mi espacio de Ingeniería <ArrowRight /></Link></Button>}
            {primary && (
              <button type="button" onClick={primary.onClick} disabled={primary.disabled}
                className="flex h-[54px] items-center gap-3 rounded-xl bg-deep px-8 text-[19px] font-semibold text-primary-foreground hover:bg-cta disabled:opacity-50">
                {primary.label} {primary.icon !== "none" && <ArrowRight className="h-5 w-5" />}
              </button>
            )}
          </div>}
        </footer>
      </main>
    </div>
  );
}

export function PlanModal() {
  const { plan, planOpen, setPlanOpen, removeFromPlan } = useOnboarding();
  return (
    <Modal open={planOpen} onOpenChange={setPlanOpen} title="Plan de mejora"
      description="Borrador local para revisión del equipo. Nada se envía a Jira ni a otra herramienta sin aprobación humana."
      icon={<ClipboardList className="h-9 w-9 text-cta" />} wide>
      {plan.length === 0 ? (
        <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          Aún no agregas acciones. Usa los botones "Agregar al plan" en cada hallazgo.
        </p>
      ) : (
        <ul className="space-y-2">
          {plan.map((p, i) => (
            <li key={p.id} className="flex items-start gap-3 rounded-lg border p-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-soft text-xs font-bold text-deep">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{p.title}</p>
                <p className="text-xs text-muted-foreground">{p.source}{p.detail ? ` · ${p.detail}` : ""}</p>
                <p className="mt-1 text-xs font-medium text-bolete">Pendiente de aprobación</p>
              </div>
              <button type="button" aria-label={`Quitar ${p.title}`} onClick={() => removeFromPlan(p.id)} className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-amanita">
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
