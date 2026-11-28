import { useEffect, useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Circle, Clock, FileSearch, Flag, GitBranch, Loader2, MessageSquare, Rocket, Send, ShieldCheck, Sparkles, Ticket, Users } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import cordy from "@/assets/brand/cordy.png.asset.json";
import bolete from "@/assets/brand/bolete.png.asset.json";
import amanita from "@/assets/brand/amanita.png.asset.json";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  BASELINE_NET, CYCLE, OWNERS, PILOT, QUESTION, SCENARIOS, WEEKLY_INTAKE, WEEKS, cycleTotal, pctChange, projectAccumulation, validationShare, weekTotals, canViewStage, isTicketQuestion, type ScenarioId,
} from "@/lib/tickets-case";
import { Avatar, BotMsg, Btn, Hyp, Kpi, Panel, ThreadTop, UserMsg } from "./kit";

export type CaseState = { analysisDone: boolean; scenario: ScenarioId; approved: boolean; question: string };
export type StageProps = { go: (n: number) => void; st: CaseState; set: (p: Partial<CaseState>) => void; demo: boolean; newConversation: () => void; reviewResults: (() => void) | null };

/* 1 · Inicio */
export function Stage1({ go, st, set, reviewResults }: StageProps) {
  const [text, setText] = useState(st.question);
  const [error, setError] = useState(false);
  const chips = ["¿Qué está pasando con los tickets?", "Revisar acumulación de tickets", "¿Por qué aumentaron los pendientes?"];
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center pt-4 text-center sm:pt-10">
      <Avatar size={96} />
      <h1 className="mt-6 font-display text-4xl font-bold text-deep sm:text-5xl">Hola, soy Mycelium</h1>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">¿Qué está pasando en tu equipo?</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        {chips.map((c) => <Button key={c} variant="outline" className="h-auto whitespace-normal rounded-full py-2" onClick={() => { setText(c); setError(false); document.getElementById("pregunta")?.focus(); }}>{c}</Button>)}
      </div>
      <form onSubmit={(e) => {
        e.preventDefault();
        if (!isTicketQuestion(text)) { setError(true); return; }
        set({ question: text.trim(), analysisDone: false, approved: false }); go(2);
      }} className="mt-8 w-full rounded-lg border-2 border-leaf/30 bg-card p-3 text-left shadow-md focus-within:border-leaf">
        <label htmlFor="pregunta" className="sr-only">Escribe tu pregunta</label>
        <textarea id="pregunta" value={text} onChange={(e) => { setText(e.target.value); setError(false); }} rows={2}
          aria-describedby={error ? "question-feedback" : undefined}
          className="w-full resize-none bg-transparent px-2 py-1 text-lg focus-visible:outline-2 focus-visible:outline-leaf" />
        {error && <div id="question-feedback" role="alert" className="mb-3 rounded-md bg-soft p-3 text-sm">
          <p>Esta versión de demostración tiene un recorrido disponible sobre la acumulación de tickets. No puedo responder otras consultas aquí.</p>
          <Button variant="link" onClick={() => { setText(QUESTION); setError(false); document.getElementById("pregunta")?.focus(); }}>Revisar los tickets</Button>
        </div>}
        <div className="flex items-center justify-between gap-2">
          <span className="pl-2 text-xs text-muted-foreground">Ingeniería · Datos simulados</span>
          <Btn type="submit" disabled={!text.trim()}><Send className="h-4 w-4" /> Enviar</Btn>
        </div>
      </form>
      {reviewResults && <Button variant="link" className="mt-4" onClick={reviewResults}>Revisar resultados</Button>}
    </div>
  );
}

