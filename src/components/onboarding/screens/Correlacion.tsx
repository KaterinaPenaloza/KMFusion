import { useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, ClipboardCheck, FlaskConical, HelpCircle, Info, Radar, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import cordy from "@/assets/brand/cordy.png.asset.json";
import { useOnboarding } from "../state";
import { Shell } from "../Shell";
import { Card, Modal, Pill } from "../ui";
import { SourceModal, TOOLS, type ToolKey } from "../sources";

/* Datos simulados: 1 sep a 30 nov (día 0 = 1 sep). */
const DEPLOYS = [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35, 38, 41, 44, 47, 50, 53, 56, 59, 62, 65, 68, 71, 74, 77, 80, 82, 85, 87, 89];
const DEPLOY_HOUR = 0.46; // ~11:00
const AFTER_DEPLOY = [8, 20, 35, 50, 71, 80, 85]; // incidente el mismo día, horas después
const INCIDENTS = [
  ...AFTER_DEPLOY.map((d) => ({ t: d + 0.56, linked: true })),
  { t: 27.6, linked: false }, { t: 58.1, linked: false }, { t: 66.9, linked: false },
];
const DAYS = 91;

function Timeline() {
  const W = 800, H = 210, pad = 30;
  const x = (t: number) => pad + (t / DAYS) * (W - pad * 2);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Línea de tiempo: despliegues de Jenkins e incidentes de disponibilidad en Jira, septiembre a noviembre">
      {[["Sep", 0], ["Oct", 30], ["Nov", 61]].map(([m, d]) => (
        <g key={m as string}>
          <line x1={x(d as number)} x2={x(d as number)} y1={20} y2={170} className="stroke-border" strokeDasharray="4 4" />
          <text x={x(d as number) + 6} y={192} className="fill-muted-foreground text-[13px]">{m}</text>
        </g>
      ))}
      {AFTER_DEPLOY.map((d) => (
        <rect key={d} x={x(d + DEPLOY_HOUR)} y={30} width={x(1) - x(0)} height={135} rx={3} className="fill-amanita/10" />
      ))}
      {DEPLOYS.map((d) => (
        <line key={d} x1={x(d + DEPLOY_HOUR)} x2={x(d + DEPLOY_HOUR)} y1={110} y2={165} className="stroke-cta" strokeWidth={3} strokeLinecap="round" />
      ))}
      {INCIDENTS.map((i) => (
        <circle key={i.t} cx={x(i.t)} cy={62} r={8} className={i.linked ? "fill-amanita" : "fill-card stroke-amanita"} strokeWidth={2.5} />
      ))}
      <text x={pad} y={18} className="fill-foreground text-[13px] font-semibold">Incidentes de disponibilidad (Jira)</text>
      <text x={pad} y={104} className="fill-foreground text-[13px] font-semibold">Despliegues (Jenkins)</text>
    </svg>
  );
}

