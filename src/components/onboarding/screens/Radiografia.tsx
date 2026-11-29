import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, ArrowRight, BarChart3, Bot, Clock, Info, Lock, Rocket, ShieldCheck, Sparkles, Timer, UserRound, Users } from "lucide-react";
import cordy from "@/assets/brand/cordy.png.asset.json";
import { Button } from "@/components/ui/button";
import { permissionSummary } from "@/lib/permissions";
import { isAnalysisComplete } from "@/lib/analysis";
import type { ConnectionKey } from "@/lib/tool-connections";
import { firstName } from "@/lib/interview";
import { useOnboarding, type ScreenId } from "../state";
import { Shell } from "../Shell";
import { TOOLS } from "../sources";
import { MockTag, Modal } from "../ui";

const KPIS = [
  { icon: AlertTriangle, value: "87", label: "Incidentes", hint: "Jira · últimos 3 meses", src: "jira" as ConnectionKey | null },
  { icon: Rocket, value: "31", label: "Despliegues", hint: "Jenkins · últimos 3 meses", src: "jenkins" as ConnectionKey | null },
  { icon: Users, value: "12", label: "Personas", hint: "Equipo de Ingeniería", src: null },
];
const HERO_SOURCES: ConnectionKey[] = ["github", "jenkins", "jira"];
const MORE: { n: number; to: ScreenId; icon: typeof Clock; title: string; text: string; sources: ConnectionKey[] }[] = [
  { n: 2, to: 12, icon: UserRound, title: "Conocimiento concentrado", text: "80% de resoluciones de infraestructura.", sources: ["jira", "slack", "drive"] },
  { n: 3, to: 13, icon: Clock, title: "Esperas en aprobaciones", text: "65% del tiempo de resolución.", sources: ["jira", "slack"] },
  { n: 4, to: 14, icon: Bot, title: "Tareas automatizables", text: "4 tareas repetitivas · 8 h/sem.", sources: ["jira", "jenkins", "drive", "slack"] },
];
const names = (s: ConnectionKey[]) => s.map((t) => TOOLS[t].name).join(", ");

function SourceIcons({ tools }: { tools: ConnectionKey[] }) {
  return <span className="flex -space-x-1.5">{tools.map((t) => <span key={t} title={TOOLS[t].name} className="flex h-8 w-8 items-center justify-center rounded-full border bg-card shadow-sm"><img src={TOOLS[t].logo} alt={TOOLS[t].name} className="h-5 w-5 object-contain" /></span>)}</span>;
}

