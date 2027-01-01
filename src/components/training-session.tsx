import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Eye, Pause, Play, Sparkles, X, Diamond } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import { useCopy, useRitual } from "./ritual-provider";
import { Medal } from "./emblems";
import {
  adaptExposure,
  dateKey,
  medalIds,
  personalBest,
  summarize,
  type Session,
  type Trial,
} from "@/lib/ritual";
type Phase =
  "intro" | "fixation" | "flash" | "vehicle" | "position" | "feedback" | "paused" | "complete";
const positions = Array.from({ length: 8 }, (_, i) => ({
  x: 50 + 38 * Math.sin((i * Math.PI) / 4),
  y: 50 - 38 * Math.cos((i * Math.PI) / 4),
}));
export function Vehicle({ type }: { type: number }) {
  return (
    <svg viewBox="0 0 100 60" className="vehicle-svg" fill="none" aria-hidden="true">
      {type === 0 ? (
        <path
          d="M14 37l8-15h39l16 15h9v12H10V37h4Z"
          fill="currentColor"
          fillOpacity=".18"
          stroke="currentColor"
          strokeWidth="2.5"
        />
      ) : (
        <path
          d="M12 37l5-21h57l12 21v12H10V37h2Z"
          fill="currentColor"
          fillOpacity=".18"
          stroke="currentColor"
          strokeWidth="2.5"
        />
      )}
      <path
        d={
          type === 0
            ? "M27 25h15v12H21l6-12Zm20 0h12l13 12H47V25Z"
            : "M23 20h19v17H19l4-17Zm24 0h23l9 17H47V20Z"
        }
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle
        cx="27"
        cy="49"
        r="7"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="3"
      />
      <circle
        cx="74"
        cy="49"
        r="7"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="3"
      />
    </svg>
  );
}
export function TrainingSession({ onClose }: { onClose: () => void }) {
  const { t } = useCopy();
  const { state, complete, chime } = useRitual();
  const [phase, setPhase] = useState<Phase>("intro");
  const [exposure, setExposure] = useState(450);
  const [vehicle, setVehicle] = useState(0);
  const [position, setPosition] = useState(0);
  const [selectedVehicle, setSelectedVehicle] = useState<number | null>(null);
  const [trials, setTrials] = useState<Trial[]>([]);
  const [feedback, setFeedback] = useState(false);
  const [result, setResult] = useState<Session | null>(null);
  const [streak, setStreak] = useState(0);
  const [newMedals, setNewMedals] = useState<string[]>([]);
  const [previousBest] = useState(() => personalBest(state));
  const committed = useRef(false);
  const initialMedals = useRef(state.medals);
  const sessionBest = trials.filter((v) => v.correct).map((v) => v.exposure);
  const currentBest = sessionBest.length ? Math.min(...sessionBest) : null;
  const startTrial = () => {
    setVehicle(Math.random() < 0.5 ? 0 : 1);
    setPosition(Math.floor(Math.random() * 8));
    setSelectedVehicle(null);
    setPhase("fixation");
  };
  useEffect(() => {
    if (phase !== "fixation" && phase !== "flash") return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (now - start >= (phase === "fixation" ? 400 : exposure)) {
        setPhase(phase === "fixation" ? "flash" : "vehicle");
      } else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, exposure]);
  useEffect(() => {
    const pauseWhenHidden = () => {
      if (document.hidden && ["fixation", "flash", "vehicle", "position"].includes(phase))
        setPhase("paused");
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => document.removeEventListener("visibilitychange", pauseWhenHidden);
  }, [phase]);
  const answer = (answerPosition: number) => {
    const correct = selectedVehicle === vehicle && answerPosition === position;
    setFeedback(correct);
    setStreak((s) => (correct ? s + 1 : 0));
    setTrials((s) => [...s, { exposure, correct }]);
    if (correct) chime();
    setPhase("feedback");
  };
  const next = () => {
    setExposure((e) => adaptExposure(e, feedback));
    startTrial();
  };
  const finish = () => {
    if (committed.current) return;
    committed.current = true;
    const now = new Date();
    const session: Session = {
      id: crypto.randomUUID(),
      date: dateKey(now),
      completedAt: now.toISOString(),
      trials,
      ...summarize(trials),
    };
    setResult(session);
    complete(session);
    setPhase("complete");
  };
  useEffect(() => {
    if (phase === "complete")
      setNewMedals(state.medals.filter((m) => !initialMedals.current.includes(m)));
  }, [phase, state.medals]);
  const showHeader = !["intro", "complete"].includes(phase);
  const latest = trials.at(-1);
  const newPace =
    feedback &&
    latest &&
    latest.exposure === currentBest &&
    (previousBest === null || latest.exposure < previousBest);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        className="training-dialog"
        showClose={false}
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogTitle className="sr-only">{t.heroTitle}</DialogTitle>
        <DialogDescription className="sr-only">{t.introDescription}</DialogDescription>
        <div className="training-top">
          <span className="training-brand">
            <Eye size={22} />
            MyNeuroAge
          </span>
          <div>
            {showHeader && !["paused", "feedback"].includes(phase) && (
              <button className="text-button" onClick={() => setPhase("paused")}>
                <Pause size={17} />
                {t.pause}
              </button>
            )}
            <button className="icon-button" aria-label={t.exit} onClick={onClose}>
              <X size={22} />
            </button>
          </div>
        </div>
        {showHeader && (
          <>
            <div className="training-progress">
              <div style={{ width: `${(trials.length / 12) * 100}%` }} />
            </div>
            <div className="round-label">
              {t.round.replace("{round}", String(Math.min(trials.length + 1, 12)))}
              <span>{exposure} ms</span>
            </div>
          </>
        )}
        {phase === "intro" && (
          <div className="training-intro">
            <span className="intro-symbol">
              <Eye size={43} strokeWidth={1} />
            </span>
            <div className="eyebrow">{t.introEyebrow}</div>
            <h2>{t.introTitle}</h2>
            <p>{t.introDescription}</p>
            <div className="intro-steps">
              {t.introSteps.map((step, i) => (
                <div key={step}>
                  <span>{i + 1}</span>
                  <p>{step}</p>
                  {i === 0 ? (
                    <Vehicle type={0} />
                  ) : i === 1 ? (
                    <Diamond size={28} />
                  ) : (
                    <Check size={25} />
                  )}
                </div>
              ))}
            </div>
            <button className="primary-button" onClick={startTrial}>
              {t.begin}
              <ArrowRight size={20} />
            </button>
            <div className="training-gentle">
              {t.noPressure} · {t.adaptive}
            </div>
          </div>
        )}
        {["fixation", "flash"].includes(phase) && (
          <div className="trial-stage" aria-label={t.fixation}>
            <div className="training-arena">
              {phase === "fixation" ? (
                <span className="fixation-dot" />
              ) : (
                <>
                  <div className="central-vehicle">
                    <Vehicle type={vehicle} />
                  </div>
                  {positions.map((p, i) => (
                    <span
                      key={i}
                      className={`flash-sign ${i === position ? "target" : "distractor"}`}
                      style={{ left: `${p.x}%`, top: `${p.y}%` }}
                    >
                      {i === position ? (
                        <Diamond size={35} fill="currentColor" strokeWidth={1} />
                      ) : exposure < 200 ? (
                        <span className="distractor-dot" />
                      ) : null}
                    </span>
                  ))}
                </>
              )}
            </div>
            <p className="training-instruction">{t.fixation}</p>
          </div>
        )}
        {phase === "vehicle" && (
          <div className="response-stage">
            <h2>{t.vehiclePrompt}</h2>
            <p>{t.noPressure}</p>
            <div className="vehicle-choices">
              {[0, 1].map((v) => (
                <button
                  key={v}
                  className="vehicle-choice"
                  onClick={() => {
                    setSelectedVehicle(v);
                    setPhase("position");
                  }}
                >
                  <Vehicle type={v} />
                  <span>{v === 0 ? t.carA : t.carB}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {phase === "position" && (
          <div className="response-stage">
            <h2>{t.signPrompt}</h2>
            <p>{t.noPressure}</p>
            <div className="position-arena">
              <span className="position-centre">
                <Eye size={24} />
              </span>
              {positions.map((p, i) => (
                <button
                  key={i}
                  aria-label={t.position.replace("{number}", String(i + 1))}
                  className="position-choice"
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  onClick={() => answer(i)}
                >
                  <span>{i + 1}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {phase === "feedback" && (
          <div className="feedback-stage">
            <span className={`feedback-symbol ${feedback ? "correct" : ""}`}>
              {feedback ? <Check size={40} /> : <LeafSymbol />}
            </span>
            <h2>{feedback ? t.spotOn : t.miss}</h2>
            {newPace ? (
              <div className="reward-pill">
                <Sparkles size={16} />
                {t.newPace.replace("{ms}", String(latest?.exposure))}
              </div>
            ) : streak >= 3 ? (
              <div className="reward-pill">
                <Sparkles size={16} />
                {t.rhythm}
              </div>
            ) : (
              <p>{t.gentle}</p>
            )}
            <button className="primary-button" onClick={trials.length === 12 ? finish : next}>
              {trials.length === 12 ? t.finish : t.nextRound}
              <ArrowRight size={19} />
            </button>
          </div>
        )}
        {phase === "paused" && (
          <div className="feedback-stage">
            <span className="intro-symbol">
              <Pause size={37} strokeWidth={1.3} />
            </span>
            <h2>{t.paused}</h2>
            <p>{t.pausedDescription}</p>
            <button
              className="primary-button"
              onClick={() => (trials.length === 12 ? setPhase("feedback") : startTrial())}
            >
              <Play size={19} />
              {t.resume}
            </button>
            <button className="text-button" onClick={onClose}>
              {t.exit}
            </button>
          </div>
        )}
        {phase === "complete" && result && (
          <div className="training-complete">
            <Medal unlocked />
            <div className="eyebrow">{t.completeEyebrow}</div>
            <h2>{t.completeTitle}</h2>
            <p>{t.completeSub}</p>
            <div className="session-stats">
              <div>
                <strong>
                  {result.average}
                  <small>ms</small>
                </strong>
                <span>{t.average}</span>
              </div>
              <div>
                <strong>
                  {result.accuracy}
                  <small>%</small>
                </strong>
                <span>{t.accuracy}</span>
              </div>
            </div>
            <p className="best-message">
              {result.best !== null && (previousBest === null || result.best < previousBest)
                ? t.betterBest
                : previousBest !== null
                  ? t.bestCompare.replace("{ms}", String(previousBest))
                  : t.noBest}
            </p>
            {newMedals.length > 0 && (
              <div className="new-medals">
                <div className="eyebrow">{t.newMedal}</div>
                {newMedals.map((id) => (
                  <span key={id}>
                    <Sparkles size={16} />
                    {t.medalNames[medalIds.indexOf(id as (typeof medalIds)[number])]}
                  </span>
                ))}
              </div>
            )}
            <p className="completion-reflection">{t.completeReflection}</p>
            <button className="primary-button" onClick={onClose}>
              {t.back}
              <ArrowRight size={19} />
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
function LeafSymbol() {
  return <Sparkles size={38} strokeWidth={1} />;
}
