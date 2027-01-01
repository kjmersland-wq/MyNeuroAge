import { languageFromPath, routes } from "./i18n";
export async function registerOffline(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  const host = window.location.hostname.toLowerCase();
  const label = host.split(".")[0] ?? "";
  const previewDomain = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"].some((d) =>
    host.endsWith(d),
  );
  const refused =
    !import.meta.env.PROD ||
    window.self !== window.top ||
    (previewDomain &&
      (/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(label) ||
        /^project--.+-dev$/.test(label))) ||
    ["lovableproject.com", "lovableproject-dev.com", "beta.lovable.dev"].some(
      (d) => host === d || host.endsWith(`.${d}`),
    ) ||
    new URLSearchParams(window.location.search).get("sw") === "off";
  try {
    if (refused) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        regs
          .filter((r) =>
            [r.active, r.waiting, r.installing].some(
              (w) => w && new URL(w.scriptURL).pathname === "/sw.js",
            ),
          )
          .map((r) => r.unregister()),
      );
      return;
    }
    const registration = await navigator.serviceWorker.register("/sw.js");
    void registration.update();
    await navigator.serviceWorker.ready;
    // Refresh every page in the current language, so the whole app opens without internet.
    const cachePages = async () => {
      const cache = await caches.open(`workbox-runtime-${registration.scope}`);
      const pages = Object.values(routes[languageFromPath(location.pathname)]);
      await Promise.allSettled(pages.map((page) => cache.add(page)));
    };
    if (navigator.serviceWorker.controller) await cachePages();
    else
      navigator.serviceWorker.addEventListener(
        "controllerchange",
        () => void cachePages().catch(() => undefined),
        { once: true },
      );
  } catch {
    /* Offline caching is optional when unavailable. */
  }
}
