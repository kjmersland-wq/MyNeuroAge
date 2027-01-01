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
    if (navigator.serviceWorker.controller) {
      const cache = await caches.open(`workbox-runtime-${registration.scope}`);
      if (!(await cache.match(location.pathname))) await cache.add(location.pathname);
    } else
      navigator.serviceWorker.addEventListener(
        "controllerchange",
        () => {
          void (async () => {
            try {
              const cache = await caches.open(`workbox-runtime-${registration.scope}`);
              if (!(await cache.match(location.pathname))) await cache.add(location.pathname);
            } catch {
              /* Online app remains usable. */
            }
          })();
        },
        { once: true },
      );
  } catch {
    /* Offline caching is optional when unavailable. */
  }
}
