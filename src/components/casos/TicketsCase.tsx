import { useCallback, useState } from "react";
import { Link, getRouteApi } from "@tanstack/react-router";
import { ArrowLeft, Bell, Bot, ChevronLeft, ChevronRight, CircleHelp, FolderKanban, Home, MessagesSquare } from "lucide-react";
import logo from "@/assets/brand/logo.png.asset.json";
import cordy from "@/assets/brand/cordy.png.asset.json";
import bolete from "@/assets/brand/bolete.png.asset.json";
import amanita from "@/assets/brand/amanita.png.asset.json";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { QUESTION, STAGES, TOTAL_STAGES, canViewStage, clampStage } from "@/lib/tickets-case";
import { Stage1, Stage2, Stage3, Stage4, Stage5, Stage6, Stage7, Stage8, type CaseState, type StageProps } from "./stages";

const route = getRouteApi("/casos/tickets");
const VIEWS = [Stage1, Stage2, Stage3, Stage4, Stage5, Stage6, Stage7, Stage8];
const initialState = (): CaseState => ({ analysisDone: false, scenario: "criticidad", approved: false, question: QUESTION });
type Info = "Proyectos" | "Agentes" | "Notificaciones" | null;

export function TicketsCase() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const stage = clampStage(search.etapa ?? 1);
  const [st, setSt] = useState<CaseState>(initialState);
  const [results, setResults] = useState<CaseState | null>(null);
  const [reached, setReached] = useState(stage);
  const [demo, setDemo] = useState(false);
  const [info, setInfo] = useState<Info>(null);
  const set = useCallback((p: Partial<CaseState>) => setSt((s) => ({ ...s, ...p })), []);
  const go = useCallback((n: number) => {
    const t = clampStage(n);
    setReached((r) => Math.max(r, t));
    navigate({ search: { etapa: t } });
    window.scrollTo({ top: 0 });
  }, [navigate]);
  const newConversation = () => {
    if (stage === 8 && st.approved) setResults({ ...st });
    setSt(initialState()); setReached(1); setDemo(false); go(1);
  };
  const reviewResults = results ? () => { setSt({ ...results }); setReached(8); go(8); } : null;
  const allowed = canViewStage(stage, st.approved, demo);
  const blockedNext = !allowed || (stage === 2 && !st.analysisDone) || (stage === 6 && !st.approved) || stage === TOTAL_STAGES;
  const View = VIEWS[stage - 1] ?? Stage1;
  const props: StageProps = { go, st, set, demo, newConversation, reviewResults };
  const name = STAGES[stage - 1] ?? "";

  const sidebarItems = [{ label: "Inicio", icon: Home }, { label: "Conversaciones", icon: MessagesSquare }, { label: "Proyectos", icon: FolderKanban }, { label: "Agentes", icon: Bot }];
  const selectItem = (label: string) => {
    if (label === "Proyectos" || label === "Agentes") { setInfo(label); return; }
    if (label === "Inicio") { newConversation(); return; }
    go(stage);
  };
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="sticky top-0 hidden h-screen w-[250px] shrink-0 flex-col border-r bg-soft/40 px-4 py-6 lg:flex">
        <img src={logo.url} alt="Mycelium" className="h-[64px] w-auto self-start object-contain" />
        <nav aria-label="Principal" className="mt-8 space-y-1">
          {sidebarItems.map(({ label, icon: Icon }) => <Button key={label} variant="ghost" onClick={() => selectItem(label)} aria-current={label === "Conversaciones" ? "page" : undefined} className={`h-12 w-full justify-start gap-3 px-4 text-base ${label === "Conversaciones" ? "bg-card font-semibold text-deep shadow-xs" : ""}`}><Icon />{label}</Button>)}
        </nav>
        <p className="mt-8 px-4 text-xs font-semibold uppercase text-muted-foreground">Espacios</p>
        <Button variant="ghost" className="mt-2 h-11 justify-start gap-3 text-deep" onClick={() => go(stage)}><span className="h-3 w-3 rounded-full bg-leaf" />Ingeniería</Button>
        <nav aria-label="Tu organización" className="mt-auto space-y-2 border-t pt-4">
          <Button asChild variant="ghost" className="w-full justify-start"><Link to="/" search={{ pantalla: 8 }}><ArrowLeft />Radiografía</Link></Button>
          <Button asChild variant="ghost" className="w-full justify-start"><Link to="/" search={{ pantalla: 1 }}>Onboarding</Link></Button>
        </nav>
      </aside>
      <div className="min-w-0 flex-1 pb-20">
        <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
            <div className="min-w-0"><h1 className="text-base font-semibold text-deep">Espacio de Ingeniería <span className="hidden font-normal text-muted-foreground sm:inline">· Conversaciones</span></h1><p className="mt-0.5 text-xs text-muted-foreground">Andina Tech · <span>Datos simulados</span></p></div>
            <div className="flex items-center gap-1">
              <Popover>
                <PopoverTrigger asChild><Button variant="ghost" className="gap-2"><CircleHelp /><span className="hidden sm:inline">Explorar recorrido</span><span className="sr-only sm:hidden">Explorar recorrido</span></Button></PopoverTrigger>
                <PopoverContent align="end" className="max-h-[80vh] w-[min(340px,calc(100vw-24px))] overflow-y-auto">
                  <h2 className="font-semibold text-deep">Guía para explorar</h2>
                  <ol className="my-3 list-decimal space-y-2 pl-5 text-sm">
                    <li>Consulta la Radiografía para descubrir los hallazgos de Ingeniería.</li>
                    <li>Envía tu pregunta sobre tickets y revisa el diagnóstico y sus evidencias.</li>
                    <li>Compara escenarios, aprueba el piloto y revisa los resultados.</li>
                  </ol>
                  <p className="text-xs text-muted-foreground">Los datos son ficticios. No hay conexiones reales ni cambios en Jira.</p>
                  <div className="my-4 border-y py-3"><label className="flex items-center justify-between gap-2 text-sm font-medium">Modo demostración <Switch checked={demo} onCheckedChange={setDemo} /></label><p className="mt-2 text-xs text-muted-foreground">Permite saltar etapas y visualizar el piloto sin aprobarlo. No registra una aprobación.</p></div>
                  <ol className="space-y-1">{STAGES.map((s, i) => { const n = i + 1; const ok = demo || (n <= reached && canViewStage(n, st.approved, false)); return <li key={s}><Button variant="ghost" disabled={!ok} onClick={() => go(n)} className={`h-auto w-full justify-start whitespace-normal text-left ${n === stage ? "bg-soft text-deep" : ""}`}>{n}. {s}</Button></li>; })}</ol>
                  <div className="mt-3 flex flex-wrap gap-2 border-t pt-3"><Button asChild variant="link"><Link to="/" search={{ pantalla: 8 }}>Radiografía</Link></Button><Button asChild variant="link"><Link to="/" search={{ pantalla: 1 }}>Onboarding</Link></Button><Button asChild variant="link"><Link to="/casos">Todos los recorridos</Link></Button></div>
                </PopoverContent>
              </Popover>
              <Button variant="ghost" size="icon" aria-label="Notificaciones" onClick={() => setInfo("Notificaciones")}><Bell /></Button>
              <span aria-label="Usuario" className="grid h-9 w-9 place-items-center rounded-full bg-deep text-sm font-bold text-primary-foreground">TI</span>
            </div>
          </div>
          {demo && <p role="status" className="bg-warn/20 px-6 py-2 text-sm">Modo demostración activo · salto de etapas sin aprobación real</p>}
          <nav aria-label="Principal móvil" className="flex overflow-x-auto border-t px-2 py-1 lg:hidden">{sidebarItems.map(({ label, icon: Icon }) => <Button key={label} variant="ghost" size="sm" onClick={() => selectItem(label)}><Icon />{label}</Button>)}</nav>
        </header>
        <main key={stage} className="px-4 py-6 sm:px-6 sm:py-8">
          {stage > 1 && <p className="mx-auto mb-5 max-w-5xl text-xs text-muted-foreground">Conversación sobre tickets · {name}</p>}
          <View {...props} />
        </main>
        {stage > 1 && <footer className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur-md lg:left-[250px] sm:px-6">
          <Button variant="outline" onClick={() => go(stage - 1)}><ChevronLeft />Anterior</Button>
          <span className="hidden text-xs text-muted-foreground sm:inline">{name}</span>
          {stage < 8 ? <Button onClick={() => go(stage + 1)} disabled={blockedNext && !demo}>{stage === 2 ? "Continuar a diagnóstico" : stage === 6 ? "Ver seguimiento" : stage === 7 ? "Ver resultados" : "Continuar"}<ChevronRight /></Button> : <Button onClick={newConversation}>Nueva conversación<MessagesSquare /></Button>}
        </footer>}
      </div>
      <Dialog open={info !== null} onOpenChange={(open) => { if (!open) setInfo(null); }}>
        <DialogContent className="max-w-lg"><DialogHeader><DialogTitle>{info === "Proyectos" ? "Proyectos de Ingeniería" : info === "Agentes" ? "Tu colonia de agentes" : "Notificaciones"}</DialogTitle><DialogDescription>Espacio de Ingeniería · Datos simulados</DialogDescription></DialogHeader>
          {info === "Proyectos" && <div className="space-y-3 text-sm"><h3 className="font-semibold text-deep">Piloto de validación por criticidad</h3><p>{st.approved ? "Aprobado para el grupo de bajo riesgo. Duración: 2 semanas." : "Pendiente de aprobación. Solo tickets de bajo riesgo; los controles críticos se mantienen."}</p><Button onClick={() => { setInfo(null); go(6); }}>Ver plan y responsables</Button></div>}
          {info === "Agentes" && <ul className="space-y-4">{[{ name: "Cordy", image: cordy.url, task: "Ingeniería · criterios de criticidad y validación" }, { name: "Bolete", image: bolete.url, task: "Operaciones · responsables y seguimiento" }, { name: "Amanita", image: amanita.url, task: "Seguridad · permisos y controles obligatorios" }].map((a) => <li key={a.name} className="flex items-center gap-3"><img src={a.image} alt="" className="h-12 w-12 object-contain" /><div><p className="font-semibold text-deep">{a.name}</p><p className="text-sm text-muted-foreground">{a.task}</p></div></li>)}</ul>}
          {info === "Notificaciones" && <p className="text-sm">{st.approved ? "Tu piloto fue aprobado en esta conversación. Puedes consultar su seguimiento." : "No tienes notificaciones nuevas."}</p>}
        </DialogContent>
      </Dialog>
      <Toaster position="top-center" />
    </div>
  );
}
