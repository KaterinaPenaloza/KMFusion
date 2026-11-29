import type React from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CONNECTION_STORE, emptyConnections, normalizeConnections, type ConnectionKey, type Connections } from "@/lib/tool-connections";
import { ANALYSIS_STORE, emptyAnalysis, normalizeAnalysis, type AnalysisRun } from "@/lib/analysis";
import { confirmPermissions as confirmSnapshot, defaultPermissions, normalizePermissions, PERMISSION_STORE, toggleScope, type PermissionState } from "@/lib/permissions";
import { EMPTY, normalize, type Answers } from "@/lib/interview";
import { defaultEngineeringProfile, ENGINEERING_STORE, normalizeEngineeringProfile, type EngineeringProfileData } from "@/lib/engineering-profile";

const STORE = "mycelium-entrevista-v1";

export type ScreenId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;

export const SCREEN_TITLES: Record<ScreenId, string> = {
  1: "Bienvenida",
  2: "Entrevista con Myko",
  3: "Área de Ingeniería",
  4: "Conexión de herramientas",
  5: "Permisos con Amanita",
  6: "Mapa de conocimiento",
  7: "Análisis inicial",
  8: "Radiografía Inteligente",
  9: "Correlaciones",
  10: "Evidencias del hallazgo",
  11: "Recomendaciones de Cordy",
  12: "Dependencia de conocimiento",
  13: "Cuellos de botella",
  14: "Automatización",
};

const NEXT: Record<ScreenId, ScreenId> = {
  1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 9, 9: 10, 10: 11, 11: 12, 12: 13, 13: 14, 14: 8,
};
const PREV: Record<ScreenId, ScreenId | null> = {
  1: null, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 7, 9: 8, 10: 9, 11: 10, 12: 8, 13: 8, 14: 8,
};

/** Hallazgo (1-4) each analysis screen belongs to. */
export const FINDING_OF: Partial<Record<ScreenId, 1 | 2 | 3 | 4>> = {
  9: 1, 10: 1, 11: 1, 12: 2, 13: 3, 14: 4,
};

export type PlanItem = { id: string; title: string; source: string; detail?: string };

type Ctx = {
  screen: ScreenId;
  go: (s: ScreenId) => void;
  next: () => void;
  back: () => void;
  canBack: boolean;
  plan: PlanItem[];
  addToPlan: (items: PlanItem[]) => number;
  removeFromPlan: (id: string) => void;
  inPlan: (id: string) => boolean;
  planOpen: boolean;
  setPlanOpen: (v: boolean) => void;
  connected: Connections;
  connect: (tool: ConnectionKey) => void;
  disconnect: (tool: ConnectionKey) => void;
  toggles: Record<string, boolean>;
  toggle: (key: string, initial: boolean) => void;
  isOn: (key: string, initial: boolean) => boolean;
  analysis: AnalysisRun;
  hydrated: boolean;
  setAnalysis: React.Dispatch<React.SetStateAction<AnalysisRun>>;
  interview: Answers;
  interviewDone: boolean;
  saveInterview: (a: Answers) => void;
  engineering: EngineeringProfileData;
  permissions: PermissionState;
  togglePermission: (key: string) => void;
  setPermissionSelection: (keys: string[]) => void;
  confirmPermissions: () => void;
  saveEngineering: (p: EngineeringProfileData) => void;
};

// Reusa el mismo contexto si el módulo se recarga en caliente durante el desarrollo,
// para que proveedor y consumidores no queden con instancias distintas.
const g = globalThis as { __myceliumOnboardingCtx?: React.Context<Ctx | null> };
const OnboardingContext = (g.__myceliumOnboardingCtx ??= createContext<Ctx | null>(null));

