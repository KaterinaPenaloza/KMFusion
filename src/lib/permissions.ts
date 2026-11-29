import { TOOL_KEYS, type ConnectionKey, type Connections } from "./tool-connections";

export const PERMISSION_STORE = "mycelium-permisos-v1";

export type Scope = { key: string; tool: ConnectionKey; label: string; purpose: string; recommended: boolean };

/** Ámbitos de solo lectura por fuente (mismas claves que la pantalla 05 original). */
export const SCOPES: Scope[] = [
  { key: "gh-repo", tool: "github", label: "Repositorios", purpose: "Saber qué servicios existen y quién los mantiene.", recommended: true },
  { key: "gh-pr", tool: "github", label: "Pull requests", purpose: "Ubicar cambios integrados en la línea de tiempo.", recommended: true },
  { key: "gh-iss", tool: "github", label: "Issues", purpose: "Relacionar problemas reportados con el código.", recommended: true },
  { key: "gh-code", tool: "github", label: "Código (lectura)", purpose: "Leer archivos fuente; más sensible, no es necesario para empezar.", recommended: false },
  { key: "jk-pipe", tool: "jenkins", label: "Pipelines", purpose: "Conocer cómo se construye y entrega cada servicio.", recommended: true },
  { key: "jk-hist", tool: "jenkins", label: "Historial de builds", purpose: "Fechar despliegues y su resultado.", recommended: true },
  { key: "jk-logs", tool: "jenkins", label: "Logs de ejecución", purpose: "Detalle técnico de cada ejecución; puede contener datos internos.", recommended: false },
  { key: "ji-inc", tool: "jira", label: "Incidentes", purpose: "Ver cuándo y dónde ocurren las fallas.", recommended: true },
  { key: "ji-task", tool: "jira", label: "Tareas", purpose: "Entender la carga de trabajo del equipo.", recommended: true },
  { key: "ji-back", tool: "jira", label: "Backlog", purpose: "Detectar solicitudes acumuladas.", recommended: true },
  { key: "ji-com", tool: "jira", label: "Comentarios", purpose: "Texto libre de las discusiones; opcional.", recommended: false },
  { key: "sl-msg", tool: "slack", label: "Mensajes (lectura)", purpose: "Contexto de canales públicos del equipo.", recommended: true },
  { key: "sl-file", tool: "slack", label: "Archivos compartidos", purpose: "Documentos adjuntos en conversaciones; opcional.", recommended: false },
  { key: "sl-men", tool: "slack", label: "Menciones al equipo", purpose: "Quién resuelve qué y a quién se acude.", recommended: true },
  { key: "dr-doc", tool: "drive", label: "Documentos", purpose: "Guías y documentación de las carpetas compartidas.", recommended: true },
  { key: "dr-man", tool: "drive", label: "Manuales", purpose: "Manuales operativos y su vigencia.", recommended: true },
  { key: "dr-proc", tool: "drive", label: "Procedimientos", purpose: "Pasos definidos para tareas críticas.", recommended: true },
  { key: "dr-otr", tool: "drive", label: "Otros", purpose: "Resto de archivos; amplía el alcance sin un fin claro.", recommended: false },
];

const KEYS = new Set(SCOPES.map((s) => s.key));
export const RECOMMENDED = SCOPES.filter((s) => s.recommended).map((s) => s.key);
export const toolOf = (key: string) => SCOPES.find((s) => s.key === key)?.tool;

/** selected = intención; confirmed = instantánea aprobada por una persona (null = sin aprobar). */
export type PermissionState = { selected: string[]; confirmed: string[] | null };
export const defaultPermissions = (): PermissionState => ({ selected: [...RECOMMENDED], confirmed: null });

const clean = (v: unknown) => Array.isArray(v) ? SCOPES.map((s) => s.key).filter((k) => v.includes(k) && KEYS.has(k)) : [];

export function normalizePermissions(value: unknown): PermissionState {
  if (!value || typeof value !== "object") return defaultPermissions();
  const r = value as Record<string, unknown>;
  if (!Array.isArray(r["selected"])) return defaultPermissions();
  return { selected: clean(r["selected"]), confirmed: Array.isArray(r["confirmed"]) ? clean(r["confirmed"]) : null };
}

const isConnected = (c: Connections, key: string) => { const t = toolOf(key); return !!t && c[t] === "done"; };

/** Selección vigente: solo cuenta en herramientas conectadas. */
export const activeSelection = (p: PermissionState, c: Connections) => p.selected.filter((k) => isConnected(c, k));

/** La aprobación vale solo si coincide exactamente con la selección vigente. */
export function isApproved(p: PermissionState, c: Connections) {
  if (!p.confirmed) return false;
  const active = activeSelection(p, c);
  return active.length > 0 && active.length === p.confirmed.length && active.every((k) => p.confirmed!.includes(k));
}

/** Ámbitos realmente autorizados (simulados): vacío sin aprobación válida. */
export const authorizedScopes = (p: PermissionState, c: Connections) => isApproved(p, c) ? activeSelection(p, c) : [];

export function permissionSummary(p: PermissionState, c: Connections) {
  const authorized = authorizedScopes(p, c);
  const sources = TOOL_KEYS.filter((t) => authorized.some((k) => toolOf(k) === t));
  const active = activeSelection(p, c);
  return {
    selectedCount: active.length,
    authorized,
    authorizedSources: sources,
    approved: isApproved(p, c),
    /** Hubo una aprobación que ya no coincide con la selección o las conexiones. */
    stale: !!p.confirmed && !isApproved(p, c),
    canContinue: sources.length > 0,
  };
}

export const toggleScope = (p: PermissionState, key: string): PermissionState => ({
  ...p, selected: p.selected.includes(key) ? p.selected.filter((k) => k !== key) : [...p.selected, key],
});
export const confirmPermissions = (p: PermissionState, c: Connections): PermissionState => ({ ...p, confirmed: activeSelection(p, c) });
