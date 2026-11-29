import type { ReactNode } from "react";
import { ArrowLeft, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { permissionSummary } from "@/lib/permissions";
import { FINDING_SOURCES, findingAccess } from "@/lib/analysis";
import { useOnboarding, SCREEN_TITLES, type ScreenId } from "./state";
import { Shell } from "./Shell";
import { TOOLS } from "./sources";

/** Pantallas 10–14: sin permisos vigentes y análisis completo no se muestran hallazgos ni registros. */
export function FindingGuard({ screen, children }: { screen: ScreenId; children: ReactNode }) {
  const { permissions, connected, analysis, hydrated, go } = useOnboarding();
  const sum = permissionSummary(permissions, connected);
  const { state, missing } = findingAccess(sum.authorized, sum.authorizedSources, analysis, FINDING_SOURCES[screen] ?? []);
  if (state === "ready") return <>{children}</>;
  const cfg = state === "none" ? { title: "Aún no hay fuentes autorizadas", text: "Este hallazgo solo se muestra con permisos de lectura confirmados.", to: 5 as ScreenId, cta: "Revisar permisos" }
    : state === "pending" ? { title: "Análisis pendiente", text: "Termina el análisis inicial para ver este hallazgo.", to: 7 as ScreenId, cta: "Ir al análisis inicial" }
    : { title: "Falta acceso para este hallazgo", text: `Necesita lectura en ${missing.map((t) => TOOLS[t].name).join(", ")}.`, to: 5 as ScreenId, cta: "Completar acceso" };
  return (
    <Shell minimalHeader title={SCREEN_TITLES[screen]} subtitle="Hallazgo protegido por permisos"
      footerActions={<button type="button" onClick={() => go(8)} className="inline-flex items-center gap-1.5 text-[16px] font-medium text-muted-foreground hover:text-deep hover:underline"><ArrowLeft className="h-4 w-4" /> Volver a Radiografía</button>}>
      {hydrated && <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-dashed bg-card/70 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-soft"><Lock className="h-9 w-9 text-cta" /></span>
        <h2 className="mt-5 font-display text-[30px] font-extrabold text-deep">{cfg.title}</h2>
        <p className="mt-2 max-w-lg text-[18px] text-muted-foreground">{cfg.text}</p>
        <Button onClick={() => go(cfg.to)} className="mt-6 h-12 px-5 text-[16px]">{cfg.cta}</Button>
      </div>}
    </Shell>
  );
}
