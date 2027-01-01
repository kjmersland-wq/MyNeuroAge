import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { useLocation } from "@tanstack/react-router";
import {
  addSession,
  dateKey,
  emptyHabits,
  initialState,
  parseState,
  STORAGE_KEY,
  unlockMedals,
  type Pillar,
  type RitualState,
  type Session,
} from "@/lib/ritual";
import { locales, languageFromPath } from "@/lib/i18n";
import { registerOffline } from "@/lib/offline";
interface ContextValue {
  state: RitualState;
  ready: boolean;
  today: string;
  storageError: boolean;
  update: (fn: (s: RitualState) => RitualState) => void;
  toggleHabit: (pillar: Exclude<Pillar, "brain">) => void;
  complete: (session: Session) => void;
  chime: () => void;
}
const Context = createContext<ContextValue | null>(null);
export function RitualProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initialState);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [today, setToday] = useState("");
  useEffect(() => {
    try {
      setState(parseState(localStorage.getItem(STORAGE_KEY)));
    } catch {
      setStorageError(true);
    }
    setToday(dateKey());
    setReady(true);
    void registerOffline();
    const tick = () => setToday(dateKey());
    const timer = window.setInterval(tick, 30000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        setStorageError(false);
      } catch {
        setStorageError(true);
      }
  }, [state, ready]);
  const update = useCallback(
    (fn: (s: RitualState) => RitualState) => setState((s) => unlockMedals(fn(s))),
    [],
  );
  const chime = useCallback(() => {
    if (!state.sound) return;
    try {
      const audio = new AudioContext();
      const gain = audio.createGain();
      gain.connect(audio.destination);
      gain.gain.setValueAtTime(0.055, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 1);
      [523.25, 783.99, 1046.5].forEach((f) => {
        const o = audio.createOscillator();
        o.type = "sine";
        o.frequency.value = f;
        o.connect(gain);
        o.start();
        o.stop(audio.currentTime + 1);
      });
      window.setTimeout(() => void audio.close(), 1300);
    } catch {
      /* Sound is optional. */
    }
  }, [state.sound]);
  const toggleHabit = (pillar: Exclude<Pillar, "brain">) => {
    if (!(state.days[today] ?? emptyHabits())[pillar]) chime();
    update((s) => ({
      ...s,
      days: {
        ...s.days,
        [today]: {
          ...(s.days[today] ?? emptyHabits()),
          [pillar]: !(s.days[today] ?? emptyHabits())[pillar],
        },
      },
    }));
  };
  const complete = (session: Session) => {
    update((s) => addSession(s, session));
    // Installed apps can ask the device to keep their data when space runs low.
    if (window.matchMedia("(display-mode: standalone)").matches)
      void navigator.storage?.persist?.().catch(() => false);
    chime();
  };
  return (
    <Context.Provider
      value={{ state, ready, today, storageError, update, toggleHabit, complete, chime }}
    >
      {children}
    </Context.Provider>
  );
}
export function useRitual() {
  const value = useContext(Context);
  if (!value) throw new Error("RitualProvider required");
  return value;
}
export function useCopy() {
  const path = useLocation({ select: (l) => l.pathname });
  const lang = languageFromPath(path);
  useEffect(() => {
    document.documentElement.lang = lang === "no" ? "nb" : lang;
  }, [lang]);
  return { t: locales[lang], lang };
}
