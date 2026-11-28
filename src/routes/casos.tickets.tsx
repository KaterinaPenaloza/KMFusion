import { createFileRoute } from "@tanstack/react-router";
import { TicketsCase } from "@/components/casos/TicketsCase";
import { clampStage } from "@/lib/tickets-case";

export const Route = createFileRoute("/casos/tickets")({
  validateSearch: (s: Record<string, unknown>): { etapa?: number } => (s["etapa"] === undefined ? {} : { etapa: clampStage(s["etapa"]) }),
  head: () => ({
    meta: [
      { title: "Espacio de Ingeniería · Conversaciones · Mycelium" },
      { name: "description", content: "Demostración simulada: Mycelium investiga por qué se acumulan los tickets, propone un piloto y verifica una resolución parcial." },
      { property: "og:title", content: "Espacio de Ingeniería · Conversaciones · Mycelium" },
      { property: "og:description", content: "Demostración simulada de Mycelium con datos ficticios." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TicketsCase,
});
