"use client";

import { useEffect } from "react";

/**
 * Route-level error boundary. Unhandled errors land here in styled ink
 * instead of Next's unstyled default. Bilingual by design — the boundary
 * sits outside the i18n provider, so both languages ride along.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface for observability tooling; never shown to the user.
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center px-6 text-center">
      <p className="font-display text-2xl font-extrabold tracking-tight text-ink">
        Something went wrong.
      </p>
      <p className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-mute">
        Algo deu errado.
      </p>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-mute">
        The record skipped mid-song. Try again — if it keeps happening, the
        scene graph is probably catching its breath.
      </p>
      <p className="mt-1 max-w-md font-data text-[11px] leading-relaxed tracking-wide text-faint">
        O disco pulou no meio da música. Tente de novo — se continuar, o
        grafo de cena está recuperando o fôlego.
      </p>
      <button
        type="button"
        onClick={reset}
        className="press mt-6 min-h-11 rounded-lg bg-fluoro px-5 text-sm font-bold text-ground hover:bg-fluoro-deep hover:text-ink"
      >
        Try again · Tentar de novo
      </button>
    </main>
  );
}
