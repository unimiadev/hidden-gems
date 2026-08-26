import { DiscoverApp } from "@/components/DiscoverApp";
import { getBridgeSourceInfo } from "@/lib/bridge/provider";
import { resolveLocale } from "@/lib/i18n/server";
import { I18nProvider } from "@/lib/i18n/context";

export default async function Home() {
  // Initial locale comes from Accept-Language (server); the client provider
  // honors a localStorage override and the language dropdown.
  const locale = await resolveLocale();
  // The active bridge is a server-side env decision; the UI reads it as a
  // prop so every size label stays honest about its unit.
  const source = getBridgeSourceInfo();
  return (
    <main>
      <I18nProvider initialLocale={locale}>
        <DiscoverApp source={source} />
      </I18nProvider>
    </main>
  );
}
