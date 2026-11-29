import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PermissionsAmanita } from "@/components/onboarding/PermissionsAmanita";
import { KnowledgeMap } from "@/components/onboarding/KnowledgeMap";
import { OnboardingProvider, useOnboarding } from "@/components/onboarding/state";
import { CONNECTION_STORE, emptyConnections } from "@/lib/tool-connections";
import { confirmPermissions, defaultPermissions, isApproved, normalizePermissions, PERMISSION_STORE, permissionSummary, toggleScope } from "@/lib/permissions";

const three = { ...emptyConnections(), github: "done", jenkins: "done", jira: "done" } as const;

beforeEach(() => { window.localStorage.clear(); });
afterEach(cleanup);

function Harness() {
  const ctx = useOnboarding();
  return <>
    <output aria-label="Pantalla actual">{ctx.screen}</output>
    <button onClick={() => ctx.disconnect("jira")}>Desconectar Jira externo</button>
    {ctx.screen === 5 ? <PermissionsAmanita /> : ctx.screen === 6 ? <KnowledgeMap /> : <button onClick={() => ctx.go(5)}>Ir a permisos</button>}
  </>;
}
const mount = (screenId: 5 | 6 = 5, conn: object = three) => {
  window.localStorage.setItem(CONNECTION_STORE, JSON.stringify(conn));
  return render(<OnboardingProvider initialScreen={screenId}><Harness /></OnboardingProvider>);
};
const approve = () => {
  fireEvent.click(screen.getByRole("button", { name: /Revisar y confirmar permisos/ }));
  const dialog = screen.getByRole("dialog");
  const confirm = within(dialog).getByRole("button", { name: "Confirmar permisos" });
  expect(confirm).toBeDisabled();
  fireEvent.click(within(dialog).getByRole("checkbox", { name: "Confirmo estos permisos de lectura simulados" }));
  expect(confirm).toBeEnabled();
  fireEvent.click(confirm);
};

describe("Reglas de permisos", () => {
  it("la propuesta inicial no está autorizada", () => {
    const p = defaultPermissions();
    expect(p.selected.length).toBeGreaterThan(0);
    expect(permissionSummary(p, three)).toMatchObject({ approved: false, authorized: [], canContinue: false });
  });
  it("conectar no autoriza: solo herramientas conectadas cuentan tras confirmar", () => {
    const p = confirmPermissions(defaultPermissions(), three);
    const s = permissionSummary(p, three);
    expect(s.approved).toBe(true);
    expect(s.authorizedSources).toEqual(["github", "jenkins", "jira"]);
    expect(s.authorized.some((k) => k.startsWith("sl-") || k.startsWith("dr-"))).toBe(false);
  });
  it("cambiar la selección invalida la aprobación", () => {
    const p = confirmPermissions(defaultPermissions(), three);
    expect(isApproved(toggleScope(p, "gh-code"), three)).toBe(false);
    expect(permissionSummary(toggleScope(p, "gh-code"), three).authorized).toEqual([]);
  });
  it("desconectar una fuente deja sin efecto la aprobación", () => {
    const p = confirmPermissions(defaultPermissions(), three);
    expect(permissionSummary(p, { ...three, jira: "idle" })).toMatchObject({ approved: false, stale: true, canContinue: false });
  });
  it("normaliza almacenamiento corrupto o desconocido", () => {
    expect(normalizePermissions("x")).toEqual(defaultPermissions());
    expect(normalizePermissions({ selected: ["gh-pr", "zzz"], confirmed: ["zzz"] })).toEqual({ selected: ["gh-pr"], confirmed: [] });
  });
});

describe("Pantalla 05 · Amanita", () => {
  it("bloquea herramientas no conectadas y exige confirmación con casilla", () => {
    mount();
    expect(screen.queryByRole("switch", { name: "Slack: Mensajes (lectura)" })).toBeNull();
    expect(screen.getByRole("button", { name: "Conectar Slack en el paso 4" })).toBeInTheDocument();
    const cont = screen.getByRole("button", { name: /Continuar al mapa/ });
    expect(cont).toBeDisabled();
    expect(screen.getByLabelText("Ámbitos autorizados")).toHaveTextContent("0");
    approve();
    expect(cont).toBeEnabled();
    expect(screen.getByLabelText("Ámbitos autorizados")).not.toHaveTextContent(/^0$/);
    fireEvent.click(screen.getByRole("switch", { name: "GitHub: Código (lectura)" }));
    expect(cont).toBeDisabled();
    expect(screen.getByText(/La aprobación anterior quedó sin efecto/)).toBeInTheDocument();
  });
  it("quitar todos impide confirmar; recomendados vuelve a proponer", () => {
    mount();
    fireEvent.click(screen.getByRole("button", { name: /Quitar todos/ }));
    expect(screen.getByLabelText("Ámbitos seleccionados")).toHaveTextContent("0");
    expect(screen.getByRole("button", { name: /Revisar y confirmar permisos/ })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /Elegir recomendados/ }));
    expect(screen.getByLabelText("Ámbitos seleccionados")).toHaveTextContent("8");
  });
  it("persiste la confirmación, la invalida al desconectar y avanza 05→06", () => {
    const view = mount();
    approve();
    view.unmount(); mount();
    expect(screen.getByRole("button", { name: /Continuar al mapa/ })).toBeEnabled();
    expect(JSON.parse(window.localStorage.getItem(PERMISSION_STORE) ?? "{}").confirmed).toContain("ji-inc");
    fireEvent.click(screen.getByRole("button", { name: "Desconectar Jira externo" }));
    expect(screen.getByRole("button", { name: /Continuar al mapa/ })).toBeDisabled();
  });
});

