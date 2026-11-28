import { describe, expect, it } from "vitest";
import { EMPTY, isValid, normalize, sanitize, steps, summarize, type Answers } from "@/lib/interview";

const base: Answers = { ...EMPTY, name: "Alex", role: "DevOps/SRE", tools: ["GitHub", "Jira"], hardest: "En tickets" };

describe("entrevista de Myko", () => {
  it("rama de incidentes muestra la pregunta de incidentes y no la de automatizar", () => {
    const s = steps({ ...base, goals: ["Reducir incidentes"] });
    expect(s).toEqual(["intro", "goals", "incidents", "tools", "hardest"]);
  });

  it("rama de automatizar y cuellos de botella muestra sus dos preguntas", () => {
    const s = steps({ ...base, goals: ["Detectar cuellos de botella", "Automatizar tareas repetitivas"] });
    expect(s).toEqual(["intro", "goals", "bottleneck", "automate", "tools", "hardest"]);
  });

  it("no avanza sin respuesta válida", () => {
    expect(isValid("intro", { ...EMPTY, name: "Alex" })).toBe(false);
    expect(isValid("intro", { ...EMPTY, name: "Alex", role: "Otro" })).toBe(false);
    expect(isValid("intro", { ...EMPTY, name: "Alex", role: "Otro", roleOther: "CTO" })).toBe(true);
    expect(isValid("incidents", { ...base, incidentDetect: ["Tickets en Jira"], deployWorry: "Sí" })).toBe(false);
    expect(isValid("hardest", { ...base, hardest: "" })).toBe(false);
  });

  it("al quitar un objetivo se borran las respuestas de su rama", () => {
    const a = sanitize({ ...base, goals: ["Detectar cuellos de botella"], automate: "Reportes operacionales", bottleneck: "Pruebas" });
    expect(a.automate).toBe("");
    expect(a.bottleneck).toBe("Pruebas");
  });

  it("el resumen cambia según la rama y la persona clave", () => {
    const inc = summarize({ ...base, goals: ["Reducir incidentes"], incidentDetect: ["Tickets en Jira"], deployWorry: "Sí", deployLink: "No lo hacemos", hardest: "En la cabeza de alguien" });
    expect(inc.hypotheses[0]).toContain("despliegues");
    expect(inc.hypotheses.some((h) => h.includes("personas clave"))).toBe(true);
    const aut = summarize({ ...base, goals: ["Automatizar tareas repetitivas"], automate: "Seguimiento de tareas" });
    expect(aut.hypotheses[0]).toContain("Seguimiento de tareas");
    expect(aut.sources).toEqual(["GitHub", "Jira"]);
  });

  it("no existe una pregunta para pedir el descubrimiento", () => {
    expect(steps({ ...base, goals: [...["Reducir incidentes"]] })).not.toContain("wow");
  });

  it("datos guardados antiguos con wow se limpian sin fallar", () => {
    const a = normalize({ ...base, goals: ["Reducir incidentes"], wow: ["Qué causa nuestros incidentes"], wowText: "x", deployWorry: "tal vez" });
    expect("wow" in a).toBe(false);
    expect("wowText" in a).toBe(false);
    expect(a.deployWorry).toBe("");
    expect(normalize(null)).toEqual(EMPTY);
  });
});