export function Radiografia({ compact = false }: { compact?: boolean }) {
  const { go, interview, interviewDone, permissions, connected, analysis, hydrated } = useOnboarding();
  const [kpisOpen, setKpisOpen] = useState(false);
  const [howOpen, setHowOpen] = useState(false);
  const sum = permissionSummary(permissions, connected);
  const done = isAnalysisComplete(analysis, sum.authorized);
  const has = (t: ConnectionKey[]) => t.every((x) => sum.authorizedSources.includes(x));
  const heroReady = has(HERO_SOURCES);
  const kpis = KPIS.filter((k) => !k.src || sum.authorizedSources.includes(k.src));
  const name = interviewDone ? firstName(interview) : "";
  const state = !hydrated ? "loading" : !sum.canContinue ? "none" : !done ? "pending" : "ready";

  const footer = (
    <div className="flex items-center gap-5">
      {state === "ready" && <button type="button" onClick={() => go(7)} className="inline-flex items-center gap-1.5 text-[16px] font-medium text-muted-foreground underline-offset-4 hover:text-deep hover:underline"><ArrowLeft className="h-4 w-4" /> Volver al análisis</button>}
      <Button asChild variant="outline" className="h-[50px] border-2 border-deep/50 px-6 text-[17px] text-deep"><Link to="/casos/tickets" search={{ etapa: 1 }}>Ir al espacio de Ingeniería <ArrowRight /></Link></Button>
    </div>
  );
  const subtitle = <span className="flex items-center gap-3">Ingeniería · Andina Tech · análisis de ejemplo <MockTag /></span>;

  if (compact) {
    return (
      <div className="space-y-4 px-4 py-5">
        <div><h1 className="font-display text-[26px] font-extrabold leading-tight text-deep">{state === "ready" && heroReady ? "Encontramos algo importante" : "Tu Radiografía Inteligente"}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-[14px] text-muted-foreground">Ingeniería · Andina Tech · análisis de ejemplo <MockTag /></p></div>
        {state === "loading" ? null : state !== "ready" ? (
          <div className="rounded-2xl border border-dashed bg-card p-5 text-center">
            <p className="font-display text-[20px] font-bold text-deep">{state === "none" ? "Aún no hay fuentes autorizadas" : "Análisis pendiente"}</p>
            <Button className="mt-4 w-full" onClick={() => go(state === "none" ? 5 : 7)}>{state === "none" ? "Revisar permisos" : "Ir al análisis inicial"}</Button>
          </div>
        ) : (<>
          {heroReady ? (
            <section className="rounded-2xl border border-cta/30 bg-linear-to-br from-soft to-card p-5">
              <p className="flex items-center gap-2 text-[14px] text-deep"><img src={cordy.url} alt="" className="h-8 w-8" /> Encontré una conexión que quizás no habías visto.</p>
              <p className="mt-3 font-display text-[56px] font-extrabold leading-none text-deep">7<span className="text-[28px] text-muted-foreground">/10</span></p>
              <p className="mt-1 text-[17px] font-semibold text-deep">incidentes aparecen después de un despliegue</p>
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-warn/25 px-2.5 py-1 text-[12.5px] font-semibold"><Info className="h-3.5 w-3.5" /> Posible patrón · no implica causalidad</p>
              <Button onClick={() => go(9)} className="mt-4 h-12 w-full bg-cta text-[16px]">Explorar correlaciones <ArrowRight /></Button>
            </section>
          ) : (
            <section className="rounded-2xl border border-dashed bg-card p-5">
              <p className="font-display text-[18px] font-bold text-deep">Un cruce de información está bloqueado</p>
              <p className="mt-1 text-[14px] text-muted-foreground">Falta: {names(HERO_SOURCES.filter((t) => !sum.authorizedSources.includes(t)))}.</p>
              <Button className="mt-3 w-full" onClick={() => go(5)}>Revisar permisos</Button>
            </section>
          )}
          <div className="grid grid-cols-3 gap-2">{kpis.map((k) => <div key={k.label} className="rounded-xl border bg-card p-3"><p className="font-display text-[22px] font-extrabold text-deep">{k.value}</p><p className="text-[12px] text-muted-foreground">{k.label}</p></div>)}</div>
          <h2 className="text-[13px] font-semibold uppercase tracking-wider text-muted-foreground">También encontramos</h2>
          <ul className="space-y-2">{MORE.map((f) => { const ok = has(f.sources); return (
            <li key={f.n} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-card p-3">
              <div className="min-w-0"><p className="text-[15px] font-bold text-deep">{f.title}</p><p className="text-[13px] text-muted-foreground">{ok ? f.text : "Requiere más permisos"}</p></div>
              <Button size="sm" variant="outline" onClick={() => go(ok ? f.to : 5)}>{ok ? "Ver detalle" : "Permisos"}</Button>
            </li>); })}</ul>
        </>)}
      </div>
    );
  }

  if (state !== "ready") {
    const cfg = state === "none"
      ? { icon: ShieldCheck, title: "Aún no hay fuentes autorizadas", text: "La Radiografía solo se prepara con fuentes conectadas y permisos de lectura confirmados.", actions: <><Button onClick={() => go(4)} variant="outline" className="h-12 px-5 text-[16px]">Configurar mis fuentes</Button><Button onClick={() => go(5)} className="h-12 px-5 text-[16px]">Revisar permisos</Button></> }
      : { icon: Sparkles, title: "Análisis pendiente", text: "Termina el análisis inicial para ver lo que Mycelium encontró en las fuentes que autorizaste.", actions: <Button onClick={() => go(7)} className="h-12 px-5 text-[16px]">Ir al análisis inicial <ArrowRight /></Button> };
    return (
      <Shell minimalHeader title="Tu Radiografía Inteligente" subtitle={subtitle} footerActions={footer}>
        {state !== "loading" && <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-dashed bg-card/70 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-soft"><cfg.icon className="h-9 w-9 text-cta" /></span>
          <h2 className="mt-5 font-display text-[30px] font-extrabold text-deep">{cfg.title}</h2>
          <p className="mt-2 max-w-lg text-[18px] text-muted-foreground">{cfg.text}</p>
          <div className="mt-6 flex gap-3">{cfg.actions}</div>
        </div>}
      </Shell>
    );
  }

  return (
    <Shell minimalHeader title={heroReady ? (name ? `${name}, encontramos algo importante` : "Encontramos algo importante") : "Tu Radiografía está lista"} subtitle={subtitle} footerActions={footer}>
      <div className="flex h-full flex-col gap-5">
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_300px] gap-5">
          {heroReady ? (
            <section aria-labelledby="hero-title" className="relative flex flex-col justify-center overflow-hidden rounded-3xl border border-cta/30 bg-linear-to-br from-soft via-card to-card p-8 shadow-lg">
              <div aria-hidden className="km-halo pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-cta/10 blur-3xl" />
              <div className="relative flex items-center gap-3">
                <img src={cordy.url} alt="Cordy" className="h-12 w-12 object-contain" />
                <p className="rounded-2xl rounded-tl-sm border bg-card px-4 py-2 text-[16px] text-deep">Encontré una conexión que quizás no habías visto.</p>
              </div>
              <div className="relative mt-6 flex items-center gap-10">
                <p className="font-display text-[120px] font-extrabold leading-none tracking-tight text-deep">7<span className="text-[64px] text-muted-foreground">/10</span></p>
                <div className="min-w-0">
                  <h2 id="hero-title" className="font-display text-[32px] font-extrabold leading-tight text-deep">incidentes aparecen después de un despliegue</h2>
                  <div className="mt-4 flex gap-2" role="img" aria-label="7 de 10 incidentes de disponibilidad, después de un despliegue">
                    {Array.from({ length: 10 }, (_, i) => <span key={i} className={`h-6 w-6 rounded-full ${i < 7 ? "bg-cta shadow-[0_0_0_4px] shadow-cta/15" : "border-2 border-dashed border-border bg-card"}`} />)}
                  </div>
                  <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-warn/25 px-3 py-1 text-[14px] font-semibold text-foreground"><Info className="h-4 w-4" /> Posible patrón · no implica causalidad</p>
                </div>
              </div>
              <div className="relative mt-7 flex items-center gap-4">
                <Button onClick={() => go(9)} className="h-14 bg-cta px-7 text-[18px] font-semibold shadow-md hover:bg-deep">Explorar correlaciones <ArrowRight /></Button>
                <button type="button" onClick={() => setHowOpen(true)} className="text-[16px] font-medium text-deep underline-offset-4 hover:underline">¿Cómo se obtuvo?</button>
                <span className="ml-auto flex items-center gap-2 text-[14px] text-muted-foreground"><SourceIcons tools={HERO_SOURCES} /> Nadie lo pidió: surgió al cruzar fuentes</span>
              </div>
            </section>
          ) : (
            <section className="flex flex-col items-start justify-center rounded-3xl border border-dashed bg-card/80 p-8">
              <span className="flex items-center gap-2 text-[14px] font-semibold uppercase tracking-wide text-muted-foreground"><Lock className="h-4 w-4" /> Alcance parcial</span>
              <h2 className="mt-3 font-display text-[30px] font-extrabold text-deep">Un cruce de información está bloqueado</h2>
              <p className="mt-2 max-w-xl text-[17px] text-muted-foreground">Relacionar código, despliegues e incidentes necesita lectura en {names(HERO_SOURCES)}. Falta: {names(HERO_SOURCES.filter((t) => !sum.authorizedSources.includes(t)))}.</p>
              <Button onClick={() => go(5)} className="mt-5 h-12 px-5 text-[16px]">Revisar permisos</Button>
            </section>
          )}
          <aside className="flex flex-col gap-3" aria-label="Indicadores">
            {kpis.map((k) => <div key={k.label} className="flex items-center gap-4 rounded-2xl border bg-card px-5 py-4">
              <k.icon className="h-6 w-6 text-cta" /><div><p className="font-display text-[28px] font-extrabold leading-none text-deep">{k.value}</p><p className="text-[15px] text-muted-foreground">{k.label}</p></div>
            </div>)}
            <button type="button" onClick={() => setKpisOpen(true)} className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl border bg-card px-4 py-3 text-[15px] font-semibold text-deep hover:bg-soft"><BarChart3 className="h-4 w-4" /> Ver todos los indicadores</button>
          </aside>
        </div>

        <section aria-labelledby="more-title">
          <h2 id="more-title" className="text-[14px] font-semibold uppercase tracking-wider text-muted-foreground">También encontramos</h2>
          <ul className="mt-2 grid grid-cols-3 gap-4">
            {MORE.map((f) => {
              const ok = has(f.sources);
              return <li key={f.n} className="flex items-center gap-4 rounded-2xl border bg-card px-5 py-4 transition-shadow hover:shadow-md">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-soft text-cta">{ok ? <f.icon className="h-6 w-6" /> : <Lock className="h-5 w-5" />}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-[17px] font-bold text-deep">{f.title}</h3>
                  <p className="truncate text-[14px] text-muted-foreground">{ok ? f.text : `Requiere ${names(f.sources.filter((t) => !sum.authorizedSources.includes(t)))}`}</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => go(ok ? f.to : 5)} aria-label={ok ? `Ver detalle: ${f.title}` : `Revisar permisos para: ${f.title}`}>{ok ? "Ver detalle" : "Permisos"}</Button>
              </li>;
            })}
          </ul>
        </section>
      </div>

      <Modal open={kpisOpen} onOpenChange={setKpisOpen} title="Indicadores de la Radiografía" description="Cifras simuladas de Andina Tech (empresa ficticia) para esta demostración." icon={<BarChart3 className="h-8 w-8 text-cta" />} cancelLabel="Cerrar">
        <ul className="space-y-2">
          {kpis.map((k) => <li key={k.label} className="flex items-center gap-3 rounded-lg border p-3"><k.icon className="h-5 w-5 text-cta" /><span className="font-semibold">{k.value} {k.label.toLowerCase()}</span><span className="ml-auto text-sm text-muted-foreground">{k.hint}</span></li>)}
          <li className="flex items-center gap-3 rounded-lg border border-dashed p-3"><Timer className="h-5 w-5 text-bolete" /><span className="font-semibold">416 h/año</span><span className="ml-auto text-right text-sm text-muted-foreground">Estimación ilustrativa: 8 h/sem automatizables × 52 semanas. No es un ahorro demostrado.</span></li>
        </ul>
      </Modal>
      <Modal open={howOpen} onOpenChange={setHowOpen} title="¿Cómo se obtuvo este patrón?" description="Simulación con datos ficticios; Mycelium no accedió a herramientas reales." icon={<Info className="h-8 w-8 text-cta" />} cancelLabel="Cerrar">
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          <li>Fuentes autorizadas en el paso 5: GitHub (cambios), Jenkins (despliegues) y Jira (incidentes).</li>
          <li>Se ordenaron en una misma línea de tiempo: 7 de 10 incidentes de disponibilidad ocurrieron dentro de las 24 h siguientes a un despliegue.</li>
          <li>Es una coincidencia temporal, no una causa demostrada. Tu equipo debe validarla.</li>
        </ul>
      </Modal>
    </Shell>
  );
}
