import { ArrowLeft, ArrowRight, Check, Circle, Link2, Loader2, ShieldCheck, Unplug, Users } from "lucide-react";
import logo from "@/assets/brand/logo.png.asset.json";
import amanita from "@/assets/brand/amanita.png.asset.json";
import { Button } from "@/components/ui/button";
import { connectionSummary, TOOL_KEYS } from "@/lib/tool-connections";
import { firstName } from "@/lib/interview";
import { priorityLabel } from "@/lib/engineering-profile";
import { SCREEN_TITLES, useOnboarding, type ScreenId } from "./state";
import { TOOLS } from "./sources";

const DESCRIPTIONS = {
  github: "Relaciona cambios de código y pull requests con el trabajo del equipo.",
  jenkins: "Sitúa pipelines, entregas y despliegues en la misma línea de tiempo.",
  jira: "Organiza el contexto de incidentes, solicitudes y tareas pendientes.",
  slack: "Aporta contexto de las conversaciones y decisiones del equipo.",
  drive: "Reúne manuales, procedimientos y documentación de referencia.",
};

export function ToolConnections({ compact = false }: { compact?: boolean }) {
  const { connected, connect, disconnect, interview, engineering, go } = useOnboarding();
  const { count, percent, canContinue } = connectionSummary(connected);
  const pending = TOOL_KEYS.filter((key) => connected[key] === "idle");
  const available = TOOL_KEYS.filter((key) => connected[key] === "done");
  const busy = TOOL_KEYS.some((key) => connected[key] === "connecting");
  return (
    <div className={`flex w-full bg-background text-foreground ${compact ? "min-h-screen" : "h-full"}`}>
      {!compact && <aside className="flex w-[280px] shrink-0 flex-col border-r bg-card px-6 py-7">
        <img src={logo.url} alt="Mycelium" className="h-[64px] w-auto self-start" />
        <p className="mt-10 text-[13px] font-semibold uppercase text-muted-foreground">Tu espacio, paso a paso</p>
        <ol className="mt-5 space-y-3">{([1, 2, 3, 4, 5, 6, 7] as ScreenId[]).map((id) => <li key={id} aria-current={id === 4 ? "step" : undefined} className={`flex items-center gap-3 rounded-lg px-3 py-3 text-[16px] ${id === 4 ? "bg-soft font-semibold text-deep" : "text-muted-foreground"}`}>
          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] ${id <= 4 ? "bg-deep text-primary-foreground" : "border"}`}>{id < 4 ? <Check className="h-4 w-4" /> : id}</span>{SCREEN_TITLES[id]}
        </li>)}</ol>
        <div className="mt-auto border-t pt-5"><p className="text-[16px] font-semibold text-deep">Andina Tech</p><p className="mt-1 text-[14px] text-muted-foreground">Empresa ficticia · 28 personas</p><p className="mt-2 flex items-center gap-2 text-[14px] text-cordy"><Users className="h-4 w-4" /> Ingeniería · 12 personas</p></div>
      </aside>}
      <main className={`flex min-w-0 flex-1 flex-col ${compact ? "px-4 py-5" : "px-10 py-7"}`}>
        <header>
          {compact && <img src={logo.url} alt="Mycelium" className="mb-5 h-12 w-auto" />}
          <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-[15px] text-muted-foreground">Configuración / <span className="font-semibold text-deep">Herramientas</span></p><span className="rounded-full border bg-card px-3 py-1 text-[13px] text-muted-foreground">Conexión simulada</span></div>
          <div className="mt-5 flex items-center gap-4"><span className="shrink-0 text-[15px] font-semibold text-deep">Paso 4 de 7</span><div className="flex w-full max-w-[420px] gap-2" aria-label="Paso 4 de 7">{[1, 2, 3, 4, 5, 6, 7].map((id) => <span key={id} className={`h-2 flex-1 rounded-full ${id <= 4 ? "bg-cta" : "bg-border"}`} />)}</div></div>
          <h1 className={`mt-5 font-display font-extrabold leading-tight text-deep ${compact ? "text-[28px]" : "text-[38px]"}`}>Conectemos tus herramientas</h1>
          <p className="mt-2 text-[16px] leading-relaxed text-muted-foreground">{interview.name.trim() ? `${firstName(interview)}, preparemos las fuentes de tu equipo. ` : "Preparemos las fuentes de tu equipo. "}Aquí no se solicitan credenciales ni se accede a servicios reales.</p>
          <p className="mt-2 text-[14px] text-deep"><b>Ingeniería:</b> {engineering.goals.join(" · ") || "Objetivos por definir"} <span className="text-muted-foreground">/ {priorityLabel(engineering)}</span></p>
        </header>
        <div className={`mt-6 grid min-h-0 flex-1 gap-7 ${compact ? "grid-cols-1" : "grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"}`}>
          <section aria-label="Catálogo de herramientas" className={compact ? "" : "min-h-0 overflow-y-auto pr-1"}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-[20px] font-bold text-deep">Tus fuentes de conocimiento</h2><Button variant="outline" disabled={pending.length === 0} onClick={() => pending.forEach(connect)} className="h-10 hover:bg-soft"><Link2 /> Conectar las pendientes</Button></div>
            <div className="space-y-3">{TOOL_KEYS.map((key) => {
              const tool = TOOLS[key];
              const status = connected[key];
              const mentioned = interview.tools.includes(tool.name);
              return <article key={key} aria-label={tool.name} className={`rounded-lg border bg-card p-3 transition-colors motion-reduce:transition-none ${status === "done" ? "border-cta/40" : "hover:border-cta/30"}`}>
                <div className="flex items-start gap-3">
                  <img src={tool.logo} alt="" className="h-10 w-10 shrink-0 object-contain" />
                  <div className="min-w-0 flex-1"><h3 className="text-[19px] font-bold text-deep">{tool.name}</h3><p className="text-[13px] text-muted-foreground">{tool.what}</p></div>
                  {!compact && <span className={`flex items-center gap-1.5 text-[13px] font-semibold ${status === "done" ? "text-cta" : "text-muted-foreground"}`} aria-live="polite">{status === "done" ? <Check className="h-4 w-4" /> : status === "connecting" ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : <Circle className="h-3 w-3" />}{status === "done" ? "Conectada" : status === "connecting" ? "Conectando..." : "Pendiente"}</span>}
                </div>
                <div className={`mt-2 flex gap-3 ${compact ? "flex-col" : "items-center justify-between"}`}><div className="min-w-0"><p className="text-[14px] leading-snug text-muted-foreground">{DESCRIPTIONS[key]}</p>{mentioned && <p className="mt-1 text-[12px] font-semibold text-cta">Mencionada en tu entrevista</p>}</div>
                  <Button aria-label={`${status === "done" ? "Desconectar" : "Conectar"} ${tool.name}`} variant={status === "done" ? "outline" : "default"} disabled={status === "connecting"} onClick={() => status === "done" ? disconnect(key) : connect(key)} className="h-10 shrink-0 px-4 hover:bg-cta hover:text-primary-foreground">{status === "done" ? <Unplug /> : status === "connecting" ? <Loader2 className="animate-spin motion-reduce:animate-none" /> : <Link2 />}{status === "done" ? "Desconectar" : status === "connecting" ? "Conectando..." : "Conectar"}</Button>
                </div>
              </article>;
            })}</div>
          </section>
          <aside aria-label="Resumen de conexiones" className={compact ? "" : "min-h-0 overflow-y-auto"}>
            <h2 className="text-[21px] font-bold text-deep">Resumen de conexiones</h2>
            <div className="mt-4 border-l-4 border-cta bg-soft/60 px-5 py-4">
              <div aria-live="polite" aria-atomic="true"><p className="text-[32px] font-bold text-deep">{count} <span className="text-[16px] font-normal">de 5 fuentes conectadas</span></p><p className="mt-1 text-[15px] font-semibold text-cta">{percent}% completado{busy ? " · Conectando fuentes..." : ""}</p></div>
              <div role="progressbar" aria-label="Fuentes conectadas" aria-valuemin={0} aria-valuemax={5} aria-valuenow={count} className="mt-3 flex gap-1">{TOOL_KEYS.map((key, i) => <span key={key} className={`h-2 flex-1 rounded-full transition-colors motion-reduce:transition-none ${i < count ? "bg-cta" : "bg-border"}`} />)}</div>
              <p className="mt-4 text-[14px] font-semibold text-deep">Fuentes disponibles para configurar permisos</p>
              {available.length ? <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">{available.map((key) => <li key={key} className="flex items-center gap-2 text-[14px] text-deep"><Check className="h-4 w-4 text-cta" />{TOOLS[key].name}</li>)}</ul> : <p className="mt-2 text-[14px] text-muted-foreground">Todavía no hay conexiones configuradas.</p>}
              <p className="mt-4 border-t border-cta/20 pt-3 text-[14px] text-muted-foreground">Herramientas que mencionaste: <b className="text-deep">{interview.tools.join(", ") || "Sin herramientas seleccionadas"}</b></p>
            </div>
            <section className="mt-5 border-t pt-5"><div className="flex items-center gap-3"><img src={amanita.url} alt="Amanita, agente de seguridad" className="h-12 w-12 object-contain" /><h3 className="text-[18px] font-bold text-deep">Tus permisos, bajo tu control</h3></div><p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">Conectar no significa conceder acceso a todo: Amanita validará permisos específicos en el siguiente paso.</p><p className="mt-2 flex items-start gap-2 text-[14px] text-deep"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cta" /> Sin accesos concedidos ni datos consultados. Tú autorizarás los ámbitos de solo lectura.</p></section>
            <section className="mt-5 border-t pt-4"><h3 className="text-[16px] font-semibold text-deep">Lo que sigue</h3><ol className="mt-2 space-y-2 text-[14px] text-muted-foreground"><li>05 · Revisar permisos con Amanita</li><li>06 · Preparar el mapa de conocimiento</li><li>07 · Iniciar el análisis simulado</li></ol></section>
          </aside>
        </div>
        <footer className={`mt-5 flex shrink-0 gap-4 border-t pt-5 ${compact ? "flex-col" : "items-center justify-between"}`}>
          <p id="connection-requirement" className="max-w-[490px] text-[14px] leading-snug text-muted-foreground" aria-live="polite">{!canContinue ? `Conecta ${3 - count} ${3 - count === 1 ? "fuente más" : "fuentes más"} para continuar. Se requieren al menos 3 de 5.` : count < 5 ? `Puedes continuar con ${count} fuentes. Faltan ${5 - count} para tener toda la cobertura; podrás volver a conectarlas.` : "Las cinco fuentes están listas para revisar sus permisos."}</p>
          <div className={`flex gap-3 ${compact ? "flex-col" : ""}`}><Button variant="outline" onClick={() => go(3)} className="h-[52px] px-6 text-[16px] hover:bg-soft"><ArrowLeft /> Volver</Button><Button disabled={!canContinue} aria-describedby="connection-requirement" onClick={() => go(5)} className="h-[52px] px-6 text-[16px] hover:bg-cta">Continuar a permisos <ArrowRight /></Button></div>
        </footer>
      </main>
    </div>
  );
}