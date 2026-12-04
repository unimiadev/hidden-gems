import Image from "next/image";
import { ArtistLinks } from "@/components/ArtistLinks";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Link from "next/link";
import { rangeLabel, readSelection } from "@/lib/share";

type Props = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const s = readSelection(token);
  if (!s) notFound();
  const h = await headers();
  const protocol = h.get("x-forwarded-proto") === "http" || h.get("host")?.startsWith("localhost") ? "http" : "https";
  const url = new URL("/d/" + token, protocol + "://" + h.get("host")).href;
  const title = "Hidden Gems · " + s.seed.name;
  const description = rangeLabel(s) + " · " + s.artists.map(a => a.name).join(", ");
  const images = [{ url: url + "/card", width: 1200, height: 630, alt: title + " · " + description }];
  return { title, description, robots: { index: false }, openGraph: { title, description, url, images },
    twitter: { card: "summary_large_image", title, description, images } };
}

export default async function SharedPage({ params }: Props) {
  const s = readSelection((await params).token);
  if (!s) notFound();
  const pt = s.locale === "pt-BR";
  const source = s.bridge === "deezer" ? "Deezer" : "Last.fm";
  return <main lang={s.locale} className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
    <Link href="/" className="text-2xl font-extrabold tracking-tight">Hidden Gems*</Link>
    <article className="mt-5 overflow-hidden rounded-xl border border-line lg:grid lg:grid-cols-[0.88fr_1.12fr]">
      <header className="relative isolate flex min-h-80 flex-col justify-end overflow-hidden bg-panel px-6 py-8 sm:p-10">
        {s.seed.imageUrl && <Image src={s.seed.imageUrl} alt="" fill priority sizes="(min-width:1024px) 480px, 100vw" className="-z-20 object-cover object-[center_35%]" />}
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-ground via-ground/75 to-ground/15" />
        <p className="font-data text-xs uppercase tracking-widest text-fluoro">{pt ? "Descobertas a partir de" : "Discoveries from"}</p>
        <h1 className="my-3 text-5xl leading-none font-extrabold tracking-tight wrap-anywhere sm:text-6xl">{s.seed.name}</h1>
        <p className="mb-3 w-fit bg-fluoro px-2 py-1 font-data text-sm text-ground">{rangeLabel(s)} · {source}</p>
        <ArtistLinks artist={s.seed} pt={pt} />
      </header>
      <section className="bg-[#fff3df] px-4 py-6 text-[#19131d] sm:px-7">
        <h2 className="mb-3 font-data text-xs uppercase tracking-widest">{pt ? "Artistas descobertos" : "Discovered artists"}</h2>
        <ol>{s.artists.map((a, i) => <li key={i} className="flex items-start gap-3 border-t border-[#bdaeab] py-4">
          <span className="pt-1 font-data text-xs">{String(i+1).padStart(2,"0")}</span>
          {a.imageUrl ? <Image src={a.imageUrl} width={76} height={76} alt="" className="size-14 shrink-0 object-cover sm:size-[76px]" />
            : <span className="grid size-14 shrink-0 place-items-center bg-[#e6c7ce] text-2xl font-bold sm:size-[76px]">{Array.from(a.name)[0]}</span>}
          <div className="min-w-0 flex-1"><h3 className="text-2xl leading-tight font-bold tracking-tight wrap-anywhere">{a.name}</h3>
            {a.score !== undefined && <p className="font-data text-xs text-[#88245b]">{a.score}% {pt ? "de afinidade" : "affinity"}</p>}
            <ArtistLinks artist={a} pt={pt} />
          </div>
        </li>)}</ol>
      </section>
    </article>
    <Link href="/" className="mt-6 inline-block rounded-lg bg-ink px-4 py-3 font-bold text-ground hover:bg-fluoro">{pt ? "Fazer outra descoberta" : "Discover more artists"}</Link>
  </main>;
}
