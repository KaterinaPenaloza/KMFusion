import { describe, expect, it } from "vitest";
import { CYCLE, OWNERS, PILOT, SCENARIOS, clampStage, canViewStage, isTicketQuestion, cycleTotal, pctChange, projectAccumulation, validationShare, weekTotals } from "@/lib/tickets-case";

describe("caso tickets acumulados", () => {
  it("KPIs: 124 recibidos, 88 resueltos, +36 neto", () => {
    expect(weekTotals()).toEqual({ recibidos: 124, resueltos: 88, neto: 36 });
  });
  it("ciclo suma 58 h y validación ≈ 65 %", () => {
    expect(CYCLE.map((c) => c.horas)).toEqual([4, 8, 38, 8]);
    expect(cycleTotal()).toBe(58);
    expect(Math.round(validationShare() * 100)).toBe(66);
    expect(validationShare()).toBeCloseTo(0.655, 2);
  });
  it("responsables suman 100 y los dos primeros 65 %", () => {
    expect(OWNERS.reduce((s, o) => s + o.pct, 0)).toBe(100);
    expect((OWNERS[0]?.pct ?? 0) + (OWNERS[1]?.pct ?? 0)).toBe(65);
  });
  it("escenarios proyectan 112 / 64 / 48 desde la referencia 36", () => {
    expect(SCENARIOS.map((s) => projectAccumulation(s.closes).at(-1))).toEqual([112, 64, 48]);
    expect(projectAccumulation(19)[0]).toBe(36);
  });
  it("piloto: -36 % pendientes, -58 % validación, +46 % cerrados", () => {
    expect(pctChange(PILOT.pendientes.base, PILOT.pendientes.final)).toBe(-36);
    expect(pctChange(PILOT.validacionH.base, PILOT.validacionH.final)).toBe(-58);
    expect(pctChange(PILOT.cerrados.antes, PILOT.cerrados.durante)).toBe(46);
  });
  it("etapa fuera de rango se ajusta a 1–8", () => {
    expect(clampStage("0")).toBe(1);
    expect(clampStage(99)).toBe(8);
    expect(clampStage("abc")).toBe(1);
    expect(clampStage("5")).toBe(5);
  });
});


describe("conversación de Ingeniería", () => {
  it("acepta la pregunta acordada y variantes sobre tickets", () => {
    expect(isTicketQuestion("Los tickets se nos están acumulando, ¿qué está pasando?")).toBe(true);
    expect(isTicketQuestion("¿Por qué aumentaron los pendientes?")).toBe(true);
    expect(isTicketQuestion("Revisar acumulación de tickets")).toBe(true);
    expect(isTicketQuestion("¿Qué ocurre con el backlog?")).toBe(true);
  });
  it("no simula una respuesta para otra consulta ni texto vacío", () => {
    expect(isTicketQuestion("Prepara el informe del sprint")).toBe(false);
    expect(isTicketQuestion("")).toBe(false);
  });
  it("etapas 7 y 8 requieren aprobación en modo normal", () => {
    expect(canViewStage(7, false, false)).toBe(false);
    expect(canViewStage(8, false, false)).toBe(false);
    expect(canViewStage(7, true, false)).toBe(true);
    expect(canViewStage(8, true, false)).toBe(true);
  });
  it("solo modo demostración explícito permite omitir aprobación", () => {
    expect(canViewStage(7, false, true)).toBe(true);
    expect(canViewStage(8, false, true)).toBe(true);
    expect(canViewStage(6, false, false)).toBe(true);
  });
});
