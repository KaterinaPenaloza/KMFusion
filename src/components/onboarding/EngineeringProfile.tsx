import { ArrowLeft, ArrowRight, Check, Code2, GitBranch, LockKeyhole, ShieldCheck, Target, Ticket, Users } from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/brand/logo.png.asset.json";
import cordy from "@/assets/brand/cordy.png.asset.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AREA_GOALS, AREA_PRIORITIES, AREA_PROCESSES, engineeringError, engineeringSignals, priorityLabel } from "@/lib/engineering-profile";
import { firstName, roleLabel } from "@/lib/interview";
import { SCREEN_TITLES, useOnboarding, type ScreenId } from "./state";

export function EngineeringProfile() {
  const { engineering: p, saveEngineering, interview, go } = useOnboarding();
  const signals = engineeringSignals(p);
  const toggle = (key: "goals" | "processes", value: string) => saveEngineering({
    ...p, [key]: p[key].includes(value) ? p[key].filter((v) => v !== value) : [...p[key], value],
  });
  const advance = () => {
    const error = engineeringError(p);
    if (error) { toast.error(error); return; }
    saveEngineering(p);
    go(4);
  };

  return (
    <div className="flex h-full w-full bg-background text-foreground">
      <aside className="flex w-[280px] shrink-0 flex-col border-r bg-card px-6 py-7">
        <img src={logo.url} alt="Mycelium" className="h-[64px] w-auto self-start" />
        <p className="mt-10 text-[13px] font-semibold uppercase text-muted-foreground">Tu espacio, paso a paso</p>
        <ol className="mt-5 space-y-3">
          {([1, 2, 3, 4, 5, 6, 7] as ScreenId[]).map((id) => (
            <li key={id} className={`flex items-center gap-3 rounded-lg px-3 py-3 text-[16px] ${id === 3 ? "bg-soft font-semibold text-deep" : "text-muted-foreground"}`} aria-current={id === 3 ? "step" : undefined}>
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] ${id <= 3 ? "bg-deep text-primary-foreground" : "border"}`}>{id < 3 ? <Check className="h-4 w-4" /> : id}</span>
              {SCREEN_TITLES[id]}
            </li>
          ))}
        </ol>
        <div className="mt-auto border-t pt-5">
          <p className="text-[16px] font-semibold text-deep">Andina Tech</p>
          <p className="mt-1 text-[14px] text-muted-foreground">Empresa ficticia · 28 personas</p>
          <p className="mt-2 flex items-center gap-2 text-[14px] text-cordy"><Users className="h-4 w-4" /> Ingeniería · 12 personas</p>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col px-10 py-7">
        <header>
          <div className="flex items-center justify-between">
            <p className="text-[16px] text-muted-foreground">Configuración <span className="mx-2">/</span> <span className="font-semibold text-deep">Área de Ingeniería</span></p>
            <span className="rounded-full border bg-card px-3 py-1 text-[13px] text-muted-foreground">Datos simulados</span>
          </div>
          <div className="mt-5 flex items-center gap-4">
            <span className="text-[15px] font-semibold text-deep">Paso 3 de 7</span>
            <div className="flex w-[420px] gap-2" aria-label="Paso 3 de 7">{[1, 2, 3, 4, 5, 6, 7].map((i) => <span key={i} className={`h-2 flex-1 rounded-full ${i <= 3 ? "bg-cta" : "bg-border"}`} />)}</div>
          </div>
          <h1 className="mt-5 font-display text-[38px] font-extrabold leading-tight text-deep">Conozcamos tu área de Ingeniería</h1>
          <p className="mt-2 max-w-[1100px] text-[17px] leading-relaxed text-muted-foreground">
            {interview.name.trim() ? `${firstName(interview)}, como ${roleLabel(interview)}, ` : "Empecemos por cómo trabaja tu equipo: "}
            {interview.goals[0] ? `tu foco es ${interview.goals[0].toLowerCase()}. ` : ""}Define qué importa y qué procesos exploraremos con tu permiso.
          </p>
        </header>

        <div className="mt-6 grid min-h-0 flex-1 grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-8">
          <div className="min-h-0 overflow-y-auto pr-1">
            <section aria-labelledby="area-goals" className="pb-4">
              <h2 id="area-goals" className="flex items-center gap-2 text-[21px] font-bold text-deep"><Target className="h-5 w-5 text-cta" /> Objetivos del área</h2>
              <p className="mt-1 text-[15px] text-muted-foreground">Elige uno o más objetivos para tu equipo.</p>
              <div role="group" aria-label="Objetivos del área" className="mt-3 flex flex-wrap gap-3">
                {AREA_GOALS.map((v) => <Selection key={v} label={v} selected={p.goals.includes(v)} onClick={() => toggle("goals", v)} />)}
              </div>
            </section>
            <section aria-labelledby="area-processes" className="border-t py-4">
              <h2 id="area-processes" className="flex items-center gap-2 text-[21px] font-bold text-deep"><Code2 className="h-5 w-5 text-cordy" /> Procesos del equipo</h2>
              <p className="mt-1 text-[15px] text-muted-foreground">Selecciona los recorridos que forman parte del día a día.</p>
              <div role="group" aria-label="Procesos del equipo" className="mt-3 grid grid-cols-2 gap-3">
                {AREA_PROCESSES.map((v) => <Selection key={v} label={v} selected={p.processes.includes(v)} onClick={() => toggle("processes", v)} />)}
              </div>
            </section>
            <section aria-labelledby="area-priority" className="border-t pt-4">
              <h2 id="area-priority" className="text-[21px] font-bold text-deep">Prioridad inmediata <span className="text-[14px] font-normal text-muted-foreground">· opcional</span></h2>
              <div className="mt-3 grid grid-cols-2 gap-3" role="group" aria-label="Prioridad inmediata">
                {AREA_PRIORITIES.map((v) => <Selection key={v} label={v} selected={p.priority === v} onClick={() => saveEngineering({ ...p, priority: p.priority === v ? "" : v })} />)}
              </div>
              <div className="mt-3 h-[64px]">
                {p.priority === "Otros" ? <label className="block text-[14px] text-deep">Tu prioridad en pocas palabras
                  <Input value={p.customPriority} maxLength={80} onChange={(e) => saveEngineering({ ...p, customPriority: e.target.value })} placeholder="Ej. Mejorar coordinación del equipo" className="mt-1 h-10 bg-card text-[16px] md:text-[16px]" />
                </label> : <p className="text-[14px] text-muted-foreground">Esto orienta las primeras líneas de investigación; no anticipa resultados.</p>}
              </div>
            </section>
          </div>

          <aside className="min-h-0 overflow-y-auto" aria-label="Resumen del equipo">
            <div className="flex items-center gap-3">
              <img src={cordy.url} alt="Cordy, agente de Ingeniería" className="h-[65px] w-[65px] shrink-0 object-contain" />
              <div><p className="text-[14px] font-semibold text-cordy">Cordy · Ingeniería</p><h2 className="mt-1 text-[21px] font-bold leading-snug text-deep">Así entenderá Mycelium a tu equipo</h2></div>
            </div>
            <div className="mt-4 border-l-4 border-cta bg-soft/60 px-5 py-4" aria-live="polite" aria-atomic="true">
              <div className="flex gap-6 text-deep"><p><b className="text-[28px]">{p.goals.length}</b> <span className="text-[14px]">objetivos</span></p><p><b className="text-[28px]">{p.processes.length}</b> <span className="text-[14px]">procesos</span></p></div>
              <dl className="mt-3 space-y-2 text-[15px] leading-snug">
                <SummaryRow title="Objetivos" value={p.goals.join(" · ") || "Selecciona al menos uno"} />
                <SummaryRow title="Procesos" value={p.processes.join(" · ") || "Selecciona al menos uno"} />
                <SummaryRow title="Primera prioridad" value={priorityLabel(p)} />
                <SummaryRow title="Primer análisis sugerido" value={signals.suggested} />
              </dl>
              <p className="mt-3 flex items-start gap-2 border-t border-cta/20 pt-3 text-[13px] text-muted-foreground"><LockKeyhole className="mt-0.5 h-4 w-4 shrink-0" /> Solo después de conectar fuentes y autorizar su lectura. No hay hallazgos ni análisis reales todavía.</p>
            </div>
            <div className="mt-4 space-y-3">
              {signals.tickets && <div className="rounded-lg border bg-card p-4"><p className="flex items-center gap-2 text-[16px] font-semibold text-deep"><Ticket className="h-5 w-5 text-cta" /> Recorrido de tickets</p><p className="mt-1 text-[14px] leading-snug text-muted-foreground">Identificaremos estados, tiempos de espera y recorridos de tickets cuando conectes Jira y autorices el acceso.</p></div>}
              {signals.deploys && <div className="rounded-lg border bg-card p-4"><p className="flex items-center gap-2 text-[16px] font-semibold text-deep"><GitBranch className="h-5 w-5 text-cordy" /> Cambios y despliegues</p><p className="mt-1 text-[14px] leading-snug text-muted-foreground">Exploraremos relaciones entre cambios y entregas cuando conectes GitHub y Jenkins con permiso de solo lectura.</p></div>}
            </div>
          </aside>
        </div>

        <footer className="mt-5 flex shrink-0 items-center justify-between gap-5 border-t pt-5">
          <p className="flex max-w-[500px] items-center gap-2 text-[14px] text-muted-foreground"><ShieldCheck className="h-6 w-6 shrink-0 text-cta" /> Tú eliges las fuentes. Amanita revisará los permisos en el siguiente paso.</p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => go(2)} className="h-[54px] px-6 text-[17px] hover:bg-soft"><ArrowLeft /> Volver</Button>
            <Button onClick={advance} className="h-[54px] bg-deep px-6 text-[17px] hover:bg-cta">Guardar y conectar herramientas <ArrowRight /></Button>
          </div>
        </footer>
      </main>
    </div>
  );
}

function Selection({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return <Button variant="outline" aria-pressed={selected} onClick={onClick} className={`h-[48px] justify-start gap-2 border-2 px-4 text-[16px] transition-colors motion-reduce:transition-none ${selected ? "border-cta bg-soft text-deep hover:bg-soft" : "border-border bg-card text-muted-foreground hover:border-cta/50 hover:bg-soft/40"}`}>
    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${selected ? "border-cta bg-cta text-primary-foreground" : "border-input"}`} aria-hidden="true">{selected && <Check className="h-3.5 w-3.5" />}</span>{label}
  </Button>;
}

function SummaryRow({ title, value }: { title: string; value: string }) {
  return <div><dt className="text-[13px] text-muted-foreground">{title}</dt><dd className="mt-1 break-words font-medium text-deep">{value}</dd></div>;
}