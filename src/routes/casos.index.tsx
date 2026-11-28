import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Ticket } from "lucide-react";

export const Route = createFileRoute("/casos/")({
  head: () => ({
    meta: [
      { title: "Casos de uso · Mycelium" },
      { name: "description", content: "Casos de uso demostrativos de Mycelium con datos ficticios." },
      { property: "og:title", content: "Casos de uso · Mycelium" },
      { property: "og:description", content: "Casos de uso demostrativos de Mycelium." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Casos,
});

function Casos() {
  return (
    <main className="min-h-screen bg-linear-to-br from-background to-soft/60 px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <Link to="/" search={{ pantalla: 8 }} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-deep"><ArrowLeft className="h-4 w-4" />Volver a Radiografía</Link>
        <h1 className="mt-4 font-display text-4xl font-bold text-deep">Casos de uso</h1>
        <p className="mt-2 text-muted-foreground">Recorridos demostrativos con datos ficticios. Ninguno se conecta a sistemas reales.</p>
        <Link to="/casos/tickets" className="mt-8 flex items-center gap-4 rounded-2xl border bg-card p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-soft text-leaf"><Ticket className="h-6 w-6" /></span>
          <span className="flex-1"><span className="block font-display text-xl font-bold text-deep">Caso 1 · Tickets acumulados</span><span className="text-sm text-muted-foreground">De la pregunta a un piloto aprobado y una resolución parcial verificada · 8 etapas</span></span>
          <ArrowRight className="h-5 w-5 text-leaf" />
        </Link>
      </div>
    </main>
  );
}
