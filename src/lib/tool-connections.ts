export const CONNECTION_STORE = "mycelium-conexiones-v1";
export const TOOL_KEYS = ["github", "jenkins", "jira", "slack", "drive"] as const;
export type ConnectionKey = typeof TOOL_KEYS[number];
export type ConnectionStatus = "idle" | "connecting" | "done";
export type Connections = Record<ConnectionKey, ConnectionStatus>;
export const emptyConnections = (): Connections => ({ github: "idle", jenkins: "idle", jira: "idle", slack: "idle", drive: "idle" });
export function normalizeConnections(value: unknown): Connections {
  const clean = emptyConnections();
  if (!value || typeof value !== "object") return clean;
  for (const key of TOOL_KEYS) clean[key] = (value as Record<string, unknown>)[key] === "done" ? "done" : "idle";
  return clean;
}
export function connectionSummary(value: Connections) {
  const count = TOOL_KEYS.filter((key) => value[key] === "done").length;
  return { count, percent: count * 20, canContinue: count >= 3 };
}