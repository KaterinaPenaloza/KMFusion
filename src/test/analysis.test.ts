import { describe, expect, it } from "vitest";
import { activityFor, advance, analysisKey, completedStages, emptyAnalysis, isAnalysisComplete, stageStatus, syncAnalysis } from "@/lib/analysis";

const auth = ["gh-pr", "jk-hist", "ji-inc"];
describe("análisis inicial simulado", () => {
  it("avanza solo sin pausa y se detiene en 100", () => {
    let r = syncAnalysis(emptyAnalysis(), auth);
    r = advance(r, 30); expect(r.progress).toBe(30);
    expect(advance({ ...r, paused: true }, 30).progress).toBe(30);
    expect(advance({ ...r, progress: 95 }, 30).progress).toBe(100);
  });
  it("etapas pendientes, en curso y completadas según el progreso", () => {
    expect(stageStatus(0, 0)).toBe("pending");
    expect(stageStatus(10, 0)).toBe("running");
    expect(stageStatus(10, 1)).toBe("pending");
    expect(stageStatus(45, 2)).toBe("running");
    expect(completedStages(45)).toBe(2);
    expect(completedStages(100)).toBe(5);
  });
  it("cambiar permisos invalida y reinicia el análisis", () => {
    const done = { progress: 100, paused: false, key: analysisKey(auth) };
    expect(isAnalysisComplete(done, auth)).toBe(true);
    expect(isAnalysisComplete(done, ["gh-pr"])).toBe(false);
    expect(syncAnalysis(done, ["gh-pr"]).progress).toBe(0);
    expect(isAnalysisComplete({ ...done, key: "" }, [])).toBe(false);
  });
  it("la actividad solo menciona fuentes autorizadas", () => {
    const msgs = activityFor(["ji-inc", "ji-task"]).flat().join(" ");
    expect(msgs).toContain("Jira");
    expect(msgs).not.toMatch(/GitHub|Jenkins|Slack|Drive/);
    expect(activityFor(auth).flat()).toContain("Relacionando cambios de código con despliegues");
    expect(activityFor([]).flat()).toHaveLength(0);
  });
});

import { findingAccess } from "@/lib/analysis";
describe("acceso a pantallas de hallazgo", () => {
  const run = { progress: 100, paused: false, key: analysisKey(["gh-pr", "jk-hist", "ji-inc"]) };
  it("sin permisos, análisis pendiente, parcial y listo", () => {
    expect(findingAccess([], [], emptyAnalysis(), ["jira"]).state).toBe("none");
    expect(findingAccess(["ji-inc"], ["jira"], emptyAnalysis(), ["jira"]).state).toBe("pending");
    const auth = ["gh-pr", "jk-hist", "ji-inc"];
    expect(findingAccess(auth, ["github", "jenkins", "jira"], run, ["jira", "slack"])).toEqual({ state: "partial", missing: ["slack"] });
    expect(findingAccess(auth, ["github", "jenkins", "jira"], run, ["github", "jenkins", "jira"]).state).toBe("ready");
  });
});
