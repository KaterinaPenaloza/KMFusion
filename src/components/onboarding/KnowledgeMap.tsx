import { useState } from "react";
import { ArrowLeft, ArrowRight, Brain, ChevronLeft, CircleDashed, FileSearch, Link2, Lock, ShieldCheck, Sparkles } from "lucide-react";
import cordy from "@/assets/brand/cordy.png.asset.json";
import { Button } from "@/components/ui/button";
import { permissionSummary, SCOPES } from "@/lib/permissions";
import { TOOL_KEYS, type ConnectionKey } from "@/lib/tool-connections";
import { firstName } from "@/lib/interview";
import { priorityLabel } from "@/lib/engineering-profile";
import { useOnboarding } from "./state";
import { TOOLS } from "./sources";
import { OnboardingFrame } from "./OnboardingFrame";

const GAP: Record<ConnectionKey, string> = {
  github: "Cambios de código sin ubicar en el tiempo.",
  jenkins: "Despliegues sin fecha ni resultado.",
  jira: "Incidentes y solicitudes fuera de vista.",
  slack: "Falta el contexto de conversaciones.",
  drive: "Documentación sin contrastar.",
};
/** Posición de cada nodo en % del lienzo (viewBox 1000×690). Profundidad = plano visual. */
const NODES: Record<ConnectionKey, { x: number; y: number; depth: 0 | 1 | 2; delay: string }> = {
  github: { x: 50, y: 13, depth: 2, delay: "0s" },
  jira: { x: 17, y: 42, depth: 1, delay: "-1.5s" },
  jenkins: { x: 83, y: 42, depth: 1, delay: "-3s" },
  slack: { x: 25, y: 85, depth: 0, delay: "-4.5s" },
  drive: { x: 75, y: 85, depth: 0, delay: "-2.2s" },
};
const VB = { w: 1000, h: 690 };
const CX = 500, CY = 345;
const DEPTH = ["scale-[0.95] shadow-md", "scale-100 shadow-lg", "scale-[1.04] shadow-xl"];

/** Curva Bézier cuadrática del centro al nodo, con un arco suave perpendicular. */
function curve(t: ConnectionKey) {
  const n = NODES[t];
  const x = n.x * VB.w / 100, y = n.y * VB.h / 100;
  const mx = (CX + x) / 2, my = (CY + y) / 2;
  const dx = x - CX, dy = y - CY;
  return `M ${CX} ${CY} Q ${mx - dy * 0.22} ${my + dx * 0.22} ${x} ${y}`;
}

const amb = (n: number) => `${n} ${n === 1 ? "ámbito" : "ámbitos"}`;

type State = "authorized" | "connected" | "off";
const STATE_LABEL: Record<State, string> = { authorized: "Autorizada", connected: "Conectada · sin permiso", off: "Sin conexión" };

