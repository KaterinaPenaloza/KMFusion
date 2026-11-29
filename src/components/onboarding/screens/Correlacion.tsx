import { useState } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, CalendarRange, Lock, CheckCircle2, ClipboardCheck, FlaskConical, HelpCircle, Info, Radar, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import cordy from "@/assets/brand/cordy.png.asset.json";
import { useOnboarding } from "../state";
import { Button } from "@/components/ui/button";
import { permissionSummary } from "@/lib/permissions";
import { isAnalysisComplete } from "@/lib/analysis";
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

const HERO: ToolKey[] = ["github", "jenkins", "jira"];
const STEPS: { k: ToolKey; time: string; what: string; gap?: string }[] = [
  { k: "github", time: "10:14", what: "Cambio en autenticación", gap: "49 min" },
  { k: "jenkins", time: "11:03", what: "Despliegue de auth-service", gap: "2 h 24 min" },
  { k: "jira", time: "13:27", what: "Incidente: error 503 al iniciar sesión" },
];
function Dots({ size = "h-9 w-9" }: { size?: string }) {
  return <div className="flex flex-wrap gap-2.5" role="img" aria-label="7 de 10 incidentes ocurrieron dentro de las 24 horas siguientes a un despliegue; 3 no">
    {Array.from({ length: 10 }, (_, i) => <span key={i} className={`km-in rounded-full ${size} ${i < 7 ? "bg-cta shadow-[0_0_0_5px] shadow-cta/15" : "border-2 border-dashed border-muted-foreground/40 bg-card"}`} style={{ animationDelay: `${i * 50}ms` }} />)}
  </div>;
}

