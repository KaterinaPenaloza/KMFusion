import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, FileStack, Layers, Loader2, Network, Pause, Play, RotateCcw, ScanSearch, ShieldCheck, Sparkles } from "lucide-react";
import cordy from "@/assets/brand/cordy.png.asset.json";
import { Button } from "@/components/ui/button";
import { permissionSummary } from "@/lib/permissions";
import { activityFor, advance, completedStages, isAnalysisComplete, STAGES, stageStatus, STAGE_SPAN, syncAnalysis, type StageStatus } from "@/lib/analysis";
import { useOnboarding } from "./state";
import { TOOLS } from "./sources";
import { OnboardingFrame } from "./OnboardingFrame";

const ICONS = [ShieldCheck, FileStack, Network, ScanSearch, Sparkles];
const STATUS: Record<StageStatus, string> = { pending: "Pendiente", running: "Analizando", done: "Completado" };
const TICK_MS = 110;

export function AnalysisInicial({ compact = false }: { compact?: boolean }) {
  const { connected, permissions, analysis, setAnalysis, go, back } = useOnboarding();
  const sum = permissionSummary(permissions, connected);
  const authorized = sum.authorized;
  const authKey = authorized.join(",");
  const [open, setOpen] = useState(false);

  // Los permisos vigentes definen el análisis; si cambian, se reinicia con las fuentes autorizadas.
  useEffect(() => { setAnalysis((r) => syncAnalysis(r, authorized)); }, [authKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const synced = syncAnalysis(analysis, authorized) === analysis;
  const progress = synced ? analysis.progress : 0;
  const paused = synced && analysis.paused;
  const done = isAnalysisComplete(analysis, authorized);
  const running = authorized.length > 0 && synced && !paused && !done;

  // Solo el componente visible avanza la simulación (escritorio o móvil).
  useEffect(() => {
    if (!running || (compact ? window.matchMedia("(min-width: 640px)").matches : !window.matchMedia("(min-width: 640px)").matches)) return;
    const t = setInterval(() => setAnalysis((r) => advance(r, 1)), TICK_MS);
    return () => clearInterval(t);
  }, [running, compact, setAnalysis]);

  const activity = useMemo(() => activityFor(authorized), [authKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const log = activity.flatMap((msgs, i) => {
    const start = i * STAGE_SPAN;
    const frac = Math.max(0, Math.min(1, (progress - start) / STAGE_SPAN));
    const n = progress > start ? Math.max(1, Math.ceil(frac * msgs.length)) : 0;
    return msgs.slice(0, n).map((m, j) => ({ m, i, last: frac < 1 && j === n - 1 }));
  });
  const pct = Math.round(progress);
  const stagesDone = completedStages(progress);
  const togglePause = () => setAnalysis((r) => ({ ...r, paused: !r.paused }));
  const restart = () => setAnalysis((r) => ({ ...r, progress: 0, paused: false }));

  const headline = authorized.length === 0 ? "No hay fuentes autorizadas para analizar."
    : done ? "Análisis inicial completado. Encontré relaciones que vale la pena revisar."
    : "Ya tengo el mapa de tu información. Ahora voy a buscar relaciones entre las fuentes que autorizaste.";

  if (authorized.length === 0) {
    return (
      <OnboardingFrame step={7} compact={compact} crumb="Análisis inicial" tag="Simulación · datos ficticios" title="Análisis inteligente inicial"
        intro="El análisis solo se ejecuta sobre fuentes con permiso de lectura confirmado."
        footer={<><Button variant="outline" onClick={back}><ArrowLeft /> Atrás</Button><Button disabled>Descubrir mi Radiografía Inteligente <ArrowRight /></Button></>}>
        <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed bg-card p-8 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-muted"><ShieldCheck className="h-8 w-8 text-muted-foreground" /></span>
          <h2 className="mt-4 font-display text-[22px] font-bold text-deep">{headline}</h2>
          <p className="mt-2 max-w-md text-[15px] text-muted-foreground">Mycelium no simula análisis sobre fuentes sin acceso. Confirma qué puede leer en el paso de permisos.</p>
          <Button className="mt-5" onClick={() => go(5)}>Revisar permisos</Button>
        </div>
      </OnboardingFrame>
    );
  }

  const core = (
    <div className={`relative mx-auto aspect-square w-full ${compact ? "max-w-[260px]" : "max-w-[300px]"}`} aria-hidden>
      <svg viewBox="0 0 300 300" className="absolute inset-0 h-full w-full">
        <defs>
          <radialGradient id="an-glow"><stop offset="0%" stopColor="var(--color-cta)" stopOpacity=".35" /><stop offset="100%" stopColor="var(--color-cta)" stopOpacity="0" /></radialGradient>
        </defs>
        <circle cx="150" cy="150" r="140" fill="url(#an-glow)" className={running ? "km-halo origin-center [transform-box:fill-box]" : ""} />
        {[120, 92, 64].map((r, i) => (
          <circle key={r} cx="150" cy="150" r={r} fill="none" stroke="var(--color-cta)" strokeOpacity={0.18 + i * 0.1} strokeWidth="1.5"
            strokeDasharray={i === 1 ? "3 9" : undefined} className={running && i === 1 ? "an-spin origin-center [transform-box:fill-box]" : ""} />
        ))}
        <circle cx="150" cy="150" r="120" fill="none" stroke="var(--color-cta)" strokeWidth="4" strokeLinecap="round"
          strokeDasharray={`${(progress / 100) * 2 * Math.PI * 120} ${2 * Math.PI * 120}`} transform="rotate(-90 150 150)" className="transition-[stroke-dasharray] duration-200" />
        {sum.authorizedSources.map((t, i, a) => {
          const ang = (i / a.length) * 2 * Math.PI - Math.PI / 2;
          const x = 150 + Math.cos(ang) * 120, y = 150 + Math.sin(ang) * 120;
          return <path key={t} d={`M ${x} ${y} Q ${150 + Math.cos(ang + 0.6) * 50} ${150 + Math.sin(ang + 0.6) * 50} 150 150`} fill="none" stroke="var(--color-cta)" strokeOpacity=".55" strokeWidth="1.5" className={running ? "km-flow" : ""} strokeDasharray={running ? undefined : "4 6"} />;
        })}
      </svg>
      {sum.authorizedSources.map((t, i, a) => {
        const ang = (i / a.length) * 2 * Math.PI - Math.PI / 2;
        return <span key={t} className="absolute flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl border border-cta/40 bg-card shadow-md"
          style={{ left: `${50 + Math.cos(ang) * 40}%`, top: `${50 + Math.sin(ang) * 40}%` }}>
          <img src={TOOLS[t].logo} alt="" className="h-6 w-6 object-contain" />
        </span>;
      })}
      <div className={`absolute left-1/2 top-1/2 flex h-[42%] w-[42%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-deep text-primary-foreground shadow-xl ${running ? "km-breathe" : ""}`}>
        {done ? <Check className="h-8 w-8" strokeWidth={3} /> : <span className="font-display text-[30px] font-extrabold leading-none">{pct}%</span>}
        <span className="mt-1 text-[11px] uppercase tracking-wider opacity-80">{done ? "Listo" : paused ? "En pausa" : "Analizando"}</span>
      </div>
    </div>
  );

  const stages = (
    <ol className="space-y-2" aria-label="Etapas del análisis">
      {STAGES.map((s, i) => {
        const st = stageStatus(progress, i); const Icon = ICONS[i]!;
        return <li key={s.key} data-status={st} className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-all duration-300 ${st === "running" ? "border-cta/60 bg-soft shadow-sm" : st === "done" ? "bg-card" : "bg-card/60 opacity-70"}`}>
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${st === "pending" ? "bg-muted text-muted-foreground" : "bg-cta text-primary-foreground"}`}>
            {st === "done" ? <Check className="h-4 w-4" strokeWidth={3} /> : st === "running" && !paused ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : <Icon className="h-4 w-4" />}
          </span>
          <span className="min-w-0 flex-1 text-[14.5px] font-medium text-foreground">{s.label}</span>
          <span className={`shrink-0 text-[12px] font-semibold ${st === "done" ? "text-cta" : st === "running" ? "text-deep" : "text-muted-foreground"}`}>{st === "running" && paused ? "En pausa" : STATUS[st]}</span>
        </li>;
      })}
    </ol>
  );

  const side = (
    <div className="flex min-h-0 flex-col gap-3">
      <div className="grid grid-cols-3 gap-2">
        {[["Fuentes autorizadas", sum.authorizedSources.length], ["Ámbitos permitidos", authorized.length], ["Etapas completadas", `${stagesDone}/5`]].map(([l, v]) => (
          <div key={l as string} className="rounded-xl border bg-card p-3"><p className="font-display text-[22px] font-extrabold text-deep">{v}</p><p className="text-[12px] leading-tight text-muted-foreground">{l}</p></div>
        ))}
      </div>
      <section className="flex min-h-0 flex-1 flex-col rounded-xl border bg-card p-3" aria-label="Actividad del análisis">
        <p className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wide text-muted-foreground"><Layers className="h-4 w-4" /> Actividad</p>
        <ul className={`mt-2 space-y-1.5 overflow-y-auto ${compact ? "max-h-48" : "min-h-0 flex-1"}`} aria-live="polite">
          {log.length === 0 && <li className="text-[13.5px] text-muted-foreground">Esperando para comenzar…</li>}
          {log.slice().reverse().map(({ m, last }) => <li key={m} className="km-in flex items-start gap-2 text-[13.5px] text-foreground">
            {last && !paused ? <Loader2 className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin text-cta motion-reduce:animate-none" /> : <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cta" />}{m}
          </li>)}
        </ul>
      </section>
      <div className="rounded-xl border bg-card">
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between px-3 py-2.5 text-left text-[14px] font-semibold text-deep">
          ¿Qué está haciendo Mycelium? <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {open && <p className="border-t px-3 py-2.5 text-[13.5px] leading-relaxed text-muted-foreground">Lee solo lo que autorizaste, ordena cada registro en una misma línea de tiempo y busca puntos en común entre herramientas: fechas, servicios y personas. Lo que encuentre son hipótesis para que tu equipo valide; en esta demo todo es simulado.</p>}
      </div>
    </div>
  );

  const footer = (
    <>
      <Button variant="outline" onClick={back}><ArrowLeft /> Atrás</Button>
      <div className={`flex gap-2 ${compact ? "flex-col" : "items-center"}`}>
        {!done && <Button variant="outline" onClick={togglePause}>{paused ? <><Play /> Reanudar</> : <><Pause /> Pausar</>}</Button>}
        <Button variant="outline" onClick={restart} disabled={progress === 0}><RotateCcw /> {done ? "Volver a analizar" : "Reiniciar"}</Button>
        <Button onClick={() => go(8)} disabled={!done}>Descubrir mi Radiografía Inteligente <ArrowRight /></Button>
      </div>
    </>
  );

  return (
    <OnboardingFrame step={7} compact={compact} crumb="Análisis inicial" tag="Simulación · datos ficticios" title="Análisis inteligente inicial"
      intro={<span className="flex items-center gap-3"><img src={cordy.url} alt="Cordy" className="h-11 w-11 shrink-0 object-contain" /><span role="status" className={`rounded-2xl rounded-tl-sm px-3 py-2 ${done ? "bg-soft font-semibold text-deep" : "bg-card border"}`}>{headline}</span></span>}
      footer={footer}>
      <div className={compact ? "space-y-4" : "grid h-full grid-cols-[minmax(0,1fr)_400px] gap-5"}>
        <div className={`rounded-2xl border bg-card p-4 ${compact ? "space-y-4" : "flex min-h-0 flex-col"}`}>
          <div className={compact ? "space-y-4" : "grid min-h-0 flex-1 grid-cols-[300px_minmax(0,1fr)] items-center gap-6"}>{core}{stages}</div>
          <div className="mt-4">
            <div className="flex justify-between text-[13px] font-semibold text-deep"><span>Progreso del análisis simulado</span><span>{pct}%</span></div>
            <div role="progressbar" aria-label="Progreso del análisis" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-border">
              <div className="h-full rounded-full bg-cta transition-[width] duration-200" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
        {side}
      </div>
    </OnboardingFrame>
  );
}
