/* eslint-disable @next/next/no-img-element -- ImageResponse embeds these photos into the exported PNG. */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { isArtistPhoto, rangeLabel, readSelection } from "@/lib/share";

const ink = "#19131d";
const paper = "#fff3df";
const pink = "#ff65b9";
const mono = "Chivo";
const fontDirectory = join(process.cwd(), "assets", "poster-fonts");

async function loadPhoto(url?: string | null) {
  if (!isArtistPhoto(url)) return null;
  try {
    const res = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(5000), next: { revalidate: 86400 } });
    if (!res.ok) return null;
    const bytes = Buffer.from(await res.arrayBuffer());
    const mime = bytes[0] === 0xff && bytes[1] === 0xd8 ? "image/jpeg"
      : bytes.readUInt32BE(0) === 0x89504e47 ? "image/png" : null;
    return mime ? "data:" + mime + ";base64," + bytes.toString("base64") : null;
  } catch {
    return null;
  }
}

export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const s = readSelection((await params).token);
  if (!s) return new Response(null, { status: 404 });
  const story = new URL(request.url).searchParams.get("format") === "story";
  const pt = s.locale === "pt-BR";
  const [display, dataFont, hero, portraits] = await Promise.all([
    readFile(join(fontDirectory, "BricolageGrotesque-Bold.ttf")),
    readFile(join(fontDirectory, "ChivoMono-Medium.ttf")),
    loadPhoto(s.seed.imageUrl),
    Promise.all(s.artists.map(a => loadPhoto(a.imageUrl))),
  ]);
  const width = story ? 1080 : 1200;
  const height = story ? 1920 : 630;
  const heroWidth = story ? width : 552;
  const heroHeight = story ? 854 : height;
  const pad = story ? 68 : 38;
  const thumbnail = story ? 132 : 77;
  const titleSize = Math.min(story ? 132 : 79, (story ? 630 : 363) / Math.sqrt(s.seed.name.length));
  const brand = "hiddengemsmusic.vercel.app";
  return new ImageResponse(
    <div style={{ width, height, display: "flex", flexDirection: story ? "column" : "row", background: paper, fontFamily: "Bricolage", fontWeight: 700, color: ink }}>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: pad, width: heroWidth, height: heroHeight, background: "#42213c", color: paper, overflow: "hidden" }}>
        {hero && <img alt="" src={hero} width={heroWidth} height={heroHeight} style={{ position: "absolute", inset: 0, objectFit: "cover", objectPosition: "center 35%" }} />}
        <div style={{ position: "absolute", inset: 0, width: heroWidth, height: heroHeight, backgroundImage: "linear-gradient(180deg, rgba(24,13,27,0.42) 0%, rgba(24,13,27,0.12) 32%, rgba(24,13,27,0.90) 80%, #180d1b 100%)" }} />
        <span style={{ alignSelf: "flex-start", background: ink, padding: story ? "5px 19px" : "3px 11px", fontSize: story ? 48 : 30, letterSpacing: -2 }}>Hidden Gems*</span>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: mono, fontWeight: 500, fontSize: story ? 28 : 18, color: pink }}>{pt ? "DESCOBERTAS A PARTIR DE" : "DISCOVERIES FROM"}</span>
          <div style={{ marginTop: 10, fontSize: titleSize, letterSpacing: -titleSize * 0.045, lineHeight: 0.98, wordBreak: "break-word", lineClamp: 3 }}>{s.seed.name}</div>
          <span style={{ alignSelf: "flex-start", marginTop: story ? 28 : 20, padding: story ? "8px 15px" : "5px 10px", background: pink, color: ink, fontFamily: mono, fontWeight: 500, fontSize: story ? 26 : 17 }}>{rangeLabel(s)}</span>
        </div>
      </div>
      <div style={{ display: "flex", flex: 1, flexDirection: "column", padding: story ? "36px 68px 64px" : "26px 32px 22px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: mono, fontWeight: 500, fontSize: story ? 24 : 16, marginBottom: story ? 16 : 8 }}>
          <span>{pt ? "ARTISTAS DESCOBERTOS" : "DISCOVERED ARTISTS"}</span><span>{pt ? "AFINIDADE" : "AFFINITY"}</span>
        </div>
        {s.artists.map((a, i) => <div key={i} style={{ display: "flex", alignItems: "center", height: story ? 169 : 99, gap: story ? 23 : 14, borderTop: "2px solid #bdaeab" }}>
          <span style={{ fontFamily: mono, fontWeight: 500, fontSize: story ? 24 : 16 }}>{"0" + (i + 1)}</span>
          {portraits[i] ? <img src={portraits[i]!} alt="" width={thumbnail} height={thumbnail} style={{ objectFit: "cover" }} />
            : <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: thumbnail, height: thumbnail, background: "#e6c7ce", fontSize: thumbnail * 0.48 }}>{Array.from(a.name)[0]}</div>}
          <div style={{ flex: 1, fontSize: Math.min(story ? 65 : 38, (story ? 254 : 157) / Math.sqrt(a.name.length)), lineHeight: 1, letterSpacing: -1.5, wordBreak: "break-word", lineClamp: 2 }}>{a.name}</div>
          {a.score !== undefined && <span style={{ color: "#88245b", fontFamily: mono, fontWeight: 500, fontSize: story ? 38 : 24 }}>{a.score}%</span>}
        </div>)}
        <div style={{ display: "flex", marginTop: "auto", justifyContent: "flex-end", fontFamily: mono, fontWeight: 500, fontSize: story ? 23 : 15 }}>{brand}</div>
      </div>
    </div>,
    { width, height, fonts: [
      { name: "Bricolage", data: display, weight: 700, style: "normal" },
      { name: mono, data: dataFont, weight: 500, style: "normal" },
    ] },
  );
}
