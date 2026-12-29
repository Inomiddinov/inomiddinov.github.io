import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Flame,
  Home,
  LayoutGrid,
  Lightbulb,
  Menu,
  Play,
  Search,
  Settings,
  Sparkles,
  Target,
  Terminal,
  Trophy,
  X,
  Zap,
  RotateCcw,
  Volume2,
  Braces,
  ChartNoAxesCombined,
  Globe,
  LockKeyhole,
  Moon,
  Sun,
  Languages,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  courses as uzCourses,
  totalLessons,
  lessonKey,
  getDailyChallenge,
} from "./data";
import { englishCourses, getEnglishDailyChallenge } from "./data.en";
import type { Course } from "./data";
import { readProgress, streak, todayKey } from "./storage";
import { runCode } from "./runner";
import { Missions } from "./MissionLab";
import { PuzzleLab } from "./PuzzleLab";
import "./App.css";
import "./theme.css";

type Page =
  | "home"
  | "courses"
  | "practice"
  | "review"
  | "missions"
  | "puzzles"
  | "achievements";
const navItems: { id: Page; label: string; en: string; icon: LucideIcon }[] = [
  { id: "home", label: "Bosh sahifa", en: "Home", icon: Home },
  {
    id: "courses",
    label: "Barcha kurslar",
    en: "All courses",
    icon: LayoutGrid,
  },
  {
    id: "review",
    label: "Takrorlash markazi",
    en: "Review center",
    icon: RotateCcw,
  },
  {
    id: "missions",
    label: "Kod missiyalari",
    en: "Coding missions",
    icon: Target,
  },
  {
    id: "puzzles",
    label: "Kod boshqotirmalari",
    en: "Code puzzles",
    icon: Braces,
  },
  { id: "practice", label: "Kod maydoni", en: "Code playground", icon: Code2 },
  {
    id: "achievements",
    label: "Yutuqlarim",
    en: "My achievements",
    icon: Trophy,
  },
];
const getPage = (): Page =>
  [
    "courses",
    "practice",
    "review",
    "missions",
    "puzzles",
    "achievements",
  ].includes(location.hash.slice(1))
    ? (location.hash.slice(1) as Page)
    : "home";
const uzStarter =
  '// Birinchi kodingizni yozing ✨\nconst ism = "Dasturchi";\nconsole.log(`Salom, ${ism}!`);\n\nfor (let i = 1; i <= 3; i++) {\n  console.log(`${i}-qadam: yangi imkoniyat`);\n}';
const enStarter =
  '// Write your first code ✨\nconst name = "Developer";\nconsole.log(`Hello, ${name}!`);\n\nfor (let i = 1; i <= 3; i++) {\n  console.log(`Step ${i}: new opportunity`);\n}';
type Language = "uz" | "en";
type Theme = "light" | "dark";
type Runtime = "javascript" | "python" | "html" | "sql";
const runtimes: {
  id: Runtime;
  name: string;
  icon: string;
  extension: string;
}[] = [
  { id: "javascript", name: "JavaScript", icon: "JS", extension: "js" },
  { id: "python", name: "Python", icon: "Py", extension: "py" },
  { id: "html", name: "HTML/CSS", icon: "</>", extension: "html" },
  { id: "sql", name: "SQL", icon: "SQL", extension: "sql" },
];
function draftKey(runtime: Runtime) {
  return runtime === "javascript"
    ? "codera-code-draft"
    : `codera-code-draft-${runtime}`;
}
function starterFor(runtime: Runtime, language: Language): string {
  const en = language === "en";
  if (runtime === "javascript") return en ? enStarter : uzStarter;
  if (runtime === "python")
    return en
      ? '# Write your first Python code\nname = "Developer"\nprint("Hello,", name)\nfor i in range(1, 4):\n    print(i)'
      : '# Birinchi Python kodingiz\nism = "Dasturchi"\nprint("Salom,", ism)\nfor i in range(1, 4):\n    print(i)';
  if (runtime === "sql")
    return en
      ? "-- Try a SQLite query\nSELECT 6 * 7 AS result;"
      : "-- SQLite so‘rovini sinab ko‘ring\nSELECT 6 * 7 AS natija;";
  return en
    ? "<h1>Hello, Codera!</h1>\n<p>Build your first web page.</p>\n<style>\n  body { font-family: sans-serif; padding: 24px; background: #edf7ef; color: #174b36; }\n</style>"
    : "<h1>Salom, Codera!</h1>\n<p>Birinchi veb sahifangizni yarating.</p>\n<style>\n  body { font-family: sans-serif; padding: 24px; background: #edf7ef; color: #174b36; }\n</style>";
}
function readDraft(runtime: Runtime, language: Language) {
  try {
    return (
      localStorage.getItem(draftKey(runtime)) ?? starterFor(runtime, language)
    );
  } catch {
    return starterFor(runtime, language);
  }
}
function runnableLesson(course: Course, code: string): Runtime | undefined {
  if (!code.trim()) return;
  if (course.id === "javascript" || course.id === "python") return course.id;
  if (course.id === "web" && !/<script\b|\son\w+\s*=/i.test(code))
    return "html";
  if (
    course.id === "data" &&
    /^\s*(SELECT|CREATE|WITH|INSERT|UPDATE|DELETE)\b/i.test(code)
  )
    return "sql";
}
function lessonExample(runtime: Runtime, code: string): string {
  if (runtime !== "html" || /<\w+[^>]*>/.test(code)) return code;
  // CSS-only lessons have a small interactive-free page to style.
  return (
    '<main class="kartalar cards qator row"><div class="card">1</div><div class="card">2</div><div class="card">3</div></main>\n<button>Codera</button>\n<style>\n' +
    code +
    "\n</style>"
  );
}

