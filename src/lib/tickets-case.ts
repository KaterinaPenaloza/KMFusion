/** Datos y reglas del Caso de uso 1 (tickets acumulados). Todo es ficticio y determinista. */

export const STAGES = [
  "Inicio de la conversación",
  "Investigación",
  "Diagnóstico inicial",
  "Evidencia del cuello de botella",
  "Simulación de escenarios",
  "Plan y aprobación",
  "Ejecución y seguimiento",
  "Resolución parcial verificada",
] as const;
export const TOTAL_STAGES = STAGES.length;

export function clampStage(n: unknown): number {
  const v = Math.trunc(Number(n));
  return Number.isFinite(v) ? Math.min(TOTAL_STAGES, Math.max(1, v)) : 1;
}

export const QUESTION = "Los tickets se nos están acumulando, ¿qué está pasando?";

export function isTicketQuestion(text: string): boolean {
  const normalized = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return /\b(tickets?|pendientes?|backlog)\b/.test(normalized);
}

export function canViewStage(stage: number, approved: boolean, demo: boolean): boolean {
  return stage < 7 || approved || demo;
}

export const WEEKS = [
  { week: "Semana 1", recibidos: 26, resueltos: 24 },
  { week: "Semana 2", recibidos: 28, resueltos: 23 },
  { week: "Semana 3", recibidos: 32, resueltos: 22 },
  { week: "Semana 4", recibidos: 38, resueltos: 19 },
];

export function weekTotals() {
  const recibidos = WEEKS.reduce((s, w) => s + w.recibidos, 0);
  const resueltos = WEEKS.reduce((s, w) => s + w.resueltos, 0);
  return { recibidos, resueltos, neto: recibidos - resueltos };
}

export const CYCLE = [
  { fase: "Recepción", horas: 4 },
  { fase: "Análisis", horas: 8 },
  { fase: "Validación", horas: 38 },
  { fase: "Cierre", horas: 8 },
];
export const cycleTotal = () => CYCLE.reduce((s, c) => s + c.horas, 0);
export const validationShare = () => (CYCLE.find((c) => c.fase === "Validación")?.horas ?? 0) / cycleTotal();

export const OWNERS = [
  { name: "Diego R.", pct: 42 },
  { name: "Mariana P.", pct: 23 },
  { name: "Luis G.", pct: 15 },
  { name: "Otros", pct: 20 },
];

/** Incremento neto observado en 28 días (no es el backlog total). */
export const BASELINE_NET = 36;
export const WEEKLY_INTAKE = 38;

export type ScenarioId = "actual" | "criticidad" | "redistribuir";
export const SCENARIOS: { id: ScenarioId; title: string; closes: number; cycle: number; recommended?: boolean }[] = [
  { id: "actual", title: "Mantener operación actual", closes: 19, cycle: 58 },
  { id: "criticidad", title: "Validación por criticidad", closes: 31, cycle: 34, recommended: true },
  { id: "redistribuir", title: "Redistribuir capacidad", closes: 35, cycle: 30 },
];

/** Acumulación relativa modelada: 36 + semanas × (ingreso − cierres). Supuesto, no predicción. */
export function projectAccumulation(closes: number, weeks = 4): number[] {
  return Array.from({ length: weeks + 1 }, (_, w) => BASELINE_NET + w * (WEEKLY_INTAKE - closes));
}

/** Muestra piloto (solo tickets de bajo riesgo). Independiente de la proyección global. */
export const PILOT = {
  pendientes: { base: 25, semana1: 21, previstoSemana2: 16, final: 16 },
  validacionH: { base: 24, semana1: 14, previstoSemana2: 10, final: 10 },
  cerrados: { antes: 28, durante: 41 },
  reabiertos: { antes: 2, durante: 2 },
};

export const pctChange = (from: number, to: number) => Math.round(((to - from) / from) * 100);
