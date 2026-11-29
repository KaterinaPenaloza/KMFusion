import github from "@/assets/brand/github.png.asset.json";
import jenkins from "@/assets/brand/jenkins.png.asset.json";
import jira from "@/assets/brand/jira.png.asset.json";
import slack from "@/assets/brand/slack.png.asset.json";
import drive from "@/assets/brand/drive.png.asset.json";
import { Modal } from "./ui";

export type ToolKey = "github" | "jenkins" | "jira" | "slack" | "drive";

export const TOOLS: Record<ToolKey, { name: string; logo: string; what: string; stat: string; records: string[]; recordScopes: string[] }> = {
  github: {
    name: "GitHub", logo: github.url, what: "Código, pull requests y cambios", stat: "1.342 commits en 3 repositorios",
    records: [
      "25 nov 10:14 · PR #482 merge · auth-service · refactor validación de tokens",
      "24 nov 17:40 · PR #479 merge · web-app · ajuste de estilos",
      "21 nov 09:22 · PR #471 merge · auth-service · actualización de dependencia jwt",
      "18 nov 15:05 · PR #466 merge · api-gateway · límites de tasa",
    ],
    // Ámbito de lectura al que pertenece cada registro (mismo orden).
    recordScopes: ["gh-pr","gh-pr","gh-pr","gh-pr"],
  },
  jenkins: {
    name: "Jenkins", logo: jenkins.url, what: "Pipelines y despliegues", stat: "31 despliegues en 3 meses",
    records: [
      "25 nov 11:03 · auth-service #219 · deploy v2.5.0 a producción · éxito",
      "21 nov 12:10 · auth-service #214 · deploy v2.4.3 · éxito",
      "18 nov 16:30 · api-gateway #88 · deploy v1.9.0 · éxito",
      "14 nov 10:45 · web-app #301 · deploy v3.2.1 · éxito",
    ],
    // Ámbito de lectura al que pertenece cada registro (mismo orden).
    recordScopes: ["jk-hist","jk-hist","jk-hist","jk-hist"],
  },
  jira: {
    name: "Jira", logo: jira.url, what: "Incidentes, tareas y solicitudes", stat: "87 incidentes en 3 meses",
    records: [
      "25 nov 13:27 · INC-1043 · Error 503 en inicio de sesión · prioridad alta",
      "21 nov 15:02 · INC-1031 · Tokens expiran antes de tiempo · prioridad media",
      "18 nov 19:44 · INC-1024 · Latencia alta en api-gateway · prioridad alta",
      "12 nov 08:15 · INC-1012 · Caída de servicio de reportes · prioridad media",
    ],
    // Ámbito de lectura al que pertenece cada registro (mismo orden).
    recordScopes: ["ji-inc","ji-inc","ji-inc","ji-inc"],
  },
  slack: {
    name: "Slack", logo: slack.url, what: "Conversaciones del equipo", stat: "4.680 mensajes en 3 canales",
    records: [
      "25 nov 13:31 · #incidentes · \"¿alguien más ve 503 al iniciar sesión?\"",
      "25 nov 13:45 · #incidentes · \"revirtiendo a v2.4.3 mientras revisamos\"",
      "21 nov 15:10 · #infra · \"lo reviso yo, es el mismo caso de siempre\"",
    ],
    // Ámbito de lectura al que pertenece cada registro (mismo orden).
    recordScopes: ["sl-msg","sl-msg","sl-msg"],
  },
  drive: {
    name: "Google Drive", logo: drive.url, what: "Documentación y manuales", stat: "248 documentos en 2 carpetas",
    records: [
      "Manual de despliegue auth-service · actualizado hace 8 meses",
      "Procedimiento de rotación de certificados · borrador",
      "Guía de onboarding técnico · actualizado hace 2 meses",
    ],
    // Ámbito de lectura al que pertenece cada registro (mismo orden).
    recordScopes: ["dr-man","dr-proc","dr-doc"],
  },
};

export function SourceModal({ tool, onClose }: { tool: ToolKey | null; onClose: () => void }) {
  const t = tool ? TOOLS[tool] : null;
  return (
    <Modal
      open={!!t}
      onOpenChange={(v) => !v && onClose()}
      title={t ? `Fuente: ${t.name}` : ""}
      description={t ? `${t.what} · ${t.stat}. Registros simulados de Andina Tech, acceso solo lectura.` : ""}
      icon={t ? <img src={t.logo} alt="" className="h-11 w-11 rounded-lg" /> : null}
    >
      <ul className="space-y-2">
        {t?.records.map((r) => (
          <li key={r} className="rounded-lg border bg-background px-3 py-2 font-mono text-xs text-foreground">{r}</li>
        ))}
      </ul>
    </Modal>
  );
}
