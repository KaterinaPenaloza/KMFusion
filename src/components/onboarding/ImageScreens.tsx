import { useEffect, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import s1 from "@/assets/onboarding/01-bienvenida.png.asset.json";
import s2 from "@/assets/onboarding/02-entrevista-myko.png.asset.json";
import s3 from "@/assets/onboarding/03-caracterizacion-ingenieria.png.asset.json";
import s4 from "@/assets/onboarding/04-conexion-herramientas.png.asset.json";
import s5 from "@/assets/onboarding/05-permisos-amanita.png.asset.json";
import s6 from "@/assets/onboarding/06-mapa-conocimiento.png.asset.json";
import s7 from "@/assets/onboarding/07-analisis-inicial.png.asset.json";
import { useOnboarding, type ScreenId } from "./state";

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
