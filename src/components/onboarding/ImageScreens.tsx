import { useEffect, useState, type ReactNode } from "react";
import { Check, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import s1 from "@/assets/onboarding/01-bienvenida.png.asset.json";
import s2 from "@/assets/onboarding/02-entrevista-myko.png.asset.json";
import s3 from "@/assets/onboarding/03-caracterizacion-ingenieria.png.asset.json";
import s4 from "@/assets/onboarding/04-conexion-herramientas.png.asset.json";
import s5 from "@/assets/onboarding/05-permisos-amanita.png.asset.json";
import s6 from "@/assets/onboarding/06-mapa-conocimiento.png.asset.json";
import s7 from "@/assets/onboarding/07-analisis-inicial.png.asset.json";
import amanita from "@/assets/brand/amanita.png.asset.json";
import { useOnboarding, type ScreenId } from "./state";
import { Modal } from "./ui";
import { SourceModal, TOOLS, type ToolKey } from "./sources";

export const IMAGE_SRC: Record<number, string> = {
  1: s1.url, 2: s2.url, 3: s3.url, 4: s4.url, 5: s5.url, 6: s6.url, 7: s7.url,
};

type Box = [number, number, number, number]; // x1, y1, x2, y2 in mockup pixels

const pos = ([x1, y1, x2, y2]: Box) => ({ left: x1, top: y1, width: x2 - x1, height: y2 - y1 });

/** Transparent clickable area placed exactly over a button drawn in the mockup. */
function Hotspot({
  box, label, onClick, children, className = "", pressed,
}: {
  box: Box; label: string; onClick: () => void; children?: ReactNode; className?: string; pressed?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      style={pos(box)}
      className={`absolute cursor-pointer rounded-xl outline-none transition-shadow hover:ring-4 hover:ring-cta/25 focus-visible:ring-4 focus-visible:ring-cta/60 ${className}`}
    >
      {children}
    </button>
  );
}

/** Opaque patch drawn over the mockup to reflect live state. */
function Patch({ box, children, className = "" }: { box: Box; children?: ReactNode; className?: string }) {
  return (
    <div aria-hidden style={pos(box)} className={`pointer-events-none absolute flex items-center ${className}`}>
      {children}
    </div>
  );
}

const BACK: Record<number, Box> = {
  2: [1093, 774, 1297, 830], 3: [1117, 857, 1309, 913], 4: [1122, 856, 1311, 912],
  5: [1120, 855, 1310, 911], 6: [1119, 855, 1308, 911], 7: [1076, 856, 1268, 912],
};
const NEXT: Record<number, Box> = {
  2: [1322, 774, 1623, 830], 3: [1334, 857, 1637, 913], 4: [1337, 856, 1637, 912],
  5: [1335, 855, 1636, 911], 6: [1333, 855, 1636, 911], 7: [1287, 856, 1638, 912],
};

export function ImageScreen({ id }: { id: ScreenId }) {
  const { next, back } = useOnboarding();
  const [title] = [
    {
      1: "Bienvenida a Mycelium", 2: "Conozcamos tu empresa", 3: "Conozcamos tu área de Ingeniería",
      4: "Conectemos tus herramientas", 5: "Validación de permisos con Amanita",
      6: "Mapa del conocimiento empresarial", 7: "Análisis inteligente inicial",
    }[id as 1],
  ];
  return (
    <div className="relative h-full w-full">
      <img
        src={IMAGE_SRC[id]}
        alt={`Pantalla ${id} de 7: ${title}`}
        width={1672}
        height={941}
        className="absolute inset-0 h-full w-full select-none object-contain"
        draggable={false}
        fetchPriority="high"
      />
      <h1 className="sr-only">{title}</h1>
      {id === 1 && <Hotspot box={[343, 746, 614, 811]} label="Comenzar" onClick={next} />}
      {BACK[id] && <Hotspot box={BACK[id]!} label="Volver" onClick={back} />}
      {id === 3 && <Screen3 />}
      {id === 4 && <Screen4 />}
      {id === 5 && <Screen5 />}
      {id === 6 && <Screen6 />}
      {id === 7 && <Screen7 />}
      {id !== 1 && id !== 4 && id !== 5 && NEXT[id] && (
        <Hotspot
          box={NEXT[id]!}
          label={id === 6 ? "Analizar mi empresa" : id === 7 ? "Ver Radiografía Inteligente" : "Continuar"}
          onClick={next}
        />
      )}
    </div>
  );
}

/* 03 · objetivos y procesos del área (chips seleccionables) */
const CHIPS: { key: string; label: string; box: Box }[] = [
  { key: "obj-disp", label: "Mantener la disponibilidad", box: [416, 317, 626, 356] },
  { key: "obj-func", label: "Liberar nuevas funcionalidades", box: [640, 317, 872, 356] },
  { key: "obj-efi", label: "Mejorar la eficiencia", box: [887, 317, 1059, 356] },
  { key: "pro-dev", label: "Desarrollo", box: [416, 439, 527, 478] },
  { key: "pro-cicd", label: "Despliegue (CI/CD)", box: [546, 439, 716, 478] },
  { key: "pro-inc", label: "Gestión de incidentes", box: [735, 439, 921, 478] },
  { key: "pro-sop", label: "Soporte y mantenimiento", box: [940, 439, 1152, 478] },
];
function Screen3() {
  const { toggle, isOn } = useOnboarding();
  return (
    <>
      {CHIPS.map((c) => {
        const on = isOn(c.key, true);
        return (
          <Hotspot key={c.key} box={c.box} label={c.label} pressed={on} onClick={() => toggle(c.key, true)}
            className={on ? "" : "bg-card/80 ring-1 ring-border"}>
            {!on && <span className="text-[15px] text-muted-foreground">{c.label}</span>}
          </Hotspot>
        );
      })}
    </>
  );
}

/* 04 · conexiones simuladas */
function Screen4() {
  const { connected, connect, next } = useOnboarding();
  const rows: { key: "slack" | "drive"; box: Box }[] = [
    { key: "slack", box: [949, 609, 1105, 652] },
    { key: "drive", box: [949, 712, 1105, 755] },
  ];
  const count = Object.values(connected).filter((v) => v === "done").length;
  const pct = Math.round((count / 5) * 100);
  const missing = rows.filter((r) => connected[r.key] !== "done");
  return (
    <>
      {rows.map((r) => {
        const st = connected[r.key];
        const name = TOOLS[r.key].name;
        return st === "idle" ? (
          <Hotspot key={r.key} box={r.box} label={`Conectar ${name}`} onClick={() => connect(r.key)} />
        ) : (
          <Patch key={r.key} box={r.box} className="justify-center gap-2 rounded-xl bg-soft text-[18px] font-semibold text-deep">
            {st === "connecting" ? <><Loader2 className="h-5 w-5 animate-spin" /> Conectando…</> : <><Check className="h-5 w-5" /> Conectado</>}
          </Patch>
        );
      })}
      {count > 3 && (
        <>
          <Patch box={[1250, 304, 1560, 338]} className="bg-card text-[17px] text-muted-foreground">
            {count} de 5 herramientas conectadas
          </Patch>
          <Patch box={[1176, 346, 1618, 373]} className="gap-3 bg-card">
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-border">
              <div className="h-full rounded-full bg-cta transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
            <span className="w-12 text-right text-[17px] font-semibold text-foreground">{pct}%</span>
          </Patch>
        </>
      )}
      <Hotspot
        box={NEXT[4]!}
        label="Continuar"
        onClick={() => {
          if (missing.length) {
            toast("Faltan herramientas por conectar", {
              description: `Conecta ${missing.map((m) => TOOLS[m.key].name).join(" y ")} para completar el mapa (conexión simulada).`,
              action: { label: "Conectar ahora", onClick: () => missing.forEach((m) => connect(m.key)) },
            });
            return;
          }
          next();
        }}
      />
    </>
  );
}

/* 05 · permisos solo lectura */
const PERMS: { key: string; label: string; x: number; y: number; on: boolean; tool: ToolKey }[] = [
  { key: "gh-repo", label: "GitHub: Repositorios", x: 665, y: 293, on: true, tool: "github" },
  { key: "gh-pr", label: "GitHub: Pull requests", x: 853, y: 293, on: true, tool: "github" },
  { key: "gh-iss", label: "GitHub: Issues", x: 665, y: 331, on: true, tool: "github" },
  { key: "gh-code", label: "GitHub: Código (lectura)", x: 853, y: 331, on: false, tool: "github" },
  { key: "jk-pipe", label: "Jenkins: Pipelines", x: 665, y: 405, on: true, tool: "jenkins" },
  { key: "jk-hist", label: "Jenkins: Historial de builds", x: 853, y: 405, on: true, tool: "jenkins" },
  { key: "jk-logs", label: "Jenkins: Logs de ejecución", x: 665, y: 441, on: false, tool: "jenkins" },
  { key: "ji-inc", label: "Jira: Incidentes", x: 665, y: 505, on: true, tool: "jira" },
  { key: "ji-task", label: "Jira: Tareas", x: 853, y: 505, on: true, tool: "jira" },
  { key: "ji-back", label: "Jira: Backlog", x: 665, y: 543, on: true, tool: "jira" },
  { key: "ji-com", label: "Jira: Comentarios", x: 853, y: 543, on: false, tool: "jira" },
  { key: "sl-msg", label: "Slack: Mensajes (lectura)", x: 665, y: 608, on: true, tool: "slack" },
  { key: "sl-file", label: "Slack: Archivos compartidos", x: 866, y: 608, on: false, tool: "slack" },
  { key: "sl-men", label: "Slack: Menciones al equipo", x: 665, y: 646, on: true, tool: "slack" },
  { key: "dr-doc", label: "Drive: Documentos", x: 669, y: 710, on: true, tool: "drive" },
  { key: "dr-man", label: "Drive: Manuales", x: 866, y: 710, on: true, tool: "drive" },
  { key: "dr-proc", label: "Drive: Procedimientos", x: 669, y: 748, on: true, tool: "drive" },
  { key: "dr-otr", label: "Drive: Otros", x: 866, y: 748, on: false, tool: "drive" },
];
function Screen5() {
  const { toggle, isOn, next } = useOnboarding();
  const [open, setOpen] = useState(false);
  const active = PERMS.filter((p) => isOn(p.key, p.on));
  return (
    <>
      {PERMS.map((p) => {
        const on = isOn(p.key, p.on);
        return (
          <Hotspot key={p.key} box={[p.x - 16, p.y - 17, p.x + 150, p.y + 17]} label={p.label} pressed={on}
            onClick={() => toggle(p.key, p.on)} className="rounded-md">
            <span
              className={`absolute flex h-[26px] w-[26px] items-center justify-center rounded-[5px] border-2 ${on ? "border-cta bg-cta text-primary-foreground" : "border-border bg-card"}`}
              style={{ left: 3, top: 4 }}
            >
              {on && <Check className="h-4 w-4" strokeWidth={3} />}
            </span>
          </Hotspot>
        );
      })}
      <Hotspot box={NEXT[5]!} label="Continuar" onClick={() => setOpen(true)} />
      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Amanita validó tus permisos"
        description="Revisión simulada. Mycelium no obtiene accesos reales en este prototipo."
        icon={<img src={amanita.url} alt="" className="h-12 w-12 rounded-full" />}
        confirmLabel="Confirmar permisos de solo lectura"
        onConfirm={() => { setOpen(false); next(); }}
      >
        <ul className="space-y-2 text-sm">
          {[
            "Todos los accesos son de solo lectura: no se crean, editan ni borran datos.",
            "Se respetan los permisos que ya existen en cada herramienta.",
            "Las conexiones se pueden revocar en cualquier momento.",
            `${active.length} de ${PERMS.length} tipos de información seleccionados.`,
          ].map((t) => (
            <li key={t} className="flex gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cta" />{t}</li>
          ))}
        </ul>
        <div className="mt-4 grid grid-cols-5 gap-2">
          {(Object.keys(TOOLS) as ToolKey[]).map((k) => (
            <div key={k} className="rounded-lg border p-2 text-center">
              <img src={TOOLS[k].logo} alt="" className="mx-auto h-7 w-7 rounded" />
              <p className="mt-1 text-xs font-medium">{TOOLS[k].name}</p>
              <p className="text-[11px] text-muted-foreground">{active.filter((a) => a.tool === k).length} ámbitos</p>
            </div>
          ))}
        </div>
      </Modal>
    </>
  );
}

/* 06 · mapa: cada fuente abre su detalle */
function Screen6() {
  const [tool, setTool] = useState<ToolKey | null>(null);
  const nodes: { key: ToolKey; box: Box }[] = [
    { key: "github", box: [609, 265, 822, 337] },
    { key: "jira", box: [348, 381, 573, 455] },
    { key: "jenkins", box: [853, 381, 1089, 455] },
    { key: "slack", box: [354, 561, 576, 650] },
    { key: "drive", box: [850, 561, 1084, 650] },
  ];
  return (
    <>
      {nodes.map((n) => (
        <Hotspot key={n.key} box={n.box} label={`Ver datos de ${TOOLS[n.key].name}`} onClick={() => setTool(n.key)} />
      ))}
      <SourceModal tool={tool} onClose={() => setTool(null)} />
    </>
  );
}

/* 07 · el análisis llega al 100% */
function Screen7() {
  const { analysisDone, setAnalysisDone } = useOnboarding();
  const [pct, setPct] = useState(analysisDone ? 100 : 78);
  useEffect(() => {
    if (pct >= 100) { setAnalysisDone(true); return; }
    const t = setTimeout(() => setPct((p) => Math.min(100, p + 2)), 90);
    return () => clearTimeout(t);
  }, [pct, setAnalysisDone]);
  const done = pct >= 100;
  return (
    <>
      <div role="status" aria-live="polite" className="sr-only">{done ? "Análisis completado" : `Analizando: ${pct}%`}</div>
      <Patch box={[1010, 482, 1066, 508]} className="justify-end bg-soft text-[16px] font-semibold text-foreground">
        {done ? <span className="text-[13px] font-normal">Completado</span> : `${pct}%`}
      </Patch>
      {done && (
        <Patch box={[598, 527, 630, 557]} className="justify-center bg-card">
          <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-cta text-primary-foreground"><Check className="h-4 w-4" strokeWidth={3} /></span>
        </Patch>
      )}
      <Patch box={[330, 598, 1070, 628]} className="gap-4 bg-card">
        <div className="h-[15px] flex-1 overflow-hidden rounded-full bg-border">
          <div className="h-full rounded-full bg-cta transition-all" style={{ width: `${pct}%` }} />
        </div>
        <span className="w-14 text-right text-[22px] font-semibold text-foreground">{pct}%</span>
      </Patch>
    </>
  );
}
