import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center px-6 text-center">
      <p className="misregistered font-display text-7xl font-extrabold leading-none tracking-tight text-ink">
        404
      </p>
      <p className="mt-4 font-display text-xl font-extrabold tracking-tight text-ink">
        This page never made it to print.
      </p>
      <p className="mt-1 font-display text-xl font-extrabold tracking-tight text-mute">
        Esta página nunca chegou à impressão.
      </p>
      <Link
        href="/"
        className="press mt-6 inline-flex min-h-11 items-center rounded-lg bg-fluoro px-5 text-sm font-bold text-ground hover:bg-fluoro-deep hover:text-ink"
      >
        Back to the dig · Voltar ao garimpo
      </Link>
    </main>
  );
}