/* 2 · Investigación */
const STEPS = [
  { label: "Consultando tickets de Jira", icon: Ticket },
  { label: "Relacionando cambios en GitHub", icon: GitBranch },
  { label: "Revisando despliegues en Jenkins", icon: Rocket },
  { label: "Analizando conversaciones de Slack", icon: MessageSquare },
  { label: "Integrando hallazgos", icon: Sparkles },
];
export function Stage2({ go, st, set }: StageProps) {
  const [done, setDone] = useState(st.analysisDone ? STEPS.length : 1);
  useEffect(() => {
    if (st.analysisDone) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setDone(STEPS.length); set({ analysisDone: true }); return; }
    const t = setInterval(() => setDone((d) => {
      const n = Math.min(STEPS.length, d + 1);
      if (n === STEPS.length) { clearInterval(t); set({ analysisDone: true }); }
      return n;
    }), 750);
    return () => clearInterval(t);
  }, [st.analysisDone, set]);
  const finished = done >= STEPS.length;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <ThreadTop question={st.question} />
      <BotMsg><p>Voy a analizar la situación en el contexto de tu equipo. Reviso las fuentes simuladas de esta demostración y te cuento lo que encuentre.</p></BotMsg>
      <Panel className="ml-[52px]">
        <ol className="space-y-3" aria-live="polite">
          {STEPS.map((s, i) => {
            const state = i < done ? "done" : i === done ? "run" : "wait";
            return (
              <li key={s.label} className="flex items-center gap-3 text-[16px]">
                {state === "done" ? <CheckCircle2 className="h-5 w-5 text-leaf" /> : state === "run" ? <Loader2 className="h-5 w-5 animate-spin text-cta" /> : <Circle className="h-5 w-5 text-muted-foreground/50" />}
                <s.icon className="h-4 w-4 text-muted-foreground" />
                <span className={state === "wait" ? "text-muted-foreground" : "text-foreground"}>{s.label}</span>
                <span className="ml-auto text-xs text-muted-foreground">{state === "done" ? "Listo" : state === "run" ? "En curso" : "Pendiente"}</span>
              </li>
            );
          })}
        </ol>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-soft"><div className="h-full rounded-full bg-leaf transition-all duration-700" style={{ width: `${(done / STEPS.length) * 100}%` }} /></div>
        <p role="status" className="mt-3 text-sm font-semibold text-deep">{finished ? "Investigación completada. El diagnóstico está listo." : "Investigación en curso…"}</p>
        <p className="mt-3 text-xs text-muted-foreground">Demostración: las fuentes son simuladas; no se consulta ningún sistema real.</p>
      </Panel>
      <div className="ml-[52px]"><Btn disabled={!finished} onClick={() => go(3)}>Continuar a diagnóstico <ArrowRight className="h-4 w-4" /></Btn></div>
    </div>
  );
}