export function Correlaciones() {
  const { go } = useOnboarding();
  return (
    <Shell
      title="Incidentes aparentemente independientes"
      subtitle="Cordy cruzó despliegues de Jenkins, commits de GitHub e incidentes de Jira. Los incidentes no son tan aislados como parecen."
      secondary={{ label: "Volver a radiografía", onClick: () => go(8) }}
      primary={{ label: "Ver evidencias", onClick: () => go(10) }}
    >
      <div className="grid h-full grid-cols-[1fr_440px] gap-5">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="whitespace-nowrap font-display text-[20px] font-bold text-deep">Despliegues e incidentes · sep a nov 2026</h2>
            <div className="flex gap-4 whitespace-nowrap text-[13px] text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-amanita" /> Incidente tras despliegue</span>
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border-2 border-amanita" /> Sin despliegue previo</span>
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-amanita/15" /> Ventana de 24 h</span>
            </div>
          </div>
          <Timeline />
          <div className="mt-2 flex items-center justify-center gap-3">
            {[
              { k: "github" as ToolKey, t: "Commit en auth-service" },
              { k: "jenkins" as ToolKey, t: "Despliegue a producción" },
              { k: "jira" as ToolKey, t: "Incidente de disponibilidad" },
            ].map((n, i) => (
              <div key={n.k} className="flex items-center gap-3">
                <div className="flex items-center gap-3 rounded-xl border bg-background px-4 py-3">
                  <img src={TOOLS[n.k].logo} alt="" className="h-9 w-9 rounded-lg" />
                  <div><p className="text-[13px] text-muted-foreground">{TOOLS[n.k].name}</p><p className="text-[15px] font-semibold">{n.t}</p></div>
                </div>
                {i < 2 && <div className="flex flex-col items-center whitespace-nowrap text-[12px] text-muted-foreground"><ArrowRight className="h-5 w-5 text-cta" />{i === 0 ? "≈ 1 h" : "< 24 h"}</div>}
              </div>
            ))}
          </div>
        </Card>
        <Card className="flex flex-col p-6">
          <div className="flex items-center gap-3">
            <img src={cordy.url} alt="" className="h-14 w-14 rounded-full" />
            <div><p className="font-display text-[20px] font-bold text-deep">Cordy</p><p className="text-[14px] text-muted-foreground">Agente de Ingeniería</p></div>
          </div>
          <div className="mt-4 rounded-xl bg-soft p-4">
            <p className="font-display text-[34px] font-extrabold leading-none text-deep">7 de 10</p>
            <p className="mt-1 text-[15px]">incidentes de disponibilidad ocurrieron dentro de las 24 h siguientes a un despliegue.</p>
          </div>
          <ul className="mt-4 space-y-2 text-[15px]">
            <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cta" />5 de esos 7 despliegues incluían cambios en el módulo de autenticación.</li>
            <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cta" />3 de 10 incidentes no tuvieron un despliegue previo cercano.</li>
          </ul>
          <div className="mt-auto rounded-xl border border-warn bg-warn/15 p-4">
            <p className="flex items-center gap-2 text-[15px] font-bold"><HelpCircle className="h-4 w-4" /> Es una hipótesis</p>
            <p className="mt-1 text-[14px] text-muted-foreground">Coinciden en el tiempo, pero la causalidad no está demostrada. Revisa las evidencias antes de decidir.</p>
          </div>
        </Card>
      </div>
    </Shell>
  );
}

const EVENTS: { tool: ToolKey; time: string; title: string; detail: string }[] = [
  { tool: "github", time: "25 nov · 10:14", title: "Cambio fusionado", detail: "PR #482 · refactor de validación de tokens en auth-service" },
  { tool: "jenkins", time: "25 nov · 11:03", title: "Despliegue v2.5.0", detail: "Pipeline auth-service #219 a producción · éxito" },
  { tool: "jira", time: "25 nov · 13:27", title: "Incidente INC-1043", detail: "Error 503 en inicio de sesión · prioridad alta" },
];