export function Correlaciones({ compact = false }: { compact?: boolean }) {
  const { go, permissions, connected, analysis, hydrated } = useOnboarding();
  const [timeline, setTimeline] = useState(false);
  const [how, setHow] = useState(false);
  const sum = permissionSummary(permissions, connected);
  const missing = HERO.filter((t) => !sum.authorizedSources.includes(t));
  const state = !hydrated ? "loading" : !sum.canContinue ? "none" : !isAnalysisComplete(analysis, sum.authorized) ? "pending" : missing.length ? "partial" : "ready";
  const footer = (
    <div className="flex items-center gap-5">
      <button type="button" onClick={() => go(8)} className="inline-flex items-center gap-1.5 text-[16px] font-medium text-muted-foreground underline-offset-4 hover:text-deep hover:underline"><ArrowLeft className="h-4 w-4" /> Volver a Radiografía</button>
      {state === "ready" && <Button onClick={() => go(10)} className="h-[52px] bg-cta px-7 text-[18px] hover:bg-deep">Revisar las evidencias <ArrowRight /></Button>}
    </div>
  );
  const subtitle = <span className="flex flex-wrap items-center gap-3">Mycelium cruzó despliegues e incidentes y detectó una coincidencia temporal. <span className="rounded-full bg-warn/25 px-3 py-0.5 text-[13px] font-semibold text-foreground">Patrón posible · no demuestra causa</span></span>;

  if (compact) {
    return (
      <div className="space-y-4 px-4 py-5">
        <div><h1 className="font-display text-[25px] font-extrabold leading-tight text-deep">Los incidentes se repiten después de desplegar</h1>
          <p className="mt-1 text-[14px] text-muted-foreground">Mycelium cruzó despliegues e incidentes y detectó una coincidencia temporal.</p>
          <span className="mt-2 inline-block rounded-full bg-warn/25 px-2.5 py-0.5 text-[12.5px] font-semibold">Patrón posible · no demuestra causa</span></div>
        {state === "loading" ? null : state !== "ready" ? (
          <div className="rounded-2xl border border-dashed bg-card p-5 text-center">
            <p className="font-display text-[19px] font-bold text-deep">{state === "none" ? "Aún no hay fuentes autorizadas" : state === "pending" ? "Análisis pendiente" : "Falta acceso para este cruce"}</p>
            <Button className="mt-4 w-full" onClick={() => go(state === "pending" ? 7 : 5)}>{state === "pending" ? "Ir al análisis inicial" : "Revisar permisos"}</Button>
          </div>
        ) : (<>
          <section className="rounded-2xl border border-cta/30 bg-linear-to-br from-soft to-card p-5">
            <p className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">Últimos 3 meses · Datos ficticios</p>
            <p className="mt-2 font-display text-[52px] font-extrabold leading-none text-deep">7<span className="text-[24px] text-muted-foreground"> de 10</span></p>
            <p className="mt-1 text-[15px] font-semibold text-deep">incidentes ocurrieron en las 24 h posteriores a un despliegue</p>
            <div className="mt-3"><Dots size="h-6 w-6" /></div>
          </section>
          <section className="rounded-2xl border bg-card p-4">
            <h2 className="font-display text-[17px] font-bold text-deep">Un ejemplo: 25 de noviembre</h2>
            <ol className="mt-3 space-y-2">{STEPS.map((st) => <li key={st.k}>
              <div className="flex items-center gap-3 rounded-xl border bg-background p-3"><img src={TOOLS[st.k].logo} alt="" className="h-8 w-8 shrink-0 object-contain" /><div className="min-w-0"><p className="text-[12px] font-semibold text-muted-foreground">{TOOLS[st.k].name} · {st.time}</p><p className="text-[14px] font-semibold text-deep">{st.what}</p></div></div>
              {st.gap && <p className="py-1 text-center text-[12px] font-semibold text-cta">↓ {st.gap}</p>}
            </li>)}</ol>
            <p className="mt-2 text-[12.5px] text-muted-foreground">Es una coincidencia, no prueba de que el cambio causó la falla.</p>
          </section>
          <p className="rounded-xl bg-soft/60 p-3 text-[13.5px] text-muted-foreground">De los 7, <span className="font-semibold text-foreground">5 incluían cambios en autenticación</span>.</p>
          <Button onClick={() => go(10)} className="h-12 w-full bg-cta text-[16px]">Revisar las evidencias <ArrowRight /></Button>
          <Button variant="outline" onClick={() => go(8)} className="w-full"><ArrowLeft /> Volver a Radiografía</Button>
        </>)}
      </div>
    );
  }

  if (state !== "ready") {
    const cfg = state === "none" ? { title: "Aún no hay fuentes autorizadas", text: "Este hallazgo solo se muestra con permisos de lectura confirmados.", to: 5 as const, cta: "Revisar permisos" }
      : state === "pending" ? { title: "Análisis pendiente", text: "Termina el análisis inicial para ver este hallazgo.", to: 7 as const, cta: "Ir al análisis inicial" }
      : { title: "Falta acceso para este cruce", text: `Relacionar cambios, despliegues e incidentes necesita GitHub, Jenkins y Jira. Falta: ${missing.map((t) => TOOLS[t].name).join(", ")}.`, to: 5 as const, cta: "Completar acceso" };
    return (
      <Shell minimalHeader title="Los incidentes se repiten después de desplegar" subtitle="Hallazgo protegido por permisos" footerActions={footer}>
        {state !== "loading" && <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-dashed bg-card/70 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-soft"><Lock className="h-9 w-9 text-cta" /></span>
          <h2 className="mt-5 font-display text-[30px] font-extrabold text-deep">{cfg.title}</h2>
          <p className="mt-2 max-w-lg text-[18px] text-muted-foreground">{cfg.text}</p>
          <Button onClick={() => go(cfg.to)} className="mt-6 h-12 px-5 text-[16px]">{cfg.cta}</Button>
        </div>}
      </Shell>
    );
  }

  return (
    <Shell minimalHeader title="Los incidentes se repiten después de desplegar" subtitle={subtitle} footerActions={footer}>
      <div className="flex h-full flex-col gap-5">
        <section aria-labelledby="c-hero" className="grid grid-cols-[minmax(0,1fr)_420px] gap-5">
          <div className="relative overflow-hidden rounded-3xl border border-cta/30 bg-linear-to-br from-soft via-card to-card p-7 shadow-md">
            <p className="text-[14px] font-semibold uppercase tracking-wider text-muted-foreground">Últimos 3 meses · Datos ficticios</p>
            <div className="mt-3 flex items-center gap-8">
              <p id="c-hero" className="shrink-0 font-display text-[96px] font-extrabold leading-none text-deep">7<span className="text-[40px] text-muted-foreground"> de 10</span></p>
              <div className="min-w-0">
                <p className="text-[19px] font-semibold text-deep">incidentes de disponibilidad ocurrieron en las 24 h posteriores a un despliegue</p>
                <div className="mt-4"><Dots /></div>
                <div className="mt-3 flex gap-5 text-[14px]">
                  <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-cta" /> 7 dentro de las siguientes 24 h</span>
                  <span className="flex items-center gap-2 text-muted-foreground"><span className="h-3 w-3 rounded-full border-2 border-dashed border-muted-foreground/50" /> 3 sin despliegue previo cercano</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-center rounded-3xl border bg-card p-6">
            <div className="flex items-center gap-3"><img src={cordy.url} alt="Cordy" className="h-12 w-12 object-contain" /><p className="font-display text-[20px] font-bold text-deep">¿Por qué importa?</p></div>
            <p className="mt-3 text-[16px] leading-relaxed text-foreground">Puede que algunos cambios y estas fallas estén relacionados. Aún hay que verificarlo con tu equipo.</p>
            <button type="button" onClick={() => setHow(true)} className="mt-3 self-start text-[15px] font-medium text-deep underline underline-offset-4 hover:text-cta">¿Cómo detectó esto?</button>
          </div>
        </section>

        <section aria-labelledby="c-ex" className="rounded-3xl border bg-card p-6">
          <div className="flex items-baseline justify-between"><h2 id="c-ex" className="font-display text-[20px] font-bold text-deep">Un ejemplo: 25 de noviembre</h2><p className="text-[14px] text-muted-foreground">Es una coincidencia, no prueba de que el cambio causó la falla.</p></div>
          <ol className="mt-4 flex items-center">
            {STEPS.map((st) => <li key={st.k} className="contents">
              <div className="flex min-w-0 flex-1 items-center gap-4 rounded-2xl border bg-background px-5 py-4 transition-shadow hover:shadow-md">
                <img src={TOOLS[st.k].logo} alt="" className="h-11 w-11 shrink-0 object-contain" />
                <div className="min-w-0"><p className="text-[13px] font-semibold text-muted-foreground">{TOOLS[st.k].name} · {st.time}</p><p className="text-[16px] font-semibold leading-snug text-deep">{st.what}</p></div>
              </div>
              {st.gap && <div aria-label={`${st.gap} después`} className="flex w-[110px] shrink-0 flex-col items-center text-[13px] font-semibold text-cta"><ArrowRight className="h-5 w-5" />{st.gap}</div>}
            </li>)}
          </ol>
        </section>

        <section aria-labelledby="c-rest" className="flex items-center gap-6 rounded-2xl bg-soft/60 px-6 py-4">
          <h2 id="c-rest" className="shrink-0 text-[16px] font-bold text-deep">¿Y el resto de los casos?</h2>
          <p className="min-w-0 flex-1 text-[15px] text-muted-foreground">De los 7, <span className="font-semibold text-foreground">5 incluían cambios en autenticación</span>. La muestra son 10 incidentes de disponibilidad; en el periodo hubo 31 despliegues.</p>
          <Button variant="outline" onClick={() => setTimeline(true)}><CalendarRange /> Ver los 3 meses</Button>
        </section>
      </div>

      <Modal open={timeline} onOpenChange={setTimeline} wide title="Despliegues e incidentes · sep a nov 2026" description="Datos ficticios. Cada marca es un evento; la franja tenue es la ventana de 24 h después de cada despliegue." cancelLabel="Cerrar">
        <div className="flex flex-wrap gap-4 text-[13px] text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-amanita" /> Incidente tras despliegue</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border-2 border-amanita" /> Sin despliegue previo</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-amanita/15" /> Ventana de 24 h</span>
        </div>
        <Timeline />
      </Modal>
      <Modal open={how} onOpenChange={setHow} title="¿Cómo detectó esto?" description="Simulación con datos ficticios; no hubo acceso a herramientas reales." icon={<Info className="h-8 w-8 text-cta" />} cancelLabel="Cerrar">
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          <li>Usó solo lo autorizado: cambios de GitHub, despliegues de Jenkins e incidentes de Jira.</li>
          <li>Ordenó todo en una línea de tiempo y contó cuántos incidentes cayeron en las 24 h siguientes a un despliegue.</li>
          <li>Límites: muestra pequeña (10 incidentes), sin grupo de control. Indica coincidencia, no causa.</li>
        </ul>
      </Modal>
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
