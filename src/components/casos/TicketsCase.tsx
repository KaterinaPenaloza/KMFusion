import { useCallback, useState } from "react";
import { Link, getRouteApi } from "@tanstack/react-router";
import { ArrowLeft, Bell, Bot, ChevronLeft, ChevronRight, FolderKanban, Home, Map, MessagesSquare } from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/brand/logo.png.asset.json";
import { Toaster } from "@/components/ui/sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { STAGES, TOTAL_STAGES, clampStage } from "@/lib/tickets-case";
import { Stage1, Stage2, Stage3, Stage4, Stage5, Stage6, Stage7, Stage8, type CaseState, type StageProps } from "./stages";

const route = getRouteApi("/casos/tickets");
const VIEWS = [Stage1, Stage2, Stage3, Stage4, Stage5, Stage6, Stage7, Stage8];

function Sprouts() {
  return (
    <svg aria-hidden viewBox="0 0 240 70" className="w-full">
      <path d="M0 64 Q120 52 240 64 L240 70 L0 70Z" className="fill-soft" />
      {[[30, 1], [70, 0.7], [180, 0.9], [210, 0.6]].map(([x, k]) => (
        <g key={x} transform={`translate(${x} ${60}) scale(${k})`}>
          <rect x={-3} y={-24} width={6} height={24} rx={3} className="fill-card stroke-cta/50" />
          <path d="M-16 -22 Q0 -44 16 -22Z" className="fill-cta/60" />
        </g>
      ))}
      <path d="M120 62 q-6 -18 0 -26 q6 8 0 26" className="fill-leaf/40" />
      <path d="M128 62 q10 -14 18 -14 q-4 10 -18 14" className="fill-leaf/30" />
    </svg>
  );
}

function Sidebar() {
  const soon = () => toast("Fuera del alcance de esta demostración.");
  const items = [{ l: "Inicio", i: Home }, { l: "Conversaciones", i: MessagesSquare, on: true }, { l: "Proyectos", i: FolderKanban }, { l: "Agentes", i: Bot }];
  const spaces = [{ l: "Ingeniería", c: "bg-leaf", on: true }, { l: "Operaciones", c: "bg-bolete" }, { l: "Producto", c: "bg-producto" }];
  return (
    <aside className="sticky top-0 hidden h-screen w-[300px] shrink-0 flex-col border-r bg-soft/40 px-5 pt-6 lg:flex">
      <div className="flex items-center gap-3"><img src={logo.url} alt="" className="h-11 w-11 object-contain" /><span className="font-display text-2xl font-bold text-deep">Mycelium</span></div>
      <nav aria-label="Principal" className="mt-8 space-y-1">
        {items.map((n) => (
          <button key={n.l} type="button" onClick={n.on ? undefined : soon} aria-current={n.on ? "page" : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[16px] ${n.on ? "bg-card font-semibold text-deep shadow-xs" : "text-foreground hover:bg-card/70"}`}>
            <n.i className="h-5 w-5" />{n.l}</button>
        ))}
      </nav>
      <p className="mt-6 px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Espacios</p>
      <div className="mt-2 space-y-1">
        {spaces.map((s) => (
          <button key={s.l} type="button" onClick={s.on ? undefined : soon} className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-[15px] ${s.on ? "font-semibold text-deep" : "hover:bg-card/70"}`}>
            <i className={`h-3 w-3 rounded-full ${s.c}`} />{s.l}</button>
        ))}
      </div>
      <p className="mt-6 px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Casos de uso</p>
      <div className="mt-2 space-y-1 px-1">
        <Link to="/casos" className="block rounded-xl px-3 py-2 text-[15px] hover:bg-card/70">Todos los casos</Link>
        <Link to="/" search={{ pantalla: 8 }} className="flex items-center gap-2 rounded-xl px-3 py-2 text-[15px] hover:bg-card/70"><ArrowLeft className="h-4 w-4" />Volver a Radiografía</Link>
      </div>
      <div className="mt-auto -mx-5"><Sprouts /></div>
    </aside>
  );
}

