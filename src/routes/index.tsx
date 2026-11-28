import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MyceliumMark } from "@/components/MyceliumMark";
import s1 from "@/assets/onboarding/01-bienvenida.png.asset.json";
import s2 from "@/assets/onboarding/02-entrevista-myko.png.asset.json";
import s3 from "@/assets/onboarding/03-caracterizacion-ingenieria.png.asset.json";
import s4 from "@/assets/onboarding/04-conexion-herramientas.png.asset.json";
import s5 from "@/assets/onboarding/05-permisos-amanita.png.asset.json";
import s6 from "@/assets/onboarding/06-mapa-conocimiento.png.asset.json";
import s7 from "@/assets/onboarding/07-analisis-inicial.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Onboarding · Mycelium AI" },
      { name: "description", content: "Prototipo del flujo de onboarding de Mycelium AI." },
      { property: "og:title", content: "Onboarding · Mycelium AI" },
      { property: "og:description", content: "Prototipo del flujo de onboarding de Mycelium AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// Pantallas del onboarding (maquetas del equipo), en orden.
const steps = [
  { title: "Bienvenida", src: s1.url },
  { title: "Entrevista con Myko", src: s2.url },
  { title: "Caracterización de Ingeniería", src: s3.url },
  { title: "Conexión de herramientas", src: s4.url },
  { title: "Permisos con Amanita", src: s5.url },
  { title: "Mapa de conocimiento", src: s6.url },
  { title: "Análisis inicial", src: s7.url },
];

function Index() {
  const [step, setStep] = useState(0);
  const last = step === steps.length - 1;
  const current = steps[step] ?? steps[0]!;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center gap-2 px-8 py-4 text-primary">
        <MyceliumMark className="h-7 w-7" />
        <span className="font-display text-lg font-semibold text-foreground">Mycelium AI</span>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 pb-10">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="font-display text-xl font-semibold">{current.title}</h1>
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Paso {step + 1} / {steps.length}
          </p>
        </div>
        <div className="mt-3 flex gap-1.5">
          {steps.map((s, i) => (
            <button
              key={s.title}
              aria-label={`Ir a ${s.title}`}
              onClick={() => setStep(i)}
              className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-primary" : "bg-border"}`}
            />
          ))}
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border bg-card">
          <img
            src={current.src}
            alt={`Pantalla: ${current.title}`}
            className="block h-auto w-full"
            fetchPriority="high"
          />
        </div>
        {/* Precarga de las demás pantallas para que el cambio sea instantáneo */}
        <div hidden>
          {steps.map((s, i) => (i !== step ? <img key={s.title} src={s.src} alt="" /> : null))}
        </div>

        <div className="mt-6 flex justify-between">
          <button
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 0}
            className="rounded-md px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground disabled:invisible"
          >
            Atrás
          </button>
          <button
            onClick={() => setStep((s) => (last ? 0 : s + 1))}
            className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {last ? "Empezar de nuevo" : "Continuar"}
          </button>
        </div>
      </main>
    </div>
  );
}
