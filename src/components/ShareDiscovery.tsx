"use client";

import { useEffect, useRef, useState } from "react";
import { sharePath, type SharedDiscovery } from "@/lib/share";

type IconName = "x" | "instagram" | "link" | "close";

function Icon({ name }: { name: IconName }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === "instagram" && <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.6" cy="6.5" r="1" fill="currentColor" stroke="none" /></>}
    {name === "x" && <path fill="currentColor" stroke="none" d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-5-7.6L5.2 22H2l8.5-9.7L2 2h6.5l4.6 6.8L18.9 2Zm-1.1 18h1.7L7.5 3.9H5.7L17.8 20Z" />}
    {name === "link" && <><path d="m10 13 4-4m-5 6-2 2a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5 0m2 1 2-2a3.5 3.5 0 0 1 5 5l-4 4a3.5 3.5 0 0 1-5 0" transform="translate(1 0)" /></>}
    {name === "close" && <path d="m6 6 12 12M18 6 6 18" />}
  </svg>;
}

function Action({ icon, title, detail, disabled, onClick }: {
  icon: IconName; title: string; detail: string; disabled?: boolean; onClick: () => void;
}) {
  return <button type="button" disabled={disabled} onClick={onClick} className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-raised focus-visible:outline-fluoro disabled:opacity-50 sm:py-4">
    <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-panel text-ink group-hover:text-fluoro"><Icon name={icon} /></span>
    <span className="min-w-0"><span className="block text-base font-bold text-ink">{title}</span><span className="mt-0.5 block text-sm leading-snug text-mute">{detail}</span></span>
  </button>;
}

export function ShareDiscovery({ selection }: { selection: SharedDiscovery }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [poster, setPoster] = useState<{ file: File; preview: string } | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState("");
  const [manual, setManual] = useState(false);
  const [xFallback, setXFallback] = useState(false);
  const pt = selection.locale === "pt-BR";
  const title = pt ? "Compartilhar descobertas" : "Share discoveries";
  const path = sharePath(selection);
  const url = open ? new URL(path, window.location.origin).href : "";
  const caption = (pt ? "Minhas descobertas a partir de " : "My discoveries from ") + selection.seed.name;
  const intent = "https://x.com/intent/post?" + new URLSearchParams({ text: caption, url });
  const xData = poster && { files: [poster.file], text: caption + "\n" + url };
  const nativeX = !!(xData && navigator.canShare?.(xData));
  const nativeStories = !!(poster && navigator.canShare?.({ files: [poster.file] }));

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    let preview: string | undefined;
    async function prepare() {
      try {
        const response = await fetch(path + "/card?format=story", { signal: controller.signal });
        if (!response.ok) throw new Error();
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        preview = URL.createObjectURL(blob);
        setPoster({ file: new File([blob], "hidden-gems.png", { type: "image/png" }), preview });
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void prepare();
    return () => { controller.abort(); if (preview) URL.revokeObjectURL(preview); };
  }, [open, path, attempt]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus(pt ? "Link copiado." : "Link copied.");
    } catch { setManual(true); }
  }

  function download() {
    if (!poster) return;
    const a = document.createElement("a");
    a.href = poster.preview;
    a.download = poster.file.name;
    a.click();
  }

  async function shareX() {
    if (!poster || !xData) return;
    if (nativeX) {
      try { await navigator.share(xData); }
      catch (e) {
        if (!(e instanceof Error && e.name === "AbortError")) setXFallback(true);
      }
      return;
    }
    download();
    window.open(intent, "_blank", "noopener,noreferrer");
    setXFallback(true);
  }

  async function stories() {
    if (!poster) return;
    if (nativeStories) {
      try { await navigator.share({ files: [poster.file] }); return; }
      catch (e) { if (e instanceof Error && e.name === "AbortError") return; }
    }
    download();
    setStatus(pt ? "Escolha o PNG baixado ao criar seu story." : "Choose the downloaded PNG when creating your story.");
  }

  return <div className="mt-5">
    <button className="rounded-lg border border-line px-4 py-3 font-bold hover:border-fluoro" onClick={event => { if (dialog.current) dialog.current.dataset.pointer = String(event.detail > 0); setOpen(true); dialog.current?.showModal(); }}>{title}</button>
    <dialog ref={dialog} aria-labelledby="share-heading"
      onClose={() => { setOpen(false); setPoster(null); setStatus(""); setManual(false); setFailed(false); setXFallback(false); }}
      onClick={e => { if (e.target === dialog.current) dialog.current?.close(); }}
      className="share-dialog fixed inset-0 m-auto max-h-[94dvh] w-[min(95vw,45rem)] overflow-auto rounded-2xl border border-line bg-ground p-0 text-ink shadow-2xl backdrop:bg-black/75">
      {open && <div>
        <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-3 sm:px-6">
          <h2 id="share-heading" className="text-xl font-bold tracking-tight">{title}</h2>
          <button type="button" aria-label={pt ? "Fechar" : "Close"} onClick={() => dialog.current?.close()} className="grid size-11 place-items-center rounded-full text-mute hover:bg-raised hover:text-ink"><Icon name="close" /></button>
        </header>
        <div className="grid sm:grid-cols-[0.9fr_1fr]">
          <div className="flex min-h-40 items-center justify-center bg-panel px-6 py-4 sm:p-6">
            {poster ? /* eslint-disable-next-line @next/next/no-img-element -- Preview of the actual export. */
              <img src={poster.preview} alt={[selection.seed.name, ...selection.artists.map(a => a.name)].join(" · ")} width={1080} height={1920} className="max-h-[35dvh] w-auto max-w-full object-contain shadow-lg sm:max-h-[63dvh]" />
              : failed ? <button className="rounded-lg border border-line p-3" onClick={() => { setFailed(false); setAttempt(n => n + 1); }}>{pt ? "Gerar cartaz novamente" : "Retry poster"}</button>
              : <span role="status" className="text-sm text-mute">{pt ? "Preparando seu cartaz…" : "Preparing your poster…"}</span>}
          </div>
          <div className="flex flex-col justify-center px-3 py-3 sm:px-5">
            <Action icon="instagram" title="Instagram Stories" disabled={!poster} onClick={stories}
              detail={nativeStories ? (pt ? "Escolha Instagram → Stories. Se precisar, toque em Mais." : "Choose Instagram → Stories. Tap More if needed.") : (pt ? "Baixe o cartaz para seu story." : "Save the poster for your story.")} />
            <Action icon="x" title={pt ? "Compartilhar no X" : "Share on X"} disabled={!poster} onClick={shareX}
              detail={nativeX ? (pt ? "Escolha o X para enviar o PNG e o link." : "Choose X to send the PNG and link.") : (pt ? "Abra o post com o link e anexe o PNG baixado." : "Open the post with the link and attach the downloaded PNG.")} />
            {xFallback && <div className="mx-3 mb-2 flex gap-4 text-sm text-fluoro"><button className="underline" onClick={download}>{pt ? "Baixar PNG" : "Save PNG"}</button><a className="underline" href={intent} target="_blank" rel="noopener noreferrer">{pt ? "Abrir no X" : "Open X"}</a></div>}
            <div className="mx-3 my-1 border-t border-line" />
            <Action icon="link" title={pt ? "Copiar link" : "Copy link"} detail={pt ? "Quem abrir verá a mesma seleção." : "Anyone with the link can open this lineup."} onClick={copy} />
            {manual && <input readOnly aria-label={pt ? "Link da seleção" : "Selection link"} value={url} onFocus={e => e.target.select()} className="mx-3 rounded border border-line bg-panel p-2" />}
            <span role="status" className="mx-3 text-sm text-mute">{status}</span>
          </div>
        </div>
      </div>}
    </dialog>
  </div>;
}