export function Evidencias() {
  const { go } = useOnboarding();
  const [src, setSrc] = useState<ToolKey | null>(null);
  return (
    <Shell
      title="Evidencias del hallazgo"
      subtitle="Un caso concreto del 25 de noviembre, reconstruido con registros de las fuentes conectadas. Separamos lo registrado de lo que aún es hipótesis."
      secondary={{ label: "Volver a correlaciones", onClick: () => go(9) }}
      primary={{ label: "Ver recomendaciones", onClick: () => go(11) }}
    >
      <Card className="p-6">
        <h2 className="font-display text-[19px] font-bold text-deep">Línea de tiempo · 25 nov 2026</h2>
        <ol className="relative mt-5 grid grid-cols-3 gap-6">
          <div aria-hidden className="absolute left-[8%] right-[8%] top-[22px] h-[3px] bg-cta/30" />
          {EVENTS.map((e) => (
            <li key={e.time} className="relative flex flex-col items-center text-center">
              <img src={TOOLS[e.tool].logo} alt="" className="relative h-11 w-11 rounded-full border-4 border-card bg-card" />
              <p className="mt-2 font-mono text-[14px] font-semibold text-cta">{e.time}</p>
              <p className="text-[17px] font-bold">{TOOLS[e.tool].name} · {e.title}</p>
              <p className="text-[14px] text-muted-foreground">{e.detail}</p>
            </li>
          ))}
        </ol>
      </Card>
      <div className="mt-5 grid grid-cols-[1fr_1fr_1fr_1.25fr] gap-5">
        {EVENTS.map((e) => (
          <Card key={e.tool} className="flex flex-col p-5">
            <div className="flex items-center gap-2">
              <img src={TOOLS[e.tool].logo} alt="" className="h-8 w-8 rounded-md" />
              <p className="font-semibold">{TOOLS[e.tool].name}</p>
              <Pill tone="gray">solo lectura</Pill>
            </div>
            <ul className="mt-3 space-y-1.5">
              {TOOLS[e.tool].records.slice(0, 2).map((r) => (
                <li key={r} className="rounded-md bg-background px-2 py-1.5 font-mono text-[11.5px] leading-snug">{r}</li>
              ))}
            </ul>
            <button type="button" onClick={() => setSrc(e.tool)} className="mt-auto pt-3 text-left text-[14px] font-semibold text-cta hover:underline">
              Ver fuente →
            </button>
          </Card>
        ))}
        <Card className="grid grid-rows-2 gap-3 p-5">
          <div>
            <p className="flex items-center gap-2 text-[15px] font-bold text-deep"><ClipboardCheck className="h-4 w-4" /> Hechos registrados</p>
            <ul className="mt-1 list-disc pl-5 text-[13.5px] text-muted-foreground">
              <li>El despliegue ocurrió 49 min después del cambio.</li>
              <li>El incidente se abrió 2 h 24 min después del despliegue.</li>
              <li>En Slack se revirtió a v2.4.3 a las 13:45.</li>
            </ul>
          </div>
          <div className="border-t pt-3">
            <p className="flex items-center gap-2 text-[15px] font-bold text-bolete"><FlaskConical className="h-4 w-4" /> Hipótesis por validar</p>
            <p className="mt-1 text-[13.5px] text-muted-foreground">El cambio en validación de tokens podría explicar el error 503. Falta confirmarlo con el equipo.</p>
          </div>
        </Card>
      </div>
      <SourceModal tool={src} onClose={() => setSrc(null)} />
    </Shell>
  );
}

const RECS = [
  { id: "rec-tests", p: 1, icon: FlaskConical, title: "Pruebas unitarias y de integración del módulo de autenticación", text: "Cubrir validación de tokens y sesiones antes de cada despliegue de auth-service.", effort: "~3 días", owner: "Equipo de desarrollo" },
  { id: "rec-check", p: 2, icon: ClipboardCheck, title: "Checklist para cambios críticos", text: "Revisión obligatoria y plan de reversa cuando un cambio toca autenticación o pagos.", effort: "~1 día", owner: "Líder técnico" },
  { id: "rec-mon", p: 3, icon: Radar, title: "Monitoreo reforzado las primeras 24 h tras un despliegue", text: "Alertas de errores 5xx y latencia con umbrales más estrictos durante la ventana de riesgo.", effort: "~2 días", owner: "DevOps / SRE" },
];

