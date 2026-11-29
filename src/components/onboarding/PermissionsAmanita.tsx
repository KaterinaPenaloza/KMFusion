import { useState } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, FolderLock, Lock, ShieldCheck, Sparkles, Trash2 } from "lucide-react";
import amanita from "@/assets/brand/amanita.png.asset.json";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { activeSelection, permissionSummary, RECOMMENDED, SCOPES, toolOf } from "@/lib/permissions";
import { TOOL_KEYS, type ConnectionKey } from "@/lib/tool-connections";
import { firstName } from "@/lib/interview";
import { priorityLabel } from "@/lib/engineering-profile";
import { useOnboarding } from "./state";
import { TOOLS } from "./sources";
import { Modal } from "./ui";
import { OnboardingFrame } from "./OnboardingFrame";

export function PermissionsAmanita({ compact = false }: { compact?: boolean }) {
  const { connected, permissions, togglePermission, setPermissionSelection, confirmPermissions, interview, engineering, go } = useOnboarding();
  const [open, setOpen] = useState(false);
  const [ack, setAck] = useState(false);
  const sum = permissionSummary(permissions, connected);
  const active = activeSelection(permissions, connected);
  const connectedTools = TOOL_KEYS.filter((t) => connected[t] === "done");
  const authorizedSet = new Set(sum.authorized);
  const setForTool = (tool: ConnectionKey, keys: string[]) => setPermissionSelection([...permissions.selected.filter((k) => toolOf(k) !== tool), ...keys]);
  const status = sum.approved
    ? { tone: "border-cta bg-soft/60", icon: <ShieldCheck className="h-5 w-5 text-cta" />, text: `Permisos confirmados: ${sum.authorized.length} ámbitos de lectura en ${sum.authorizedSources.length} ${sum.authorizedSources.length === 1 ? "fuente" : "fuentes"} (simulado).` }
    : sum.stale
      ? { tone: "border-warn bg-warn/15", icon: <AlertTriangle className="h-5 w-5 text-foreground" />, text: "La selección o las conexiones cambiaron. La aprobación anterior quedó sin efecto: revisa y confirma de nuevo." }
      : { tone: "border-border bg-card", icon: <Lock className="h-5 w-5 text-muted-foreground" />, text: "Propuesta pendiente de tu aprobación. Todavía no hay nada autorizado ni consultado." };

  return (
    <OnboardingFrame
      step={5} compact={compact} crumb="Permisos" tag="Permisos simulados · solo lectura" title="Validación de permisos con Amanita"
      intro={<>{interview.name.trim() ? `${firstName(interview)}, elige` : "Elige"} qué puede leer Mycelium en cada herramienta conectada. Conectar no concede acceso: <b className="text-deep">solo lo que confirmes</b> quedará autorizado.</>}
      footer={<>
        <p id="perm-requirement" aria-live="polite" className="max-w-[520px] text-[14px] leading-snug text-muted-foreground">{sum.canContinue ? "Permisos confirmados. Puedes preparar el mapa de conocimiento." : active.length ? "Revisa y confirma los permisos para continuar." : "Selecciona al menos un ámbito en una herramienta conectada."}</p>
        <div className={`flex gap-3 ${compact ? "flex-col" : ""}`}>
          <Button variant="outline" onClick={() => go(4)} className="h-[52px] px-6 text-[16px] hover:bg-soft"><ArrowLeft /> Volver</Button>
          <Button variant={sum.canContinue ? "outline" : "default"} disabled={!active.length || sum.approved} onClick={() => { setAck(false); setOpen(true); }} className="h-[52px] px-6 text-[16px]"><ShieldCheck /> Revisar y confirmar permisos</Button>
          <Button disabled={!sum.canContinue} aria-describedby="perm-requirement" onClick={() => go(6)} className="h-[52px] px-6 text-[16px] hover:bg-cta">Continuar al mapa <ArrowRight /></Button>
        </div>
      </>}
    >
      <div className={`grid h-full gap-7 ${compact ? "grid-cols-1" : "grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"}`}>
        <section aria-label="Ámbitos por herramienta" className={compact ? "" : "min-h-0 overflow-y-auto pr-2"}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[20px] font-bold text-deep">Ámbitos de lectura</h2>
            <div className="flex gap-2">
              <Button variant="outline" className="h-10 hover:bg-soft" onClick={() => setPermissionSelection([...RECOMMENDED])}><Sparkles /> Elegir recomendados</Button>
              <Button variant="outline" className="h-10 hover:bg-soft" disabled={!permissions.selected.length} onClick={() => setPermissionSelection([])}><Trash2 /> Quitar todos</Button>
            </div>
          </div>
          <div className="space-y-3">{TOOL_KEYS.map((tool) => {
            const t = TOOLS[tool];
            const isOn = connected[tool] === "done";
            const scopes = SCOPES.filter((s) => s.tool === tool);
            const chosen = scopes.filter((s) => permissions.selected.includes(s.key));
            return <article key={tool} aria-label={`Permisos de ${t.name}`} className={`rounded-lg border p-3 ${isOn ? "bg-card" : "bg-muted/50"}`}>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <div className="flex min-w-0 items-center gap-3"><img src={t.logo} alt="" className={`h-9 w-9 shrink-0 object-contain ${isOn ? "" : "opacity-40 grayscale"}`} /><div className="min-w-0"><h3 className="text-[18px] font-bold text-deep">{t.name}</h3><p className="text-[13px] text-muted-foreground">{isOn ? `${chosen.length} de ${scopes.length} ámbitos seleccionados` : "No conectada · no se puede autorizar"}</p></div></div>
                {isOn
                  ? <Button variant="ghost" size="sm" disabled={!chosen.length} onClick={() => setForTool(tool, [])} aria-label={`Quitar permisos de ${t.name}`}>Quitar</Button>
                  : <Button variant="outline" size="sm" onClick={() => go(4)} aria-label={`Conectar ${t.name} en el paso 4`}><Lock /> Conectar en paso 4</Button>}
              </div>
              {isOn && <ul className={`mt-3 grid gap-2 ${compact ? "grid-cols-1" : "grid-cols-2"}`}>{scopes.map((s) => {
                const sel = permissions.selected.includes(s.key);
                const auth = authorizedSet.has(s.key);
                const id = `perm-${s.key}`;
                return <li key={s.key} className={`rounded-md border px-3 py-2 ${sel ? "border-cta/40 bg-soft/40" : ""}`}>
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor={id} className="min-w-0 cursor-pointer text-[15px] font-semibold text-deep">{s.label}{!s.recommended && <span className="ml-2 text-[11px] font-semibold uppercase text-amanita">sensible</span>}</label>
                    <Switch id={id} checked={sel} onCheckedChange={() => togglePermission(s.key)} aria-label={`${t.name}: ${s.label}`} />
                  </div>
                  <p className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">{s.purpose}</p>
                  <p className={`mt-1 text-[12px] font-semibold ${auth ? "text-cta" : sel ? "text-deep" : "text-muted-foreground"}`}>{auth ? "✓ Autorizado (simulado)" : sel ? "Propuesto · pendiente de confirmar" : "No incluido"}</p>
                </li>;
              })}</ul>}
              {tool === "drive" && isOn && <p className="mt-3 flex gap-2 rounded-md bg-warn/15 px-3 py-2 text-[13px] text-foreground"><FolderLock className="mt-0.5 h-4 w-4 shrink-0" />Que existan documentos no autoriza a leerlos: las carpetas privadas quedan fuera y la lectura depende del permiso de cada carpeta compartida.</p>}
            </article>;
          })}</div>
        </section>
        <aside aria-label="Resumen de permisos" className={compact ? "" : "min-h-0 overflow-y-auto"}>
          <div className={`flex items-start gap-3 border-l-4 px-4 py-3 ${status.tone}`} role="status" aria-live="polite">{status.icon}<p className="text-[15px] font-semibold text-deep">{status.text}</p></div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg border bg-card p-3"><p className="text-[30px] font-bold text-deep" aria-label="Ámbitos seleccionados">{active.length}</p><p className="text-[13px] text-muted-foreground">ámbitos seleccionados</p></div>
            <div className="rounded-lg border bg-card p-3"><p className="text-[30px] font-bold text-cta" aria-label="Ámbitos autorizados">{sum.authorized.length}</p><p className="text-[13px] text-muted-foreground">autorizados tras tu confirmación</p></div>
          </div>
          <ul className="mt-4 space-y-1.5">{TOOL_KEYS.map((tool) => {
            const n = active.filter((k) => toolOf(k) === tool).length;
            return <li key={tool} className="flex items-center justify-between text-[14px]"><span className="text-deep">{TOOLS[tool].name}</span><span className={connected[tool] === "done" ? (n ? "font-semibold text-deep" : "text-muted-foreground") : "text-muted-foreground"}>{connected[tool] !== "done" ? "Sin conexión" : n ? `${n} ámbitos${sum.authorizedSources.includes(tool) ? " · autorizada" : ""}` : "Sin ámbitos"}</span></li>;
          })}</ul>
          <section className="mt-5 border-t pt-4">
            <div className="flex items-center gap-3"><img src={amanita.url} alt="Amanita, agente de seguridad" className="h-12 w-12 object-contain" /><div><p className="text-[13px] font-semibold text-amanita">Amanita · Seguridad</p><h3 className="text-[17px] font-bold text-deep">Solo lectura, siempre revocable</h3></div></div>
            <ul className="mt-3 space-y-2 text-[14px] text-muted-foreground">
              <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-cta" />Nada se crea, edita ni borra en tus herramientas.</li>
              <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-cta" />Cualquier acción de escritura futura, como un piloto, pedirá una aprobación aparte.</li>
              <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-cta" />Para tu prioridad ({priorityLabel(engineering).toLowerCase()}), los recomendados cubren incidentes, despliegues y documentación sin leer código ni logs.</li>
            </ul>
          </section>
        </aside>
      </div>
      <Modal
        open={open} onOpenChange={setOpen} wide
        title="Revisa los permisos antes de confirmar"
        description="Demostración con datos ficticios: no se concede ningún acceso real."
        icon={<img src={amanita.url} alt="" className="h-12 w-12 object-contain" />}
        confirmLabel="Confirmar permisos" confirmDisabled={!ack || !active.length}
        onConfirm={() => { confirmPermissions(); setOpen(false); }}
      >
        <table className="w-full text-left text-[13px]">
          <thead><tr className="border-b text-muted-foreground"><th className="py-2 pr-2">Fuente</th><th className="py-2 pr-2">Ámbitos de lectura</th><th className="py-2">Riesgo</th></tr></thead>
          <tbody>{connectedTools.map((tool) => {
            const sc = SCOPES.filter((s) => s.tool === tool && active.includes(s.key));
            const sensitive = sc.filter((s) => !s.recommended);
            return <tr key={tool} className="border-b align-top"><td className="py-2 pr-2 font-semibold text-deep">{TOOLS[tool].name}</td><td className="py-2 pr-2">{sc.map((s) => s.label).join(", ") || <span className="text-muted-foreground">Sin acceso</span>}</td><td className="py-2">{!sc.length ? "—" : sensitive.length ? <span className="text-amanita">Incluye datos sensibles: {sensitive.map((s) => s.label).join(", ")}</span> : "Bajo · metadatos de trabajo"}</td></tr>;
          })}</tbody>
        </table>
        <p className="mt-3 text-[13px] text-muted-foreground">Herramientas sin conexión no reciben permisos. Puedes cambiar o revocar esto cuando quieras; cualquier cambio pedirá una nueva confirmación.</p>
        <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-lg border bg-soft/40 px-3 py-3 text-[14px] font-semibold text-deep">
          <Checkbox checked={ack} onCheckedChange={(v) => setAck(v === true)} aria-label="Confirmo estos permisos de lectura simulados" />
          Confirmo estos permisos de lectura simulados
        </label>
      </Modal>
    </OnboardingFrame>
  );
}