function preference<T extends string>(
  key: string,
  fallback: T,
  allowed: readonly T[],
): T {
  try {
    const value = localStorage.getItem(key) as T;
    return allowed.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}
function Art({ type, large = false }: { type: string; large?: boolean }) {
  return (
    <div
      className={`course-art art-${type} ${large ? "large" : ""}`}
      aria-hidden="true"
    >
      {type === "javascript" ? (
        <>
          <div className="art-grid" />
          <div className="js-tile">
            JS<span>const future = you;</span>
          </div>
          <span className="art-plus plus-one">+</span>
          <span className="art-plus plus-two">✳</span>
          <div className="code-pill">
            <span />
            {"{ learn: true }"}
          </div>
        </>
      ) : type === "python" ? (
        <>
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="python-block py-blue">Py</div>
          <div className="python-block py-yellow">↳</div>
          <span className="art-plus plus-one">✳</span>
        </>
      ) : type === "web" ? (
        <>
          <div className="mini-browser">
            <div>
              <i />
              <i />
              <i />
            </div>
            <span>&lt;/&gt;</span>
            <b />
            <b />
          </div>
          <span className="floating-tag">CSS</span>
          <span className="art-plus plus-two">✧</span>
        </>
      ) : type === "algorithms" ? (
        <>
          <div className="algo-line" />
          <div className="algo-node n1">?</div>
          <div className="algo-node n2">01</div>
          <div className="algo-node n3">10</div>
          <span className="art-plus plus-one">↗</span>
        </>
      ) : (
        <>
          <ChartNoAxesCombined size={90} strokeWidth={1.5} />
          <span className="floating-tag">+24%</span>
          <span className="art-plus plus-two">✳</span>
        </>
      )}
    </div>
  );
}
function App() {
  const [language, setLanguage] = useState<Language>(() =>
    preference("codera-language", "uz", ["uz", "en"]),
  );
  const [theme, setTheme] = useState<Theme>(() =>
    preference("codera-theme", "light", ["light", "dark"]),
  );
  const t = (uz: string, en: string) => (language === "en" ? en : uz);
  const courses = language === "en" ? englishCourses : uzCourses;
  const nav = navItems.map((item) => ({
    ...item,
    label: t(item.label, item.en),
  }));
  const [runtime, setRuntime] = useState<Runtime>(() =>
    preference(
      "codera-runtime",
      "javascript",
      runtimes.map((item) => item.id),
    ),
  );
  const runtimeInfo = runtimes.find((item) => item.id === runtime)!;
  const starter = starterFor(runtime, language);
  useEffect(() => {
    document.documentElement.lang = language;
    document.title =
      language === "en"
        ? "Codera — Code your future"
        : "Codera — Kelajagingizni kodlang";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("codera-language", language);
      localStorage.setItem("codera-theme", theme);
    } catch {
      /* Preferences remain usable for this session. */
    }
  }, [language, theme]);

  const [page, setPage] = useState<Page>(getPage);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const [progress, setProgress] = useState(readProgress);
  const [mobile, setMobile] = useState(false);
  const [filter, setFilter] = useState("Barchasi");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<{
    course: Course;
    index: number;
    review: boolean;
  } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [settings, setSettings] = useState(false);
  const [dailyState, setDailyState] = useState<{
    date: string;
    choice: number | null;
    checked: boolean;
  } | null>(null);
  const currentDay = todayKey(now);
  const challenge =
    language === "en" ? getEnglishDailyChallenge(now) : getDailyChallenge(now);
  const daily = dailyState?.date === currentDay ? dailyState.choice : null;
  const dailyChecked = dailyState?.date === currentDay && dailyState.checked;
  const [code, setCode] = useState(() => readDraft(runtime, language));
  const [htmlOutput, setHtmlOutput] = useState<string | null>(null);
  const [output, setOutput] = useState<{
    lines: string[];
    error?: string;
  } | null>(null);
  const [running, setRunning] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [toast, setToast] = useState("");
  function switchLanguage() {
    const next = language === "uz" ? "en" : "uz";
    setLanguage(next);
    setToast("");
    setQuery("");
    setCode((previous) =>
      previous === starterFor(runtime, "uz") ||
      previous === starterFor(runtime, "en")
        ? starterFor(runtime, next)
        : previous,
    );
    setOutput(null);
    setHtmlOutput(null);
  }
  function selectRuntime(next: Runtime, example?: string) {
    if (running) return;
    if (next !== runtime || example !== undefined) {
      setRuntime(next);
      setCode(example ?? readDraft(next, language));
      setOutput(null);
      setHtmlOutput(null);
    }
  }
  const displayName =
    progress.name === "Do‘stim" || !progress.name.trim()
      ? t("Do‘stim", "Friend")
      : progress.name;

  const modalRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const completed = progress.completed.filter((k) =>
    courses.some((c) => c.lessons.some((_, i) => lessonKey(c, i) === k)),
  );
  const xp = progress.completed.length * 20;
  const today = progress.activity[todayKey()] || 0;
  const streakDays = streak(progress.activity);
  const recommended =
    courses.find((c) =>
      c.lessons.some((_, i) => !completed.includes(lessonKey(c, i))),
    ) || courses[0];
  const nextIndex = Math.max(
    0,
    recommended.lessons.findIndex(
      (_, i) => !completed.includes(lessonKey(recommended, i)),
    ),
  );
  const reviewLessons = progress.review.flatMap((key) =>
    courses.flatMap((course) =>
      course.lessons.flatMap((lesson, index) =>
        lessonKey(course, index) === key
          ? [{ course, index, lesson, key }]
          : [],
      ),
    ),
  );
  const conceptLessons = courses.flatMap((course) =>
    course.lessons.flatMap((lesson, index) =>
      lesson.code.trim() ? [] : [{ course, index, lesson }],
    ),
  );
  const nextConcept =
    conceptLessons.find(
      ({ course, index }) => !completed.includes(lessonKey(course, index)),
    ) ?? conceptLessons[0];
  const conceptDone = conceptLessons.filter(({ course, index }) =>
    completed.includes(lessonKey(course, index)),
  ).length;
  const courseCount = (course: Course) =>
    course.lessons.filter((_, i) => completed.includes(lessonKey(course, i)))
      .length;
  function go(next: Page) {
    location.hash = next === "home" ? "home" : next;
    setPage(next);
    setMobile(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  useEffect(() => {
    const handler = () => setPage(getPage());
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("codera-progress", JSON.stringify(progress));
      queueMicrotask(() => setSaveError(false));
    } catch {
      queueMicrotask(() => setSaveError(true));
    }
  }, [progress]);
  useEffect(() => {
    try {
      localStorage.setItem(draftKey(runtime), code);
      localStorage.setItem("codera-runtime", runtime);
    } catch {
      // Progress storage has its own warning; the editor remains usable.
    }
  }, [code, runtime]);
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => setToast(""), 3500);
      return () => clearTimeout(id);
    }
  }, [toast]);
  useEffect(() => {
    if (!active && !settings) return;
    returnFocus.current = document.activeElement as HTMLElement;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() =>
      modalRef.current?.querySelector<HTMLElement>("button,input")?.focus(),
    );
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActive(null);
        setSettings(false);
      }
      if (e.key === "Tab") {
        const items = modalRef.current?.querySelectorAll<HTMLElement>(
          'button:not(:disabled),input,textarea,select,[tabindex="0"]',
        );
        if (!items?.length) return;
        const first = items[0],
          last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = old;
      window.removeEventListener("keydown", handler);
      returnFocus.current?.focus();
    };
  }, [active, settings]);
  function openLesson(course: Course, index?: number, review = false) {
    const next =
      index ??
      course.lessons.findIndex(
        (_, i) => !completed.includes(lessonKey(course, i)),
      );
    setActive({ course, index: next < 0 ? 0 : next, review });
    setShowHint(false);
    setChoice(null);
    setChecked(false);
  }
  function award(key: string) {
    setProgress((p) =>
      p.completed.includes(key)
        ? p
        : {
            ...p,
            completed: [...p.completed, key],
            activity: {
              ...p.activity,
              [todayKey()]: (p.activity[todayKey()] || 0) + 1,
            },
          },
    );
  }
  function checkAnswer() {
    if (active && choice !== null) {
      setChecked(true);
      const key = lessonKey(active.course, active.index);
      const correct = choice === active.course.lessons[active.index].answer;
      if (correct) {
        award(key);
        if (active.review) {
          setProgress((p) => ({
            ...p,
            review: p.review.filter((item) => item !== key),
          }));
        }
      } else {
        setProgress((p) =>
          p.review.includes(key) ? p : { ...p, review: [...p.review, key] },
        );
      }
    }
  }
  const currentLesson = active?.course.lessons[active.index];
  const lessonRuntime =
    active && currentLesson
      ? runnableLesson(active.course, currentLesson.code)
      : undefined;
  const remainingLessonIndexes = active
    ? active.course.lessons.flatMap((_, index) =>
        completed.includes(lessonKey(active.course, index)) ? [] : [index],
      )
    : [];
  const nextUnfinishedLesson =
    remainingLessonIndexes.find((index) => active && index > active.index) ??
    remainingLessonIndexes[0];
  async function executeCode() {
    if (running) return;
    setRunning(true);
    setOutput(null);
    setHtmlOutput(null);
    try {
      if (runtime === "javascript") {
        setOutput(await runCode(code, language));
      } else {
        const { runPython, runSql, buildHtmlPreview } =
          await import("./runtimes");
        if (runtime === "html") {
          setHtmlOutput(buildHtmlPreview(code));
        } else {
          setOutput(
            await (runtime === "python"
              ? runPython(code, language)
              : runSql(code, language)),
          );
        }
      }
    } catch {
      setOutput({
        lines: [],
        error: t(
          "Kod muhiti ishga tushmadi. Qayta urinib ko‘ring.",
          "The code environment could not start. Please try again.",
        ),
      });
    } finally {
      setRunning(false);
    }
  }
  const categories = [
    { key: "Barchasi", label: t("Barchasi", "All") },
    { key: "Dasturlash", label: t("Dasturlash", "Programming") },
    { key: "Veb dasturlash", label: t("Veb dasturlash", "Web development") },
    {
      key: "Kompyuter fanlari",
      label: t("Kompyuter fanlari", "Computer science"),
    },
    { key: "Ma’lumotlar", label: t("Ma’lumotlar", "Data") },
  ];
  const visible = courses.filter(
    (c) =>
      (filter === "Barchasi" ||
        uzCourses.find((course) => course.id === c.id)?.category === filter) &&
      `${c.title} ${c.description}`
        .toLocaleLowerCase()
        .replace(/[‘’ʻʼ']/g, "'")
        .includes(
          query
            .trim()
            .toLocaleLowerCase()
            .replace(/[‘’ʻʼ']/g, "'"),
        ),
  );
  function CourseCard({ course }: { course: Course }) {
    const done = courseCount(course);
    return (
      <button className="course-card" onClick={() => openLesson(course)}>
        <Art type={course.id} />
        <div className="course-card-body">
          <span className="eyebrow">{course.category}</span>
          <h3>{course.title}</h3>
          <p>{course.description}</p>
          <div className="course-meta">
            <span>
              <BookOpen size={13} />
              {course.lessons.length} {t("dars", "lessons")}
            </span>
            <span>
              <span className="level-bars">
                <i />
                <i />
                <i className={course.id === "algorithms" ? "filled" : ""} />
              </span>
              {course.level}
            </span>
            <ArrowUpRight size={18} />
          </div>
          {done > 0 && (
            <div className="card-progress">
              <span
                style={{ width: `${(done / course.lessons.length) * 100}%` }}
              />
            </div>
          )}
        </div>
      </button>
    );
  }
  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        {t("Asosiy sahifaga o‘tish", "Skip to main content")}
      </a>
      {mobile && (
        <div className="nav-overlay" onClick={() => setMobile(false)} />
      )}
      <aside
        id="main-navigation"
        className={`sidebar ${mobile ? "is-open" : ""}`}
      >
        <a
          href="#home"
          className="brand"
          onClick={() => go("home")}
          aria-label={t("Codera bosh sahifa", "Codera home")}
        >
          <span className="brand-symbol">
            <Braces size={25} />
          </span>
          codera<span className="brand-dot">.</span>
        </a>
        <button
          className="mobile-close icon-button"
          aria-label={t("Menyuni yopish", "Close menu")}
          onClick={() => setMobile(false)}
        >
          <X size={21} />
        </button>
        <div className="workspace-label">
          {t("SIZNING O‘QUV MAKONINGIZ", "YOUR LEARNING SPACE")}
        </div>
        <nav aria-label={t("Asosiy navigatsiya", "Main navigation")}>
          {nav.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${page === id ? "active" : ""}`}
              onClick={() => go(id)}
              aria-current={page === id ? "page" : undefined}
            >
              <Icon size={20} />
              {label}
              {id === "courses" && (
                <span className="nav-count" aria-hidden="true">
                  5
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-note">
          <div className="little-sprout">
            <span />
            <span />
            <i />
          </div>
          <h3>
            {t("Kelajagingizni", "Write your future")}
            <br />
            {t("bugun yozing.", "today.")}
          </h3>
          <p>
            {t("Har kuni kichik bir qadam.", "A small step each day.")}
            <br />
            {t("Har kuni yangi bir imkoniyat.", "A new opportunity each day.")}
          </p>
          <button onClick={() => openLesson(recommended)}>
            {t("O‘rganishni boshlash", "Start learning")}{" "}
            <ArrowUpRight size={16} />
          </button>
          <span className="note-star">✧</span>
        </div>
        <button className="settings-link" onClick={() => setSettings(true)}>
          <Settings size={19} /> {t("Sozlamalar", "Settings")}{" "}
          <ChevronRight size={16} />
        </button>
        <div className="sidebar-footer">
          <span className="status-dot" />{" "}
          {t("O‘rganish uchun yaratilgan", "Built for learning")}{" "}
          <span>© {now.getFullYear()}</span>
        </div>
      </aside>
      <div className="app-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="mobile-toggle icon-button"
              aria-label={t("Menyuni ochish", "Open menu")}
              aria-expanded={mobile}
              aria-controls="main-navigation"
              onClick={() => setMobile(!mobile)}
            >
              <Menu size={22} />
            </button>
            <span>{t("Mening makonim", "My space")}</span>
            <ChevronRight size={14} />
            <strong>{nav.find((n) => n.id === page)?.label}</strong>
          </div>
          <div className="top-actions">
            <button
              className="preference-button language-button"
              aria-label={language === "uz" ? "English" : "O‘zbekcha"}
              title={language === "uz" ? "English" : "O‘zbekcha"}
              onClick={switchLanguage}
              disabled={running}
            >
              <Languages size={17} aria-hidden="true" />
              <span>{language === "uz" ? "English" : "O‘zbekcha"}</span>
            </button>
            <button
              className="preference-button theme-button"
              aria-label={t("Qorong‘i rejim", "Dark mode")}
              aria-pressed={theme === "dark"}
              title={
                theme === "dark"
                  ? t("Yorug‘ rejim", "Light mode")
                  : t("Qorong‘i rejim", "Dark mode")
              }
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? (
                <Sun size={19} aria-hidden="true" />
              ) : (
                <Moon size={19} aria-hidden="true" />
              )}
            </button>
            <span
              className="streak-badge"
              title={t(
                "Ketma-ket o‘rganilgan kunlar",
                "Consecutive days of learning",
              )}
            >
              <Flame size={18} />
              {streakDays} <span>{t("kun", "days")}</span>
            </span>
            <span className="top-divider" />
            <button
              className="profile"
              onClick={() => setSettings(true)}
              aria-label={t("Profil va sozlamalar", "Profile and settings")}
            >
              <span>{displayName.charAt(0).toUpperCase()}</span>
              <ChevronDown size={15} />
            </button>
          </div>
        </header>
        <main id="main-content" tabIndex={-1}>
          {page === "home" && (
            <>
              <section className="welcome-row">
                <div>
                  <div className="greeting">
                    {t("SALOM,", "HELLO,")} {displayName.toLocaleUpperCase()}{" "}
                    <span>✳</span>
                  </div>
                  <h1>
                    {t(
                      "Bugun nimani kashf etamiz?",
                      "What will we discover today?",
                    )}
                  </h1>
                  <p>
                    {t(
                      "Katta g‘oyalar kichik qadamlardan boshlanadi.",
                      "Big ideas begin with small steps.",
                    )}
                  </p>
                </div>
                <div className="daily-date">
                  <span className="online-dot" />{" "}
                  {t("O‘rganish uchun ajoyib kun", "A great day to learn")}
                </div>
              </section>
              <div className="dashboard-grid">
                <div className="main-column">
                  <section className="hero">
                    <div className="hero-copy">
                      <span className="hero-label">
                        <span />{" "}
                        {t("O‘Z KELAJAGINGIZNI YARATING", "BUILD YOUR FUTURE")}
                      </span>
                      <h2>
                        {t("Faqat o‘qimang.", "Don't just read.")}
                        <br />
                        <span>{t("Sinab ko‘ring.", "Try it yourself.")}</span>
                      </h2>
                      <p>
                        {t(
                          "Kod yozing, masalalar yeching va har bir",
                          "Write code, solve problems, and unlock",
                        )}
                        <br className="desktop-break" />{" "}
                        {t(
                          "qadamda yangi imkoniyatlarni oching.",
                          "new possibilities at every step.",
                        )}
                      </p>
                      <button
                        className="primary-button"
                        onClick={() => openLesson(recommended)}
                      >
                        {completed.length
                          ? t("O‘rganishni davom ettirish", "Continue learning")
                          : t(
                              "Birinchi darsni boshlash",
                              "Start your first lesson",
                            )}
                        <ArrowRight size={17} />
                      </button>
                      <div className="hero-foot">
                        <span className="mini-check">
                          <Check size={11} />
                        </span>{" "}
                        {t("Bepul boshlang", "Start for free")} <span>·</span>{" "}
                        {t("Kuniga 10 daqiqa", "10 minutes a day")}
                      </div>
                    </div>
                    <div className="hero-art" aria-hidden="true">
                      <div className="hero-orbit" />
                      <span className="hero-star star-1">✳</span>
                      <span className="hero-star star-2">✧</span>
                      <div className="code-window">
                        <div className="window-bar">
                          <div>
                            <i />
                            <i />
                            <i />
                          </div>
                          <span>{t("kelajak.js", "future.js")}</span>
                          <Code2 size={13} />
                        </div>
                        <div className="window-code">
                          <p>
                            <b>01</b>
                            <span className="purple-text">const</span>{" "}
                            {t("sen =", "you =")} {"{"}
                          </p>
                          <p>
                            <b>02</b> {t("qiziqish:", "curiosity:")}{" "}
                            <span className="orange-text">
                              {t('"cheksiz"', '"endless"')}
                            </span>
                            ,
                          </p>
                          <p>
                            <b>03</b> {t("imkoniyat:", "possibility:")}{" "}
                            <span className="orange-text">
                              {t('"katta"', '"great"')}
                            </span>
                          </p>
                          <p>
                            <b>04</b>
                            {"};"}
                          </p>
                          <p>
                            <b>05</b>
                          </p>
                          <p>
                            <b>06</b>
                            <span className="blue-text">
                              {t("kelajakniYarat", "createTheFuture")}
                            </span>
                            {t("(sen);", "(you);")}
                            <span className="cursor" />
                          </p>
                        </div>
                      </div>
                      <div className="floating-success">
                        <span>
                          <Check size={14} />
                        </span>{" "}
                        {t("Birinchi qadam tashlandi!", "First step taken!")}
                        <Sparkles size={14} />
                      </div>
                      <div className="art-cube">
                        <Braces size={30} />
                      </div>
                    </div>
                  </section>
                  <section className="continue-section">
                    <div className="section-title">
                      <h2>
                        {completed.length
                          ? t("Davom etamizmi?", "Ready to continue?")
                          : t("Sizning birinchi qadamingiz", "Your first step")}
                      </h2>
                      <span className="small-label">
                        {t("SIZ UCHUN TAVSIYA", "RECOMMENDED FOR YOU")}
                      </span>
                    </div>
                    <button
                      className="continue-card"
                      onClick={() => openLesson(recommended)}
                    >
                      <div className={`continue-icon ${recommended.color}`}>
                        {recommended.symbol}
                      </div>
                      <div className="continue-info">
                        <span>
                          {recommended.title} <i>·</i>{" "}
                          {language === "uz"
                            ? `${nextIndex + 1}-dars`
                            : `Lesson ${nextIndex + 1}`}
                        </span>
                        <h3>{recommended.lessons[nextIndex].title}</h3>
                        <div className="continue-progress">
                          <div>
                            <span
                              style={{
                                width: `${(courseCount(recommended) / recommended.lessons.length) * 100}%`,
                              }}
                            />
                          </div>
                          <span>
                            {courseCount(recommended)}/
                            {recommended.lessons.length} {t("dars", "lessons")}
                          </span>
                        </div>
                      </div>
                      <span className="round-play">
                        <Play size={18} fill="currentColor" />
                      </span>
                    </button>
                  </section>
                  {nextConcept && (
                    <section className="quick-concept">
                      <div className="quick-concept-icon">
                        <Lightbulb size={22} aria-hidden="true" />
                      </div>
                      <div className="quick-concept-copy">
                        <span>
                          {t("MANTIQIY MASHQ", "CONCEPT CHALLENGE")} ·{" "}
                          {conceptDone}/{conceptLessons.length}
                        </span>
                        <h2>
                          {t(
                            "Kod yozmasdan mashq qiling",
                            "Practice without writing code",
                          )}
                        </h2>
                        <p>{nextConcept.lesson.title}</p>
                      </div>
                      <button
                        className="primary-button"
                        onClick={() =>
                          openLesson(nextConcept.course, nextConcept.index)
                        }
                      >
                        {t("Mashqni boshlash", "Start challenge")}{" "}
                        <ArrowRight size={16} />
                      </button>
                    </section>
                  )}
                  <section className="quick-concept">
                    <div className="quick-concept-icon">
                      <Terminal size={22} aria-hidden="true" />
                    </div>
                    <div className="quick-concept-copy">
                      <span>
                        {t("AMALIY DASTURLASH", "HANDS-ON CODING")} · PYTHON
                      </span>
                      <h2>
                        {t(
                          "Kod bilan missiyalarni bajaring",
                          "Solve coding missions",
                        )}
                      </h2>
                      <p>
                        {t(
                          "Funksiyalar yozing va natijalarni tekshiring.",
                          "Write functions and check your results.",
                        )}
                      </p>
                    </div>
                    <button
                      className="primary-button"
                      onClick={() => go("missions")}
                    >
                      {t("Missiyalarni ochish", "Open missions")}{" "}
                      <ArrowRight size={16} />
                    </button>
                  </section>
                  {reviewLessons.length > 0 && (
                    <section className="quick-concept review-home">
                      <div className="quick-concept-icon">
                        <RotateCcw size={22} aria-hidden="true" />
                      </div>
                      <div className="quick-concept-copy">
                        <span>
                          {t("BILIMNI MUSTAHKAMLASH", "MAKE KNOWLEDGE STICK")} ·{" "}
                          {reviewLessons.length}
                        </span>
                        <h2>
                          {t(
                            "Xatolardan o‘rganing",
                            "Learn from your mistakes",
                          )}
                        </h2>
                        <p>
                          {t(
                            "Oldin qiynalgan savollarga qayting.",
                            "Revisit questions you found difficult.",
                          )}
                        </p>
                      </div>
                      <button
                        className="primary-button"
                        onClick={() => go("review")}
                      >
                        {t("Takrorlash", "Review mistakes")}{" "}
                        <ArrowRight size={16} />
                      </button>
                    </section>
                  )}
                  <section className="courses-section">
                    <div className="section-title">
                      <h2>
                        {t("Qiziqishdan boshlang", "Start with curiosity")}{" "}
                        <span className="title-spark">✳</span>
                      </h2>
                      <button
                        className="text-button"
                        onClick={() => go("courses")}
                      >
                        {t("Barcha kurslar", "All courses")}{" "}
                        <ArrowRight size={15} />
                      </button>
                    </div>
                    <div className="course-grid home-courses">
                      {courses.slice(0, 3).map((c) => (
                        <CourseCard key={c.id} course={c} />
                      ))}
                    </div>
                  </section>
                  <section className="quote-strip">
                    <Lightbulb size={22} />
                    <p>
                      {t(
                        "Eng yaxshi o‘rganish usuli —",
                        "The best way to learn is to",
                      )}{" "}
                      <strong>
                        {t("o‘zingiz sinab ko‘rish.", "try it yourself.")}
                      </strong>
                    </p>
                    <span>
                      {t("Birgalikda boshlaymiz", "Let's get started")}{" "}
                      <ArrowUpRight size={15} />
                    </span>
                  </section>
                </div>
                <aside className="right-column">
                  <section className="goal-card">
                    <div className="section-title">
                      <h2>{t("Kunlik maqsad", "Daily goal")}</h2>
                      <button
                        className="icon-button"
                        aria-label={t(
                          "Kunlik maqsadni sozlash",
                          "Adjust daily goal",
                        )}
                        onClick={() => setSettings(true)}
                      >
                        <Settings size={16} />
                      </button>
                    </div>
                    <div
                      className="goal-circle"
                      style={
                        {
                          "--progress": `${Math.min(1, today / progress.goal) * 100}%`,
                        } as React.CSSProperties
                      }
                    >
                      <div>
                        <Zap size={23} fill="currentColor" />
                        <strong>
                          {today}
                          <span>/{progress.goal}</span>
                        </strong>
                        <span>
                          {t("mashq yakunlandi", "exercises completed")}
                        </span>
                      </div>
                    </div>
                    <h3>
                      {today >= progress.goal
                        ? t(
                            "Ajoyib! Maqsadga erishdingiz.",
                            "Great! You reached your goal.",
                          )
                        : t("Har bir qadam hisobda.", "Every step counts.")}
                    </h3>
                    <p>
                      {today >= progress.goal
                        ? t(
                            "Bugungi mehnatingiz — ertangi imkoniyatingiz.",
                            "Today's work is tomorrow's opportunity.",
                          )
                        : t(
                            "Bugun yangi narsani o‘rganish uchun yaxshi kun.",
                            "Today is a good day to learn something new.",
                          )}
                    </p>
                    <div className="week-days">
                      {Array.from({ length: 7 }, (_, i) => {
                        const date = new Date(now);
                        const offset = (date.getDay() + 6) % 7;
                        date.setDate(date.getDate() - offset + i);
                        const isToday = todayKey(date) === todayKey();
                        return (
                          <div key={i} className={isToday ? "today" : ""}>
                            <span>
                              {
                                (language === "uz"
                                  ? ["D", "S", "Ch", "P", "J", "Sh", "Y"]
                                  : ["M", "T", "W", "T", "F", "S", "S"])[i]
                              }
                            </span>
                            <i
                              className={
                                progress.activity[todayKey(date)] ? "done" : ""
                              }
                            >
                              {progress.activity[todayKey(date)] ? (
                                <Check size={12} />
                              ) : isToday ? (
                                <span />
                              ) : null}
                            </i>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                  <section className="challenge-card">
                    <div className="challenge-heading">
                      <span>
                        <Zap size={14} /> {t("KUN SAVOLI", "DAILY CHALLENGE")}
                      </span>
                      <span>+20 XP</span>
                    </div>
                    <h2>
                      {t("Bir oz miyani", "Ready for a little")}
                      <br />
                      {t("charxlaymizmi?", "brain workout?")}
                    </h2>
                    <p>
                      {t(
                        "Bu kodning natijasi nima bo‘ladi?",
                        "What will this code output?",
                      )}
                    </p>
                    <pre>{challenge.code}</pre>
                    <div className="daily-options">
                      {challenge.options.map((n) => (
                        <button
                          key={n}
                          onClick={() => {
                            setDailyState({
                              date: currentDay,
                              choice: n,
                              checked: false,
                            });
                          }}
                          className={`${daily === n ? "selected" : ""} ${dailyChecked && n === challenge.answer ? "correct" : ""}`}
                          aria-pressed={daily === n}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                    {dailyChecked ? (
                      <div
                        className={`daily-feedback ${daily === challenge.answer ? "success" : "error"}`}
                        role="status"
                      >
                        {daily === challenge.answer
                          ? `${t("To‘g‘ri!", "Correct!")} ${challenge.explanation} ${t("Barakalla!", "Well done!")}`
                          : `${t("Yana urinib ko‘ring:", "Try again:")} ${challenge.hint}`}
                      </div>
                    ) : (
                      <button
                        className="challenge-submit"
                        disabled={daily === null}
                        onClick={() => {
                          if (todayKey() !== currentDay) {
                            setNow(new Date());
                            return;
                          }
                          setDailyState({
                            date: currentDay,
                            choice: daily,
                            checked: true,
                          });
                          if (daily === challenge.answer)
                            award(`daily-${currentDay}`);
                        }}
                      >
                        {t("Javobni tekshirish", "Check answer")}{" "}
                        <ArrowRight size={15} />
                      </button>
                    )}
                  </section>
                  <div className="stat-card">
                    <div className="stat-icon">
                      <Sparkles size={20} />
                    </div>
                    <div>
                      <strong>
                        {xp} <span>XP</span>
                      </strong>
                      <p>
                        {t(
                          "Bilimga qo‘shilgan har bir hissa",
                          "Every bit of learning adds up",
                        )}
                      </p>
                    </div>
                    <ArrowUpRight size={17} />
                  </div>
                  <a
                    className="manifesto"
                    href="#practice"
                    onClick={(e) => {
                      e.preventDefault();
                      go("practice");
                    }}
                  >
                    <Terminal size={16} />
                    <span>
                      {t(
                        "Tasavvur qiling. Kodga aylantiring.",
                        "Imagine it. Turn it into code.",
                      )}
                    </span>
                    <ArrowUpRight size={14} />
                  </a>
                </aside>
              </div>
            </>
          )}
          {page === "courses" && (
            <>
              <div className="page-heading">
                <span className="greeting">
                  {t("BILIMGA YANGI YO‘L", "A NEW PATH TO KNOWLEDGE")}
                </span>
                <h1>
                  {t("Qiziqishingizni kuzating.", "Follow your curiosity.")}
                </h1>
                <p>
                  {language === "uz"
                    ? `5 yo‘nalish, ${totalLessons} interaktiv dars. O‘z sur’atingizda o‘rganing.`
                    : `5 tracks, ${totalLessons} interactive lessons. Learn at your own pace.`}
                </p>
              </div>
              <div className="catalog-toolbar">
                <div
                  className="filter-tabs"
                  role="group"
                  aria-label={t("Kurs kategoriyasi", "Course category")}
                >
                  {categories.map((f) => (
                    <button
                      aria-pressed={filter === f.key}
                      className={filter === f.key ? "selected" : ""}
                      key={f.key}
                      onClick={() => setFilter(f.key)}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <label className="search-box">
                  <Search size={17} />
                  <input
                    aria-label={t("Kurs qidirish", "Search courses")}
                    placeholder={t("Kurs qidirish...", "Search courses...")}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
              </div>
              <div className="course-grid catalog">
                {visible.map((c) => (
                  <CourseCard key={c.id} course={c} />
                ))}
              </div>
              {!visible.length && (
                <div className="empty-state">
                  <Search size={36} />
                  <h2>{t("Kurs topilmadi", "No courses found")}</h2>
                  <p>
                    {t(
                      "Boshqa so‘z yoki kategoriyani sinab ko‘ring.",
                      "Try a different search or category.",
                    )}
                  </p>
                  <button
                    className="primary-button"
                    onClick={() => {
                      setFilter("Barchasi");
                      setQuery("");
                    }}
                  >
                    {t("Barcha kurslarni ko‘rish", "View all courses")}
                  </button>
                </div>
              )}
              <div className="catalog-banner">
                <div className="banner-icon">
                  <Globe size={30} />
                </div>
                <div>
                  <h3>
                    {t(
                      "Birinchi qator — yangi dunyoning boshlanishi.",
                      "The first line is the start of a new world.",
                    )}
                  </h3>
                  <p>
                    {t(
                      "Tajriba kerak emas. Faqat qiziqish bo‘lsa bas.",
                      "No experience needed. Just be curious.",
                    )}
                  </p>
                </div>
                <button
                  className="primary-button"
                  onClick={() => openLesson(courses[0])}
                >
                  {t("Boshlash", "Get started")} <ArrowRight size={17} />
                </button>
              </div>
            </>
          )}
          {page === "review" && (
            <>
              <div className="page-heading">
                <span className="greeting">
                  {t(
                    "XATOLAR — O‘RGANISH IMKONIYATI",
                    "MISTAKES ARE LEARNING OPPORTUNITIES",
                  )}
                </span>
                <h1>
                  {t(
                    "O‘rganganlaringizni takrorlang",
                    "Review what you learned",
                  )}
                </h1>
                <p>
                  {t(
                    "Darslarda xato javob bergan savollaringiz avtomatik saqlanadi. Xotirangizni sinang va kerak bo‘lsa yordam oling.",
                    "Missed lesson questions are saved automatically. Test your memory and use a hint when needed.",
                  )}
                </p>
              </div>
              {reviewLessons.length ? (
                <>
                  <section className="review-hero">
                    <div className="review-emblem">
                      <RotateCcw size={32} aria-hidden="true" />
                    </div>
                    <div>
                      <span className="review-kicker">
                        {t("SHAXSIY TAKRORLASH", "PERSONAL REVIEW")}
                      </span>
                      <h2>
                        {reviewLessons.length}{" "}
                        {t(
                          "savol tayyor",
                          reviewLessons.length === 1
                            ? "question ready"
                            : "questions ready",
                        )}
                      </h2>
                      <p>
                        {t(
                          "Har bir muvaffaqiyatli takrorlash savolni ro‘yxatdan olib tashlaydi.",
                          "Each correct review removes that question from your list.",
                        )}
                      </p>
                    </div>
                    <button
                      className="primary-button"
                      onClick={() =>
                        openLesson(
                          reviewLessons[0].course,
                          reviewLessons[0].index,
                          true,
                        )
                      }
                    >
                      {t("Takrorlashni boshlash", "Start review")}{" "}
                      <ArrowRight size={16} />
                    </button>
                  </section>
                  <div className="section-title">
                    <h2>
                      {t("Takrorlanadigan savollar", "Questions to revisit")}
                    </h2>
                  </div>
                  <div className="course-progress-list review-list">
                    {reviewLessons.map(({ course, index, lesson, key }) => (
                      <button
                        key={key}
                        onClick={() => openLesson(course, index, true)}
                      >
                        <span className={`continue-icon ${course.color}`}>
                          {course.symbol}
                        </span>
                        <span>
                          <strong>{lesson.title}</strong>
                          <small>{course.title}</small>
                        </span>
                        <span className="review-tag">
                          {t("Takrorlang", "Review")}
                        </span>
                        <ChevronRight size={18} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <section className="review-empty">
                  <div className="review-emblem">
                    <CheckCheck size={38} aria-hidden="true" />
                  </div>
                  <h2>
                    {t("Hozircha takrorlash tugadi!", "You're caught up!")}
                  </h2>
                  <p>
                    {t(
                      "Keyingi darslarda qiyin bo‘lgan savollar shu yerda paydo bo‘ladi. Har bir xato yangi imkoniyat.",
                      "Questions you find difficult in future lessons will appear here. Every mistake is a chance to learn.",
                    )}
                  </p>
                  <button
                    className="primary-button"
                    onClick={() => openLesson(recommended)}
                  >
                    {t("O‘rganishni davom ettirish", "Continue learning")}{" "}
                    <ArrowRight size={16} />
                  </button>
                </section>
              )}
            </>
          )}
          {page === "missions" && <Missions language={language} />}
          {page === "puzzles" && <PuzzleLab language={language} />}
          {page === "practice" && (
            <>
              <div className="page-heading">
                <span className="greeting">
                  {t("G‘OYADAN NATIJAGACHA", "FROM IDEA TO RESULT")}
                </span>
                <h1>
                  {t("Sizning kod maydoningiz.", "Your code playground.")}
                </h1>
                <p>
                  {t(
                    "JavaScript, Python, SQL yoki HTML/CSS kod yozing va natijasini brauzerda ko‘ring.",
                    "Write JavaScript, Python, SQL or HTML/CSS and see the result directly in your browser.",
                  )}
                </p>
              </div>
              <div
                className="runtime-tabs"
                role="group"
                aria-label={t("Dasturlash tili", "Programming language")}
              >
                {runtimes.map((item) => (
                  <button
                    key={item.id}
                    aria-pressed={runtime === item.id}
                    disabled={running}
                    onClick={() => selectRuntime(item.id)}
                  >
                    <Code2 size={16} aria-hidden="true" /> {item.name}
                  </button>
                ))}
              </div>
              <div className="playground">
                <div className="editor-panel">
                  <div className="editor-toolbar">
                    <span>
                      <span className="file-icon">{runtimeInfo.icon}</span>{" "}
                      {t("mashq", "practice")}.{runtimeInfo.extension}
                    </span>
                    <button
                      className="icon-button"
                      aria-label={t(
                        "Kodni boshlang‘ich holatga qaytarish",
                        "Reset code",
                      )}
                      disabled={running}
                      onClick={() => {
                        setCode(starter);
                        setOutput(null);
                        setHtmlOutput(null);
                      }}
                    >
                      <RotateCcw size={16} />
                    </button>
                  </div>
                  <label className="sr-only" htmlFor="code-editor">
                    {runtimeInfo.name} {t("kodi", "code")}
                  </label>
                  <textarea
                    id="code-editor"
                    spellCheck={false}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                        e.preventDefault();
                        void executeCode();
                      }
                    }}
                  />
                  <div className="editor-footer">
                    <span>
                      <span className="status-dot" /> {runtimeInfo.name} ·{" "}
                      {t("brauzer muhiti", "browser runtime")}
                    </span>
                    <button
                      className="primary-button"
                      disabled={running}
                      onClick={() => void executeCode()}
                    >
                      <Play size={15} fill="currentColor" />
                      {running
                        ? t("Bajarilmoqda...", "Running...")
                        : t("Ishga tushirish", "Run code")}
                    </button>
                  </div>
                </div>
                <div className="output-panel">
                  <div className="editor-toolbar">
                    <span>
                      <Terminal size={16} />{" "}
                      {runtime === "html"
                        ? t("Jonli ko‘rinish", "Live preview")
                        : t("Konsol", "Console")}
                    </span>
                    <button
                      className="text-button"
                      disabled={running}
                      onClick={() => {
                        setOutput(null);
                        setHtmlOutput(null);
                      }}
                    >
                      {t("Tozalash", "Clear")}
                    </button>
                  </div>
                  <div className="console-output" aria-live="polite">
                    {running ? (
                      <div className="console-empty" role="status">
                        <Terminal size={30} />
                        <h3>{t("Bajarilmoqda…", "Running…")}</h3>
                        <p>
                          {runtime === "python"
                            ? t(
                                "Python muhiti birinchi marta yuklanishi biroz vaqt olishi mumkin.",
                                "The Python runtime may take a little time to initialize.",
                              )
                            : t(
                                "Natija shu yerda paydo bo‘ladi.",
                                "Your result will appear here.",
                              )}
                        </p>
                      </div>
                    ) : htmlOutput !== null ? (
                      <iframe
                        className="html-preview"
                        title={t("HTML/CSS ko‘rinishi", "HTML/CSS preview")}
                        sandbox=""
                        srcDoc={htmlOutput}
                      />
                    ) : output ? (
                      <>
                        {output.lines.map((line, i) => (
                          <pre key={i}>
                            <ChevronRight size={13} />
                            {line}
                          </pre>
                        ))}
                        {output.error && (
                          <p className="console-error">{output.error}</p>
                        )}
                        {!output.lines.length && !output.error && (
                          <span className="muted">
                            {t(
                              "Kod bajarildi. Natija yo‘q.",
                              "Code executed successfully. There is no output.",
                            )}
                          </span>
                        )}
                      </>
                    ) : (
                      <div className="console-empty">
                        <Terminal size={32} />
                        <h3>
                          {t("G‘oyangizni sinab ko‘ring.", "Try your idea.")}
                        </h3>
                        <p>
                          {t(
                            "Kodni ishga tushirganingizda",
                            "When you run your code,",
                          )}
                          <br />
                          {t(
                            "natija shu yerda paydo bo‘ladi.",
                            "the result appears here.",
                          )}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="practice-tip">
                <Lightbulb size={22} />
                <div>
                  <h3>
                    {t(
                      "Kichik tajribadan boshlang",
                      "Start with a small experiment",
                    )}
                  </h3>
                  <p>
                    {t(
                      "Tilni tanlang, misolni o‘zgartiring yoki yangi tajriba qiling. Har bir til uchun kodingiz alohida saqlanadi. Ctrl+Enter bilan ishga tushiring; Tab keyingi boshqaruvga o‘tadi. Faqat o‘zingiz ishongan kodni bajaring.",
                      "Choose a language, change an example, or try something new. Each language has its own saved draft. Press Ctrl+Enter to run; Tab moves to the next control. Only run code you trust.",
                    )}
                  </p>
                </div>
              </div>
            </>
          )}
          {page === "achievements" && (
            <>
              <div className="page-heading">
                <span className="greeting">
                  {t("HARAKATINGIZ — NATIJANGIZ", "YOUR EFFORT, YOUR RESULTS")}
                </span>
                <h1>
                  {t("Har bir qadam — yutuq.", "Every step is an achievement.")}
                </h1>
                <p>
                  {t(
                    "O‘rganganlaringizni kuzating va keyingi marrani belgilang.",
                    "Track your learning and set your next milestone.",
                  )}
                </p>
              </div>
              <div className="stats-grid">
                {[
                  {
                    icon: Zap,
                    value: xp,
                    label: t("Jami tajriba (XP)", "Total experience (XP)"),
                  },
                  {
                    icon: BookOpen,
                    value: completed.length,
                    label: t("Yakunlangan dars", "Completed lessons"),
                  },
                  {
                    icon: Flame,
                    value: streakDays,
                    label: t("Kunlik davomiylik", "Daily streak"),
                  },
                ].map(({ icon: Icon, value, label }) => (
                  <div className="achievement-stat" key={label}>
                    <Icon size={22} />
                    <strong>{value}</strong>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
              <div className="section-title">
                <h2>{t("Bilimingiz bilan oching", "Unlock with learning")}</h2>
                <span>
                  {completed.length}/{totalLessons} {t("dars", "lessons")}
                </span>
              </div>
              <div className="badges-grid">
                {[
                  {
                    title: t("Birinchi uchqun", "First spark"),
                    text: t(
                      "Birinchi darsni yakunlang",
                      "Complete your first lesson",
                    ),
                    icon: Sparkles,
                    unlocked: completed.length >= 1,
                  },
                  {
                    title: t("Izlanuvchi", "Explorer"),
                    text: t("5 ta darsni yakunlang", "Complete 5 lessons"),
                    icon: Search,
                    unlocked: completed.length >= 5,
                  },
                  {
                    title: t("Muntazam o‘sish", "Steady growth"),
                    text: t(
                      "3 kun ketma-ket o‘rganing",
                      "Learn for 3 consecutive days",
                    ),
                    icon: Flame,
                    unlocked: streakDays >= 3,
                  },
                  {
                    title: t("Bilim ustasi", "Master of knowledge"),
                    text: t(
                      "Barcha darslarni yakunlang",
                      "Complete all lessons",
                    ),
                    icon: Trophy,
                    unlocked: completed.length >= totalLessons,
                  },
                ].map(({ title, text, icon: Icon, unlocked }) => (
                  <div
                    className={`badge-card ${unlocked ? "unlocked" : ""}`}
                    key={title}
                  >
                    <div className="badge-emblem">
                      <Icon size={36} />
                      {!unlocked && (
                        <LockKeyhole size={15} className="badge-lock" />
                      )}
                    </div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                    <span>
                      {unlocked ? (
                        <>
                          <CheckCheck size={14} />{" "}
                          {t("Qo‘lga kiritildi", "Unlocked")}
                        </>
                      ) : (
                        <>{t("Hali oldinda", "Locked")}</>
                      )}
                    </span>
                  </div>
                ))}
              </div>
              <div className="section-title progress-title">
                <h2>{t("Kurslardagi yo‘lingiz", "Your course progress")}</h2>
              </div>
              <div className="course-progress-list">
                {courses.map((c) => (
                  <button key={c.id} onClick={() => openLesson(c)}>
                    <span className={`continue-icon ${c.color}`}>
                      {c.symbol}
                    </span>
                    <span>
                      <strong>{c.title}</strong>
                      <span className="progress-track">
                        <i
                          style={{
                            width: `${(courseCount(c) / c.lessons.length) * 100}%`,
                          }}
                        />
                      </span>
                    </span>
                    <span>
                      {courseCount(c)}/{c.lessons.length}
                    </span>
                    <ChevronRight size={18} />
                  </button>
                ))}
              </div>
            </>
          )}
          <footer className="main-footer">
            <span>
              {t(
                "Qiziqishdan bilimga. Bilimdan imkoniyatga.",
                "From curiosity to knowledge. From knowledge to opportunity.",
              )}
            </span>
            <span>
              {t("Mehr bilan yaratildi", "Made with care")}{" "}
              <span className="footer-flower">✳</span> codera
            </span>
          </footer>
        </main>
      </div>
      {active && currentLesson && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setActive(null);
          }}
        >
          <div
            ref={modalRef}
            className="lesson-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lesson-title"
          >
            <div className="lesson-top">
              <span>
                {active.review ? t("Takrorlash", "Review") + " · " : ""}
                {active.course.title}
              </span>
              <button
                className="icon-button"
                onClick={() => setActive(null)}
                aria-label={t("Darsni yopish", "Close lesson")}
              >
                <X size={21} />
              </button>
            </div>
            {!active.review && (
              <>
                <div className="lesson-picker">
                  <label htmlFor="lesson-select">
                    {t("Darsni tanlash", "Choose a lesson")}
                  </label>
                  <select
                    id="lesson-select"
                    value={active.index}
                    onChange={(e) =>
                      openLesson(active.course, Number(e.target.value))
                    }
                  >
                    {active.course.lessons.map((lesson, index) => (
                      <option key={index} value={index}>
                        {index + 1}. {lesson.title}
                        {completed.includes(lessonKey(active.course, index))
                          ? " ✓"
                          : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="lesson-segments">
                  {active.course.lessons.map((l, i) => (
                    <button
                      key={l.title}
                      aria-label={
                        language === "uz"
                          ? `${i + 1}-dars: ${l.title}`
                          : `Lesson ${i + 1}: ${l.title}`
                      }
                      title={l.title}
                      aria-current={i === active.index ? "step" : undefined}
                      className={`${completed.includes(lessonKey(active.course, i)) ? "done" : ""} ${i === active.index ? "current" : ""}`}
                      onClick={() => openLesson(active.course, i)}
                    />
                  ))}
                </div>
              </>
            )}
            <div className="lesson-content">
              <div className="lesson-label">
                <span>
                  {active.review ? (
                    t("XOTIRANI SINANG", "TEST YOUR MEMORY")
                  ) : (
                    <>
                      {active.index + 1} / {active.course.lessons.length}{" "}
                      {t("DARS", "LESSON")}
                    </>
                  )}
                </span>
                <span>
                  {active.review ? (
                    <>
                      <RotateCcw size={14} /> {t("Takrorlash", "Review")}
                    </>
                  ) : (
                    <>
                      <Zap size={14} /> 20 XP
                    </>
                  )}
                </span>
              </div>
              <h2 id="lesson-title">{currentLesson.title}</h2>
              {active.review && (
                <button
                  className="text-button review-hint"
                  aria-expanded={showHint}
                  aria-controls="lesson-hint"
                  onClick={() => setShowHint((shown) => !shown)}
                >
                  <Lightbulb size={16} aria-hidden="true" />{" "}
                  {showHint
                    ? t("Yordamni yashirish", "Hide hint")
                    : t("Yordamni ko‘rish", "Show hint")}
                </button>
              )}
              <p
                id="lesson-hint"
                className="lesson-concept"
                hidden={active.review && !showHint}
              >
                {currentLesson.concept}
              </p>
              {currentLesson.code.trim() ? (
                <pre className="lesson-code">
                  <code>{currentLesson.code}</code>
                </pre>
              ) : (
                <div className="concept-challenge">
                  <Lightbulb size={18} aria-hidden="true" />
                  <div>
                    <strong>
                      {t("Kod yozish shart emas", "No coding needed")}
                    </strong>
                    <p>
                      {t(
                        "Savolni o‘qing, fikrlang va to‘g‘ri javobni tanlang!",
                        "Read, think and choose the correct answer!",
                      )}
                    </p>
                  </div>
                </div>
              )}
              {lessonRuntime && !active.review && (
                <button
                  className="lesson-try-code text-button"
                  disabled={running}
                  onClick={() => {
                    selectRuntime(
                      lessonRuntime,
                      lessonExample(lessonRuntime, currentLesson.code),
                    );
                    setActive(null);
                    go("practice");
                  }}
                >
                  <Code2 size={16} />{" "}
                  {t("Kod maydonida sinash", "Try in playground")}{" "}
                  <ArrowRight size={15} />
                </button>
              )}
              <h3>{currentLesson.question}</h3>
              <div className="lesson-options">
                {(active.review
                  ? [...currentLesson.options.keys()].slice(1).concat(0)
                  : [...currentLesson.options.keys()]
                ).map((i, displayIndex) => {
                  const option = currentLesson.options[i];
                  return (
                    <button
                      key={option}
                      disabled={checked && choice === currentLesson.answer}
                      aria-pressed={choice === i}
                      className={`${choice === i ? "selected" : ""} ${checked && choice === i ? (i === currentLesson.answer ? "answer-correct" : "answer-wrong") : ""}`}
                      onClick={() => {
                        setChoice(i);
                        setChecked(false);
                      }}
                    >
                      <span>{String.fromCharCode(65 + displayIndex)}</span>
                      {option}
                      {checked &&
                        choice === i &&
                        i === currentLesson.answer && <Check size={18} />}
                    </button>
                  );
                })}
              </div>
              {checked && (
                <div
                  role="status"
                  className={`answer-feedback ${choice === currentLesson.answer ? "success" : "error"}`}
                >
                  <strong>
                    {choice === currentLesson.answer
                      ? t(
                          "Ajoyib, to‘g‘ri topdingiz!",
                          "Well done, you got it right!",
                        )
                      : t(
                          "Yaxshi urinish. Yana bir bor o‘ylab ko‘ring.",
                          "Good try. Think it through once more.",
                        )}
                  </strong>
                  <p>
                    {choice === currentLesson.answer
                      ? currentLesson.explanation
                      : active.review
                        ? t(
                            "Yordamdan foydalaning va yana urinib ko‘ring.",
                            "Use the hint and try again.",
                          )
                        : t(
                            "Yuqoridagi tushuntirish va kod qatorlarini diqqat bilan o‘qing. Boshqa javobni tanlashingiz mumkin.",
                            "Read the explanation and code carefully. You can choose another answer.",
                          )}
                  </p>
                </div>
              )}
            </div>
            <div className="lesson-bottom">
              {active.review ? (
                <button className="text-button" onClick={() => setActive(null)}>
                  <ChevronLeft size={16} />{" "}
                  {t("Ro‘yxatga qaytish", "Back to list")}
                </button>
              ) : (
                <button
                  className="text-button"
                  disabled={active.index === 0}
                  onClick={() => openLesson(active.course, active.index - 1)}
                >
                  <ChevronLeft size={16} /> {t("Oldingi", "Previous")}
                </button>
              )}
              {checked && choice === currentLesson.answer && active.review ? (
                <button
                  className="primary-button"
                  onClick={() => {
                    if (reviewLessons.length)
                      openLesson(
                        reviewLessons[0].course,
                        reviewLessons[0].index,
                        true,
                      );
                    else setActive(null);
                  }}
                >
                  {reviewLessons.length
                    ? t("Keyingi savol", "Next review")
                    : t("Takrorlashni yakunlash", "Finish review")}{" "}
                  <ArrowRight size={17} />
                </button>
              ) : checked && choice === currentLesson.answer ? (
                <button
                  className="primary-button"
                  onClick={() => {
                    if (nextUnfinishedLesson !== undefined)
                      openLesson(active.course, nextUnfinishedLesson);
                    else {
                      setActive(null);
                      setToast(
                        t(
                          "Barakalla! Kursni yakunladingiz. Yangi yo‘nalishni kashf eting.",
                          "Great work! You've completed the course. Explore a new track.",
                        ),
                      );
                    }
                  }}
                >
                  {nextUnfinishedLesson === undefined
                    ? t("Kursni yakunlash", "Finish course")
                    : nextUnfinishedLesson < active.index
                      ? t("Qolgan darsga o‘tish", "Go to unfinished lesson")
                      : t("Keyingi dars", "Next lesson")}
                  <ArrowRight size={17} />
                </button>
              ) : (
                <button
                  className="primary-button"
                  disabled={choice === null}
                  onClick={checkAnswer}
                >
                  {t("Tekshirish", "Check answer")} <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      {settings && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSettings(false);
          }}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
            className="settings-modal"
          >
            <div className="lesson-top">
              <h2 id="settings-title">
                {t("Sizning makoningiz", "Your space")}
              </h2>
              <button
                className="icon-button"
                aria-label={t("Sozlamalarni yopish", "Close settings")}
                onClick={() => setSettings(false)}
              >
                <X size={22} />
              </button>
            </div>
            <label className="name-label">
              {t("Sizni qanday chaqiraylik?", "What should we call you?")}
              <input
                value={progress.name === "Do‘stim" ? "" : progress.name}
                maxLength={30}
                placeholder={t("Ismingiz", "Your name")}
                onChange={(e) =>
                  setProgress((p) => ({ ...p, name: e.target.value }))
                }
              />
            </label>
            <h3>{t("Kunlik maqsadingiz", "Your daily goal")}</h3>
            <p className="muted">
              {t(
                "O‘zingizga qulay sur’atni tanlang.",
                "Choose a pace that suits you.",
              )}
            </p>
            <div className="goal-options">
              {[
                { n: 1, label: t("Yengil", "Easy") },
                { n: 3, label: t("Muvozanatli", "Balanced") },
                { n: 5, label: t("Jadal", "Intensive") },
              ].map(({ n, label }) => (
                <button
                  key={n}
                  aria-pressed={progress.goal === n}
                  className={progress.goal === n ? "selected" : ""}
                  onClick={() => setProgress((p) => ({ ...p, goal: n }))}
                >
                  <Target size={20} />
                  <strong>
                    {n} {t("mashq", "exercises")}
                  </strong>
                  <span>{label}</span>
                </button>
              ))}
            </div>
            <p className="storage-note">
              <Volume2 size={16} />{" "}
              {t(
                "Natijalaringiz shu brauzerda saqlanadi. Hisob ochish talab qilinmaydi.",
                "Your progress is saved in this browser. No account required.",
              )}
            </p>
            <button
              className="primary-button full-width"
              onClick={() => {
                setProgress((p) => ({
                  ...p,
                  name: p.name.trim() || "Do‘stim",
                }));
                setSettings(false);
                setToast(
                  t(
                    "Sozlamalar saqlandi. Yangi marralar sari!",
                    "Settings saved. On to new milestones!",
                  ),
                );
              }}
            >
              {t("Tayyor", "Done")} <Check size={17} />
            </button>
          </div>
        </div>
      )}
      {(toast || saveError) && (
        <div className="toast" role="status">
          {saveError
            ? t(
                "Brauzer xotirasiga saqlab bo‘lmadi. Natijalar faqat shu sessiyada qoladi.",
                "Couldn't save to browser storage. Your progress will only last for this session.",
              )
            : toast}
          <button
            className="icon-button"
            aria-label={t("Xabarni yopish", "Dismiss message")}
            onClick={() => {
              setToast("");
              setSaveError(false);
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </>
  );
}
export default App;
