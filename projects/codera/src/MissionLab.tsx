import { useEffect, useRef, useState } from "react";
import { Check, Code2, Lightbulb, Play, X } from "lucide-react";
import {
  checkMission,
  missions,
  missionStarter,
  type Mission,
  type MissionResult,
} from "./missions";
import "./missions.css";

type Language = "uz" | "en";
const storageKey = "codera-mission-completed";
function readCompleted(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(value)) return [];
    return [
      ...new Set(
        value.filter(
          (id): id is string =>
            typeof id === "string" && missions.some((m) => m.id === id),
        ),
      ),
    ];
  } catch {
    return [];
  }
}
const draftKey = (mission: Mission) => "codera-mission-draft-" + mission.id;
function readDraft(mission: Mission) {
  try {
    return localStorage.getItem(draftKey(mission)) ?? missionStarter(mission);
  } catch {
    return missionStarter(mission);
  }
}

export function Missions({ language }: { language: Language }) {
  const t = (uz: string, en: string) => (language === "en" ? en : uz);
  const [mission, setMission] = useState(missions[0]);
  const [completed, setCompleted] = useState(readCompleted);
  const [code, setCode] = useState(() => readDraft(missions[0]));
  const [result, setResult] = useState<MissionResult | null>(null);
  const [hint, setHint] = useState(false);
  const [running, setRunning] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  function choose(next: Mission) {
    setMission(next);
    setCode(readDraft(next));
    setResult(null);
    setHint(false);
  }
  function edit(value: string) {
    setCode(value);
    setResult(null);
    try {
      localStorage.setItem(draftKey(mission), value);
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }
  async function check() {
    if (running) return;
    setRunning(true);
    setResult(null);
    try {
      const checked = await checkMission(mission, code, language);
      if (!mounted.current) return;
      setResult(checked);
      if (
        !checked.error &&
        checked.cases.length === mission.cases.length &&
        checked.cases.every((c) => c.passed)
      ) {
        const next = [...new Set([...completed, mission.id])];
        setCompleted(next);
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
          setSaveError(false);
        } catch {
          setSaveError(true);
        }
      }
    } catch {
      if (mounted.current)
        setResult({
          cases: [],
          error: t(
            "Python muhiti ishlamadi. Yana urinib ko‘ring.",
            "The Python environment could not run. Try again.",
          ),
        });
    } finally {
      if (mounted.current) setRunning(false);
    }
  }
  const passed = result?.cases.filter((c) => c.passed).length ?? 0;
  return (
    <>
      <div className="page-heading">
        <span className="greeting">
          {t("AMALIY DASTURLASH", "LEARN BY DOING")}
        </span>
        <h1>{t("Kod missiyalari", "Coding missions")}</h1>
        <p>
          {t(
            "Funksiya yozing, haqiqiy Python muhitida misollarni tekshiring va xatolardan o‘rganing.",
            "Write a function, check examples in real Python, and learn from your mistakes.",
          )}
        </p>
      </div>
      <div className="mission-progress" role="status">
        <Code2 size={20} aria-hidden="true" />{" "}
        <strong>
          {completed.length} / {missions.length} {t("bajarildi", "completed")}
        </strong>
        <progress
          aria-label={t("Missiya natijalari", "Mission progress")}
          max={missions.length}
          value={completed.length}
        />
      </div>
      <div
        className="mission-list"
        role="group"
        aria-label={t("Missiyani tanlang", "Choose a mission")}
      >
        {missions.map((m, i) => (
          <button
            key={m.id}
            disabled={running}
            aria-pressed={m.id === mission.id}
            onClick={() => choose(m)}
          >
            <span className="mission-number">
              {completed.includes(m.id) ? (
                <>
                  <Check size={16} aria-hidden="true" />
                  <span className="sr-only">{t("Bajarildi", "Completed")}</span>
                </>
              ) : (
                String(i + 1).padStart(2, "0")
              )}
            </span>
            <span>
              <small>
                PYTHON ·{" "}
                {i === 2
                  ? t("O‘RTA", "INTERMEDIATE")
                  : t("BOSHLANG‘ICH", "BEGINNER")}
              </small>
              <strong>{m.title[language]}</strong>
            </span>
          </button>
        ))}
      </div>
      <section className="mission-board">
        <div className="mission-info">
          <h2>{mission.title[language]}</h2>
          <p>{mission.description[language]}</p>
          <button
            className="text-button"
            aria-expanded={hint}
            onClick={() => setHint(!hint)}
          >
            <Lightbulb size={16} />
            {hint
              ? t("Yordamni yashirish", "Hide hint")
              : t("Yordamni ko‘rsatish", "Show hint")}
          </button>
          {hint && <p className="mission-hint">{mission.hint[language]}</p>}
        </div>
        <div className="mission-workbench">
          <div className="mission-editor">
            <div className="editor-toolbar">
              <span>
                <span className="file-icon">PY</span>solution.py
              </span>
              <span>Python 3</span>
            </div>
            <textarea
              aria-label={t("Missiya kodi", "Mission code")}
              value={code}
              disabled={running}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              onChange={(e) => edit(e.target.value)}
            />
            <div className="mission-actions">
              <button
                className="primary-button"
                disabled={running || !code.trim()}
                onClick={check}
              >
                <Play size={16} />
                {running
                  ? t("Tekshirilmoqda…", "Checking…")
                  : t("Kodni tekshirish", "Check code")}
              </button>
              <button
                className="text-button"
                disabled={running}
                onClick={() => edit(missionStarter(mission))}
              >
                {t("Qayta boshlash", "Reset code")}
              </button>
            </div>
          </div>
          <div
            className="mission-results"
            aria-live="polite"
            aria-busy={running}
          >
            <h3>{t("Sinov misollari", "Example checks")}</h3>
            <p className="mission-muted">
              {t(
                "Har bir misol ko‘rinadi. Bular to‘liq imtihon emas.",
                "All examples are visible. These checks are not a full exam.",
              )}
            </p>
            {result?.error && (
              <p className="mission-error" role="alert">
                {result.error}
              </p>
            )}
            {result && !result.error && (
              <strong className="mission-summary" data-testid="mission-summary">
                {passed} / {mission.cases.length}{" "}
                {t("misol o‘tdi", "examples passed")}
              </strong>
            )}
            {mission.cases.map((fixture, i) => (
              <div className="mission-case" data-testid="mission-case" key={i}>
                <div className="mission-case-title">
                  <strong>
                    {t("Misol", "Example")} {i + 1}
                  </strong>
                  {result?.cases[i] &&
                    (result.cases[i].passed ? (
                      <span className="mission-passed">
                        <Check size={16} />
                        {t("O‘tdi", "Passed")}
                      </span>
                    ) : (
                      <span className="mission-error">
                        <X size={16} />
                        {t("Yana urinib ko‘ring", "Try again")}
                      </span>
                    ))}
                </div>
                <code>
                  {mission.functionName}(
                  {fixture.args.map((a) => JSON.stringify(a)).join(", ")})
                </code>
                <span>
                  {t("Kutilgan", "Expected")}:{" "}
                  <code>{JSON.stringify(fixture.expected)}</code>
                </span>
                {result?.cases[i] && (
                  <span>
                    {t("Natija", "Actual")}:{" "}
                    <code>{result.cases[i].actual}</code>
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
      {saveError && (
        <p role="alert">
          {t(
            "Brauzerda saqlashning iloji bo‘lmadi.",
            "Could not save your work in this browser.",
          )}
        </p>
      )}
    </>
  );
}