export function KnowledgeMap({ compact = false }: { compact?: boolean }) {
  const { connected, permissions, interview, engineering, go } = useOnboarding();
  const [selected, setSelected] = useState<ConnectionKey | null>(null);
  const [hot, setHot] = useState<ConnectionKey | null>(null);
  const sum = permissionSummary(permissions, connected);
  const stateOf = (t: ConnectionKey): State => sum.authorizedSources.includes(t) ? "authorized" : connected[t] === "done" ? "connected" : "off";
  const scopesOf = (t: ConnectionKey) => SCOPES.filter((s) => s.tool === t && sum.authorized.includes(s.key));
  const missing = TOOL_KEYS.filter((t) => stateOf(t) !== "authorized");
  const focus = hot ?? selected;

  const nodeLabel = (t: ConnectionKey) => {
    const s = stateOf(t);
    return `${TOOLS[t].name}: ${STATE_LABEL[s]}${s === "authorized" ? `, ${amb(scopesOf(t).length)}` : ""}. Ver detalle`;
  };
  const statusLine = (t: ConnectionKey) => {
    const s = stateOf(t);
    return <span className={`flex items-center gap-1 text-[12.5px] font-semibold ${s === "authorized" ? "text-cta" : s === "connected" ? "text-foreground" : "text-muted-foreground"}`}>
      {s === "authorized" ? <ShieldCheck className="h-3.5 w-3.5" /> : s === "connected" ? <Lock className="h-3.5 w-3.5" /> : <CircleDashed className="h-3.5 w-3.5" />}
      {s === "authorized" ? `${amb(scopesOf(t).length)} · autorizada` : STATE_LABEL[s]}
    </span>;
  };
  const nodeProps = (t: ConnectionKey) => ({
    type: "button" as const,
    "aria-label": nodeLabel(t),
    "aria-pressed": selected === t,
    onClick: () => setSelected(t),
    onMouseEnter: () => setHot(t), onMouseLeave: () => setHot(null),
    onFocus: () => setHot(t), onBlur: () => setHot(null),
    "data-state": stateOf(t),
  });
  const nodeSkin = (t: ConnectionKey) => {
    const s = stateOf(t);
    return `${s === "authorized" ? "border-cta/60 bg-card" : s === "connected" ? "border-dashed border-warn bg-card/90" : "border-dashed border-border bg-muted/70"} ${selected === t ? "ring-4 ring-cta/40" : ""}`;
  };

  const detail = selected && <DetailPanel tool={selected} state={stateOf(selected)} scopes={scopesOf(selected)} authorized={sum.authorized} onBack={() => setSelected(null)} go={go} />;

  return (
    <OnboardingFrame
      step={6} compact={compact} crumb="Mapa de conocimiento" tag="Datos simulados · solo lectura" title="Mapa del conocimiento empresarial"
      intro={<>{interview.name.trim() ? `${firstName(interview)}, esta` : "Esta"} es la constelación que Mycelium preparó con lo que autorizaste. Selecciona una fuente para ver su detalle.</>}
      footer={<>
        <p id="map-requirement" aria-live="polite" className="max-w-[520px] text-[14px] leading-snug text-muted-foreground">{sum.canContinue ? `El análisis usará solo ${sum.authorized.length} ámbitos autorizados de ${sum.authorizedSources.length} ${sum.authorizedSources.length === 1 ? "fuente" : "fuentes"}.` : "No hay ámbitos autorizados: confirma permisos en el paso 5 para poder analizar."}</p>
        <div className={`flex gap-3 ${compact ? "flex-col" : ""}`}>
          <Button variant="outline" onClick={() => go(5)} className="h-[52px] px-6 text-[16px] hover:bg-soft"><ArrowLeft /> Editar permisos</Button>
          <Button disabled={!sum.canContinue} aria-describedby="map-requirement" onClick={() => go(7)} className="h-[52px] px-6 text-[16px] hover:bg-cta">Analizar la información autorizada <ArrowRight /></Button>
        </div>
      </>}
    >
      <div className={`grid h-full gap-6 ${compact ? "grid-cols-1" : "grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"}`}>
        <section aria-label="Mapa de fuentes" className="flex min-h-0 flex-col">
          <ul className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-muted-foreground" aria-label="Leyenda">
            <li className="flex items-center gap-1.5"><span className="h-1 w-6 rounded bg-cta" /><ShieldCheck className="h-3.5 w-3.5 text-cta" /> Autorizada</li>
            <li className="flex items-center gap-1.5"><span className="w-6 border-t-2 border-dashed border-warn" /><Lock className="h-3.5 w-3.5" /> Conectada sin permiso</li>
            <li className="flex items-center gap-1.5"><span className="w-6 border-t-2 border-dashed border-border" /><CircleDashed className="h-3.5 w-3.5" /> Sin conexión</li>
          </ul>
          {compact ? (
            <div className="space-y-3">
              <div className="relative overflow-hidden rounded-2xl bg-deep px-4 py-4 text-primary-foreground shadow-lg">
                <span aria-hidden className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-cta/40 blur-2xl" />
                <div className="relative flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-foreground/15"><Brain className="h-6 w-6" /></span><div><p className="font-bold">Memoria de Ingeniería</p><p className="text-[13px] opacity-80">{sum.authorized.length} ámbitos · {sum.authorizedSources.length} de 5 fuentes</p></div></div>
              </div>
              {!sum.canContinue && <EmptyState go={go} />}
              {TOOL_KEYS.map((t, i) => <button key={t} {...nodeProps(t)} style={{ animationDelay: `${i * 60}ms` }} className={`km-in flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left shadow-sm outline-hidden focus-visible:ring-4 focus-visible:ring-cta/50 ${nodeSkin(t)}`}>
                <img src={TOOLS[t].logo} alt="" className={`h-10 w-10 shrink-0 object-contain ${stateOf(t) === "off" ? "grayscale" : ""}`} />
                <span className="min-w-0 flex-1"><span className="block text-[16px] font-bold text-deep">{TOOLS[t].name}</span>{statusLine(t)}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </button>)}
              {detail && <div className="km-in rounded-2xl border bg-card p-4">{detail}</div>}
            </div>
          ) : (
            <div className="relative min-h-0 flex-1">
              <div className="relative mx-auto aspect-[1000/690] h-full max-h-full max-w-full overflow-hidden rounded-3xl border bg-linear-to-br from-soft/70 via-background to-soft/40 shadow-inner" data-testid="constellation">
                {/* círculos concéntricos de fondo */}
                {[78, 56, 36].map((d, i) => <span key={d} aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cta/15" style={{ width: `${d}%`, aspectRatio: "1", background: i === 2 ? "radial-gradient(circle, color-mix(in oklab, var(--cta) 10%, transparent), transparent 70%)" : undefined }} />)}
                <svg aria-hidden viewBox={`0 0 ${VB.w} ${VB.h}`} className="absolute inset-0 h-full w-full">
                  <defs><filter id="km-glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" /></filter></defs>
                  {TOOL_KEYS.map((t) => {
                    const s = stateOf(t); const d = curve(t);
                    const dim = focus && focus !== t;
                    return <g key={t} data-link={t} style={{ opacity: dim ? 0.2 : 1, transition: "opacity .25s" }}>
                      {s === "authorized" && <path d={d} fill="none" strokeWidth={10} className="stroke-cta/30" filter="url(#km-glow)" />}
                      <path d={d} fill="none" strokeLinecap="round" strokeWidth={s === "authorized" ? (focus === t ? 5 : 3.5) : 2} strokeDasharray={s === "authorized" ? undefined : s === "connected" ? "8 8" : "3 9"} className={s === "authorized" ? "stroke-cta" : s === "connected" ? "stroke-warn" : "stroke-border"} />
                      {s === "authorized" && <path d={d} fill="none" strokeLinecap="round" strokeWidth={3.5} className="km-flow stroke-primary-foreground/80" />}
                    </g>;
                  })}
                </svg>
                {/* hub elevado */}
                <div aria-hidden className="km-halo absolute left-1/2 top-1/2 h-[42%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cta/20 blur-2xl" style={{ aspectRatio: "1" }} />
                <div className="km-breathe absolute left-1/2 top-1/2 flex h-[30%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-radial-[at_35%_30%] from-cta to-deep text-center text-primary-foreground shadow-[0_24px_48px_-16px_var(--deep),0_0_0_10px_color-mix(in_oklab,var(--card)_70%,transparent),0_0_0_11px_color-mix(in_oklab,var(--cta)_25%,transparent)]" style={{ aspectRatio: "1" }} role="img" aria-label={`Memoria de Ingeniería: ${sum.authorized.length} ámbitos autorizados`}>
                  <Brain className="h-7 w-7" /><p className="mt-1 px-3 text-[14px] font-bold leading-tight">Memoria de Ingeniería</p><p className="mt-0.5 text-[12px] opacity-85">{sum.authorized.length} ámbitos</p>
                </div>
                {TOOL_KEYS.map((t, i) => {
                  const n = NODES[t]; const s = stateOf(t);
                  const dim = focus && focus !== t;
                  return <div key={t} className="km-in absolute w-[27%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${n.x}%`, top: `${n.y}%`, animationDelay: `${120 + i * 80}ms`, zIndex: focus === t ? 20 : 10 + n.depth }}>
                    <div className={s === "authorized" ? "km-float" : ""} style={{ animationDelay: n.delay }}>
                      <button {...nodeProps(t)} className={`group relative flex w-full items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-left outline-hidden transition duration-300 hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-cta/60 motion-reduce:transition-none ${DEPTH[n.depth]} ${nodeSkin(t)}`} style={{ filter: dim ? "saturate(0.25) brightness(0.97)" : undefined }}>
                        <img src={TOOLS[t].logo} alt="" className={`h-10 w-10 shrink-0 rounded-lg bg-card object-contain p-1 ${s === "off" ? "grayscale" : ""}`} />
                        <span className="min-w-0"><span className="block truncate text-[16px] font-bold text-deep">{TOOLS[t].name}</span>{statusLine(t)}</span>
                        <span role="tooltip" className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-deep px-2.5 py-1 text-[12px] font-semibold text-primary-foreground shadow-md group-hover:block group-focus-visible:block">{TOOLS[t].name} · {s === "authorized" ? amb(scopesOf(t).length) : STATE_LABEL[s]}</span>
                      </button>
                    </div>
                  </div>;
                })}
                {!sum.canContinue && <div className="absolute inset-x-0 bottom-[3%] z-30 mx-auto w-[60%]"><EmptyState go={go} /></div>}
              </div>
            </div>
          )}
        </section>
        {!compact && <aside aria-label={selected ? `Detalle de ${TOOLS[selected].name}` : "Qué sabe Mycelium y qué falta"} className="min-h-0 overflow-y-auto pr-1">
          {detail ? <div key={selected} className="km-in">{detail}</div> : <Summary sum={sum} scopesOf={scopesOf} missing={missing} priority={priorityLabel(engineering)} go={go} />}
        </aside>}
        {compact && <Summary sum={sum} scopesOf={scopesOf} missing={missing} priority={priorityLabel(engineering)} go={go} />}
      </div>
    </OnboardingFrame>
  );
}

function EmptyState({ go }: { go: (s: 5) => void }) {
  return <div className="rounded-2xl border bg-card/95 p-4 text-center shadow-lg backdrop-blur-sm">
    <p className="flex items-center justify-center gap-2 font-bold text-deep"><Lock className="h-4 w-4" /> Aún no hay fuentes autorizadas</p>
    <p className="mt-1 text-[13.5px] text-muted-foreground">La constelación se activa al confirmar permisos de lectura. No se muestra ningún registro sin permiso.</p>
    <Button className="mt-3" onClick={() => go(5)}>Revisar permisos</Button>
  </div>;
}

function Summary({ sum, scopesOf, missing, priority, go }: {
  sum: ReturnType<typeof permissionSummary>; scopesOf: (t: ConnectionKey) => typeof SCOPES; missing: ConnectionKey[]; priority: string; go: (s: 5 | 7) => void;
}) {
  return <div className="space-y-3">
    <div className="flex items-center gap-3"><img src={cordy.url} alt="Cordy, agente de Ingeniería" className="h-12 w-12 object-contain" /><div><p className="text-[13px] font-semibold text-cordy">Cordy · Ingeniería</p><h2 className="text-[19px] font-bold text-deep">Qué sabe Mycelium y qué falta</h2></div></div>
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-xl border bg-card p-3 shadow-sm"><p className="text-[12px] font-semibold uppercase text-muted-foreground">Fuentes con permiso</p><p className="mt-1 text-[28px] font-bold text-cta" aria-label="Fuentes autorizadas">{sum.authorizedSources.length}/5</p></div>
      <div className="rounded-xl border bg-card p-3 shadow-sm"><p className="text-[12px] font-semibold uppercase text-muted-foreground">Ámbitos autorizados</p><p className="mt-1 text-[28px] font-bold text-deep" aria-label="Ámbitos autorizados en el mapa">{sum.authorized.length}</p></div>
    </div>
    <div className="rounded-xl border bg-card p-3 shadow-sm">
      <h3 className="text-[14px] font-semibold text-deep">Disponible para analizar</h3>
      {sum.authorizedSources.length ? <ul className="mt-1.5 space-y-1 text-[13px]">{sum.authorizedSources.map((t) => <li key={t} className="flex gap-2"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cta" /><span><b className="text-deep">{TOOLS[t].name}:</b> {scopesOf(t).map((s) => s.label).join(", ")}</span></li>)}</ul> : <p className="mt-1 text-[13px] text-muted-foreground">Nada todavía: no hay permisos confirmados.</p>}
      <h3 className="mt-3 text-[14px] font-semibold text-deep">Vacíos de conocimiento</h3>
      {missing.length ? <ul className="mt-1.5 space-y-1 text-[13px] text-muted-foreground">{missing.map((t) => <li key={t} className="flex gap-2"><CircleDashed className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span><b>{TOOLS[t].name}:</b> {GAP[t]}</span></li>)}</ul> : <p className="mt-1 text-[13px] text-muted-foreground">Las cinco fuentes están autorizadas.</p>}
    </div>
    <div className="rounded-xl border-l-4 border-cordy bg-cordy/5 p-3">
      <h3 className="flex items-center gap-2 text-[14px] font-semibold text-deep"><Sparkles className="h-4 w-4 text-cordy" /> Siguiente paso sugerido</h3>
      <p className="mt-1 text-[13px] text-deep">{sum.canContinue ? `Aún no hay hallazgos: los datos están mapeados, sin analizar. El análisis buscará relaciones para tu foco (${priority.toLowerCase()}) como hipótesis por validar.` : "Confirma al menos una fuente en permisos para poder iniciar el análisis."}</p>
      {!sum.canContinue && <Button size="sm" variant="outline" className="mt-2" onClick={() => go(5)}>Ir a permisos</Button>}
    </div>
  </div>;
}

function DetailPanel({ tool, state, scopes, authorized, onBack, go }: {
  tool: ConnectionKey; state: State; scopes: typeof SCOPES; authorized: string[]; onBack: () => void; go: (s: 4 | 5) => void;
}) {
  const t = TOOLS[tool];
  // Solo registros cuyo ámbito está autorizado; nunca para fuentes sin permiso.
  const records = state === "authorized" ? t.records.map((r, i) => ({ r, scope: t.recordScopes[i] ?? "" })).filter((x) => authorized.includes(x.scope)) : [];
  return <div className="space-y-3">
    <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2"><ChevronLeft /> Volver al resumen</Button>
    <div className="flex items-center gap-3"><img src={t.logo} alt="" className="h-12 w-12 rounded-xl border bg-card object-contain p-1.5 shadow-sm" /><div><h2 className="text-[20px] font-bold text-deep">{t.name}</h2><p className={`text-[13px] font-semibold ${state === "authorized" ? "text-cta" : "text-muted-foreground"}`}>{STATE_LABEL[state]}</p></div></div>
    {state === "authorized" ? <>
      <div><p className="text-[13px] font-semibold text-deep">Ámbitos concedidos</p><div className="mt-1.5 flex flex-wrap gap-1.5">{scopes.map((s) => <span key={s.key} className="rounded-full bg-soft px-2.5 py-1 text-[12px] font-semibold text-deep">{s.label}</span>)}</div></div>
      <div><p className="flex items-center gap-1.5 text-[13px] font-semibold text-deep"><FileSearch className="h-4 w-4" /> Evidencia de ejemplo <span className="font-normal text-muted-foreground">· registros simulados</span></p>
        {records.length ? <ul className="mt-1.5 space-y-2">{records.map((x) => <li key={x.r} className="rounded-lg border bg-background px-3 py-2 font-mono text-[11.5px] text-foreground">{x.r}<span className="mt-1 block font-sans text-[11px] text-muted-foreground">Origen: {t.name} · {SCOPES.find((s) => s.key === x.scope)?.label}</span></li>)}</ul>
          : <p className="mt-1.5 text-[13px] text-muted-foreground">No hay registros de ejemplo para estos ámbitos; se incluirán en el análisis sin mostrarse aquí.</p>}
      </div>
      <p className="text-[12px] text-muted-foreground">{t.stat} · dato simulado de Andina Tech.</p>
    </> : <div className="rounded-xl border border-dashed bg-muted/40 p-4">
      <p className="flex items-center gap-2 text-[14px] font-semibold text-deep"><Lock className="h-4 w-4" /> Sin acceso a datos</p>
      <p className="mt-1 text-[13px] text-muted-foreground">{state === "connected" ? "La herramienta está conectada, pero no confirmaste permisos de lectura (o cambiaron desde tu última confirmación)." : "La herramienta no está conectada. Conéctala y luego autoriza sus ámbitos."}</p>
      <Button className="mt-3" onClick={() => go(state === "connected" ? 5 : 4)}>{state === "connected" ? <><ShieldCheck /> Revisar permisos</> : <><Link2 /> Conectar</>}</Button>
    </div>}
  </div>;
}