export function OnboardingProvider({ children, initialScreen = 1 }: { children: ReactNode; initialScreen?: ScreenId }) {
  const [screen, setScreen] = useState<ScreenId>(initialScreen);
  const [plan, setPlan] = useState<PlanItem[]>([]);
  const [planOpen, setPlanOpen] = useState(false);
  const [connected, setConnected] = useState<Connections>(emptyConnections);
  const [connectionsHydrated, setConnectionsHydrated] = useState(false);
  const connectionTimers = useRef<Partial<Record<ConnectionKey, ReturnType<typeof setTimeout>>>>({});
  const [toggles, setToggles] = useState<Record<string, boolean>>({});
  const [analysis, setAnalysis] = useState<AnalysisRun>(emptyAnalysis);
  const [interview, setInterview] = useState<Answers>(EMPTY);
  const [interviewDone, setInterviewDone] = useState(false);
  const [permissions, setPermissions] = useState<PermissionState>(defaultPermissions);
  const [permissionsHydrated, setPermissionsHydrated] = useState(false);
  const [engineeringDraft, setEngineeringDraft] = useState<EngineeringProfileData | null>(null);

  // Solo en el navegador: lee respuestas guardadas tras montar (seguro para SSR).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CONNECTION_STORE);
      if (raw) setConnected(normalizeConnections(JSON.parse(raw)));
    } catch { /* conservar las conexiones en memoria */ }
    setConnectionsHydrated(true);
    try {
      const raw = window.localStorage.getItem(STORE);
      if (raw) { const clean = normalize(JSON.parse(raw)); setInterview(clean); window.localStorage.setItem(STORE, JSON.stringify(clean)); setInterviewDone(true); }
    } catch { /* ignorar datos corruptos */ }
    try {
      const raw = window.localStorage.getItem(PERMISSION_STORE);
      if (raw) setPermissions(normalizePermissions(JSON.parse(raw)));
    } catch { /* permisos corruptos: volver a la propuesta sin aprobar */ }
    try {
      const raw = window.localStorage.getItem(ANALYSIS_STORE);
      if (raw) setAnalysis(normalizeAnalysis(JSON.parse(raw)));
    } catch { /* análisis corrupto: se repite */ }
    setPermissionsHydrated(true);
    try {
      const raw = window.localStorage.getItem(ENGINEERING_STORE);
      if (raw) setEngineeringDraft(normalizeEngineeringProfile(JSON.parse(raw)));
    } catch { /* el perfil corrupto no afecta a la entrevista */ }
  }, []);

  useEffect(() => {
    if (!connectionsHydrated) return;
    try { window.localStorage.setItem(CONNECTION_STORE, JSON.stringify(connected)); } catch { /* conservar en contexto */ }
  }, [connected, connectionsHydrated]);

  useEffect(() => {
    if (!permissionsHydrated) return;
    try { window.localStorage.setItem(PERMISSION_STORE, JSON.stringify(permissions)); } catch { /* conservar en contexto */ }
  }, [permissions, permissionsHydrated]);

  useEffect(() => {
    if (!permissionsHydrated || analysis.progress !== 100) return;
    try { window.localStorage.setItem(ANALYSIS_STORE, JSON.stringify(analysis)); } catch { /* conservar en contexto */ }
  }, [analysis, permissionsHydrated]);

  const togglePermission = useCallback((key: string) => setPermissions((p) => toggleScope(p, key)), []);
  const setPermissionSelection = useCallback((keys: string[]) => setPermissions((p) => ({ ...p, selected: keys })), []);

  useEffect(() => () => {
    Object.values(connectionTimers.current).forEach(clearTimeout);
  }, []);

  const saveEngineering = useCallback((p: EngineeringProfileData) => {
    const clean = normalizeEngineeringProfile(p);
    if (!clean) return;
    setEngineeringDraft(clean);
    try { window.localStorage.setItem(ENGINEERING_STORE, JSON.stringify(clean)); } catch { /* conservar en contexto */ }
  }, []);

  const saveInterview = useCallback((a: Answers) => {
    setInterview(a);
    setInterviewDone(true);
    try { window.localStorage.setItem(STORE, JSON.stringify(a)); } catch { /* almacenamiento no disponible */ }
  }, []);

  const go = useCallback((s: ScreenId) => {
    setScreen(s);
    if (typeof window !== "undefined") window.scrollTo({ top: 0 });
  }, []);

  const connect = useCallback((tool: ConnectionKey) => {
    if (connectionTimers.current[tool]) return;
    setConnected((c) => c[tool] === "done" ? c : ({ ...c, [tool]: "connecting" }));
    // Conexión simulada: no hay OAuth ni llamadas externas.
    connectionTimers.current[tool] = setTimeout(() => {
      delete connectionTimers.current[tool];
      setConnected((c) => ({ ...c, [tool]: "done" }));
    }, 900);
  }, []);

  const disconnect = useCallback((tool: ConnectionKey) => {
    clearTimeout(connectionTimers.current[tool]);
    delete connectionTimers.current[tool];
    setConnected((c) => ({ ...c, [tool]: "idle" }));
  }, []);

  const value = useMemo<Ctx>(() => {
    const prev = PREV[screen];
    return {
      screen,
      go,
      next: () => go(NEXT[screen]),
      back: () => { if (prev) go(prev); },
      canBack: prev !== null,
      plan,
      addToPlan: (items) => {
        const fresh = items.filter((i) => !plan.some((p) => p.id === i.id));
        if (fresh.length) setPlan((p) => [...p, ...fresh]);
        return fresh.length;
      },
      removeFromPlan: (id) => setPlan((p) => p.filter((i) => i.id !== id)),
      inPlan: (id) => plan.some((p) => p.id === id),
      planOpen,
      setPlanOpen,
      connected,
      connect,
      disconnect,
      toggles,
      toggle: (key, initial) => setToggles((t) => ({ ...t, [key]: !(t[key] ?? initial) })),
      isOn: (key, initial) => toggles[key] ?? initial,
      analysis,
      hydrated: permissionsHydrated,
      setAnalysis,
      interview,
      interviewDone,
      saveInterview,
      engineering: engineeringDraft ?? defaultEngineeringProfile(interview),
      saveEngineering,
      permissions,
      togglePermission,
      setPermissionSelection,
      confirmPermissions: () => setPermissions((p) => confirmSnapshot(p, connected)),
    };
  }, [permissions, togglePermission, setPermissionSelection, screen, go, plan, planOpen, connected, connect, disconnect, toggles, analysis, permissionsHydrated, interview, interviewDone, saveInterview, engineeringDraft, saveEngineering]);

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error("useOnboarding must be used inside OnboardingProvider");
  return ctx;
}
