import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EngineeringProfile } from "@/components/onboarding/EngineeringProfile";
import { OnboardingProvider, useOnboarding } from "@/components/onboarding/state";
import { AREA_GOALS, AREA_PROCESSES, defaultEngineeringProfile, ENGINEERING_STORE, engineeringError, engineeringSignals, normalizeEngineeringProfile } from "@/lib/engineering-profile";
import { EMPTY } from "@/lib/interview";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));
import { toast } from "sonner";

beforeEach(() => { window.localStorage.clear(); vi.clearAllMocks(); });
afterEach(cleanup);

function Harness() {
  const ctx = useOnboarding();
  if (ctx.screen === 3) return <EngineeringProfile />;
  return <><output aria-label="Pantalla actual">{ctx.screen}</output><button onClick={() => ctx.go(3)}>Regresar a Ingeniería</button></>;
}
const mount = () => render(<OnboardingProvider initialScreen={3}><Harness /></OnboardingProvider>);

describe("Reglas de caracterización de Ingeniería", () => {
  it("requiere al menos un objetivo", () => {
    expect(engineeringError({ ...defaultEngineeringProfile(EMPTY), goals: [] })).toBe("Selecciona al menos un objetivo del área para continuar.");
  });
  it("requiere al menos un proceso", () => {
    expect(engineeringError({ ...defaultEngineeringProfile(EMPTY), processes: [] })).toBe("Selecciona al menos un proceso del equipo para continuar.");
  });
  it("permite prioridad opcional y texto custom vacío", () => {
    expect(engineeringError({ ...defaultEngineeringProfile(EMPTY), priority: "", customPriority: "" })).toBeNull();
    expect(engineeringError({ ...defaultEngineeringProfile(EMPTY), priority: "Otros", customPriority: "" })).toBeNull();
  });
  it("adapta dos objetivos iniciales a la entrevista sin inventar hallazgos", () => {
    const p = defaultEngineeringProfile({ ...EMPTY, goals: ["Reducir incidentes"] });
    expect(p.goals).toEqual(["Mantener disponibilidad", "Reducir incidentes"]);
    expect(p.priority).toBe("Reducir tickets acumulados");
  });
  it("activa sugerencias de tickets por proceso o prioridad", () => {
    const p = { ...defaultEngineeringProfile(EMPTY), processes: ["Gestión de incidentes"], priority: "" };
    expect(engineeringSignals(p).tickets).toBe(true);
    expect(engineeringSignals({ ...p, processes: [], priority: "Reducir tickets acumulados" }).tickets).toBe(true);
    expect(engineeringSignals({ ...p, processes: [] }).tickets).toBe(false);
  });
  it("relaciona tickets y despliegues sin afirmar resultados", () => {
    const p = { ...defaultEngineeringProfile(EMPTY), processes: ["Gestión de incidentes", "Despliegue (CI/CD)"], priority: "Reducir tickets acumulados" };
    expect(engineeringSignals(p).suggested).toBe("Cruzar tickets Jira con entregas Jenkins y actividad GitHub");
  });
  it("normaliza almacenamiento corrupto y descarta valores desconocidos", () => {
    expect(normalizeEngineeringProfile(null)).toBeNull();
    expect(normalizeEngineeringProfile({ goals: ["Desconocido", "Reducir incidentes"], processes: ["Desarrollo"], priority: "Desconocida" })).toEqual({ goals: ["Reducir incidentes"], processes: ["Desarrollo"], priority: "", customPriority: "" });
  });
});

describe("Interacción y persistencia", () => {
  it("actualiza selección, prioridad y resumen; conserva elecciones en 3→4→3 y 3→2→3", () => {
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Reducir incidentes" }));
    fireEvent.click(screen.getByRole("button", { name: "Gestión de incidentes" }));
    fireEvent.click(screen.getByRole("button", { name: "Otros" }));
    fireEvent.change(screen.getByLabelText("Tu prioridad en pocas palabras"), { target: { value: "Coordinar entregas" } });
    const summary = screen.getByRole("complementary", { name: "Resumen del equipo" });
    expect(within(summary).getByText("Coordinar entregas")).toBeInTheDocument();
    expect(within(summary).getByText("Liberar funcionalidades · Mejorar eficiencia · Reducir incidentes")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Guardar y conectar herramientas" }));
    expect(screen.getByLabelText("Pantalla actual")).toHaveTextContent("4");
    fireEvent.click(screen.getByRole("button", { name: "Regresar a Ingeniería" }));
    expect(screen.getByRole("button", { name: "Reducir incidentes" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("Tu prioridad en pocas palabras")).toHaveValue("Coordinar entregas");
    fireEvent.click(screen.getByRole("button", { name: "Volver" }));
    expect(screen.getByLabelText("Pantalla actual")).toHaveTextContent("2");
    fireEvent.click(screen.getByRole("button", { name: "Regresar a Ingeniería" }));
    expect(screen.getByRole("button", { name: "Gestión de incidentes" })).toHaveAttribute("aria-pressed", "true");
    expect(JSON.parse(window.localStorage.getItem(ENGINEERING_STORE) ?? "null")).toMatchObject({ priority: "Otros", customPriority: "Coordinar entregas" });
  });
  it("bloquea avanzar con selección vacía y muestra el error específico", () => {
    mount();
    for (const value of AREA_GOALS) {
      const button = screen.getByRole("button", { name: value });
      if (button.getAttribute("aria-pressed") === "true") fireEvent.click(button);
    }
    fireEvent.click(screen.getByRole("button", { name: "Guardar y conectar herramientas" }));
    expect(toast.error).toHaveBeenLastCalledWith("Selecciona al menos un objetivo del área para continuar.");
    fireEvent.click(screen.getByRole("button", { name: "Reducir incidentes" }));
    for (const value of AREA_PROCESSES) {
      const button = screen.getByRole("button", { name: value });
      if (button.getAttribute("aria-pressed") === "true") fireEvent.click(button);
    }
    fireEvent.click(screen.getByRole("button", { name: "Guardar y conectar herramientas" }));
    expect(toast.error).toHaveBeenLastCalledWith("Selecciona al menos un proceso del equipo para continuar.");
    expect(screen.getByRole("heading", { name: "Conozcamos tu área de Ingeniería" })).toBeInTheDocument();
  });
  it("hidrata un perfil guardado sin borrar la entrevista", () => {
    window.localStorage.setItem(ENGINEERING_STORE, JSON.stringify({ goals: ["Reducir incidentes"], processes: ["Gestión de incidentes"], priority: "Reducir tickets acumulados", customPriority: "" }));
    window.localStorage.setItem("mycelium-entrevista-v1", JSON.stringify({ ...EMPTY, name: "Alex", role: "DevOps/SRE" }));
    mount();
    expect(screen.getByRole("button", { name: "Reducir incidentes" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/Alex, como DevOps\/SRE/)).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem("mycelium-entrevista-v1") ?? "null").name).toBe("Alex");
  });
});