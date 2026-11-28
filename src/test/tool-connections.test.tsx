import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToolConnections } from "@/components/onboarding/ToolConnections";
import { OnboardingProvider, useOnboarding } from "@/components/onboarding/state";
import { CONNECTION_STORE, connectionSummary, emptyConnections, normalizeConnections, TOOL_KEYS } from "@/lib/tool-connections";

beforeEach(() => { window.localStorage.clear(); vi.useFakeTimers(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
function Harness() {
  const ctx = useOnboarding();
  return ctx.screen === 4 ? <ToolConnections /> : <><output aria-label="Pantalla actual">{ctx.screen}</output><button onClick={() => ctx.go(4)}>Regresar a conexiones</button></>;
}
const mount = () => render(<OnboardingProvider initialScreen={4}><Harness /></OnboardingProvider>);
const finish = () => act(() => { vi.advanceTimersByTime(900); });

describe("Reglas de conexión simulada", () => {
  it("inicia las cinco fuentes desconectadas", () => {
    expect(emptyConnections()).toEqual({ github: "idle", jenkins: "idle", jira: "idle", slack: "idle", drive: "idle" });
  });
  it("calcula exactamente 0 a 5 fuentes y porcentajes de 0 a 100", () => {
    const value = emptyConnections();
    for (let count = 0; count <= 5; count++) {
      expect(connectionSummary(value)).toMatchObject({ count, percent: count * 20 });
      const key = TOOL_KEYS[count];
      if (key) value[key] = "done";
    }
  });
  it("bloquea con dos fuentes y permite continuar con tres", () => {
    const value = { ...emptyConnections(), github: "done", jenkins: "done" } as const;
    expect(connectionSummary(value).canContinue).toBe(false);
    expect(connectionSummary({ ...value, jira: "done" }).canContinue).toBe(true);
  });
  it("no cuenta una conexión en curso como fuente conectada", () => {
    expect(connectionSummary({ ...emptyConnections(), github: "connecting" }).count).toBe(0);
  });
  it("conserva conexiones antiguas completadas y recupera las interrumpidas", () => {
    expect(normalizeConnections({ github: "done", jenkins: "done", jira: "done", slack: "connecting", drive: "desconocido" })).toEqual({ github: "done", jenkins: "done", jira: "done", slack: "idle", drive: "idle" });
    expect(normalizeConnections(null)).toEqual(emptyConnections());
  });
});

describe("Catálogo interactivo", () => {
  it("conecta individualmente en 900 ms y permite avanzar con 3, no antes", () => {
    mount();
    const advance = screen.getByRole("button", { name: "Continuar a permisos" });
    expect(advance).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Conectar GitHub" }));
    act(() => { vi.advanceTimersByTime(899); });
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
    fireEvent.click(screen.getByRole("button", { name: "Conectar Jenkins" })); finish();
    expect(advance).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Conectar Jira" })); finish();
    expect(advance).toBeEnabled();
    fireEvent.click(advance);
    expect(screen.getByLabelText("Pantalla actual")).toHaveTextContent("5");
  });
  it("conecta todas en batch, desconecta y reconecta cualquiera", () => {
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Conectar las pendientes" })); finish();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "5");
    for (const name of ["GitHub", "Jenkins", "Jira", "Slack", "Google Drive"]) {
      fireEvent.click(screen.getByRole("button", { name: `Desconectar ${name}` }));
      expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "4");
      fireEvent.click(screen.getByRole("button", { name: `Conectar ${name}` })); finish();
      expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "5");
    }
  });
  it("conserva conexiones en 4→3→4 y 4→5→4 y tras refrescar", () => {
    const view = mount();
    fireEvent.click(screen.getByRole("button", { name: "Conectar las pendientes" })); finish();
    fireEvent.click(screen.getByRole("button", { name: "Volver" }));
    expect(screen.getByLabelText("Pantalla actual")).toHaveTextContent("3");
    fireEvent.click(screen.getByRole("button", { name: "Regresar a conexiones" }));
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "5");
    fireEvent.click(screen.getByRole("button", { name: "Continuar a permisos" }));
    fireEvent.click(screen.getByRole("button", { name: "Regresar a conexiones" }));
    view.unmount(); mount();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "5");
    expect(JSON.parse(window.localStorage.getItem(CONNECTION_STORE) ?? "null")).toEqual({ github: "done", jenkins: "done", jira: "done", slack: "done", drive: "done" });
  });
  it("ignora almacenamiento corrupto sin inventar conexiones", () => {
    window.localStorage.setItem(CONNECTION_STORE, "{"); mount();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });
});