/* 3 · Diagnóstico */
export function Stage3({ go, st }: StageProps) {
  const t = weekTotals();
  const max = Math.max(...WEEKS.map((w) => w.recibidos));
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <ThreadTop question={st.question} />
      <BotMsg><p>Esto es lo que veo en las últimas cuatro semanas: entran más tickets de los que se cierran, y la brecha crece cada semana.</p></BotMsg>
      <div className="ml-[52px] grid gap-4 sm:grid-cols-3">
        <Kpi label="Tickets recibidos" value={String(t.recibidos)} hint="Últimas 4 semanas" />
        <Kpi label="Tickets resueltos" value={String(t.resueltos)} hint="Últimas 4 semanas" tone="leaf" />
        <Kpi label="Aumento neto" value={`+${t.neto}`} hint="Incremento en 28 días" tone="amanita" />
      </div>
      <div className="ml-[52px] grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-display text-lg font-bold text-deep">Recibidos vs. resueltos por semana</h3>
            <div className="flex gap-3 text-xs"><span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-deep" />Recibidos</span><span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-cta/45" />Resueltos</span></div></div>
          <div className="mt-6 flex h-52 items-end justify-around gap-2 sm:gap-4" role="img" aria-label="Gráfico de barras semanal">
            {WEEKS.map((w) => (
              <div key={w.week} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                <div className="flex h-44 w-full items-end justify-center gap-1.5">
                  {[{ v: w.recibidos, c: "bg-deep" }, { v: w.resueltos, c: "bg-cta/45" }].map((b, i) => (
                    <div key={i} className="flex w-4 flex-col items-center justify-end sm:w-8">
                      <span className="text-xs font-semibold">{b.v}</span>
                      <div className={`w-full rounded-t-md ${b.c}`} style={{ height: `${(b.v / max) * 150}px` }} />
                    </div>
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">{w.week}</span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel className="border-leaf/40 bg-linear-to-br from-soft to-card">
          <p className="flex items-center gap-2 text-sm font-semibold text-leaf"><Sparkles className="h-4 w-4" /> Encontré algo más que explica la acumulación</p>
          <p className="mt-3 font-display text-5xl font-bold text-deep">≈65%</p>
          <p className="mt-1 text-[16px]">del tiempo de ciclo de un ticket se va <b>esperando validación</b>.</p>
          <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-muted"><div className="bg-bolete" style={{ width: "65%" }} /></div>
          <div className="mt-2"><Hyp /></div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Btn onClick={() => go(4)}>Ver análisis detallado</Btn>
            <Btn variant="ghost" onClick={() => go(4)}>Explorar flujo</Btn>
            <Btn variant="ghost" onClick={() => go(5)}>Evaluar posibles soluciones</Btn>
          </div>
        </Panel>
      </div>
    </div>
  );
}

/* 4 · Evidencia */
const SEG = ["bg-cordy/70", "bg-cta/70", "bg-bolete", "bg-deep/70"];
export function Stage4({ go, st }: StageProps) {
  const total = cycleTotal();
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <ThreadTop question={st.question} />
      <BotMsg><p>Revisé cómo avanza un ticket típico. El tiempo no se pierde en el análisis: se acumula mientras espera validación, y esa validación depende de pocas personas.</p></BotMsg>
      <div className="ml-[52px] grid gap-4 lg:grid-cols-2">
        <Panel>
          <h3 className="font-display text-lg font-bold text-deep">Tiempo de ciclo promedio · {total} h</h3>
          <div className="mt-5 flex h-10 overflow-hidden rounded-xl" role="img" aria-label="Distribución del tiempo de ciclo">
            {CYCLE.map((c, i) => <div key={c.fase} className={`${SEG[i]} grid place-items-center text-xs font-bold text-primary-foreground`} style={{ width: `${(c.horas / total) * 100}%` }}>{c.horas}h</div>)}
          </div>
          <ul className="mt-5 grid grid-cols-2 gap-3">
            {CYCLE.map((c, i) => (
              <li key={c.fase} className={`rounded-xl border p-3 ${c.fase === "Validación" ? "border-bolete bg-bolete/10" : ""}`}>
                <span className={`mb-1 block h-1.5 w-8 rounded-full ${SEG[i]}`} />
                <p className="text-sm text-muted-foreground">{c.fase}</p><p className="font-display text-2xl font-bold">{c.horas} h</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[15px]">Validación: <b>38 de {total} h</b> ({(validationShare() * 100).toFixed(1)}%, ≈65%).</p>
        </Panel>
        <Panel>
          <h3 className="font-display text-lg font-bold text-deep">¿Quién valida? Distribución por responsable</h3>
          <ul className="mt-5 space-y-3">
            {OWNERS.map((o, i) => (
              <li key={o.name} className="grid grid-cols-[110px_1fr_44px] items-center gap-3">
                <span className="text-[15px]">{o.name}</span>
                <div className="h-3 overflow-hidden rounded-full bg-muted"><div className={`h-full rounded-full ${i < 2 ? "bg-bolete" : "bg-cta/50"}`} style={{ width: `${o.pct}%` }} /></div>
                <span className="text-right text-sm font-semibold">{o.pct}%</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-xl bg-bolete/10 p-3 text-[15px]"><Users className="mr-1 inline h-4 w-4" /> Las dos primeras personas concentran el <b>65%</b> de las validaciones.</p>
        </Panel>
      </div>
      <Panel className="ml-[52px]">
        <div className="flex items-center gap-2"><h3 className="font-display text-lg font-bold text-deep">Causas probables</h3><Hyp /></div>
        <ul className="mt-3 grid gap-3 md:grid-cols-3">
          {["Tickets de distinta criticidad pasan por la misma validación.", "Dependencia de pocos revisores disponibles.", "No hay regla de escalamiento cuando la espera se alarga."].map((c) => (
            <li key={c} className="flex gap-2 rounded-xl border p-3 text-[15px]"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-bolete" />{c}</li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">Son hipótesis construidas sobre datos ficticios; indican dónde mirar, no demuestran causalidad.</p>
        <div className="mt-4"><Btn onClick={() => go(5)}>Explorar soluciones y su impacto <ArrowRight className="h-4 w-4" /></Btn></div>
      </Panel>
    </div>
  );
}

/* 5 · Escenarios */
const LINE = { actual: "stroke-amanita", criticidad: "stroke-leaf", redistribuir: "stroke-cordy" } as const;
const DOT = { actual: "bg-amanita", criticidad: "bg-leaf", redistribuir: "bg-cordy" } as const;
const NOTES: Record<ScenarioId, string> = {
  actual: "Sin cambios, la brecha semanal sigue igual.",
  criticidad: "Ataca la causa principal (validación igual para todo) con bajo riesgo si se prueba en un piloto acotado.",
  redistribuir: "Mayor resultado en el modelo, pero exige mover personas y prioridades: más esfuerzo y riesgo para el equipo. Por eso no es la primera opción.",
};
export function Stage5({ go, st, set }: StageProps) {
  const W = 520, H = 220, maxY = 120;
  const x = (w: number) => 40 + (w / 4) * (W - 70);
  const y = (v: number) => H - 30 - (v / maxY) * (H - 50);
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <ThreadTop question={st.question} />
      <BotMsg><p>Aunque no me pediste una simulación, preparé tres escenarios para reducir la acumulación. Pensé que podían ayudarte a decidir; tú eliges si alguno vale la pena.</p></BotMsg>
      <div role="radiogroup" aria-label="Escenarios" className="ml-[52px] grid gap-4 md:grid-cols-3">
        {SCENARIOS.map((s) => {
          const on = st.scenario === s.id;
          const end = projectAccumulation(s.closes).at(-1) ?? 0;
          return (
            <button key={s.id} type="button" role="radio" aria-checked={on} onClick={() => set({ scenario: s.id })}
              className={`relative rounded-2xl border-2 bg-card p-5 text-left transition-all hover:-translate-y-0.5 ${on ? "border-leaf shadow-md" : "border-border"}`}>
              {s.recommended && <span className="absolute -top-3 left-4 rounded-full bg-leaf px-3 py-0.5 text-xs font-bold text-primary-foreground">Recomendado</span>}
              <p className="flex items-center gap-2 font-display text-lg font-bold text-deep"><i className={`h-3 w-3 rounded-full ${DOT[s.id]}`} />{s.title}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div><p className="text-xs text-muted-foreground">Acumulación modelada (4 sem.)</p><p className="font-display text-3xl font-bold">{end}</p></div>
                <div><p className="text-xs text-muted-foreground">Tiempo de ciclo</p><p className="font-display text-3xl font-bold">{s.cycle} h</p></div>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{NOTES[s.id]}</p>
            </button>
          );
        })}
      </div>
      <Panel className="ml-[52px]">
        <h3 className="font-display text-lg font-bold text-deep">Acumulación relativa modelada desde la referencia de {BASELINE_NET}</h3>
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full max-w-2xl" role="img" aria-label="Proyección de los tres escenarios">
          {[0, 40, 80, 120].map((v) => <g key={v}><line x1={40} x2={W - 30} y1={y(v)} y2={y(v)} className="stroke-border" /><text x={10} y={y(v) + 4} className="fill-muted-foreground text-[10px]">{v}</text></g>)}
          {[0, 1, 2, 3, 4].map((w) => <text key={w} x={x(w) - 12} y={H - 8} className="fill-muted-foreground text-[10px]">{w === 0 ? "Hoy" : `Sem ${w}`}</text>)}
          {SCENARIOS.map((s) => {
            const pts = projectAccumulation(s.closes);
            return <g key={s.id} opacity={st.scenario === s.id ? 1 : 0.45}>
              <polyline fill="none" strokeWidth={st.scenario === s.id ? 3.5 : 2} className={LINE[s.id]} points={pts.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />
              <text x={x(4) + 6} y={y(pts[4] ?? 0) + 4} className="fill-foreground text-[11px] font-bold">{pts[4]}</text>
            </g>;
          })}
        </svg>
        <p className="mt-2 text-sm text-muted-foreground">Supuestos: el punto de partida es el incremento neto de +{BASELINE_NET} en 28 días (no el backlog total); entran {WEEKLY_INTAKE} tickets por semana y se cierran 19, 31 o 35 según el escenario. Es un modelo ilustrativo, no una predicción.</p>
        <div className="mt-4"><Btn onClick={() => go(6)}>Preparar plan de implementación <ArrowRight className="h-4 w-4" /></Btn></div>
      </Panel>
    </div>
  );
}

/* 6 · Plan y aprobación */
const AGENTS = [
  { name: "Cordy", area: "Ingeniería", img: cordy.url, tone: "text-cordy", task: "Define criterios de criticidad y guías de validación." },
  { name: "Bolete", area: "Operaciones", img: bolete.url, tone: "text-bolete", task: "Asigna validadores principales y alternativos, y reglas de SLA." },
  { name: "Amanita", area: "Seguridad", img: amanita.url, tone: "text-amanita", task: "Verifica que no se omitan controles de seguridad ni aprobaciones críticas." },
];
const TIMELINE = ["Diagnóstico completado", "Aprobación", "Preparación", "Piloto (2 semanas)", "Evaluación"];
export function Stage6({ go, st, set }: StageProps) {
  const [details, setDetails] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [ack, setAck] = useState(false);
  const current = st.approved ? 3 : 1;
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <ThreadTop question={st.question} />
      <BotMsg><p>Propongo empezar por un <b>piloto de validación por criticidad de 2 semanas</b>. Nada se activa sin tu aprobación.</p></BotMsg>
      <div className="ml-[52px] grid gap-4 md:grid-cols-3">
        {AGENTS.map((a) => (
          <Panel key={a.name}>
            <div className="flex items-center gap-3"><img src={a.img} alt="" className="h-14 w-14 object-contain" /><div><p className={`font-display text-lg font-bold ${a.tone}`}>{a.name}</p><p className="text-xs text-muted-foreground">{a.area}</p></div></div>
            <p className="mt-3 text-[15px]">{a.task}</p>
          </Panel>
        ))}
      </div>
      <Panel className="ml-[52px]">
        <ol className="flex flex-wrap items-center gap-2">
          {TIMELINE.map((t, i) => (
            <li key={t} className="flex items-center gap-2">
              <span className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${i < current ? "bg-leaf text-primary-foreground" : i === current ? "border-2 border-leaf text-deep" : "bg-muted text-muted-foreground"}`}>
                {i < current ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-4 w-4" />}{t}</span>
              {i < TIMELINE.length - 1 && <ArrowRight className="h-4 w-4 text-muted-foreground" />}
            </li>
          ))}
        </ol>
        <div className="mt-5 rounded-xl border border-amanita/30 bg-amanita/5 p-4 text-[15px]">
          <p className="flex items-center gap-2 font-semibold text-amanita"><ShieldCheck className="h-4 w-4" /> Alcance</p>
          <p className="mt-1">Solo tickets de <b>bajo riesgo</b>. Quedan fuera los cambios críticos y todo lo relacionado con seguridad, que siguen su validación habitual.</p>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Btn variant="ghost" onClick={() => setDetails(true)}><FileSearch className="h-4 w-4" /> Revisar detalles</Btn>
          {st.approved
            ? <Btn onClick={() => go(7)}>Piloto aprobado · ver seguimiento <ArrowRight className="h-4 w-4" /></Btn>
            : <Btn onClick={() => { setAck(false); setConfirm(true); }}>Aprobar e iniciar piloto</Btn>}
        </div>
      </Panel>

      <Dialog open={details} onOpenChange={setDetails}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Detalles del piloto</DialogTitle><DialogDescription>Permisos, riesgos y responsables (simulado).</DialogDescription></DialogHeader>
          <div className="space-y-3 text-sm">
            <p><b>Permisos:</b> solo lectura de tickets y reasignación dentro del grupo elegible. Sin escritura en Jira real.</p>
            <p><b>Riesgos:</b> que un ticket mal clasificado salte un control. Mitigación: Amanita revisa cada clasificación y cualquier duda vuelve a validación completa.</p>
            <p><b>Responsables:</b> Cordy (criterios), Bolete (asignación y SLA), Amanita (controles), y la persona responsable de TI aprueba.</p>
            <p><b>Duración:</b> 2 semanas, con evaluación al cierre.</p>
          </div>
          <DialogFooter><Btn onClick={() => setDetails(false)}>Entendido</Btn></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Confirmar aprobación</DialogTitle><DialogDescription>Vas a aprobar el piloto de validación por criticidad. Es una aprobación simulada: no se modifica ningún sistema real.</DialogDescription></DialogHeader>
          <label className="flex items-start gap-3 rounded-xl border p-3 text-sm">
            <Checkbox checked={ack} onCheckedChange={(v) => setAck(v === true)} aria-label="Comprendo que es una simulación" />
            <span>Comprendo que es una simulación</span>
          </label>
          <DialogFooter className="gap-2">
            <Btn variant="ghost" onClick={() => setConfirm(false)}>Cancelar</Btn>
            <Btn disabled={!ack} onClick={() => { set({ approved: true }); setConfirm(false); toast.success("Piloto aprobado (simulación)"); go(7); }}>Confirmar y comenzar</Btn>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function NeedsApproval({ go }: { go: (n: number) => void }) {
  return (
    <Panel className="mx-auto max-w-xl text-center">
      <ShieldCheck className="mx-auto h-10 w-10 text-amanita" />
      <p className="mt-3 font-display text-xl font-bold text-deep">El piloto todavía no está aprobado</p>
      <p className="mt-1 text-muted-foreground">Esta etapa se abre después de tu aprobación.</p>
      <div className="mt-4"><Btn onClick={() => go(6)}>Ir a plan y aprobación</Btn></div>
    </Panel>
  );
}

/* 7 · Ejecución */
export function Stage7({ go, st, demo }: StageProps) {
  if (!canViewStage(7, st.approved, demo)) return <NeedsApproval go={go} />;
  const p = PILOT;
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <ThreadTop question={st.question} />
      <UserMsg>Aprobado. Iniciemos el piloto.</UserMsg>
      <BotMsg><p>El piloto está en marcha. Te dejo el estado al cierre de la <b>semana 1 de 2</b> (contexto simulado).</p></BotMsg>
      <div className="ml-[52px] grid gap-4 lg:grid-cols-[1fr_1.3fr]">
        <Panel>
          <h3 className="font-display text-lg font-bold text-deep">Avance de los agentes</h3>
          <ul className="mt-4 space-y-4">
            {AGENTS.map((a, i) => { const v = [80, 67, 100][i] ?? 0; const c = ["bg-cordy", "bg-bolete", "bg-amanita"][i]; return (
              <li key={a.name} className="flex items-center gap-3"><img src={a.img} alt="" className="h-9 w-9 object-contain" />
                <div className="flex-1"><div className="flex justify-between text-sm"><span className="font-semibold">{a.name}</span><span>{v}%</span></div>
                  <div className="mt-1 h-2 rounded-full bg-muted"><div className={`h-full rounded-full ${c}`} style={{ width: `${v}%` }} /></div></div></li>
            ); })}
          </ul>
          <h4 className="mt-6 text-sm font-semibold text-muted-foreground">Actividad (simulada)</h4>
          <ul className="mt-2 space-y-2 text-[15px]">
            {["Se preparó el flujo de validación por criticidad.", "Se reasignaron 12 tickets elegibles.", "Se revisaron los controles obligatorios."].map((t) => <li key={t} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />{t}</li>)}
          </ul>
        </Panel>
        <Panel>
          <h3 className="font-display text-lg font-bold text-deep">Grupo piloto (tickets de bajo riesgo)</h3>
          {[{ label: "Tickets pendientes del grupo", u: "", d: p.pendientes }, { label: "Tiempo de validación", u: " h", d: p.validacionH }].map((m) => (
            <div key={m.label} className="mt-4">
              <p className="text-sm text-muted-foreground">{m.label}</p>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-muted p-3"><p className="text-xs text-muted-foreground">Inicio</p><p className="font-display text-2xl font-bold">{m.d.base}{m.u}</p></div>
                <div className="rounded-xl bg-soft p-3"><p className="text-xs text-muted-foreground">Fin semana 1</p><p className="font-display text-2xl font-bold text-leaf">{m.d.semana1}{m.u}</p></div>
                <div className="rounded-xl border border-dashed p-3"><p className="text-xs text-muted-foreground">Previsión semana 2</p><p className="font-display text-2xl font-bold text-muted-foreground">{m.d.previstoSemana2}{m.u}</p></div>
              </div>
            </div>
          ))}
          <p className="mt-4 text-xs text-muted-foreground">Estas cifras son de la muestra piloto. La proyección global de escenarios (112 / 64 / 48) es un modelo distinto y no se compara aquí.</p>
          <div className="mt-4"><Btn onClick={() => { toast("Simulación: avanzamos dos semanas. No ha pasado tiempo real."); go(8); }}>Ver resultados del piloto <ArrowRight className="h-4 w-4" /></Btn></div>
        </Panel>
      </div>
    </div>
  );
}

/* 8 · Resultado */
const PHASES = [
  { t: "Fase 1 · Semanas 1–2", d: "Repetir el piloto con un segundo grupo de bajo riesgo para comparar." },
  { t: "Fase 2 · Semanas 3–6", d: "Incluir tickets de riesgo medio con revisión de Amanita en cada caso." },
  { t: "Fase 3 · Semana 7 en adelante", d: "Extender al equipo solo si los reabiertos y los controles se mantienen estables." },
];
export function Stage8({ go, st, demo, newConversation }: StageProps) {
  const [plan, setPlan] = useState(false);
  if (!canViewStage(8, st.approved, demo)) return <NeedsApproval go={go} />;
  const p = PILOT;
  const rows = [
    { label: "Tickets pendientes", a: p.pendientes.base, b: p.pendientes.final, u: "", good: "down" },
    { label: "Mediana de validación", a: p.validacionH.base, b: p.validacionH.final, u: " h", good: "down" },
    { label: "Tickets cerrados (2 semanas)", a: p.cerrados.antes, b: p.cerrados.durante, u: "", good: "up" },
    { label: "Tickets reabiertos", a: p.reabiertos.antes, b: p.reabiertos.durante, u: "", good: "same" },
  ];
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <ThreadTop question={st.question} />
      <BotMsg><p>Terminaron las dos semanas del piloto (simulado). En el grupo intervenido las esperas se acortaron sin quitar controles.</p></BotMsg>
      <div className="ml-[52px] flex items-center gap-3 rounded-2xl border border-leaf/40 bg-linear-to-r from-soft to-card p-4">
        <Flag className="h-7 w-7 text-leaf" />
        <div><p className="font-display text-xl font-bold text-deep">Problema parcialmente resuelto</p><p className="text-sm text-muted-foreground">Hito: piloto completado · cohortes de bajo riesgo comparadas antes y durante</p></div>
      </div>
      <div className="ml-[52px] grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map((r) => {
          const c = pctChange(r.a, r.b);
          return <Kpi key={r.label} label={r.label} value={`${r.a}${r.u} → ${r.b}${r.u}`} hint={c === 0 ? "Sin cambio" : `${c > 0 ? "+" : ""}${c}%`} tone={r.good === "same" ? "deep" : "leaf"} small />;
        })}
      </div>
      <div className="ml-[52px] grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <Panel>
          <div className="flex items-center justify-between"><h3 className="font-display text-lg font-bold text-deep">Mismo grupo: antes vs. durante</h3>
            <div className="flex gap-3 text-xs"><span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-muted-foreground/40" />Antes</span><span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-leaf" />Durante</span></div></div>
          <ul className="mt-4 space-y-4">
            {rows.map((r) => { const m = Math.max(r.a, r.b); return (
              <li key={r.label}><p className="text-sm">{r.label}</p>
                <div className="mt-1 space-y-1">
                  <div className="flex items-center gap-2"><div className="h-3 rounded-full bg-muted-foreground/40" style={{ width: `${(r.a / m) * 80}%` }} /><span className="text-xs">{r.a}{r.u}</span></div>
                  <div className="flex items-center gap-2"><div className="h-3 rounded-full bg-leaf" style={{ width: `${(r.b / m) * 80}%` }} /><span className="text-xs font-semibold">{r.b}{r.u}</span></div>
                </div></li>); })}
          </ul>
        </Panel>
        <Panel>
          <h3 className="font-display text-lg font-bold text-deep">Aprendizaje</h3>
          <p className="mt-2 text-[15px]">Separar la validación por criticidad acortó las esperas sin eliminar controles. El problema está resuelto en parte y ahora hay base para iterar.</p>
          <p className="mt-3 rounded-xl bg-warn/20 p-3 text-sm">Es una demostración con datos ficticios. Una mejora en un grupo pequeño no demuestra por sí sola la causa completa.</p>
          <h4 className="mt-4 font-semibold text-deep">Recomendación: ampliación gradual y monitoreada</h4>
          <p className="text-sm text-muted-foreground">No extender a todo el equipo de inmediato.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Btn onClick={() => setPlan(true)}>Ver plan de escalamiento</Btn>
            <Btn variant="ghost" onClick={newConversation}>Nueva conversación</Btn>
            <Button asChild variant="ghost"><Link to="/" search={{ pantalla: 8 }}>Ver Radiografía</Link></Button>
            <Btn variant="ghost" onClick={() => go(7)}>Revisar resultados</Btn>
          </div>
        </Panel>
      </div>
      <Dialog open={plan} onOpenChange={setPlan}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Plan de escalamiento gradual</DialogTitle><DialogDescription>Cada fase requiere aprobación humana y revisión de resultados.</DialogDescription></DialogHeader>
          <ol className="space-y-3">{PHASES.map((f) => <li key={f.t} className="rounded-xl border p-3"><p className="font-semibold text-deep">{f.t}</p><p className="text-sm">{f.d}</p></li>)}</ol>
          <DialogFooter><Btn onClick={() => setPlan(false)}>Cerrar</Btn></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
