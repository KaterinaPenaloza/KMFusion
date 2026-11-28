import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, FileText, Network, Plus, Server, ShieldCheck, Workflow } from "lucide-react";
import { toast } from "sonner";
import cordy from "@/assets/brand/cordy.png.asset.json";
import bolete from "@/assets/brand/bolete.png.asset.json";
import { useOnboarding } from "../state";
import { Shell } from "../Shell";
import { Card, Modal, Pill } from "../ui";

/* ---------- 12 · Dependencia crítica de conocimiento ---------- */
const PEOPLE = [
  { name: "Ingeniero A (infraestructura)", n: 40 },
  { name: "Ingeniero B", n: 4 },
  { name: "Ingeniera C", n: 3 },
  { name: "Otras 9 personas", n: 3 },
]; // total 50 resoluciones de infraestructura
const TOTAL_INFRA = PEOPLE.reduce((a, p) => a + p.n, 0);
const AREAS = [
  { icon: Server, name: "Infraestructura", a: 40, t: 50, risk: "Alto" },
  { icon: Network, name: "Redes", a: 9, t: 12, risk: "Alto" },
  { icon: Workflow, name: "Plataformas", a: 6, t: 14, risk: "Medio" },
];

export function Dependencia() {
  const { go, addToPlan } = useOnboarding();
  const [open, setOpen] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  return (
    <Shell
      title="Dependencia crítica de conocimiento"
      subtitle="El 80% de las resoluciones de infraestructura se concentran en un solo ingeniero. Si no está disponible, el equipo pierde capacidad de respuesta."
      secondary={{ label: "Volver a radiografía", onClick: () => go(8) }}
      primary={{ label: "Preparar borrador de runbook", icon: "none", onClick: () => { setReviewed(false); setOpen(true); } }}
    >
      <div className="grid h-full grid-cols-[1fr_1fr_400px] gap-5">
        <Card className="p-6">
          <h2 className="font-display text-[19px] font-bold text-deep">Quién resuelve los incidentes de infraestructura</h2>
          <p className="text-[13px] text-muted-foreground">{TOTAL_INFRA} resoluciones en Jira · últimos 3 meses</p>
          <div className="mt-5 flex items-center gap-6">
            <svg viewBox="0 0 120 120" className="h-[150px] w-[150px] -rotate-90" role="img" aria-label="40 de 50 resoluciones, el 80%, las hizo el Ingeniero A">
              <circle cx="60" cy="60" r="48" className="fill-none stroke-border" strokeWidth="18" />
              <circle cx="60" cy="60" r="48" className="fill-none stroke-cta" strokeWidth="18" strokeDasharray={`${0.8 * 301.6} 301.6`} />
            </svg>
            <div><p className="font-display text-[44px] font-extrabold leading-none text-deep">80%</p><p className="text-[15px] text-muted-foreground">40 de 50 en una persona</p></div>
          </div>
          <ul className="mt-5 space-y-3">
            {PEOPLE.map((p) => (
              <li key={p.name}>
                <div className="flex justify-between text-[14px]"><span>{p.name}</span><span className="font-semibold">{p.n}</span></div>
                <div className="mt-1 h-2.5 rounded-full bg-border"><div className="h-full rounded-full bg-cta" style={{ width: `${(p.n / TOTAL_INFRA) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-6">
          <h2 className="font-display text-[19px] font-bold text-deep">Concentración por área</h2>
          <p className="text-[13px] text-muted-foreground">Resoluciones hechas por la misma persona</p>
          <div className="mt-4 space-y-4">
            {AREAS.map((a) => (
              <div key={a.name} className="rounded-xl border p-4">
                <div className="flex items-center gap-3">
                  <a.icon className="h-6 w-6 text-cta" />
                  <p className="flex-1 text-[16px] font-semibold">{a.name}</p>
                  <Pill tone={a.risk === "Alto" ? "red" : "amber"}>Riesgo {a.risk.toLowerCase()}</Pill>
                </div>
                <div className="mt-3 h-2.5 rounded-full bg-border"><div className="h-full rounded-full bg-deep" style={{ width: `${(a.a / a.t) * 100}%` }} /></div>
                <p className="mt-1 text-[13px] text-muted-foreground">{a.a} de {a.t} resoluciones</p>
              </div>
            ))}
          </div>
        </Card>
        <Card className="flex flex-col p-6">
          <div className="flex items-center gap-3">
            <img src={cordy.url} alt="" className="h-14 w-14 rounded-full" />
            <p className="text-[15px]">Encontré el conocimiento en tickets y conversaciones, pero casi no hay procedimientos escritos.</p>
          </div>
          <div className="mt-5 rounded-xl border border-amanita/30 bg-amanita/5 p-4">
            <p className="flex items-center gap-2 text-[15px] font-bold text-amanita"><AlertTriangle className="h-4 w-4" /> Riesgo de continuidad</p>
            <p className="mt-1 text-[14px] text-muted-foreground">Solo 3 de los 248 documentos en Drive describen tareas de infraestructura, y uno está en borrador.</p>
          </div>
          <p className="mt-5 text-[14px] font-semibold">Fuentes consultadas</p>
          <ul className="mt-2 space-y-1.5 text-[14px] text-muted-foreground">
            <li>Jira · 50 resoluciones de infraestructura</li>
            <li>Slack · hilos en #infra e #incidentes</li>
            <li>Drive · manuales y procedimientos</li>
            <li>GitHub y Jenkins · cambios de configuración</li>
          </ul>
        </Card>
      </div>
      <Modal open={open} onOpenChange={setOpen} wide title="Borrador de runbook · Infraestructura"
        description="Generado a partir de tickets y conversaciones simuladas. Revísalo antes de guardarlo; no se publica en ninguna herramienta."
        icon={<FileText className="h-8 w-8 text-cta" />} confirmLabel="Guardar borrador para revisión" confirmDisabled={!reviewed}
        onConfirm={() => {
          addToPlan([{ id: "runbook-infra", title: "Runbook de infraestructura (borrador)", source: "Hallazgo 2 · Cordy", detail: "Revisión con Ingeniero A" }]);
          setOpen(false);
          toast.success("Borrador guardado en el plan de mejora", { description: "Pendiente de revisión por el Ingeniero A y el responsable de TI." });
        }}>
        <div className="space-y-3 text-sm">
          {[
            ["1. Reinicio controlado de servicios", "Basado en 14 tickets de Jira y 6 hilos de #infra."],
            ["2. Rotación de certificados", "Basado en el procedimiento en borrador de Drive y 4 tickets."],
            ["3. Escalamiento de capacidad en horas punta", "Basado en 9 tickets y cambios de configuración en GitHub."],
            ["4. Contactos y escalamiento", "Responsable principal y respaldo por definir."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-lg border p-3"><p className="font-semibold">{t}</p><p className="text-muted-foreground">{d}</p></div>
          ))}
          <label className="flex items-center gap-2 rounded-lg bg-soft p-3 font-medium text-deep">
            <input type="checkbox" checked={reviewed} onChange={(e) => setReviewed(e.target.checked)} className="h-4 w-4 accent-[var(--cta)]" />
            Revisé el borrador y entiendo que es una propuesta, no un procedimiento aprobado.
          </label>
        </div>
      </Modal>
    </Shell>
  );
}

/* ---------- 13 · Cuellos de botella ---------- */
const CURRENT = [
  { name: "Registro", d: 0.3, approval: false },
  { name: "Análisis", d: 0.6, approval: false },
  { name: "Aprobación jefatura", d: 1.5, approval: true },
  { name: "Aprobación TI", d: 1.5, approval: true },
  { name: "Ejecución", d: 0.7, approval: false },
];
const OPTIMIZED = [
  { name: "Registro", d: 0.3, approval: false },
  { name: "Análisis", d: 0.6, approval: false },
  { name: "Aprobación por criticidad", d: 0.5, approval: true },
  { name: "Ejecución", d: 0.7, approval: false },
];
const sum = (a: { d: number }[]) => Math.round(a.reduce((s, x) => s + x.d, 0) * 10) / 10;
const es = (n: number) => n.toFixed(1).replace(".", ",");

function Flow({ steps, total, scale }: { steps: typeof CURRENT; total: number; scale: number }) {
  return (
    <div className="flex h-[58px] gap-1" style={{ width: `${(total / scale) * 100}%` }}>
      {steps.map((s) => (
        <div key={s.name} style={{ flex: s.d }} title={`${s.name}: ${s.d} días`}
          className={`flex min-w-0 flex-col justify-center rounded-lg px-2 ${s.approval ? "bg-bolete/85 text-primary-foreground" : "bg-soft text-deep"}`}>
          <p className="truncate text-[12.5px] font-semibold">{s.name}</p>
          <p className="text-[12px]">{es(s.d)} d</p>
        </div>
      ))}
    </div>
  );
}

export function Cuellos() {
  const { go, addToPlan, inPlan } = useOnboarding();
  const cur = sum(CURRENT), opt = sum(OPTIMIZED);
  const approvalsCur = sum(CURRENT.filter((s) => s.approval));
  const share = Math.round((approvalsCur / cur) * 100);
  const added = inPlan("aprob-criticidad");
  return (
    <Shell
      title="Cuellos de botella operacionales"
      subtitle={`El ${share}% del tiempo de resolución de solicitudes se va en esperar aprobaciones. Bolete propone aprobar según criticidad.`}
      secondary={{ label: "Volver a radiografía", onClick: () => go(8) }}
      primary={{
        label: added ? "Agregado al plan" : "Agregar al plan", icon: "none", disabled: added,
        onClick: () => {
          addToPlan([{ id: "aprob-criticidad", title: "Aprobaciones diferenciadas por criticidad", source: "Hallazgo 3 · Bolete", detail: `${es(cur)} → ${es(opt)} días (ilustrativo)` }]);
          toast.success("Propuesta agregada al plan de mejora", { description: "Pendiente de aprobación humana." });
        },
      }}
    >
      <div className="grid h-full grid-cols-[1fr_440px] gap-5">
        <Card className="p-6">
          <h2 className="font-display text-[19px] font-bold text-deep">Flujo de una solicitud típica</h2>
          <p className="text-[13px] text-muted-foreground">Promedio de 64 solicitudes en Jira · días hábiles · datos simulados</p>
          <div className="mt-5">
            <div className="flex items-baseline justify-between"><p className="text-[16px] font-semibold">Flujo actual</p><p className="font-display text-[26px] font-extrabold text-deep">{es(cur)} días</p></div>
            <Flow steps={CURRENT} total={cur} scale={cur} />
            <p className="mt-2 text-[13px] text-muted-foreground">Aprobaciones: {es(approvalsCur)} de {es(cur)} días ({share}%)</p>
          </div>
          <div className="mt-6">
            <div className="flex items-baseline justify-between"><p className="text-[16px] font-semibold">Flujo propuesto</p><p className="font-display text-[26px] font-extrabold text-cta">{es(opt)} días</p></div>
            <Flow steps={OPTIMIZED} total={opt} scale={cur} />
            <p className="mt-2 text-[13px] text-muted-foreground">0,3 + 0,6 + 0,5 + 0,7 = {es(opt)} días · estimación ilustrativa</p>
          </div>
          <div className="mt-6 flex gap-4 text-[13px] text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-bolete/85" /> Espera de aprobación</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-soft ring-1 ring-border" /> Trabajo</span>
          </div>
        </Card>
        <Card className="flex flex-col p-6">
          <div className="flex items-center gap-3">
            <img src={bolete.url} alt="" className="h-14 w-14 rounded-full" />
            <div><p className="font-display text-[20px] font-bold text-deep">Propuesta de Bolete</p><p className="text-[14px] text-muted-foreground">Aprobaciones según criticidad</p></div>
          </div>
          <table className="mt-4 w-full text-left text-[14px]">
            <thead><tr className="text-muted-foreground"><th className="w-[110px] py-2 font-medium">Criticidad</th><th className="font-medium">Aprueba</th></tr></thead>
            <tbody className="divide-y">
              <tr><td className="py-2.5"><Pill tone="green">Baja</Pill></td><td>Automática con registro; se notifica al líder técnico</td></tr>
              <tr><td className="py-2.5"><Pill tone="amber">Media</Pill></td><td>Una aprobación: líder del equipo</td></tr>
              <tr><td className="py-2.5"><Pill tone="red">Alta</Pill></td><td>Líder del equipo y responsable de TI</td></tr>
            </tbody>
          </table>
          <p className="mt-auto flex items-start gap-2 rounded-xl bg-soft p-3 text-[13.5px] text-deep">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />Los cambios críticos mantienen doble aprobación. Nada cambia en Jira hasta que el equipo lo apruebe.
          </p>
        </Card>
      </div>
    </Shell>
  );
}

/* ---------- 14 · Automatización ---------- */
type Level = 1 | 2 | 3;
const LBL: Record<Level, string> = { 1: "Bajo", 2: "Medio", 3: "Alto" };
const AUTOS: { id: string; name: string; h: number; impact: Level; effort: Level; risk: Level; desc: string; sources: string; steps: string[] }[] = [
  { id: "auto-reportes", name: "Generación de reportes operacionales", h: 3, impact: 3, effort: 2, risk: 1, desc: "Consolidar cada semana incidentes, despliegues y tareas en un reporte para jefatura.", sources: "Jira · Jenkins · Drive", steps: ["Reunir datos de Jira y Jenkins", "Armar el reporte con plantilla de Drive", "Enviar a revisión antes de compartir"] },
  { id: "auto-verificacion", name: "Verificación de servicios", h: 2.5, impact: 3, effort: 1, risk: 1, desc: "Revisar a diario el estado de los servicios principales y avisar si algo falla.", sources: "Jenkins · Slack", steps: ["Revisar estado de pipelines y servicios", "Resumir en #infra", "Escalar solo si hay fallas"] },
  { id: "auto-clasificacion", name: "Clasificación de incidentes", h: 1.5, impact: 2, effort: 2, risk: 2, desc: "Sugerir prioridad y equipo para cada incidente nuevo según casos anteriores.", sources: "Jira · Slack", steps: ["Leer el incidente nuevo", "Sugerir prioridad y responsable", "Una persona confirma la clasificación"] },
  { id: "auto-seguimiento", name: "Seguimiento de tareas", h: 1, impact: 1, effort: 1, risk: 1, desc: "Recordar tareas vencidas o sin movimiento a sus responsables.", sources: "Jira · Slack", steps: ["Detectar tareas sin avance", "Enviar recordatorio al responsable", "Resumen semanal al líder"] },
];
const score = (a: (typeof AUTOS)[number]) => a.impact * 2 - a.effort - a.risk + a.h;
type SortKey = "score" | "h" | "effort" | "risk";

export function Automatizacion() {
  const { go, addToPlan, inPlan } = useOnboarding();
  const [sort, setSort] = useState<SortKey>("score");
  const [selId, setSelId] = useState(AUTOS[0]!.id);
  const ranked = useMemo(() => {
    const arr = [...AUTOS];
    arr.sort((a, b) => sort === "score" ? score(b) - score(a) : sort === "h" ? b.h - a.h : sort === "effort" ? a.effort - b.effort || b.h - a.h : a.risk - b.risk || b.h - a.h);
    return arr;
  }, [sort]);
  const sel = AUTOS.find((a) => a.id === selId) ?? AUTOS[0]!;
  const totalH = AUTOS.reduce((s, a) => s + a.h, 0);
  const add = (items: typeof AUTOS) => {
    const n = addToPlan(items.map((a) => ({ id: a.id, title: `Automatizar: ${a.name}`, source: "Hallazgo 4 · Bolete", detail: `${a.h} h/sem (ilustrativo)` })));
    toast.success(n ? `${n} automatización(es) agregadas al plan` : "Ya estaban en el plan", { description: "Ninguna se ejecuta sin aprobación humana." });
  };
  return (
    <Shell
      title="Oportunidades de automatización priorizadas"
      subtitle={`Cuatro tareas repetitivas suman ${totalH} h por semana, unas ${totalH * 52} h al año de ahorro potencial. Estimaciones ficticias para ilustrar.`}
      secondary={{ label: "Volver a radiografía", onClick: () => go(8) }}
      primary={{ label: "Agregar todas al plan", icon: "none", onClick: () => add(AUTOS) }}
    >
      <div className="grid h-full grid-cols-[1fr_420px] gap-5">
        <Card className="flex flex-col p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[19px] font-bold text-deep">Ranking de tareas</h2>
            <label className="flex items-center gap-2 text-[14px] text-muted-foreground">
              Ordenar por
              <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="rounded-lg border bg-card px-3 py-1.5 text-[14px] font-medium text-foreground">
                <option value="score">Prioridad combinada</option>
                <option value="h">Horas ahorradas</option>
                <option value="effort">Menor esfuerzo</option>
                <option value="risk">Menor riesgo</option>
              </select>
            </label>
          </div>
          <table className="mt-3 w-full text-left text-[14.5px]">
            <thead className="text-[13px] text-muted-foreground">
              <tr><th className="py-2 font-medium">#</th><th className="font-medium">Tarea</th><th className="font-medium">h/sem</th><th className="font-medium">h/año</th><th className="font-medium">Impacto</th><th className="font-medium">Esfuerzo</th><th className="font-medium">Riesgo</th></tr>
            </thead>
            <tbody>
              {ranked.map((a, i) => (
                <tr key={a.id} onClick={() => setSelId(a.id)} aria-selected={a.id === sel.id}
                  className={`cursor-pointer border-t transition-colors ${a.id === sel.id ? "bg-soft" : "hover:bg-soft/50"}`}>
                  <td className="py-3 pl-2 font-bold text-cta">{i + 1}</td>
                  <td><button type="button" onClick={() => setSelId(a.id)} className="text-left font-semibold text-deep">{a.name}</button>{inPlan(a.id) && <span className="ml-2"><Pill>En el plan</Pill></span>}</td>
                  <td className="font-semibold">{a.h.toString().replace(".", ",")}</td>
                  <td>{(a.h * 52).toString()}</td>
                  <td><Pill tone={a.impact === 3 ? "green" : a.impact === 2 ? "amber" : "gray"}>{LBL[a.impact]}</Pill></td>
                  <td>{LBL[a.effort]}</td>
                  <td>{LBL[a.risk]}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr className="border-t-2 font-bold text-deep"><td /><td className="py-3">Total</td><td>{totalH} h</td><td>{totalH * 52} h</td><td colSpan={3} className="text-[13px] font-normal text-muted-foreground">ahorro potencial, no garantizado</td></tr></tfoot>
          </table>
          <p className="mt-auto text-[12.5px] text-muted-foreground">Prioridad combinada = impacto alto, menor esfuerzo y riesgo, más horas ahorradas. Valores ficticios.</p>
        </Card>
        <Card className="flex flex-col p-6">
          <div className="flex items-center gap-3">
            <img src={bolete.url} alt="" className="h-12 w-12 rounded-full" />
            <p className="text-[13px] font-semibold uppercase tracking-wider text-muted-foreground">Detalle seleccionado</p>
          </div>
          <h3 className="mt-3 font-display text-[22px] font-bold text-deep">{sel.name}</h3>
          <p className="mt-1 text-[14.5px] text-muted-foreground">{sel.desc}</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-soft p-2"><p className="text-[20px] font-extrabold text-deep">{sel.h.toString().replace(".", ",")} h</p><p className="text-[12px] text-muted-foreground">por semana</p></div>
            <div className="rounded-lg bg-soft p-2"><p className="text-[20px] font-extrabold text-deep">{sel.h * 52} h</p><p className="text-[12px] text-muted-foreground">por año</p></div>
            <div className="rounded-lg bg-soft p-2"><p className="text-[20px] font-extrabold text-deep">{LBL[sel.risk]}</p><p className="text-[12px] text-muted-foreground">riesgo</p></div>
          </div>
          <ol className="mt-4 space-y-1.5 text-[14px]">
            {sel.steps.map((s) => <li key={s} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cta" />{s}</li>)}
          </ol>
          <p className="mt-3 text-[13px] text-muted-foreground">Fuentes: {sel.sources}</p>
          <button type="button" disabled={inPlan(sel.id)} onClick={() => add([sel])}
            className="mt-auto flex h-[50px] items-center justify-center gap-2 rounded-xl bg-cta text-[17px] font-semibold text-primary-foreground hover:bg-deep disabled:opacity-50">
            {inPlan(sel.id) ? <><CheckCircle2 className="h-5 w-5" /> En el plan</> : <><Plus className="h-5 w-5" /> Añadir al plan</>}
          </button>
        </Card>
      </div>
    </Shell>
  );
}
