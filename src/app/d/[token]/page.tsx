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
  return <main lang={s.locale} className="mx-auto max-w-3xl px-6 py-12">
    <Link href="/" className="font-bold">Hidden Gems*</Link>
    <h1 className="mt-10 text-4xl font-extrabold">{pt ? "Descobertas a partir de " : "Discoveries from "}
      <span className="text-fluoro">{s.seed.name}</span></h1>
    <p className="my-5 font-data text-mute">{rangeLabel(s)}</p>
    <ol className="list-decimal space-y-2 pl-9 marker:text-fluoro">{s.artists.map((a, i) =>
      <li className="border-t border-line py-3 pl-2 text-2xl" key={i}><a className="hover:underline" href={"https://open.spotify.com/artist/" + a.id}>{a.name}</a></li>)}</ol>
    <Link href="/" className="mt-8 inline-block underline">{pt ? "Fazer outra descoberta" : "Discover more artists"}</Link>
  </main>;
}
