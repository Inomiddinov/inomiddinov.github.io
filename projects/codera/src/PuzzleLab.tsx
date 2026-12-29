import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Lightbulb,
  Puzzle as PuzzleIcon,
  RotateCcw,
  X,
} from "lucide-react";
import { puzzles, type Puzzle } from "./puzzles";
import "./puzzles.css";
type Language = "uz" | "en";
const progressKey = "codera-order-puzzles";
function readCompleted(): string[] {
  try {
    const val: unknown = JSON.parse(localStorage.getItem(progressKey) || "[]");
    return Array.isArray(val)
      ? [
          ...new Set(
            val.filter(
              (id): id is string =>
                typeof id === "string" && puzzles.some((p) => p.id === id),
            ),
          ),
        ]
      : [];
  } catch {
    return [];
  }
}
function nextPuzzle(completed: string[], start = 0): Puzzle {
  return (
    [...puzzles.slice(start), ...puzzles.slice(0, start)].find(
      (p) => !completed.includes(p.id),
    ) ?? puzzles[0]
  );
}
export function PuzzleLab({ language }: { language: Language }) {
  const t = (uz: string, en: string) => (language === "en" ? en : uz);
  const [completed, setCompleted] = useState(readCompleted);
  const [puzzle, setPuzzle] = useState(() => nextPuzzle(readCompleted()));
  const [order, setOrder] = useState<number[]>([]);
  const [hint, setHint] = useState(false);
  const [feedback, setFeedback] = useState<"wrong" | "correct" | null>(null);
  const [saveError, setSaveError] = useState(false);
  const bankRef = useRef<HTMLDivElement>(null);
  const checkRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef<"bank" | "heading" | number | null>(null);
  const available = puzzle.shuffle.filter((i) => !order.includes(i));
  const firstWrong = order.findIndex((id, index) => id !== index);
  useEffect(() => {
    const target = pendingFocus.current;
    if (target === null) return;
    pendingFocus.current = null;
    if (target === "heading") {
      headingRef.current?.focus();
      return;
    }
    const bank = bankRef.current;
    const next =
      typeof target === "number"
        ? bank?.querySelector<HTMLButtonElement>(
            `button[data-line="${target}"]`,
          )
        : bank?.querySelector<HTMLButtonElement>("button");
    (next ?? checkRef.current)?.focus();
  }, [order]);
  function choose(next: Puzzle) {
    setPuzzle(next);
    setOrder([]);
    setHint(false);
    setFeedback(null);
  }
  function lineLabel(id: number) {
    const line = puzzle.lines[id];
    return line.startsWith(" ")
      ? t("Ichkariga surilgan: ", "Indented: ") + line.trimStart()
      : line;
  }
  function add(id: number) {
    if (order.includes(id)) return;
    pendingFocus.current = "bank";
    setOrder([...order, id]);
    setFeedback(null);
  }
  function remove(id: number) {
    pendingFocus.current = id;
    setOrder(order.filter((item) => item !== id));
    setFeedback(null);
  }
  function check() {
    if (order.length !== puzzle.lines.length) return;
    if (firstWrong !== -1) {
      setFeedback("wrong");
      return;
    }
    setFeedback("correct");
    const next = [...new Set([...completed, puzzle.id])];
    setCompleted(next);
    try {
      localStorage.setItem(progressKey, JSON.stringify(next));
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }
  return (
    <>
      <div className="page-heading">
        <span className="greeting">
          {t("KOD YOZMASDAN O‘RGANING", "LEARN WITHOUT TYPING")}
        </span>
        <h1>{t("Kod boshqotirmalari", "Code puzzles")}</h1>
        <p>
          {t(
            "Kod qatorlarini tanlab, to‘g‘ri tartibda joylashtiring. Dastur qanday ishlashini o‘rganing.",
            "Tap or select code lines in the right order. Learn how a program works.",
          )}
        </p>
      </div>
      <div
        className="mission-progress"
        role="status"
        data-testid="puzzle-progress"
      >
        <PuzzleIcon size={20} aria-hidden="true" />
        <strong>
          {completed.length} / {puzzles.length} {t("bajarildi", "completed")}
        </strong>
        <progress
          aria-label={t("Boshqotirmalar natijasi", "Puzzle progress")}
          max={puzzles.length}
          value={completed.length}
        />
      </div>
      <div className="puzzle-selector">
        <label htmlFor="puzzle-select">
          {t("Boshqotirmani tanlang", "Choose a puzzle")}
        </label>
        <select
          id="puzzle-select"
          value={puzzle.id}
          onChange={(e) =>
            choose(puzzles.find((p) => p.id === e.target.value)!)
          }
        >
          {puzzles.map((p, i) => (
            <option value={p.id} key={p.id}>
              {i + 1}. {p.runtime} · {p.title[language]}
              {completed.includes(p.id) ? " ✓" : ""}
            </option>
          ))}
        </select>
      </div>
      <section className="mission-board puzzle-board">
        <div className="mission-info">
          <span className="puzzle-language">{puzzle.runtime}</span>
          <h2 ref={headingRef} tabIndex={-1}>
            {puzzle.title[language]}
          </h2>
          <p>{puzzle.goal[language]}</p>
          <div className="puzzle-output">
            <span>{t("Kutilgan natija", "Target output")}</span>
            <code>{puzzle.output}</code>
          </div>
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
          {hint && (
            <p className="mission-hint" data-testid="puzzle-hint">
              {puzzle.hint[language]}
            </p>
          )}
        </div>
        <div className="puzzle-grid">
          <div className="puzzle-stack" data-testid="puzzle-bank" ref={bankRef}>
            <h3>{t("Aralash qatorlar", "Mixed lines")}</h3>
            <p>
              {t(
                "Joylashtirish uchun qatorni tanlang.",
                "Select a line to add it.",
              )}
            </p>
            {available.map((id) => (
              <button
                key={id}
                data-line={id}
                aria-label={t("Qo‘shish: ", "Add: ") + lineLabel(id)}
                onClick={() => add(id)}
              >
                <span className="puzzle-add" aria-hidden="true">
                  +
                </span>
                <code>{puzzle.lines[id]}</code>
              </button>
            ))}
            {!available.length && (
              <div className="puzzle-empty">
                {t(
                  "Barcha qatorlar joylashtirildi.",
                  "All lines have been placed.",
                )}
              </div>
            )}
          </div>
          <div className="puzzle-stack" data-testid="puzzle-answer">
            <h3>{t("Sizning tartibingiz", "Your sequence")}</h3>
            <p>
              {t(
                "Qatorni qaytarish uchun uni tanlang.",
                "Select a line to move it back.",
              )}
            </p>
            {order.map((id, index) => (
              <button
                key={id}
                aria-label={t("Qaytarish: ", "Remove: ") + lineLabel(id)}
                onClick={() => remove(id)}
              >
                <span className="puzzle-position" aria-hidden="true">
                  {index + 1}
                </span>
                <code>{puzzle.lines[id]}</code>
                <X size={15} aria-hidden="true" />
              </button>
            ))}
            {order.length === 0 && (
              <div className="puzzle-empty">
                {t("Birinchi qatorni tanlang.", "Choose the first line.")}
              </div>
            )}
          </div>
        </div>
        <div className="puzzle-actions">
          <button
            className="primary-button"
            ref={checkRef}
            disabled={order.length !== puzzle.lines.length}
            onClick={check}
          >
            <Check size={16} />
            {t("Tartibni tekshirish", "Check order")}
          </button>
          <button
            className="text-button"
            disabled={!order.length}
            onClick={() => {
              setOrder([]);
              setFeedback(null);
              pendingFocus.current = "bank";
            }}
          >
            <RotateCcw size={16} />
            {t("Qayta boshlash", "Reset order")}
          </button>
          {feedback === "correct" && completed.length < puzzles.length && (
            <button
              className="primary-button"
              onClick={() => {
                pendingFocus.current = "heading";
                choose(
                  nextPuzzle(
                    completed,
                    (puzzles.indexOf(puzzle) + 1) % puzzles.length,
                  ),
                );
              }}
            >
              {t("Keyingi boshqotirma", "Next puzzle")}
              <ArrowRight size={16} />
            </button>
          )}
        </div>
        <div
          className="puzzle-feedback-region"
          role="status"
          data-testid="puzzle-feedback"
        >
          {feedback === "wrong" && (
            <div className="puzzle-feedback wrong">
              <strong>{t("Yana urinib ko‘ring!", "Try again!")}</strong>
              <p>
                {t(
                  `${firstWrong + 1}-qatorning joylashuvini qayta o‘ylab ko‘ring. Qatorni tanlab qaytaring yoki yangi tartibdan boshlang.`,
                  `Reconsider line ${firstWrong + 1}. Select a line to move it back, or reset the order.`,
                )}
              </p>
            </div>
          )}
          {feedback === "correct" && (
            <div className="puzzle-feedback correct">
              <strong>{t("To‘g‘ri!", "Correct!")}</strong>
              <p>{puzzle.explanation[language]}</p>
              {completed.length === puzzles.length && (
                <p>
                  {t(
                    "Barcha 6 boshqotirma bajarildi!",
                    "All six puzzles completed!",
                  )}
                </p>
              )}
            </div>
          )}
        </div>
      </section>
      {saveError && (
        <p role="alert">
          {t(
            "Natijani brauzerda saqlab bo‘lmadi.",
            "Could not save progress in this browser.",
          )}
        </p>
      )}
    </>
  );
}
