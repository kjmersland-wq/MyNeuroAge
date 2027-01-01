import { Link, useLocation } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ChartNoAxesCombined,
  Crown,
  Sun,
  Volume2,
  VolumeX,
  ShieldCheck,
  X,
  Smartphone,
  Leaf,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { routes, type View, type Language } from "@/lib/i18n";
import { BrandMark } from "./emblems";
import { ShareJoy } from "./share-joy";
import { useCopy, useRitual } from "./ritual-provider";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}
export function AppShell({ children }: { children: ReactNode }) {
  const { t, lang } = useCopy();
  const { state, ready, update, storageError } = useRitual();
  const path = useLocation({ select: (l) => l.pathname });
  const view: View = path.endsWith("/movement")
    ? "movement"
    : path.endsWith("/social")
      ? "social"
      : path.endsWith("/diet")
        ? "diet"
        : path.endsWith("/progress")
          ? "progress"
          : path.endsWith("/membership")
            ? "membership"
            : path.endsWith("/method")
              ? "method"
              : path.endsWith("/crossword")
                ? "crossword"
                : "today";
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const [installHelp, setInstallHelp] = useState(false);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    const handle = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", handle);
    return () => window.removeEventListener("beforeinstallprompt", handle);
  }, []);
  const tabs = [
    { view: "today" as const, Icon: Sun },
    { view: "progress" as const, Icon: ChartNoAxesCombined },
    { view: "membership" as const, Icon: Crown },
  ];
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <Link to={routes[lang].today} className="brand" aria-label="MyNeuroAge">
            <BrandMark />
            <span>
              My<span className="brand-light">Neuro</span>Age
              <span className="brand-subtitle">{t.tagline}</span>
            </span>
          </Link>
          <nav className="desktop-nav" aria-label={t.welcome}>
            {tabs.map(({ view: v, Icon }) => (
              <Link
                key={v}
                to={routes[lang][v]}
                activeOptions={{ exact: true }}
                className={view === v ? "nav-link active" : "nav-link"}
              >
                <Icon size={18} strokeWidth={1.5} />
                {t[v]}
              </Link>
            ))}
          </nav>
          <div className="header-controls">
            {ready && (
              <button
                className="sound-button"
                onClick={() => update((s) => ({ ...s, sound: !s.sound }))}
                aria-label={state.sound ? t.soundOff : t.soundOn}
                aria-pressed={state.sound}
              >
                {state.sound ? <Volume2 size={21} /> : <VolumeX size={21} />}
              </button>
            )}
            <div className="language-switch" aria-label="Language">
              {(["en", "no", "pl"] as Language[]).map((l) => (
                <Link
                  key={l}
                  to={routes[l][view]}
                  className={lang === l ? "selected" : ""}
                  lang={l}
                  aria-label={{ en: "English", no: "Norsk", pl: "Polski" }[l]}
                  aria-current={lang === l ? "page" : undefined}
                >
                  {l.toUpperCase()}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </header>
      <main className="main-container">
        {storageError && (
          <p className="storage-warning" role="alert">
            {t.storageError}
          </p>
        )}
        {children}
        <ShareJoy key={`${lang}-${view}`} view={view} />
        {ready && !state.installDismissed && !installed && (
          <div className="install-banner">
            <Smartphone size={25} />
            <div>
              <strong>{t.install}</strong>
              <p>{t.installDescription}</p>
            </div>
            <button
              className="text-button"
              onClick={async () => {
                if (installEvent) {
                  await installEvent.prompt();
                  const result = await installEvent.userChoice;
                  if (result.outcome === "accepted") {
                    setInstalled(true);
                    setInstallEvent(null);
                  }
                } else setInstallHelp(true);
              }}
            >
              {t.installButton}
              <ArrowUpRight size={17} />
            </button>
            <button
              className="icon-button"
              aria-label={t.dismiss}
              onClick={() => update((s) => ({ ...s, installDismissed: true }))}
            >
              <X size={18} />
            </button>
          </div>
        )}
        <div className="privacy-line">
          <ShieldCheck size={16} />
          {t.privacy}
        </div>
      </main>
      <footer className="site-footer">
        <div>
          <Leaf size={18} />
          <span>{t.footer}</span>
        </div>
        <Link className="footer-link" to={routes[lang].method}>
          {t.method}
        </Link>
        <span>© {new Date().getFullYear()} MyNeuroAge</span>
      </footer>
      <nav className="mobile-nav" aria-label={t.welcome}>
        {tabs.map(({ view: v, Icon }) => (
          <Link
            key={v}
            to={routes[lang][v]}
            activeOptions={{ exact: true }}
            className={view === v ? "active" : ""}
          >
            <Icon size={22} strokeWidth={1.5} />
            <span>{t[v]}</span>
          </Link>
        ))}
      </nav>
      <Dialog open={installHelp} onOpenChange={setInstallHelp}>
        <DialogContent className="membership-dialog" closeLabel={t.close}>
          <Smartphone size={32} />
          <DialogTitle>{t.install}</DialogTitle>
          <DialogDescription>{t.installHelp}</DialogDescription>
          <button className="primary-button" onClick={() => setInstallHelp(false)}>
            {t.close}
          </button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
