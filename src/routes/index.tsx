import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, ClipboardList, Ticket } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Stage } from "@/components/onboarding/Stage";
import { ImageScreen } from "@/components/onboarding/ImageScreens";
import { Interview } from "@/components/onboarding/Interview";
import { EngineeringProfile } from "@/components/onboarding/EngineeringProfile";
import { ToolConnections } from "@/components/onboarding/ToolConnections";
import { PermissionsAmanita } from "@/components/onboarding/PermissionsAmanita";
import { KnowledgeMap } from "@/components/onboarding/KnowledgeMap";
import { AnalysisInicial } from "@/components/onboarding/AnalysisInicial";
import { isAnalysisComplete } from "@/lib/analysis";
import { FindingGuard } from "@/components/onboarding/FindingGuard";
import { permissionSummary } from "@/lib/permissions";
import { connectionSummary } from "@/lib/tool-connections";
import { engineeringError } from "@/lib/engineering-profile";
import { toast } from "sonner";
import { PlanModal } from "@/components/onboarding/Shell";
import { Radiografia } from "@/components/onboarding/screens/Radiografia";
import { Correlaciones, Evidencias, Recomendaciones } from "@/components/onboarding/screens/Correlacion";
import { Automatizacion, Cuellos, Dependencia } from "@/components/onboarding/screens/Hallazgos";
import { FINDING_OF, OnboardingProvider, SCREEN_TITLES, useOnboarding, type ScreenId } from "@/components/onboarding/state";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { pantalla?: number } => {
    const n = Math.trunc(Number(s["pantalla"]));
    return n >= 1 && n <= 14 ? { pantalla: n } : {};
  },
  head: () => ({
    meta: [
      { title: "Mycelium · Onboarding y Radiografía Inteligente" },
      { name: "description", content: "Prototipo interactivo de Mycelium: onboarding de Andina Tech y Radiografía Inteligente de Ingeniería con datos simulados." },
      { property: "og:title", content: "Mycelium · Onboarding y Radiografía Inteligente" },
      { property: "og:description", content: "Prototipo interactivo de Mycelium con datos simulados." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { pantalla } = Route.useSearch();
  return (
    <OnboardingProvider initialScreen={(pantalla ?? 1) as ScreenId}>
      <Prototype />
    </OnboardingProvider>
  );
}

const ALL = Object.keys(SCREEN_TITLES).map(Number) as ScreenId[];

function Current({ screen }: { screen: ScreenId }) {
  if (screen === 2) return <Interview />;
  if (screen === 3) return <EngineeringProfile />;
  if (screen === 4) return <ToolConnections />;
  if (screen === 5) return <PermissionsAmanita />;
  if (screen === 6) return <KnowledgeMap />;
  if (screen === 7) return <AnalysisInicial />;
  if (screen <= 7) return <ImageScreen id={screen} />;
  if (screen >= 10) return <FindingGuard screen={screen}><Finding screen={screen} /></FindingGuard>;
  switch (screen) {
    case 8: return <Radiografia />;
    case 9: return <Correlaciones />;
    case 10: return <Evidencias />;
    case 11: return <Recomendaciones />;
    case 12: return <Dependencia />;
    case 13: return <Cuellos />;
    default: return <Automatizacion />;
  }
}

function Finding({ screen }: { screen: ScreenId }) {
  switch (screen) {
    case 10: return <Evidencias />;
    case 11: return <Recomendaciones />;
    case 12: return <Dependencia />;
    case 13: return <Cuellos />;
    default: return <Automatizacion />;
  }
}

function Prototype() {
  const { screen, go, next, back, canBack, plan, setPlanOpen, engineering, saveEngineering, connected, permissions, analysis } = useOnboarding();
  const advance = () => {
    if (screen === 4 && !connectionSummary(connected).canContinue) {
      toast.error("Conecta al menos 3 fuentes para continuar a permisos.");
      return;
    }
    if ((screen === 5 || screen === 6) && !permissionSummary(permissions, connected).canContinue) {
      toast.error(screen === 5 ? "Revisa y confirma los permisos de lectura para continuar." : "No hay ámbitos autorizados para analizar. Confirma permisos en el paso 5.");
      return;
    }
    if (screen === 7) {
      const sum = permissionSummary(permissions, connected);
      if (!isAnalysisComplete(analysis, sum.authorized)) {
        toast.error(sum.canContinue ? "Espera a que termine el análisis inicial para ver la Radiografía." : "No hay ámbitos autorizados para analizar. Confirma permisos en el paso 5.");
        return;
      }
    }
    if (screen === 3) {
      const error = engineeringError(engineering);
      if (error) { toast.error(error); return; }
      saveEngineering(engineering);
    }
    next();
  };
  const finding = FINDING_OF[screen];
  const position = screen <= 7 ? `Paso ${screen} de 7` : finding ? `Hallazgo ${finding} de 4` : "Onboarding completado";
  return (
    <div className="min-h-screen bg-muted/60 py-2">
      {screen === 4 && <div className="sm:hidden"><ToolConnections compact /></div>}
      {screen === 5 && <div className="sm:hidden"><PermissionsAmanita compact /></div>}
      {screen === 6 && <div className="sm:hidden"><KnowledgeMap compact /></div>}
      {screen === 7 && <div className="sm:hidden"><AnalysisInicial compact /></div>}
      {screen === 8 && <div className="sm:hidden"><Radiografia compact /></div>}
      {screen === 9 && <div className="sm:hidden"><Correlaciones compact /></div>}
      <div className={screen >= 4 && screen <= 9 ? "hidden sm:block" : ""}>
      <Stage reserve={76}>
        <Current screen={screen} />
      </Stage>
      </div>

      {/* Navegación de respaldo, fuera del diseño */}
      {screen === 8 && <div className="px-4 py-3 sm:hidden"><Button asChild className="h-auto w-full whitespace-normal py-3"><Link to="/casos/tickets" search={{ etapa: 1 }}>Entrar a mi espacio de Ingeniería <ChevronRight /></Link></Button></div>}
      <nav aria-label="Navegación del prototipo" className="mx-auto mt-2 flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4">
        <button type="button" onClick={back} disabled={!canBack}
          className="inline-flex items-center gap-1 rounded-lg border bg-card px-3 py-1.5 text-sm font-medium text-deep hover:bg-soft disabled:opacity-40">
          <ChevronLeft className="h-4 w-4" /> Atrás
        </button>
        <div className="order-3 flex w-full min-w-0 flex-wrap items-center justify-center gap-3 sm:order-none sm:w-auto">
          <span className="hidden font-mono text-xs uppercase tracking-wider text-muted-foreground sm:inline">{position}</span>
          <label className="sr-only" htmlFor="screen-select">Ir a pantalla</label>
          <select id="screen-select" value={screen} onChange={(e) => go(Number(e.target.value) as ScreenId)}
            className="min-w-0 max-w-[220px] rounded-lg border bg-card px-2 py-1.5 text-sm">
            {ALL.map((s) => <option key={s} value={s}>{String(s).padStart(2, "0")} · {SCREEN_TITLES[s]}</option>)}
          </select>
          <Link to="/casos/tickets"
            className="inline-flex items-center gap-1 rounded-lg border border-cta/40 bg-soft px-3 py-1.5 text-sm font-semibold text-deep hover:bg-card">
            <Ticket className="h-4 w-4" /> Espacio de Ingeniería
          </Link>
          <button type="button" onClick={() => setPlanOpen(true)}
            className="inline-flex items-center gap-1 rounded-lg border bg-card px-3 py-1.5 text-sm font-medium text-deep hover:bg-soft">
            <ClipboardList className="h-4 w-4" /> Plan ({plan.length})
          </button>
        </div>
        <button type="button" onClick={advance}
          className="inline-flex items-center gap-1 rounded-lg bg-deep px-3 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-cta">
          Siguiente <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
      <PlanModal />
      <Toaster position="top-center" />
    </div>
  );
}