describe("Pantalla 06 · Mapa", () => {
  it("sin permisos no muestra registros, no analiza y lleva a permisos", () => {
    mount(6);
    expect(screen.getAllByText("Aún no hay fuentes autorizadas").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Analizar la información autorizada" })).toBeDisabled();
    const jira = screen.getByRole("button", { name: /^Jira: Conectada · sin permiso/ });
    expect(jira).toHaveAttribute("data-state", "connected");
    fireEvent.click(jira);
    expect(jira).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText(/INC-1043/)).toBeNull();
    fireEvent.click(screen.getAllByRole("button", { name: /Revisar permisos/ }).at(-1)!);
    expect(screen.getByLabelText("Pantalla actual")).toHaveTextContent("5");
  });
  it("estado de nodos: autorizada, conectada sin permiso y sin conexión", () => {
    window.localStorage.setItem(PERMISSION_STORE, JSON.stringify(confirmPermissions(defaultPermissions(), three)));
    mount(6);
    expect(screen.getByRole("button", { name: /^GitHub: Autorizada/ })).toHaveAttribute("data-state", "authorized");
    expect(screen.getByRole("button", { name: /^Slack: Sin conexión/ })).toHaveAttribute("data-state", "off");
  });
  it("hover/focus resalta solo la conexión de la fuente", () => {
    window.localStorage.setItem(PERMISSION_STORE, JSON.stringify(confirmPermissions(defaultPermissions(), three)));
    const { container } = mount(6);
    fireEvent.focus(screen.getByRole("button", { name: /^Jira: Autorizada/ }));
    expect((container.querySelector('[data-link="jira"]') as HTMLElement).style.opacity).toBe("1");
    expect((container.querySelector('[data-link="github"]') as HTMLElement).style.opacity).toBe("0.2");
  });
  it("con permisos muestra evidencia filtrada en el panel y avanza 06→07", () => {
    window.localStorage.setItem(PERMISSION_STORE, JSON.stringify(confirmPermissions(defaultPermissions(), three)));
    mount(6);
    fireEvent.click(screen.getByRole("button", { name: /^Jira: Autorizada/ }));
    expect(screen.getByText(/INC-1043/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Slack: Sin conexión/ }));
    expect(screen.queryByText(/INC-1043/)).toBeNull();
    expect(screen.queryByText(/503 al iniciar sesión/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Conectar" }));
    expect(screen.getByLabelText("Pantalla actual")).toHaveTextContent("4");
  });
  it("vuelve al resumen y analiza", () => {
    window.localStorage.setItem(PERMISSION_STORE, JSON.stringify(confirmPermissions(defaultPermissions(), three)));
    mount(6);
    fireEvent.click(screen.getByRole("button", { name: /^GitHub: Autorizada/ }));
    fireEvent.click(screen.getByRole("button", { name: /Volver al resumen/ }));
    expect(screen.getByText("Qué sabe Mycelium y qué falta")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Analizar la información autorizada" }));
    expect(screen.getByLabelText("Pantalla actual")).toHaveTextContent("7");
  });
  it("oculta evidencia de un ámbito no autorizado aunque la fuente sí lo esté", () => {
    const p = confirmPermissions({ selected: ["gh-repo"], confirmed: null }, three);
    window.localStorage.setItem(PERMISSION_STORE, JSON.stringify(p));
    mount(6);
    fireEvent.click(screen.getByRole("button", { name: /^GitHub: Autorizada/ }));
    expect(screen.queryByText(/PR #482/)).toBeNull();
    expect(screen.getByText(/No hay registros de ejemplo/)).toBeInTheDocument();
  });
});