export function Recomendaciones() {
  const { go, addToPlan, inPlan } = useOnboarding();
  const [sel, setSel] = useState<string[]>(RECS.map((r) => r.id));
  const [confirm, setConfirm] = useState(false);
  const chosen = RECS.filter((r) => sel.includes(r.id));
  const doAdd = () => {
    const n = addToPlan(chosen.map((r) => ({ id: r.id, title: r.title, source: "Hallazgo 1 · Cordy", detail: `Esfuerzo ilustrativo ${r.effort}` })));
    setConfirm(false);
    toast.success(n ? `${n} acción(es) incorporadas al plan de mejora` : "Esas acciones ya estaban en el plan", { description: "Quedan pendientes de aprobación humana. No se creó nada en Jira." });
  };
  return (
    <Shell
      title="Recomendaciones de Cordy"
      subtitle="Tres acciones priorizadas para reducir incidentes después de los despliegues. Las estimaciones son ilustrativas."
      secondary={{ label: "Volver a evidencias", onClick: () => go(10) }}
      primary={{ label: "Volver a radiografía", onClick: () => go(8) }}
    >
      <div className="grid h-full grid-cols-[1fr_420px] gap-5">
        <div className="space-y-4">
          {RECS.map((r) => {
            const on = sel.includes(r.id);
            return (
              <label key={r.id} className={`flex cursor-pointer items-center gap-5 rounded-2xl border-2 bg-card p-5 transition-colors ${on ? "border-cta" : "border-border"}`}>
                <input type="checkbox" checked={on} onChange={() => setSel((s) => (on ? s.filter((x) => x !== r.id) : [...s, r.id]))} className="h-6 w-6 accent-[var(--cta)]" />
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-soft text-cta"><r.icon className="h-6 w-6" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2"><Pill tone={r.p === 1 ? "red" : r.p === 2 ? "amber" : "blue"}>Prioridad {r.p}</Pill>{inPlan(r.id) && <Pill>En el plan</Pill>}</div>
                  <p className="mt-1 text-[18px] font-bold text-deep">{r.title}</p>
                  <p className="text-[14.5px] text-muted-foreground">{r.text}</p>
                </div>
                <div className="w-[150px] shrink-0 text-right text-[13px] text-muted-foreground">
                  <p>Esfuerzo (ilustrativo)</p><p className="text-[17px] font-bold text-foreground">{r.effort}</p><p>{r.owner}</p>
                </div>
              </label>
            );
          })}
        </div>
        <Card className="flex flex-col p-6">
          <div className="flex items-center gap-3">
            <img src={cordy.url} alt="" className="h-14 w-14 rounded-full" />
            <p className="text-[15px]">Propongo empezar por las pruebas del módulo de autenticación: aparece en 5 de los 7 casos.</p>
          </div>
          <div className="mt-5 rounded-xl bg-soft p-4 text-[14px]">
            <p className="flex items-center gap-2 font-bold text-deep"><ShieldCheck className="h-4 w-4" /> Requiere aprobación humana</p>
            <p className="mt-1 text-muted-foreground">Incorporar al plan no crea tickets ni cambia nada en tus herramientas.</p>
          </div>
          <p className="mt-4 flex items-start gap-2 text-[13px] text-muted-foreground"><Info className="mt-0.5 h-4 w-4 shrink-0" />Esfuerzos estimados a modo de ejemplo con datos ficticios.</p>
          <button type="button" disabled={!chosen.length} onClick={() => setConfirm(true)}
            className="mt-auto flex h-[54px] items-center justify-center gap-2 rounded-xl bg-cta text-[18px] font-semibold text-primary-foreground hover:bg-deep disabled:opacity-50">
            Incorporar al plan de mejora ({chosen.length})
          </button>
        </Card>
      </div>
      <Modal open={confirm} onOpenChange={setConfirm} title="¿Incorporar al plan de mejora?"
        description="Se agregarán al plan local como pendientes de aprobación. No se escribe en Jira."
        icon={<AlertTriangle className="h-8 w-8 text-bolete" />} confirmLabel="Sí, incorporar" onConfirm={doAdd}>
        <ul className="space-y-2">{chosen.map((r) => <li key={r.id} className="rounded-lg border p-3 text-sm font-medium">{r.p}. {r.title}</li>)}</ul>
      </Modal>
    </Shell>
  );
}
