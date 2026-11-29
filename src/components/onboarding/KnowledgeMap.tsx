import { useState } from "react";
import { ArrowLeft, ArrowRight, Brain, CircleDashed, Lock, ShieldCheck } from "lucide-react";
import cordy from "@/assets/brand/cordy.png.asset.json";
import { Button } from "@/components/ui/button";
import { permissionSummary, SCOPES } from "@/lib/permissions";
import { TOOL_KEYS, type ConnectionKey } from "@/lib/tool-connections";
import { firstName } from "@/lib/interview";
import { priorityLabel } from "@/lib/engineering-profile";
import { useOnboarding } from "./state";
import { TOOLS } from "./sources";
import { Modal } from "./ui";
import { OnboardingFrame } from "./OnboardingFrame";

const GAP: Record<ConnectionKey, string> = {
  github: "Sin GitHub no se pueden ubicar los cambios de código en el tiempo.",
  jenkins: "Sin Jenkins no se pueden fechar despliegues ni su resultado.",
  jira: "Sin Jira no se ven incidentes, tareas ni solicitudes acumuladas.",
  slack: "Sin Slack falta el contexto de las conversaciones del equipo.",
  drive: "Sin Drive no se puede contrastar la documentación existente.",
};
// Posiciones del grafo (px dentro del lienzo de 820×560).
const POS: Record<ConnectionKey, [number, number]> = {
  github: [410, 70], jira: [120, 220], jenkins: [700, 220], slack: [190, 480], drive: [630, 480],
};
const CENTER: [number, number] = [410, 290];

type State = "authorized" | "connected" | "off";

