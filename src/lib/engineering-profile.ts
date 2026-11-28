import type { Answers } from "./interview";

export const AREA_GOALS = ["Mantener disponibilidad", "Liberar funcionalidades", "Mejorar eficiencia", "Reducir incidentes", "Acelerar despliegues"] as const;
export const AREA_PROCESSES = ["Desarrollo", "Despliegue (CI/CD)", "Gestión de incidentes", "Soporte y mantenimiento"] as const;
export const AREA_PRIORITIES = ["Reducir tickets acumulados", "Mejorar despliegues", "Documentar conocimiento", "Otros"] as const;
export type EngineeringProfileData = {
  goals: string[];
  processes: string[];
  priority: string;
  customPriority: string;
};
export const ENGINEERING_STORE = "mycelium-ingenieria-v1";

export function defaultEngineeringProfile(a: Answers): EngineeringProfileData {
  const incidents = a.goals.includes("Reducir incidentes");
  const knowledge = a.goals.includes("Conectar conocimiento disperso");
  return {
    goals: incidents ? ["Mantener disponibilidad", "Reducir incidentes"] : ["Liberar funcionalidades", "Mejorar eficiencia"],
    processes: incidents ? ["Desarrollo", "Gestión de incidentes"] : ["Desarrollo", "Despliegue (CI/CD)"],
    priority: knowledge ? "Documentar conocimiento" : incidents || a.goals.includes("Detectar cuellos de botella") ? "Reducir tickets acumulados" : "Mejorar despliegues",
    customPriority: "",
  };
}

export function normalizeEngineeringProfile(raw: unknown): EngineeringProfileData | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r["goals"]) || !Array.isArray(r["processes"])) return null;
  return {
    goals: AREA_GOALS.filter((v) => (r["goals"] as unknown[]).includes(v)),
    processes: AREA_PROCESSES.filter((v) => (r["processes"] as unknown[]).includes(v)),
    priority: AREA_PRIORITIES.find((v) => v === r["priority"]) ?? "",
    customPriority: typeof r["customPriority"] === "string" ? r["customPriority"].slice(0, 80) : "",
  };
}

export function engineeringError(p: EngineeringProfileData): string | null {
  if (!p.goals.length) return "Selecciona al menos un objetivo del área para continuar.";
  if (!p.processes.length) return "Selecciona al menos un proceso del equipo para continuar.";
  return null;
}

export function priorityLabel(p: EngineeringProfileData): string {
  return p.priority === "Otros" ? p.customPriority.trim() || "Por definir con el equipo" : p.priority || "Por definir con el equipo";
}

export function engineeringSignals(p: EngineeringProfileData) {
  const tickets = p.processes.includes("Gestión de incidentes") || p.priority === "Reducir tickets acumulados";
  const deploys = p.processes.includes("Despliegue (CI/CD)") || p.priority === "Mejorar despliegues";
  const suggested = p.priority === "Documentar conocimiento"
    ? "Relacionar soluciones en Jira, Slack y Google Drive"
    : tickets && deploys ? "Cruzar tickets Jira con entregas Jenkins y actividad GitHub"
    : tickets ? "Revisar estados y tiempos de espera de tickets en Jira"
    : deploys ? "Relacionar cambios GitHub con entregas Jenkins"
    : "Explorar recorridos de trabajo en las fuentes que autorices";
  return { tickets, deploys, suggested };
}