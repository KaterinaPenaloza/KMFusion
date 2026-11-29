import { SCOPES } from "./permissions";
import { TOOL_KEYS, type ConnectionKey } from "./tool-connections";

/** Etapas de la simulación del análisis inicial (pantalla 07). */
export const STAGES = [
  { key: "verify", label: "Verificando fuentes autorizadas" },
  { key: "organize", label: "Organizando registros y documentos" },
  { key: "relate", label: "Relacionando información entre herramientas" },
  { key: "patterns", label: "Identificando patrones y posibles anomalías" },
  { key: "prepare", label: "Preparando la Radiografía Inteligente" },
] as const;
export const STAGE_SPAN = 100 / STAGES.length;

/** progress 0–100; key = ámbitos autorizados con que se ejecutó (vacío = nunca). */
export type AnalysisRun = { progress: number; paused: boolean; key: string };
export const emptyAnalysis = (): AnalysisRun => ({ progress: 0, paused: false, key: "" });

export const analysisKey = (authorized: string[]) => [...authorized].sort().join(",");

/** Si cambian los permisos vigentes, el análisis anterior deja de valer y se reinicia. */
export function syncAnalysis(run: AnalysisRun, authorized: string[]): AnalysisRun {
  const key = analysisKey(authorized);
  return run.key === key ? run : { progress: 0, paused: false, key };
}

export const isAnalysisComplete = (run: AnalysisRun, authorized: string[]) =>
  authorized.length > 0 && run.key === analysisKey(authorized) && run.progress >= 100;

export type StageStatus = "pending" | "running" | "done";
export function stageStatus(progress: number, index: number): StageStatus {
  const start = index * STAGE_SPAN, end = start + STAGE_SPAN;
  if (progress >= end - 1e-9) return "done";
  return progress > 0 && progress >= start ? "running" : "pending";
}
export const completedStages = (progress: number) => STAGES.filter((_, i) => stageStatus(progress, i) === "done").length;

export const advance = (run: AnalysisRun, step: number): AnalysisRun =>
  run.paused || run.progress >= 100 ? run : { ...run, progress: Math.min(100, run.progress + step) };

const has = (a: string[], k: string) => a.includes(k);
const NAME: Record<ConnectionKey, string> = { github: "GitHub", jenkins: "Jenkins", jira: "Jira", slack: "Slack", drive: "Google Drive" };

/** Mensajes de actividad por etapa, solo con fuentes y ámbitos autorizados. */
export function activityFor(authorized: string[]): string[][] {
  const sources = TOOL_KEYS.filter((t) => authorized.some((k) => SCOPES.find((s) => s.key === k)?.tool === t));
  const scopeLabels = (t: ConnectionKey) => SCOPES.filter((s) => s.tool === t && has(authorized, s.key)).map((s) => s.label.toLowerCase());
  const verify = sources.map((t) => `Verificando permisos de lectura en ${NAME[t]}`);
  const organize = sources.map((t) => `Organizando ${scopeLabels(t).join(", ")} de ${NAME[t]}`);
  const relate: string[] = [];
  const code = has(authorized, "gh-pr") || has(authorized, "gh-repo");
  const deploys = has(authorized, "jk-hist") || has(authorized, "jk-pipe");
  const incidents = has(authorized, "ji-inc");
  if (code && deploys) relate.push("Relacionando cambios de código con despliegues");
  if (deploys && incidents) relate.push("Ubicando incidentes en la línea de tiempo de despliegues");
  if (incidents && has(authorized, "sl-men")) relate.push("Cruzando incidentes con quién participa en resolverlos");
  if (has(authorized, "ji-back") && (has(authorized, "ji-task"))) relate.push("Relacionando solicitudes acumuladas con tareas en curso");
  if (authorized.some((k) => k.startsWith("dr-")) && sources.length > 1) relate.push("Contrastando documentación con la actividad registrada");
  if (!relate.length) relate.push(sources.length > 1 ? "Buscando referencias comunes entre fuentes" : `Ordenando la actividad de ${NAME[sources[0]!] ?? "la fuente"} en el tiempo`);
  const patterns = ["Buscando repeticiones y concentraciones", "Marcando posibles anomalías como hipótesis por validar"];
  const prepare = ["Preparando la Radiografía Inteligente"];
  return sources.length ? [verify, organize, relate, patterns, prepare] : [[], [], [], [], []];
}

export const ANALYSIS_STORE = "mycelium-analisis-v1";
/** Solo se recuerda un análisis completado; uno a medias vuelve a empezar al recargar. */
export function normalizeAnalysis(value: unknown): AnalysisRun {
  if (!value || typeof value !== "object") return emptyAnalysis();
  const r = value as Record<string, unknown>;
  return typeof r["key"] === "string" && r["progress"] === 100 ? { progress: 100, paused: false, key: r["key"] } : emptyAnalysis();
}

/** Fuentes que necesita cada pantalla de hallazgo (09–14) para mostrar datos. */
export const FINDING_SOURCES: Record<number, ConnectionKey[]> = {
  9: ["github", "jenkins", "jira"], 10: ["github", "jenkins", "jira"], 11: ["github", "jenkins", "jira"],
  12: ["jira", "slack", "drive"], 13: ["jira", "slack"], 14: ["jira", "jenkins", "drive", "slack"],
};
export type FindingAccess = { state: "none" | "pending" | "partial" | "ready"; missing: ConnectionKey[] };
export function findingAccess(authorized: string[], authorizedSources: ConnectionKey[], run: AnalysisRun, required: ConnectionKey[]): FindingAccess {
  const missing = required.filter((t) => !authorizedSources.includes(t));
  if (!authorized.length) return { state: "none", missing };
  if (!isAnalysisComplete(run, authorized)) return { state: "pending", missing };
  return { state: missing.length ? "partial" : "ready", missing };
}
