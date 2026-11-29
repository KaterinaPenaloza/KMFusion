<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->
- Brand colors live as oklch tokens in src/styles.css; teal accent is reserved for signal moments (brand rule).

## Onboarding prototype
- Screens are laid out at the mockup size 1672x941 and scaled by `Stage`; hotspot coordinates in `ImageScreens.tsx` are mockup pixels, so keep the original images untouched. Why: overlays must line up with the drawn buttons.
- All prototype state is client-side in `OnboardingProvider` (no backend, no external calls); "add to plan" never writes to external tools. Why: demo with simulated data and human approval.
- Myko interview (screen 02) is React, driven by pure rules in `src/lib/interview.ts` (tested in `src/test/interview.test.ts`); answers persist in context + localStorage read after mount. Why: deterministic branching, SSR-safe, no real AI.
- Engineering characterization (screen 03) uses `EngineeringProfile` with pure rules in `src/lib/engineering-profile.ts`; its draft lives in `OnboardingProvider` and hydrates from a separate browser-storage key after mount. Validate both in-screen and fallback forward navigation. Why: editable selections survive navigation without replacing interview answers or bypassing required selections.
- Tool connections (screen 04) use `ToolConnections` and shared pure connection rules; context persists completed simulations after mount and resets interrupted connections on hydration. Both forward controls validate readiness. Why: simulations survive navigation without implying authorization or bypassing the minimum source count.

## Casos de uso
- Use cases live at /casos/* (route files `casos.*.tsx`, UI in `src/components/casos/`), fully separate from the onboarding state. Why: must not affect onboarding screens 1–14.
- Case stage is the `etapa` search param; figures come only from `src/lib/tickets-case.ts` (tested in `src/test/tickets-case.test.ts`). Pilot sample metrics and global scenario projections stay separate. Why: numeric coherence for the demo.
- `/?pantalla=N` opens the onboarding at screen N (used by "Volver a Radiografía"). Why: onboarding state is in-memory.
- Radiography links to the engineering conversation at /casos/tickets; conversation state retains the submitted question and a reviewable result separately from onboarding. Why: a continuous experience without coupling onboarding and pilot approvals.
- Permissions (screen 05, `PermissionsAmanita`) and the knowledge map (screen 06, `KnowledgeMap`) share pure rules in `src/lib/permissions.ts`: selection is intent, a confirmed snapshot is authorization, valid only while it equals the selection on connected tools; persisted under its own key after mount. Why: connecting never implies access, and any change or disconnection forces re-approval.
- Screen 06 shows evidence only for records whose `recordScopes` entry (in `sources.tsx`) is authorized, also on deep links and demo jumps. Why: no data from unapproved scopes.
- Screen 06 constellation animations live as km-* utilities in src/styles.css and are disabled under prefers-reduced-motion; the graph uses a fixed-aspect container with % node positions and an SVG viewBox. Why: scales inside Stage without overflow or heavy dependencies.
- Initial analysis (screen 07, `AnalysisInicial`) is a client simulation with pure rules in `src/lib/analysis.ts` (tested in `src/test/analysis.test.ts`); its run is keyed to the authorized scopes and resets when they change, and both forward controls require completion. Why: never analyze unauthorized sources nor reveal findings before screen 08.
- Radiography (screen 08) guards on authorized scopes and a completed screen-07 run (completed run persisted under its own key); the 7/10 hero needs GitHub+Jenkins+Jira authorized and each secondary finding needs its own sources. Shell's `minimalHeader`/`footerActions` props are used by screens 08 and 09 (09 applies the same guards; 10–14 are wrapped by `FindingGuard` using `findingAccess` and per-screen `FINDING_SOURCES`; 08–09 have compact mobile views). Why: deep links and demo jumps never show data from unapproved sources.