export function KnowledgeMap({ compact = false }: { compact?: boolean }) {
  const { connected, permissions, interview, engineering, go } = useOnboarding();
  const [open, setOpen] = useState<ConnectionKey | null>(null);
  const sum = permissionSummary(permissions, connected);
  const stateOf = (t: ConnectionKey): State => sum.authorizedSources.includes(t) ? "authorized" : connected[t] === "done" ? "connected" : "off";
  const scopesOf = (t: ConnectionKey) => SCOPES.filter((s) => s.tool === t && sum.authorized.includes(s.key));
  const missing = TOOL_KEYS.filter((t) => stateOf(t) !== "authorized");
  const label = (s: State) => s === "authorized" ? "Autorizada" : s === "connected" ? "Conectada · sin permiso" : "Sin conexión";

  const nodeButton = (t: ConnectionKey, extra = "") => {
    const s = stateOf(t);
    return <button type="button" key={t} onClick={() => setOpen(t)} aria-label={`${TOOLS[t].name}: ${label(s)}${s === "authorized" ? `, ${scopesOf(t).length} ámbitos. Ver evidencia` : ""}`}
      className={`flex items-center gap-3 rounded-xl border-2 bg-card px-4 py-3 text-left shadow-sm outline-hidden transition focus-visible:ring-4 focus-visible:ring-cta/50 motion-reduce:transition-none ${s === "authorized" ? "border-cta hover:bg-soft" : s === "connected" ? "border-dashed border-warn" : "border-dashed border-border opacity-70"} ${extra}`}>
      <img src={TOOLS[t].logo} alt="" className={`h-10 w-10 shrink-0 object-contain ${s === "off" ? "grayscale" : ""}`} />
      <span className="min-w-0"><span className="block text-[16px] font-bold text-deep">{TOOLS[t].name}</span>
        <span className={`flex items-center gap-1 text-[12.5px] font-semibold ${s === "authorized" ? "text-cta" : "text-muted-foreground"}`}>{s === "authorized" ? <ShieldCheck className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}{s === "authorized" ? `${scopesOf(t).length} ámbitos autorizados` : label(s)}</span></span>
    </button>;
  };

  const cur = open ? TOOLS[open] : null;
  const curState = open ? stateOf(open) : "off";
  const curScopes = open ? scopesOf(open) : [];
  const curRecords = cur ? cur.records.map((r, i) => ({ r, scope: cur.recordScopes[i] ?? "" })).filter((x) => sum.authorized.includes(x.scope)) : [];

  return (
    <OnboardingFrame
      step={6} compact={compact} crumb="Mapa de conocimiento" tag="Datos simulados · solo lectura" title="Mapa del conocimiento empresarial"
      intro={<>{interview.name.trim() ? `${firstName(interview)}, este` : "Este"} es el mapa que Mycelium preparó con lo que autorizaste. Solo las fuentes con permiso confirmado aportan datos.</>}
      footer={<>
        <p id="map-requirement" aria-live="polite" className="max-w-[520px] text-[14px] leading-snug text-muted-foreground">{sum.canContinue ? `El análisis usará solo ${sum.authorized.length} ámbitos autorizados de ${sum.authorizedSources.length} ${sum.authorizedSources.length === 1 ? "fuente" : "fuentes"}.` : "No hay ámbitos autorizados: confirma permisos en el paso 5 para poder analizar."}</p>
        <div className={`flex gap-3 ${compact ? "flex-col" : ""}`}>
          <Button variant="outline" onClick={() => go(5)} className="h-[52px] px-6 text-[16px] hover:bg-soft"><ArrowLeft /> Editar permisos</Button>
          <Button disabled={!sum.canContinue} aria-describedby="map-requirement" onClick={() => go(7)} className="h-[52px] px-6 text-[16px] hover:bg-cta">Analizar la información autorizada <ArrowRight /></Button>
        </div>
      </>}
    >
      <div className={`grid h-full gap-7 ${compact ? "grid-cols-1" : "grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]"}`}>
        <section aria-label="Mapa de fuentes" className="min-h-0">
          <div className="mb-2 flex flex-wrap items-center gap-4 text-[13px] text-muted-foreground" aria-label="Leyenda">
            <span className="flex items-center gap-1.5"><span className="h-1 w-6 rounded bg-cta" /> Autorizada</span>
            <span className="flex items-center gap-1.5"><span className="h-0 w-6 border-t-2 border-dashed border-warn" /> Conectada sin permiso</span>
            <span className="flex items-center gap-1.5"><span className="h-0 w-6 border-t-2 border-dashed border-border" /> Sin conexión</span>
          </div>
          {compact ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-xl bg-deep px-4 py-3 text-primary-foreground"><Brain className="h-6 w-6" /><div><p className="font-bold">Memoria de Ingeniería</p><p className="text-[13px] opacity-80">{sum.authorized.length} ámbitos · {sum.authorizedSources.length} fuentes</p></div></div>
              {!sum.canContinue && <div className="rounded-xl border bg-card p-4"><p className="font-bold text-deep">Aún no hay fuentes autorizadas</p><p className="mt-1 text-[14px] text-muted-foreground">No se muestra ningún registro sin permiso confirmado.</p><Button className="mt-3" onClick={() => go(5)}>Revisar permisos</Button></div>}
              {TOOL_KEYS.map((t) => nodeButton(t, "w-full"))}
            </div>
          ) : (
            <div className="relative mx-auto h-[560px] w-[820px] max-w-full rounded-2xl border bg-soft/30">
              <svg aria-hidden viewBox="0 0 820 560" className="absolute inset-0 h-full w-full">
                {TOOL_KEYS.map((t) => { const s = stateOf(t); const [x, y] = POS[t]; return <line key={t} x1={CENTER[0]} y1={CENTER[1]} x2={x} y2={y} strokeWidth={s === "authorized" ? 4 : 2} strokeDasharray={s === "authorized" ? undefined : "7 7"} className={s === "authorized" ? "stroke-cta" : s === "connected" ? "stroke-warn" : "stroke-border"} />; })}
              </svg>
              <div className="absolute flex h-[150px] w-[150px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-deep text-center text-primary-foreground shadow-lg" style={{ left: CENTER[0], top: CENTER[1] }}>
                <Brain className="h-7 w-7" /><p className="mt-1 px-3 text-[15px] font-bold leading-tight">Memoria de Ingeniería</p><p className="mt-1 text-[12px] opacity-80">{sum.authorized.length} ámbitos</p>
              </div>
              {TOOL_KEYS.map((t) => <div key={t} className="absolute w-[230px] -translate-x-1/2 -translate-y-1/2" style={{ left: POS[t][0], top: POS[t][1] }}>{nodeButton(t, "w-full")}</div>)}
              {!sum.canContinue && <div className="absolute inset-x-6 bottom-[150px] mx-auto max-w-[460px] rounded-xl border bg-card p-4 text-center shadow-md">
                <p className="font-bold text-deep">Aún no hay fuentes autorizadas</p>
                <p className="mt-1 text-[14px] text-muted-foreground">El mapa se llenará cuando confirmes permisos de lectura. No se muestra ningún registro sin permiso.</p>
                <Button className="mt-3" onClick={() => go(5)}>Revisar permisos</Button>
              </div>}
            </div>
          )}
        </section>
        <aside aria-label="Qué sabe Mycelium y qué falta" className={compact ? "" : "min-h-0 overflow-y-auto"}>
          <div className="flex items-center gap-3"><img src={cordy.url} alt="Cordy, agente de Ingeniería" className="h-12 w-12 object-contain" /><div><p className="text-[13px] font-semibold text-cordy">Cordy · Ingeniería</p><h2 className="text-[20px] font-bold text-deep">Qué sabe Mycelium y qué falta</h2></div></div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg border bg-card p-3"><p className="text-[28px] font-bold text-cta" aria-label="Fuentes autorizadas">{sum.authorizedSources.length}/5</p><p className="text-[13px] text-muted-foreground">fuentes autorizadas</p></div>
            <div className="rounded-lg border bg-card p-3"><p className="text-[28px] font-bold text-deep" aria-label="Ámbitos autorizados en el mapa">{sum.authorized.length}</p><p className="text-[13px] text-muted-foreground">ámbitos de lectura</p></div>
          </div>
          <h3 className="mt-5 text-[15px] font-semibold text-deep">Disponible para analizar</h3>
          {sum.authorizedSources.length ? <ul className="mt-2 space-y-1.5 text-[14px]">{sum.authorizedSources.map((t) => <li key={t} className="flex gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cta" /><span><b className="text-deep">{TOOLS[t].name}:</b> {scopesOf(t).map((s) => s.label).join(", ")}</span></li>)}</ul> : <p className="mt-2 text-[14px] text-muted-foreground">Nada todavía: no hay permisos confirmados.</p>}
          <h3 className="mt-5 text-[15px] font-semibold text-deep">Vacíos de conocimiento</h3>
          {missing.length ? <ul className="mt-2 space-y-1.5 text-[14px] text-muted-foreground">{missing.map((t) => <li key={t} className="flex gap-2"><CircleDashed className="mt-0.5 h-4 w-4 shrink-0" />{GAP[t]}</li>)}</ul> : <p className="mt-2 text-[14px] text-muted-foreground">Las cinco fuentes están autorizadas.</p>}
          <p className="mt-5 rounded-lg border-l-4 border-cordy bg-cordy/5 px-4 py-3 text-[14px] text-deep">Aún no hay hallazgos: los datos autorizados están mapeados pero sin analizar. El análisis buscará relaciones para tu foco ({priorityLabel(engineering).toLowerCase()}) y las presentará como hipótesis por validar.</p>
        </aside>
      </div>
      <Modal
        open={!!cur} onOpenChange={(v) => !v && setOpen(null)} wide
        title={cur ? (curState === "authorized" ? `Evidencia disponible: ${cur.name}` : `${cur.name}: sin acceso`) : ""}
        description={curState === "authorized" ? "Registros simulados de Andina Tech, limitados a los ámbitos que autorizaste." : "Mycelium no muestra datos de fuentes sin permiso confirmado."}
        icon={cur ? <img src={cur.logo} alt="" className="h-11 w-11 object-contain" /> : null}
        {...(curState !== "authorized" ? { confirmLabel: curState === "connected" ? "Revisar permisos" : "Conectar en paso 4", onConfirm: () => { setOpen(null); go(curState === "connected" ? 5 : 4); }, cancelLabel: "Cerrar" } : {})}
      >
        {curState === "authorized" ? <>
          <p className="text-[13px] font-semibold text-deep">Ámbitos concedidos</p>
          <div className="mt-1 flex flex-wrap gap-2">{curScopes.map((s) => <span key={s.key} className="rounded-full bg-soft px-3 py-1 text-[12px] font-semibold text-deep">{s.label}</span>)}</div>
          <p className="mt-4 text-[13px] font-semibold text-deep">Ver evidencia</p>
          {curRecords.length ? <ul className="mt-1 space-y-2">{curRecords.map((x) => <li key={x.r} className="rounded-lg border bg-background px-3 py-2 font-mono text-xs text-foreground">{x.r}<span className="mt-1 block font-sans text-[11px] text-muted-foreground">Origen: {cur?.name} · {SCOPES.find((s) => s.key === x.scope)?.label}</span></li>)}</ul>
            : <p className="mt-1 text-[13px] text-muted-foreground">No hay registros de ejemplo para estos ámbitos; se incluirán en el análisis sin mostrarse aquí.</p>}
        </> : <p className="text-[14px] text-muted-foreground">{curState === "connected" ? "La herramienta está conectada, pero no confirmaste permisos de lectura (o cambiaron desde tu última confirmación)." : "La herramienta no está conectada. Conéctala y luego autoriza sus ámbitos."}</p>}
      </Modal>
    </OnboardingFrame>
  );
}

