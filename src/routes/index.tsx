import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MyceliumMark } from "@/components/MyceliumMark";
import myko from "@/assets/myko.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Onboarding · Mycelium AI" },
      { name: "description", content: "Boceto del flujo de onboarding de Mycelium AI." },
      { property: "og:title", content: "Onboarding · Mycelium AI" },
      { property: "og:description", content: "Boceto del flujo de onboarding de Mycelium AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// Pasos vacíos a propósito: el equipo define el contenido de cada uno.
const steps = ["Bienvenida", "Paso 2", "Paso 3", "Paso 4"];

function Index() {
  const [step, setStep] = useState(0);
  const last = step === steps.length - 1;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center gap-2 px-8 py-6 text-primary">
        <MyceliumMark className="h-7 w-7" />
        <span className="font-display text-lg font-semibold text-foreground">Mycelium AI</span>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 pb-16">
        <div className="w-full max-w-xl rounded-2xl border bg-card p-10">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Onboarding · {step + 1} / {steps.length}
          </p>
          <div className="mt-3 flex gap-1.5">
            {steps.map((s, i) => (
              <span
                key={s}
                className={`h-1 flex-1 rounded-full ${i <= step ? "bg-primary" : "bg-border"}`}
              />
            ))}
          </div>

          {step === 0 ? (
            <div className="mt-8 flex flex-col items-center text-center">
              <img
                src={myko.url}
                alt="Myko, el agente principal de Mycelium"
                className="h-48 w-auto rounded-xl"
                fetchPriority="high"
              />
              <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight">
                Hola, soy Myko.
              </h1>
              <p className="mt-2 text-muted-foreground">
                La memoria de tu empresa, en un solo lugar.
              </p>
            </div>
          ) : (
            <div className="mt-8 flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed text-center">
              <h2 className="font-display text-2xl font-semibold">{steps[step]}</h2>
              <p className="mt-1 text-sm text-muted-foreground">Contenido por definir</p>
            </div>
          )}

          <div className="mt-8 flex justify-between">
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
        </div>
      </main>
    </div>
  );
}
