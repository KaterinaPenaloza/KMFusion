import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Heart, Lock, Pencil, Plus, ShieldCheck, Sparkles } from "lucide-react";
import myko from "@/assets/myko.png.asset.json";
import logo from "@/assets/brand/logo.png.asset.json";
import github from "@/assets/brand/github.png.asset.json";
import jenkins from "@/assets/brand/jenkins.png.asset.json";
import jira from "@/assets/brand/jira.png.asset.json";
import slack from "@/assets/brand/slack.png.asset.json";
import drive from "@/assets/brand/drive.png.asset.json";
import {
  AUTOMATE, BOTTLENECK, DEPLOY_LINK, GOALS, HARDEST, INCIDENT_DETECT, KNOWLEDGE_WHERE, OPTIONAL, ROLES, TOOLS, WOW,
  firstName, isValid, roleLabel, sanitize, steps, summarize, type Answers, type StepId,
} from "@/lib/interview";
import { useOnboarding } from "./state";

const LOGOS: Record<string, string> = { GitHub: github.url, Jenkins: jenkins.url, Jira: jira.url, Slack: slack.url, "Google Drive": drive.url };

const GOAL_LINE: Record<string, string> = {
  "Reducir incidentes": "menos incendios",
  "Conectar conocimiento disperso": "encontrar respuestas sin perseguir a nadie",
  "Detectar cuellos de botella": "ver dónde se atasca el trabajo",
  "Automatizar tareas repetitivas": "recuperar horas de trabajo repetitivo",
  "Acelerar onboarding del equipo": "que la gente nueva aprenda más rápido",
};

function prompt(step: StepId, a: Answers): { intro?: string; q: string; hint?: string } {
  const n = firstName(a);
  switch (step) {
    case "intro": return { q: "¡Hola! Soy Myko. ¿Cómo te llamas y cuál es tu rol?", hint: "Así adapto las preguntas a lo que haces." };
    case "goals": return { intro: `Encantado, ${n}.`, q: "¿Qué quieres lograr primero con Mycelium?", hint: "Puedes elegir varias. La primera que marques será tu prioridad." };
    case "incidents": return { intro: "Vamos con los incidentes, que suelen doler más.", q: "¿Cómo detectan y gestionan incidentes hoy?" };
    case "knowledge": return { intro: a.goals.includes("Reducir incidentes") ? "Ahora, el conocimiento que ayuda a resolverlos." : "Hablemos del conocimiento disperso.", q: "Cuando algo falla, ¿dónde buscan la solución?" };
    case "bottleneck": return { intro: "Busquemos dónde se atasca el trabajo.", q: "¿Qué paso es el que más retrasa una solicitud?" };
    case "automate": return { intro: "Vamos por las horas que podrías recuperar.", q: "¿Qué tarea repetitiva les cuesta más tiempo?" };
    case "tools": return { intro: `Gracias, ${n}. Ya casi entiendo cómo trabaja tu equipo.`, q: "¿Qué herramientas usan hoy?", hint: "Solo te lo pregunto. Conectaremos cada una más adelante y solo con tu permiso explícito." };
    case "hardest": return { q: "¿Dónde está la información más difícil de encontrar?" };
    case "wow": return { intro: "Última pregunta, y es la más divertida.", q: "¿Qué debería mostrarte Mycelium en su primer día para que digas «wow»?", hint: "Opcional. Elige una idea, escribe la tuya o salta esta pregunta." };
  }
}

function answerText(step: StepId, a: Answers): string {
  switch (step) {
    case "intro": return `${a.name.trim()} · ${roleLabel(a)}`;
    case "goals": return a.goals.join(", ");
    case "incidents": return [a.incidentDetect.join(", "), a.deployWorry === "Sí" ? `Despliegues: ${a.deployLink.toLowerCase()}` : "Despliegues: no es la preocupación"].join(" · ");
    case "knowledge": return a.knowledgeWhere.join(", ");
    case "bottleneck": return a.bottleneck;
    case "automate": return a.automate;
    case "tools": return a.tools.join(", ");
    case "hardest": return a.hardest;
    case "wow": return [...a.wow, a.wowText.trim()].filter(Boolean).join(" · ") || "Omitida";
  }
}

