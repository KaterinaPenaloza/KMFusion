import { AlertTriangle, ArrowRight, Bot, Clock, GitBranch, Link2, Rocket, Timer, Users, UserRound } from "lucide-react";
import cordy from "@/assets/brand/cordy.png.asset.json";
import bolete from "@/assets/brand/bolete.png.asset.json";
import { useOnboarding, type ScreenId } from "../state";
import { Shell } from "../Shell";
import { firstName } from "@/lib/interview";
import { Card, Pill } from "../ui";

const KPIS = [
  { icon: AlertTriangle, value: "87", label: "Incidentes", hint: "Jira · últimos 3 meses" },
  { icon: Rocket, value: "31", label: "Despliegues", hint: "Jenkins · últimos 3 meses" },
  { icon: Users, value: "12", label: "Personas", hint: "Equipo de Ingeniería" },
  { icon: Timer, value: "416 h/año", label: "Ahorro potencial", hint: "Estimación ilustrativa (8 h/sem)" },
];

const FINDINGS: {
  n: number; to: ScreenId; icon: typeof Link2; title: string; text: string; cta: string; agent: "cordy" | "bolete"; level: string; sources: string;
}[] = [
  { n: 1, to: 9, icon: Link2, title: "Incidentes aparentemente independientes", text: "7 de 10 incidentes de disponibilidad ocurrieron dentro de las 24 h siguientes a un despliegue.", cta: "Explorar correlaciones", agent: "cordy", level: "Prioridad alta", sources: "GitHub · Jenkins · Jira" },
  { n: 2, to: 12, icon: UserRound, title: "Dependencia crítica de conocimiento", text: "El 80% de las resoluciones de infraestructura las realiza un solo ingeniero.", cta: "Ver dependencia", agent: "cordy", level: "Prioridad alta", sources: "Jira · Slack · Drive" },
  { n: 3, to: 13, icon: Clock, title: "Cuellos de botella operacionales", text: "El 65% del tiempo de resolución de solicitudes se va en esperar aprobaciones.", cta: "Ver cuellos de botella", agent: "bolete", level: "Prioridad media", sources: "Jira · Slack" },
  { n: 4, to: 14, icon: Bot, title: "Oportunidades de automatización", text: "4 tareas repetitivas suman 8 h/semana que podrían automatizarse.", cta: "Ver oportunidades", agent: "bolete", level: "Prioridad alta", sources: "Jira · Jenkins · Drive · Slack" },
];

export function Radiografia() {
  const { go, setPlanOpen, interview, interviewDone } = useOnboarding();
  const name = interviewDone ? firstName(interview) : "";
  return (
    <Shell
      title={name ? `Radiografía de Ingeniería preparada para ${name}` : "Radiografía Inteligente de Ingeniería"}
      subtitle={(name && interview.goals[0] ? `Tu prioridad: ${interview.goals[0].toLowerCase()}. ` : "") + "Andina Tech · Ingeniería. Cordy y Bolete revisaron 3 meses de actividad y encontraron 4 hallazgos. Elige uno para explorarlo."}
      secondary={{ label: "Volver al análisis", onClick: () => go(7) }}
      primary={{ label: "Ver plan de mejora", onClick: () => setPlanOpen(true) }}
    >
      <div className="grid grid-cols-4 gap-5">
        {KPIS.map((k) => (
          <Card key={k.label} className="flex items-center gap-4 p-5">
            <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-soft text-cta"><k.icon className="h-7 w-7" /></span>
            <div>
              <p className="font-display text-[30px] font-extrabold leading-none text-deep">{k.value}</p>
              <p className="mt-1 text-[16px] font-semibold">{k.label}</p>
              <p className="text-[13px] text-muted-foreground">{k.hint}</p>
            </div>
          </Card>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-5">
        {FINDINGS.map((f) => (
          <Card key={f.n} className="group flex gap-5 p-6 transition-shadow hover:shadow-md">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-soft text-cta"><f.icon className="h-7 w-7" /></span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-semibold uppercase tracking-wider text-muted-foreground">Hallazgo {f.n}</span>
                <Pill tone={f.level === "Prioridad media" ? "amber" : "green"}>{f.level}</Pill>
              </div>
              <h2 className="mt-1 font-display text-[21px] font-bold text-deep">{f.title}</h2>
              <p className="mt-1 text-[15px] leading-snug text-muted-foreground">{f.text}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="flex items-center gap-2 text-[13px] text-muted-foreground">
                  <img src={f.agent === "cordy" ? cordy.url : bolete.url} alt="" className="h-8 w-8 rounded-full" />
                  {f.agent === "cordy" ? "Cordy" : "Bolete"} · <GitBranch className="h-3.5 w-3.5" /> {f.sources}
                </span>
                <button type="button" onClick={() => go(f.to)}
                  className="inline-flex items-center gap-2 rounded-lg bg-deep px-4 py-2.5 text-[15px] font-semibold text-primary-foreground hover:bg-cta">
                  {f.cta} <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </Shell>
  );
}