export function TicketsCase() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const stage = clampStage(search.etapa ?? 1);
  const [st, setSt] = useState<CaseState>({ analysisDone: false, scenario: "criticidad", approved: false });
  const [reached, setReached] = useState(1);
  const [demo, setDemo] = useState(false);
  const set = useCallback((p: Partial<CaseState>) => setSt((s) => ({ ...s, ...p })), []);
  const go = useCallback((n: number) => {
    const t = clampStage(n);
    setReached((r) => (n === 1 ? r : Math.max(r, t)));
    navigate({ search: { etapa: t } });
    window.scrollTo({ top: 0 });
  }, [navigate]);

  const blockedNext = (stage === 2 && !st.analysisDone) || (stage === 6 && !st.approved) || stage === TOTAL_STAGES;
  const View = VIEWS[stage - 1] ?? Stage1;
  const props: StageProps = { go, st, set, demo };
  const name = STAGES[stage - 1] ?? "";

  return (
    <div className="flex min-h-screen bg-linear-to-br from-background via-background to-soft/60 text-foreground">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 px-6 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <Link to="/" search={{ pantalla: 8 }} className="text-sm text-muted-foreground hover:text-deep lg:hidden"><ArrowLeft className="inline h-4 w-4" /> Radiografía</Link>
              <span className="rounded-full border border-leaf/30 bg-soft px-3 py-1 text-sm font-semibold text-deep">Espacio: Ingeniería</span>
              <span className="hidden truncate text-sm text-muted-foreground sm:inline">Caso de uso · Tickets acumulados</span>
            </div>
            <div className="flex items-center gap-3">
              <button type="button" aria-label="Notificaciones" onClick={() => toast("Sin notificaciones nuevas.")} className="relative rounded-full p-2 hover:bg-soft"><Bell className="h-5 w-5" /><i className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-bolete" /></button>
              <span aria-label="Usuario" className="grid h-9 w-9 place-items-center rounded-full bg-deep text-sm font-bold text-primary-foreground">TI</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t px-6 py-2">
            <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Etapa {stage}/{TOTAL_STAGES}</span>
            <span className="text-sm font-semibold text-deep">{name}</span>
            <div className="hidden h-1.5 w-40 overflow-hidden rounded-full bg-muted sm:block"><div className="h-full bg-leaf transition-all duration-500" style={{ width: `${(stage / TOTAL_STAGES) * 100}%` }} /></div>
            <div className="ml-auto flex items-center gap-2">
              <button type="button" onClick={() => go(stage - 1)} disabled={stage === 1} className="inline-flex items-center gap-1 rounded-lg border bg-card px-3 py-1.5 text-sm disabled:opacity-40"><ChevronLeft className="h-4 w-4" />Anterior</button>
              <Popover>
                <PopoverTrigger className="inline-flex items-center gap-1 rounded-lg border bg-card px-3 py-1.5 text-sm"><Map className="h-4 w-4" />Mapa del recorrido</PopoverTrigger>
                <PopoverContent align="end" className="w-72">
                  <label className="mb-3 flex items-center justify-between gap-2 text-sm font-medium">Modo demostración <Switch checked={demo} onCheckedChange={setDemo} /></label>
                  <ol className="space-y-1">
                    {STAGES.map((s, i) => {
                      const n = i + 1; const ok = demo || n <= reached;
                      return <li key={s}><button type="button" disabled={!ok} onClick={() => go(n)} className={`w-full rounded-md px-2 py-1.5 text-left text-sm disabled:opacity-40 ${n === stage ? "bg-soft font-semibold text-deep" : "hover:bg-muted"}`}>{n}. {s}</button></li>;
                    })}
                  </ol>
                  {!demo && <p className="mt-2 text-xs text-muted-foreground">Activa el modo demostración para saltar a etapas no visitadas.</p>}
                </PopoverContent>
              </Popover>
              <button type="button" onClick={() => go(stage + 1)} disabled={blockedNext && !demo} className="inline-flex items-center gap-1 rounded-lg bg-leaf px-3 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-40">Siguiente<ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        </header>
        <main key={stage} className="animate-in fade-in slide-in-from-bottom-2 px-6 py-8 duration-500">
          <View {...props} />
        </main>
      </div>
      <Toaster position="top-center" />
    </div>
  );
}