export function Interview() {
  const { interview, interviewDone, saveInterview, go } = useOnboarding();
  const [a, setA] = useState<Answers>(interview);
  const list = useMemo(() => steps(a), [a]);
  const [idx, setIdx] = useState(interviewDone ? 99 : 0);
  const pos = Math.min(idx, list.length); // list.length = resumen
  const step = list[pos];
  const headRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => { headRef.current?.focus(); }, [pos]);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA((p) => sanitize({ ...p, [k]: v }));
  const toggleIn = (k: "goals" | "incidentDetect" | "knowledgeWhere" | "tools" | "wow", v: string) =>
    setA((p) => sanitize({ ...p, [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v] }));

  const valid = step ? isValid(step, a) : true;
  const forward = () => { if (valid) setIdx(pos + 1); };
  const backward = () => (pos === 0 ? go(1) : setIdx(pos - 1));
  const skip = () => { if (step === "wow") { setA((p) => ({ ...p, wow: [], wowText: "" })); setIdx(pos + 1); } };

  const history = list.slice(0, pos);

  return (
    <div className="flex h-full w-full bg-background text-foreground">
      <aside className="flex w-[300px] shrink-0 flex-col border-r bg-card/60 px-6 pt-6">
        <img src={logo.url} alt="Mycelium" className="h-[64px] w-auto self-start" />
        <p className="mt-10 text-[13px] font-semibold uppercase tracking-wider text-muted-foreground">Entrevista con Myko</p>
        <ol className="mt-4 space-y-1">
          {list.map((s, i) => {
            const done = i < pos;
            return (
              <li key={s}>
                <button type="button" disabled={i > pos} onClick={() => setIdx(i)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-cta disabled:cursor-default ${i === pos ? "bg-soft font-semibold text-deep" : done ? "text-deep hover:bg-soft/60" : "text-muted-foreground"}`}>
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${done ? "bg-cta text-primary-foreground" : i === pos ? "bg-deep text-primary-foreground" : "bg-muted"}`}>
                    {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                  </span>
                  <span className="truncate">{LABEL[s]}</span>
                </button>
              </li>
            );
          })}
          <li>
            <span className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] ${pos === list.length ? "bg-soft font-semibold text-deep" : "text-muted-foreground"}`}>
              <Sparkles className="h-6 w-6 p-0.5" /> Resumen
            </span>
          </li>
        </ol>
        <div className="mt-auto mb-8 rounded-xl bg-soft p-4 text-[13px] text-deep">
          <p className="flex items-center gap-2 font-semibold"><Lock className="h-4 w-4" /> Nada se conecta todavía</p>
          <p className="mt-1 text-muted-foreground">Myko solo conversa. Pediremos permiso antes de leer cualquier información.</p>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col px-14 pt-8 pb-8">
        <div className="flex items-center gap-5">
          <p className="text-[17px] font-bold">{pos < list.length ? `Pregunta ${pos + 1} de ${list.length}` : "Resumen de la entrevista"}</p>
          <div className="flex h-[9px] w-[460px] overflow-hidden rounded-full bg-border" role="progressbar" aria-label="Progreso de la entrevista"
            aria-valuemin={0} aria-valuemax={list.length} aria-valuenow={pos}>
            <span className="h-full rounded-full bg-cta transition-all duration-500" style={{ width: `${(pos / list.length) * 100}%` }} />
          </div>
          <span className="rounded-full border border-dashed border-cta/50 px-3 py-0.5 font-mono text-[12px] uppercase tracking-wider text-cta">Simulado por reglas</span>
        </div>

        {/* Historial: últimas respuestas, editables */}
        <div className="mt-6 space-y-3" aria-label="Respuestas anteriores">
          {step && history.slice(-2).map((s) => (
            <div key={s} className="flex flex-col gap-2 opacity-80">
              <Bubble small>{prompt(s, a).q}</Bubble>
              <div className="flex items-center justify-end gap-2">
                <button type="button" onClick={() => setIdx(list.indexOf(s))} aria-label={`Editar: ${LABEL[s]}`}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-soft hover:text-deep focus-visible:outline-2 focus-visible:outline-cta">
                  <Pencil className="h-4 w-4" />
                </button>
                <p className="max-w-[720px] rounded-2xl rounded-br-sm bg-deep px-4 py-2 text-[15px] text-primary-foreground">{answerText(s, a)}</p>
              </div>
            </div>
          ))}
        </div>

        <section key={pos} className="mt-5 flex min-h-0 flex-1 flex-col animate-in fade-in slide-in-from-bottom-2 duration-300">
          {step ? (
            <>
              <Bubble>
                {prompt(step, a).intro && <span className="mb-1 block text-muted-foreground">{prompt(step, a).intro}</span>}
                <h2 ref={headRef} tabIndex={-1} className="font-display text-[26px] font-bold leading-snug text-deep outline-none">{prompt(step, a).q}</h2>
                {prompt(step, a).hint && <span className="mt-1 block text-[15px] text-muted-foreground">{prompt(step, a).hint}</span>}
              </Bubble>
              <form className="mt-5 ml-[76px] min-h-0 flex-1" onSubmit={(e) => { e.preventDefault(); forward(); }}>
                <StepInput step={step} a={a} set={set} toggleIn={toggleIn} />
                <button type="submit" hidden aria-hidden tabIndex={-1} />
              </form>
            </>
          ) : (
            <SummaryView a={a} edit={() => setIdx(0)} />
          )}
        </section>

        <div className="mt-4 flex items-center justify-between border-t pt-5">
          <p className="flex items-center gap-2 text-[15px] text-muted-foreground">
            <ShieldCheck className="h-5 w-5 text-cta" /> Tú decides qué se conecta. Myko nunca accede sin tu autorización.
          </p>
          <div className="flex items-center gap-3">
            <button type="button" onClick={backward}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-deep/30 px-6 py-3 text-[17px] font-semibold text-deep hover:bg-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta">
              <ArrowLeft className="h-5 w-5" /> Atrás
            </button>
            {step && OPTIONAL.includes(step) && (
              <button type="button" onClick={skip} className="rounded-xl px-5 py-3 text-[17px] font-semibold text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-cta">
                Omitir
              </button>
            )}
            {step ? (
              <button type="button" onClick={forward} disabled={!valid}
                className="inline-flex items-center gap-2 rounded-xl bg-cta px-8 py-3 text-[17px] font-semibold text-primary-foreground hover:bg-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta disabled:cursor-not-allowed disabled:opacity-40">
                {pos === list.length - 1 ? "Ver resumen" : "Continuar"} <ArrowRight className="h-5 w-5" />
              </button>
            ) : (
              <button type="button" onClick={() => { saveInterview(sanitize(a)); go(3); }}
                className="inline-flex items-center gap-2 rounded-xl bg-cta px-8 py-3 text-[17px] font-semibold text-primary-foreground hover:bg-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta">
                Confirmar y continuar <ArrowRight className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

const LABEL: Record<StepId, string> = {
  intro: "Tú y tu rol", goals: "Objetivos", incidents: "Incidentes", knowledge: "Conocimiento",
  bottleneck: "Cuellos de botella", automate: "Automatización", tools: "Herramientas", hardest: "Información difícil", wow: "Tu «wow»",
};

function Bubble({ children, small }: { children: ReactNode; small?: boolean }) {
  return (
    <div className="flex items-start gap-4">
      <img src={myko.url} alt="" className={`${small ? "h-9 w-9" : "h-[60px] w-[60px]"} shrink-0 rounded-full bg-soft object-contain`} />
      <div className={`rounded-2xl rounded-tl-sm bg-soft ${small ? "px-4 py-2 text-[15px] text-deep" : "max-w-[900px] px-6 py-4 text-[18px]"}`}>{children}</div>
    </div>
  );
}

function Chip({ on, onClick, children, multi }: { on: boolean; onClick: () => void; children: ReactNode; multi?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} role={multi ? undefined : "radio"} aria-checked={multi ? undefined : on}
      className={`inline-flex items-center gap-2 rounded-full border-2 px-5 py-2.5 text-[16px] font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta ${on ? "border-cta bg-cta text-primary-foreground shadow-sm" : "border-border bg-card text-foreground hover:border-cta/60 hover:bg-soft/50"}`}>
      {on && <Check className="h-4 w-4" />}{children}
    </button>
  );
}

function Group({ label, children, multi }: { label: string; children: ReactNode; multi?: boolean }) {
  return (
    <div role={multi ? "group" : "radiogroup"} aria-label={label} className="flex flex-wrap gap-3">{children}</div>
  );
}

const inputCls = "rounded-xl border-2 border-border bg-card px-4 py-3 text-[17px] outline-none focus:border-cta focus-visible:ring-2 focus-visible:ring-cta/30";

function StepInput({ step, a, set, toggleIn }: {
  step: StepId; a: Answers;
  set: <K extends keyof Answers>(k: K, v: Answers[K]) => void;
  toggleIn: (k: "goals" | "incidentDetect" | "knowledgeWhere" | "tools" | "wow", v: string) => void;
}) {
  const single = (k: "role" | "bottleneck" | "automate" | "hardest" | "deployLink", opts: readonly string[], label: string) => (
    <Group label={label}>{opts.map((o) => <Chip key={o} on={a[k] === o} onClick={() => set(k, o)}>{o}</Chip>)}</Group>
  );
  const multi = (k: "goals" | "incidentDetect" | "knowledgeWhere" | "wow", opts: readonly string[], label: string) => (
    <Group label={label} multi>{opts.map((o) => <Chip multi key={o} on={a[k].includes(o)} onClick={() => toggleIn(k, o)}>{o}</Chip>)}</Group>
  );
  switch (step) {
    case "intro":
      return (
        <div className="space-y-5">
          <label className="flex max-w-[420px] flex-col gap-2 text-[15px] font-semibold text-deep">
            Tu nombre
            <input autoFocus value={a.name} onChange={(e) => set("name", e.target.value)} placeholder="Ej. Alex" maxLength={40} className={inputCls} />
          </label>
          <div>
            <p className="mb-2 text-[15px] font-semibold text-deep">Tu rol</p>
            {single("role", ROLES, "Tu rol")}
          </div>
          {a.role === "Otro" && (
            <label className="flex max-w-[420px] flex-col gap-2 text-[15px] font-semibold text-deep">
              ¿Cuál es tu rol?
              <input autoFocus value={a.roleOther} onChange={(e) => set("roleOther", e.target.value)} placeholder="Ej. CTO" maxLength={40} className={inputCls} />
            </label>
          )}
        </div>
      );
    case "goals":
      return (
        <div>
          {multi("goals", GOALS, "Objetivos")}
          {a.goals.length > 0 && (
            <p className="mt-5 text-[16px] text-deep animate-in fade-in">
              <Sparkles className="mr-1 inline h-4 w-4 text-cta" />
              Entonces lo primero para ti es {GOAL_LINE[a.goals[0]!]}
              {a.goals.length > 1 ? ` (y ${a.goals.length - 1} objetivo${a.goals.length > 2 ? "s" : ""} más)` : ""}. Te haré una pregunta sobre cada uno.
            </p>
          )}
        </div>
      );
    case "incidents":
      return (
        <div className="space-y-5">
          {multi("incidentDetect", INCIDENT_DETECT, "Cómo detectan incidentes")}
          <div>
            <p className="mb-2 text-[16px] font-semibold text-deep">¿Te preocupa que algunos incidentes vengan de despliegues?</p>
            <Group label="Preocupación por despliegues">
              {(["Sí", "No"] as const).map((o) => <Chip key={o} on={a.deployWorry === o} onClick={() => set("deployWorry", o)}>{o}</Chip>)}
            </Group>
          </div>
          {a.deployWorry === "Sí" && (
            <div className="animate-in fade-in slide-in-from-bottom-1">
              <p className="mb-2 text-[16px] font-semibold text-deep">¿Cómo relacionan cambios de código, despliegues e incidentes?</p>
              {single("deployLink", DEPLOY_LINK, "Relación entre cambios y despliegues")}
            </div>
          )}
        </div>
      );
    case "knowledge": return multi("knowledgeWhere", KNOWLEDGE_WHERE, "Dónde buscan soluciones");
    case "bottleneck": return single("bottleneck", BOTTLENECK, "Paso que más retrasa");
    case "automate": return single("automate", AUTOMATE, "Tarea repetitiva más costosa");
    case "tools":
      return (
        <div>
          <Group label="Herramientas" multi>
            {TOOLS.map((t) => (
              <Chip multi key={t} on={a.tools.includes(t)} onClick={() => toggleIn("tools", t)}>
                {LOGOS[t] ? <img src={LOGOS[t]} alt="" className="h-6 w-6 rounded bg-card object-contain" /> : <Plus className="h-5 w-5" />}{t}
              </Chip>
            ))}
          </Group>
          <p className="mt-5 flex items-center gap-2 text-[15px] text-muted-foreground">
            <Lock className="h-4 w-4 text-cta" /> Nunca te pediremos contraseñas ni tokens en esta conversación.
          </p>
        </div>
      );
    case "hardest":
      return (
        <div>
          {single("hardest", HARDEST, "Dónde está la información difícil")}
          {a.hardest === "En la cabeza de alguien" && (
            <p className="mt-5 flex max-w-[820px] items-start gap-2 rounded-xl bg-soft px-4 py-3 text-[16px] text-deep animate-in fade-in">
              <Heart className="mt-0.5 h-5 w-5 shrink-0 text-cta" />
              Te entiendo: depender de una o dos personas clave es agotador para ellas y arriesgado para el equipo. Lo tendremos muy presente.
            </p>
          )}
        </div>
      );
    case "wow":
      return (
        <div className="space-y-4">
          {multi("wow", WOW, "Ideas para el primer día")}
          <label className="flex max-w-[820px] flex-col gap-2 text-[15px] font-semibold text-deep">
            O cuéntalo con tus palabras (opcional)
            <textarea value={a.wowText} onChange={(e) => set("wowText", e.target.value)} rows={2} maxLength={240}
              placeholder="Ej. Saber por qué fallan los despliegues de los viernes" className={`${inputCls} resize-none font-normal`} />
          </label>
        </div>
      );
  }
}

function SummaryView({ a, edit }: { a: Answers; edit: () => void }) {
  const s = summarize(a);
  const rows: [string, ReactNode][] = [
    ["Tu prioridad", s.priority],
    ["Fuentes que conectaremos", s.sources.length ? (
      <span className="flex flex-wrap gap-2">{s.sources.map((t) => (
        <span key={t} className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-[14px]"><img src={LOGOS[t]} alt="" className="h-4 w-4" />{t}</span>
      ))}</span>
    ) : "Las definiremos juntos en el siguiente paso"],
    ["Hipótesis que investigaremos", s.hypotheses.length ? <ul className="list-disc space-y-0.5 pl-5">{s.hypotheses.map((h) => <li key={h}>{h}</li>)}</ul> : "Aún ninguna; partiremos con una exploración general"],
    ["Lo que Mycelium hará primero", <ul key="f" className="list-disc space-y-0.5 pl-5">{s.first.map((h) => <li key={h}>{h}</li>)}</ul>],
  ];
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Bubble>
        <h2 tabIndex={-1} className="font-display text-[26px] font-bold text-deep">Entendí esto de {firstName(a)}</h2>
        <span className="block text-[15px] text-muted-foreground">
          {roleLabel(a)} en Andina Tech. Son hipótesis para verificar con tus datos cuando nos des permiso; todavía no he revisado nada.
        </span>
      </Bubble>
      <dl className="mt-4 ml-[76px] grid grid-cols-2 gap-4">
        {rows.map(([k, v]) => (
          <div key={k} className="rounded-xl border bg-card p-4">
            <dt className="text-[13px] font-semibold uppercase tracking-wider text-muted-foreground">{k}</dt>
            <dd className="mt-1.5 text-[15px] leading-snug text-deep">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 ml-[76px] flex items-center gap-4">
        <button type="button" onClick={edit} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[15px] font-semibold text-cta hover:bg-soft focus-visible:outline-2 focus-visible:outline-cta">
          <Pencil className="h-4 w-4" /> Editar respuestas
        </button>
        <span className="text-[14px] text-muted-foreground">Antes de leer cualquier fuente te pediré permiso, y las decisiones siempre serán de tu equipo.</span>
      </div>
    </div>
  );
}
