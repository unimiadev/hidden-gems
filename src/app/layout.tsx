import type { Metadata } from "next";
import { Bricolage_Grotesque, Chivo_Mono } from "next/font/google";
import { resolveLocale } from "@/lib/i18n/server";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const chivoMono = Chivo_Mono({
  subsets: ["latin"],
  variable: "--font-chivo-mono",
  display: "swap",
});

/** Localized metadata: the initial locale comes from Accept-Language. */
export async function generateMetadata(): Promise<Metadata> {
  const locale = await resolveLocale();
  if (locale === "pt-BR") {
    return {
      title: "Hidden Gems — Descubra artistas underground no Spotify",
      description:
        "Escolha um artista que você ama, defina o tamanho da plateia e receba cinco artistas menores para ouvir primeiro.",
      openGraph: {
        title: "Hidden Gems — Descubra artistas underground no Spotify",
        description:
          "Cinco artistas underground escolhidos para quem ama a música que você ama. Escolha um artista e uma faixa de plateia — a gente cava.",
        type: "website",
        siteName: "Hidden Gems",
      },
      twitter: {
        card: "summary_large_image",
        title: "Hidden Gems — Descubra artistas underground no Spotify",
        description:
          "Cinco artistas underground escolhidos para quem ama a música que você ama.",
      },
    };
  }
  return {
    title: "Hidden Gems — Discover underground artists on Spotify",
    description:
      "Pick an artist you love, set how underground you want to dig, and get five lesser-known artists worth your next listen.",
    openGraph: {
      title: "Hidden Gems — Discover underground artists on Spotify",
      description:
        "Five underground artists picked for people who love the music you love. Choose a seed artist and a listener range — we dig.",
      type: "website",
      siteName: "Hidden Gems",
    },
    twitter: {
      card: "summary_large_image",
      title: "Hidden Gems — Discover underground artists on Spotify",
      description:
        "Five underground artists picked for people who love the music you love.",
    },
  };
}

export const viewport = {
  themeColor: "#131017",
  width: "device-width",
  initialScale: 1,
};

/**
 * Direction contract for the committed visual world ("Second Pressing").
 * Rendered as a real HTML comment so it survives the production build and
 * stays auditable against what actually ships.
 */
const DIRECTION_CONTRACT = `
DIRECTION CONTRACT — Second Pressing (seed key 077de879)
THESIS: an after-hours fanzine printed on black paper stock; white ink talks
and one fluorescent ink means discovery - refusing the generic dark music-app
tile grid.
OWN-WORLD: near-black violet-tinted stock (#131017), warm off-white riso ink
(#F4EFE6), fluorescent pink (#FF48B0) reserved exclusively for discovery
signals; Bricolage Grotesque display voice, Chivo Mono data voice; paper
grain and halftone stipple as material.
STORY: pick an artist you love, set how underground you want to dig, read a
five-entry bill of discoveries - each explained, each tethered to your seed.
FIRST VIEWPORT (mobile): masthead wordmark over a large zine cover line;
pasted-label search strip; ghost bill rows hinting at what comes; stamped CTA
pinned to the bottom edge.
FORM: assigned direction, index 3; direction seed key 077de879.
FINISH: unreviewed and undocumented is unfinished; this build ends with the
finish review, the verdict, DESIGN.md, and every shipping raster carrying its
provenance.
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await resolveLocale();
  return (
    <html lang={locale} className={`${bricolage.variable} ${chivoMono.variable}`}>
      <body className="grain bg-ground text-ink font-display antialiased">
        <div
          hidden
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: `<!--${DIRECTION_CONTRACT}-->` }}
        />
        {children}
      </body>
    </html>
  );
}
