// Motor de la entrevista de Myko: reglas puras, sin IA ni llamadas externas.

export const ROLES = ["Líder de Ingeniería", "DevOps/SRE", "Gerente de Operaciones", "Otro"] as const;
export const GOALS = [
  "Reducir incidentes",
  "Conectar conocimiento disperso",
  "Detectar cuellos de botella",
  "Automatizar tareas repetitivas",
  "Acelerar onboarding del equipo",
] as const;
export const INCIDENT_DETECT = ["Tickets en Jira", "Avisos en Slack", "Herramienta de monitoreo", "Manualmente / por reporte de usuarios"] as const;
export const DEPLOY_LINK = ["No lo hacemos", "Manualmente", "Tenemos trazabilidad"] as const;
export const KNOWLEDGE_WHERE = ["Google Drive", "Jira", "Slack", "GitHub", "Preguntando a una persona experta"] as const;
export const BOTTLENECK = ["Aprobaciones", "Asignación de responsables", "Pruebas", "Coordinación entre equipos"] as const;
export const AUTOMATE = ["Reportes operacionales", "Verificación de servicios", "Clasificación de incidentes", "Seguimiento de tareas"] as const;
export const TOOLS = ["GitHub", "Jenkins", "Jira", "Slack", "Google Drive", "Otras"] as const;
export const HARDEST = ["En chats", "En tickets", "En documentos", "En la cabeza de alguien", "No lo sé todavía"] as const;

export type Answers = {
  name: string;
  role: string;
  roleOther: string;
  goals: string[];
  incidentDetect: string[];
  deployWorry: "" | "Sí" | "No";
  deployLink: string;
  knowledgeWhere: string[];
  bottleneck: string;
  automate: string;
  tools: string[];
  hardest: string;
};

export const EMPTY: Answers = {
  name: "", role: "", roleOther: "", goals: [], incidentDetect: [], deployWorry: "", deployLink: "",
  knowledgeWhere: [], bottleneck: "", automate: "", tools: [], hardest: "",
};

export type StepId = "intro" | "goals" | "incidents" | "knowledge" | "bottleneck" | "automate" | "tools" | "hardest";

/** Preguntas visibles según las respuestas actuales (sin el resumen). */
export function steps(a: Answers): StepId[] {
  const s: StepId[] = ["intro", "goals"];
  if (a.goals.includes("Reducir incidentes")) s.push("incidents");
  if (a.goals.includes("Conectar conocimiento disperso")) s.push("knowledge");
  if (a.goals.includes("Detectar cuellos de botella")) s.push("bottleneck");
  if (a.goals.includes("Automatizar tareas repetitivas")) s.push("automate");
  s.push("tools", "hardest");
  return s;
}

export function isValid(step: StepId, a: Answers): boolean {
  switch (step) {
    case "intro": return a.name.trim().length > 0 && a.role !== "" && (a.role !== "Otro" || a.roleOther.trim().length > 0);
    case "goals": return a.goals.length > 0;
    case "incidents": return a.incidentDetect.length > 0 && a.deployWorry !== "" && (a.deployWorry === "No" || a.deployLink !== "");
    case "knowledge": return a.knowledgeWhere.length > 0;
    case "bottleneck": return a.bottleneck !== "";
    case "automate": return a.automate !== "";
    case "tools": return a.tools.length > 0;
    case "hardest": return a.hardest !== "";
  }
}

/** Limpia respuestas de ramas que ya no aplican, para no guardar estados inválidos. */
/** Normaliza datos guardados (incluye versiones antiguas con campos ya eliminados). */
export function normalize(raw: unknown): Answers {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: Answers = { ...EMPTY };
  for (const k of Object.keys(EMPTY) as (keyof Answers)[]) {
    const v = o[k];
    if (Array.isArray(EMPTY[k])) { if (Array.isArray(v)) (out as Record<string, unknown>)[k] = v.filter((x) => typeof x === "string"); }
    else if (typeof v === "string") (out as Record<string, unknown>)[k] = v;
  }
  if (out.deployWorry !== "Sí" && out.deployWorry !== "No") out.deployWorry = "";
  return sanitize(out);
}

export function sanitize(a: Answers): Answers {
  const g = (x: string) => a.goals.includes(x);
  const inc = g("Reducir incidentes");
  return {
    ...a,
    roleOther: a.role === "Otro" ? a.roleOther : "",
    incidentDetect: inc ? a.incidentDetect : [],
    deployWorry: inc ? a.deployWorry : "",
    deployLink: inc && a.deployWorry === "Sí" ? a.deployLink : "",
    knowledgeWhere: g("Conectar conocimiento disperso") ? a.knowledgeWhere : [],
    bottleneck: g("Detectar cuellos de botella") ? a.bottleneck : "",
    automate: g("Automatizar tareas repetitivas") ? a.automate : "",
  };
}

export const roleLabel = (a: Answers) => (a.role === "Otro" ? a.roleOther.trim() : a.role);
export const firstName = (a: Answers) => a.name.trim().split(/\s+/)[0] ?? "";

export type Summary = { priority: string; sources: string[]; hypotheses: string[]; research: string[] };

const TOOL_KEYS = ["GitHub", "Jenkins", "Jira", "Slack", "Google Drive"];

export function summarize(a0: Answers): Summary {
  const a = sanitize(a0);
  const sources = a.tools.filter((t) => TOOL_KEYS.includes(t));
  const hypotheses: string[] = [];
  const research: string[] = [];
  if (a.goals.includes("Reducir incidentes")) {
    if (a.deployWorry === "Sí") {
      hypotheses.push(a.deployLink === "Tenemos trazabilidad"
        ? "Revisar si la trazabilidad actual cubre todos los despliegues que preceden a incidentes."
        : "Algunos incidentes podrían estar relacionados con despliegues recientes.");
    } else {
      hypotheses.push("Los incidentes podrían repetirse con causas parecidas que hoy no se ven juntas.");
    }
    research.push("Ordenar en una línea de tiempo cambios, despliegues e incidentes");
  }
  if (a.goals.includes("Conectar conocimiento disperso")) {
    hypotheses.push(a.knowledgeWhere.includes("Preguntando a una persona experta")
      ? "Parte de las soluciones depende de preguntarle a pocas personas."
      : `Las soluciones podrían estar repartidas entre ${a.knowledgeWhere.join(", ")}.`);
    research.push("Armar el mapa de dónde vive cada tipo de conocimiento");
  }
  if (a.goals.includes("Detectar cuellos de botella")) {
    hypotheses.push(`El paso de «${a.bottleneck.toLowerCase()}» podría concentrar buena parte de la espera.`);
    research.push("Medir cuánto tarda cada paso de una solicitud típica");
  }
  if (a.goals.includes("Automatizar tareas repetitivas")) {
    hypotheses.push(`«${a.automate}» podría ser una buena primera tarea para automatizar.`);
    research.push("Contar cuántas horas semanales se van en tareas repetitivas");
  }
  if (a.goals.includes("Acelerar onboarding del equipo")) {
    research.push("Reunir lo que una persona nueva necesita saber en su primera semana");
  }
  if (a.hardest === "En la cabeza de alguien") {
    hypotheses.push("Existe riesgo de dependencia de personas clave para resolver problemas.");
  }
  if (sources.length >= 2) research.push("Cruzar registros entre fuentes en busca de relaciones que nadie haya señalado todavía");
  research.push("Señalar riesgos, discrepancias u oportunidades que puedan aparecer, para que tu equipo decida");
  return { priority: a.goals[0] ?? "", sources, hypotheses, research };
}
