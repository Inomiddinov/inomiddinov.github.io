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
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { courses, totalLessons, lessonKey, getDailyChallenge } from "./data";
import type { Course } from "./data";
import { readProgress, streak, todayKey } from "./storage";
import { runCode } from "./runner";
import "./App.css";

type Page = "home" | "courses" | "practice" | "achievements";
const nav: { id: Page; label: string; icon: LucideIcon }[] = [
  { id: "home", label: "Bosh sahifa", icon: Home },
  { id: "courses", label: "Barcha kurslar", icon: LayoutGrid },
  { id: "practice", label: "Kod maydoni", icon: Code2 },
  { id: "achievements", label: "Yutuqlarim", icon: Trophy },
];
const getPage = (): Page =>
  ["courses", "practice", "achievements"].includes(location.hash.slice(1))
    ? (location.hash.slice(1) as Page)
    : "home";
const starter =
  '// Birinchi kodingizni yozing ✨\nconst ism = "Dasturchi";\nconsole.log(`Salom, ${ism}!`);\n\nfor (let i = 1; i <= 3; i++) {\n  console.log(`${i}-qadam: yangi imkoniyat`);\n}';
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
  } | null>(null);
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [settings, setSettings] = useState(false);
  const [dailyState, setDailyState] = useState<{
    date: string;
    choice: number | null;
    checked: boolean;
  } | null>(null);
  const currentDay = todayKey(now);
  const challenge = getDailyChallenge(now);
  const daily = dailyState?.date === currentDay ? dailyState.choice : null;
  const dailyChecked = dailyState?.date === currentDay && dailyState.checked;
  const [code, setCode] = useState(() => {
    try {
      return localStorage.getItem("codera-code-draft") ?? starter;
    } catch {
      return starter;
    }
  });
  const [output, setOutput] = useState<{
    lines: string[];
    error?: string;
  } | null>(null);
  const [running, setRunning] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [toast, setToast] = useState("");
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
      localStorage.setItem("codera-code-draft", code);
    } catch {
      // Progress storage has its own warning; the editor remains usable.
    }
  }, [code]);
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
          'button:not(:disabled),input,textarea,[tabindex="0"]',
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
  function openLesson(course: Course, index?: number) {
    const next =
      index ??
      course.lessons.findIndex(
        (_, i) => !completed.includes(lessonKey(course, i)),
      );
    setActive({ course, index: next < 0 ? 0 : next });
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
      if (choice === active.course.lessons[active.index].answer)
        award(lessonKey(active.course, active.index));
    }
  }
  const currentLesson = active?.course.lessons[active.index];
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
    const result = await runCode(code);
    setOutput(result);
    setRunning(false);
  }
  const categories = [
    "Barchasi",
    "Dasturlash",
    "Veb dasturlash",
    "Kompyuter fanlari",
    "Ma’lumotlar",
  ];
  const visible = courses.filter(
    (c) =>
      (filter === "Barchasi" || c.category === filter) &&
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
              {course.lessons.length} dars
            </span>
            <span>
              <span className="level-bars">
                <i />
                <i />
                <i className={course.level === "O‘rta" ? "filled" : ""} />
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
        Asosiy sahifaga o‘tish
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
          aria-label="Codera bosh sahifa"
        >
          <span className="brand-symbol">
            <Braces size={25} />
          </span>
          codera<span className="brand-dot">.</span>
        </a>
        <button
          className="mobile-close icon-button"
          aria-label="Menyuni yopish"
          onClick={() => setMobile(false)}
        >
          <X size={21} />
        </button>
        <div className="workspace-label">SIZNING O‘QUV MAKONINGIZ</div>
        <nav aria-label="Asosiy navigatsiya">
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
            Kelajagingizni
            <br />
            bugun yozing.
          </h3>
          <p>
            Har kuni kichik bir qadam.
            <br />
            Har kuni yangi bir imkoniyat.
          </p>
          <button onClick={() => openLesson(recommended)}>
            O‘rganishni boshlash <ArrowUpRight size={16} />
          </button>
          <span className="note-star">✧</span>
        </div>
        <button className="settings-link" onClick={() => setSettings(true)}>
          <Settings size={19} /> Sozlamalar <ChevronRight size={16} />
        </button>
        <div className="sidebar-footer">
          <span className="status-dot" /> O‘rganish uchun yaratilgan{" "}
          <span>© {now.getFullYear()}</span>
        </div>
      </aside>
      <div className="app-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="mobile-toggle icon-button"
              aria-label="Menyuni ochish"
              aria-expanded={mobile}
              aria-controls="main-navigation"
              onClick={() => setMobile(!mobile)}
            >
              <Menu size={22} />
            </button>
            <span>Mening makonim</span>
            <ChevronRight size={14} />
            <strong>{nav.find((n) => n.id === page)?.label}</strong>
          </div>
          <div className="top-actions">
            <span className="streak-badge" title="Ketma-ket o‘rganilgan kunlar">
              <Flame size={18} />
              {streakDays} <span>kun</span>
            </span>
            <span className="top-divider" />
            <button
              className="profile"
              onClick={() => setSettings(true)}
              aria-label="Profil va sozlamalar"
            >
              <span>{progress.name.charAt(0).toUpperCase()}</span>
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
                    SALOM, {progress.name.toLocaleUpperCase()} <span>✳</span>
                  </div>
                  <h1>Bugun nimani kashf etamiz?</h1>
                  <p>Katta g‘oyalar kichik qadamlardan boshlanadi.</p>
                </div>
                <div className="daily-date">
                  <span className="online-dot" /> O‘rganish uchun ajoyib kun
                </div>
              </section>
              <div className="dashboard-grid">
                <div className="main-column">
                  <section className="hero">
                    <div className="hero-copy">
                      <span className="hero-label">
                        <span /> O‘Z KELAJAGINGIZNI YARATING
                      </span>
                      <h2>
                        Faqat o‘qimang.
                        <br />
                        <span>Sinab ko‘ring.</span>
                      </h2>
                      <p>
                        Kod yozing, masalalar yeching va har bir
                        <br className="desktop-break" /> qadamda yangi
                        imkoniyatlarni oching.
                      </p>
                      <button
                        className="primary-button"
                        onClick={() => openLesson(recommended)}
                      >
                        {completed.length
                          ? "O‘rganishni davom ettirish"
                          : "Birinchi darsni boshlash"}
                        <ArrowRight size={17} />
                      </button>
                      <div className="hero-foot">
                        <span className="mini-check">
                          <Check size={11} />
                        </span>{" "}
                        Bepul boshlang <span>·</span> Kuniga 10 daqiqa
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
                          <span>kelajak.js</span>
                          <Code2 size={13} />
                        </div>
                        <div className="window-code">
                          <p>
                            <b>01</b>
                            <span className="purple-text">const</span> sen ={" "}
                            {"{"}
                          </p>
                          <p>
                            <b>02</b> qiziqish:{" "}
                            <span className="orange-text">"cheksiz"</span>,
                          </p>
                          <p>
                            <b>03</b> imkoniyat:{" "}
                            <span className="orange-text">"katta"</span>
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
                            <span className="blue-text">kelajakniYarat</span>
                            (sen);
                            <span className="cursor" />
                          </p>
                        </div>
                      </div>
                      <div className="floating-success">
                        <span>
                          <Check size={14} />
                        </span>{" "}
                        Birinchi qadam tashlandi!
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
                          ? "Davom etamizmi?"
                          : "Sizning birinchi qadamingiz"}
                      </h2>
                      <span className="small-label">SIZ UCHUN TAVSIYA</span>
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
                          {recommended.title} <i>·</i> {nextIndex + 1}-dars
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
                            {recommended.lessons.length} dars
                          </span>
                        </div>
                      </div>
                      <span className="round-play">
                        <Play size={18} fill="currentColor" />
                      </span>
                    </button>
                  </section>
                  <section className="courses-section">
                    <div className="section-title">
                      <h2>
                        Qiziqishdan boshlang{" "}
                        <span className="title-spark">✳</span>
                      </h2>
                      <button
                        className="text-button"
                        onClick={() => go("courses")}
                      >
                        Barcha kurslar <ArrowRight size={15} />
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
                      Eng yaxshi o‘rganish usuli —{" "}
                      <strong>o‘zingiz sinab ko‘rish.</strong>
                    </p>
                    <span>
                      Birgalikda boshlaymiz <ArrowUpRight size={15} />
                    </span>
                  </section>
                </div>
                <aside className="right-column">
                  <section className="goal-card">
                    <div className="section-title">
                      <h2>Kunlik maqsad</h2>
                      <button
                        className="icon-button"
                        aria-label="Kunlik maqsadni sozlash"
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
                        <span>mashq yakunlandi</span>
                      </div>
                    </div>
                    <h3>
                      {today >= progress.goal
                        ? "Ajoyib! Maqsadga erishdingiz."
                        : "Har bir qadam hisobda."}
                    </h3>
                    <p>
                      {today >= progress.goal
                        ? "Bugungi mehnatingiz — ertangi imkoniyatingiz."
                        : "Bugun yangi narsani o‘rganish uchun yaxshi kun."}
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
                              {["D", "S", "Ch", "P", "J", "Sh", "Y"][i]}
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
                        <Zap size={14} /> KUN SAVOLI
                      </span>
                      <span>+20 XP</span>
                    </div>
                    <h2>
                      Bir oz miyani
                      <br />
                      charxlaymizmi?
                    </h2>
                    <p>Bu kodning natijasi nima bo‘ladi?</p>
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
                          ? `To‘g‘ri! ${challenge.explanation} Barakalla!`
                          : `Yana urinib ko‘ring: ${challenge.hint}`}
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
                        Javobni tekshirish <ArrowRight size={15} />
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
                      <p>Bilimga qo‘shilgan har bir hissa</p>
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
                    <span>Tasavvur qiling. Kodga aylantiring.</span>
                    <ArrowUpRight size={14} />
                  </a>
                </aside>
              </div>
            </>
          )}
          {page === "courses" && (
            <>
              <div className="page-heading">
                <span className="greeting">BILIMGA YANGI YO‘L</span>
                <h1>Qiziqishingizni kuzating.</h1>
                <p>
                  5 yo‘nalish, {totalLessons} interaktiv dars. O‘z sur’atingizda
                  o‘rganing.
                </p>
              </div>
              <div className="catalog-toolbar">
                <div
                  className="filter-tabs"
                  role="group"
                  aria-label="Kurs kategoriyasi"
                >
                  {categories.map((f) => (
                    <button
                      aria-pressed={filter === f}
                      className={filter === f ? "selected" : ""}
                      key={f}
                      onClick={() => setFilter(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <label className="search-box">
                  <Search size={17} />
                  <input
                    aria-label="Kurs qidirish"
                    placeholder="Kurs qidirish..."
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
                  <h2>Kurs topilmadi</h2>
                  <p>Boshqa so‘z yoki kategoriyani sinab ko‘ring.</p>
                  <button
                    className="primary-button"
                    onClick={() => {
                      setFilter("Barchasi");
                      setQuery("");
                    }}
                  >
                    Barcha kurslarni ko‘rish
                  </button>
                </div>
              )}
              <div className="catalog-banner">
                <div className="banner-icon">
                  <Globe size={30} />
                </div>
                <div>
                  <h3>Birinchi qator — yangi dunyoning boshlanishi.</h3>
                  <p>Tajriba kerak emas. Faqat qiziqish bo‘lsa bas.</p>
                </div>
                <button
                  className="primary-button"
                  onClick={() => openLesson(courses[0])}
                >
                  Boshlash <ArrowRight size={17} />
                </button>
              </div>
            </>
          )}
          {page === "practice" && (
            <>
              <div className="page-heading">
                <span className="greeting">G‘OYADAN NATIJAGACHA</span>
                <h1>Sizning kod maydoningiz.</h1>
                <p>
                  JavaScript yozing, ishga tushiring va natijasini darhol
                  ko‘ring.
                </p>
              </div>
              <div className="playground">
                <div className="editor-panel">
                  <div className="editor-toolbar">
                    <span>
                      <span className="file-icon">JS</span> mashq.js
                    </span>
                    <button
                      className="icon-button"
                      aria-label="Kodni boshlang‘ich holatga qaytarish"
                      disabled={running}
                      onClick={() => {
                        setCode(starter);
                        setOutput(null);
                      }}
                    >
                      <RotateCcw size={16} />
                    </button>
                  </div>
                  <label className="sr-only" htmlFor="code-editor">
                    JavaScript kodi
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
                      <span className="status-dot" /> JavaScript · brauzer
                      muhiti
                    </span>
                    <button
                      className="primary-button"
                      disabled={running}
                      onClick={() => void executeCode()}
                    >
                      <Play size={15} fill="currentColor" />
                      {running ? "Bajarilmoqda..." : "Ishga tushirish"}
                    </button>
                  </div>
                </div>
                <div className="output-panel">
                  <div className="editor-toolbar">
                    <span>
                      <Terminal size={16} /> Konsol
                    </span>
                    <button
                      className="text-button"
                      disabled={running}
                      onClick={() => setOutput(null)}
                    >
                      Tozalash
                    </button>
                  </div>
                  <div className="console-output" aria-live="polite">
                    {output ? (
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
                            Kod bajarildi. Natija uchun console.log() ishlating.
                          </span>
                        )}
                      </>
                    ) : (
                      <div className="console-empty">
                        <Terminal size={32} />
                        <h3>G‘oyangizni sinab ko‘ring.</h3>
                        <p>
                          Kodni ishga tushirganingizda
                          <br />
                          natija shu yerda paydo bo‘ladi.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="practice-tip">
                <Lightbulb size={22} />
                <div>
                  <h3>Kichik tajribadan boshlang</h3>
                  <p>
                    Ismni o‘zgartiring, yangi o‘zgaruvchi qo‘shing yoki siklni 5
                    martagacha takrorlang. Kodingiz shu brauzerda saqlanadi.
                    Ctrl+Enter bilan ishga tushiring; Tab keyingi boshqaruv
                    elementiga o‘tadi. Python va HTML darslari kurslarda.
                  </p>
                </div>
              </div>
            </>
          )}
          {page === "achievements" && (
            <>
              <div className="page-heading">
                <span className="greeting">HARAKATINGIZ — NATIJANGIZ</span>
                <h1>Har bir qadam — yutuq.</h1>
                <p>
                  O‘rganganlaringizni kuzating va keyingi marrani belgilang.
                </p>
              </div>
              <div className="stats-grid">
                {[
                  { icon: Zap, value: xp, label: "Jami tajriba (XP)" },
                  {
                    icon: BookOpen,
                    value: completed.length,
                    label: "Yakunlangan dars",
                  },
                  {
                    icon: Flame,
                    value: streakDays,
                    label: "Kunlik davomiylik",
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
                <h2>Bilimingiz bilan oching</h2>
                <span>
                  {completed.length}/{totalLessons} dars
                </span>
              </div>
              <div className="badges-grid">
                {[
                  {
                    title: "Birinchi uchqun",
                    text: "Birinchi darsni yakunlang",
                    icon: Sparkles,
                    unlocked: completed.length >= 1,
                  },
                  {
                    title: "Izlanuvchi",
                    text: "5 ta darsni yakunlang",
                    icon: Search,
                    unlocked: completed.length >= 5,
                  },
                  {
                    title: "Muntazam o‘sish",
                    text: "3 kun ketma-ket o‘rganing",
                    icon: Flame,
                    unlocked: streakDays >= 3,
                  },
                  {
                    title: "Bilim ustasi",
                    text: "Barcha darslarni yakunlang",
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
                          <CheckCheck size={14} /> Qo‘lga kiritildi
                        </>
                      ) : (
                        <>Hali oldinda</>
                      )}
                    </span>
                  </div>
                ))}
              </div>
              <div className="section-title progress-title">
                <h2>Kurslardagi yo‘lingiz</h2>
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
            <span>Qiziqishdan bilimga. Bilimdan imkoniyatga.</span>
            <span>
              Mehr bilan yaratildi <span className="footer-flower">✳</span>{" "}
              codera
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
              <span>{active.course.title}</span>
              <button
                className="icon-button"
                onClick={() => setActive(null)}
                aria-label="Darsni yopish"
              >
                <X size={21} />
              </button>
            </div>
            <div className="lesson-segments">
              {active.course.lessons.map((l, i) => (
                <button
                  key={l.title}
                  aria-label={`${i + 1}-dars: ${l.title}`}
                  title={l.title}
                  aria-current={i === active.index ? "step" : undefined}
                  className={`${completed.includes(lessonKey(active.course, i)) ? "done" : ""} ${i === active.index ? "current" : ""}`}
                  onClick={() => openLesson(active.course, i)}
                />
              ))}
            </div>
            <div className="lesson-content">
              <div className="lesson-label">
                <span>
                  {active.index + 1} / {active.course.lessons.length} DARS
                </span>
                <span>
                  <Zap size={14} /> 20 XP
                </span>
              </div>
              <h2 id="lesson-title">{currentLesson.title}</h2>
              <p className="lesson-concept">{currentLesson.concept}</p>
              <pre className="lesson-code">
                <code>{currentLesson.code}</code>
              </pre>
              {active.course.id === "javascript" && (
                <button
                  className="lesson-try-code text-button"
                  disabled={running}
                  onClick={() => {
                    setCode(currentLesson.code);
                    setOutput(null);
                    setActive(null);
                    go("practice");
                  }}
                >
                  <Code2 size={16} /> Kod maydonida sinash{" "}
                  <ArrowRight size={15} />
                </button>
              )}
              <h3>{currentLesson.question}</h3>
              <div className="lesson-options">
                {currentLesson.options.map((option, i) => (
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
                    <span>{String.fromCharCode(65 + i)}</span>
                    {option}
                    {checked && choice === i && i === currentLesson.answer && (
                      <Check size={18} />
                    )}
                  </button>
                ))}
              </div>
              {checked && (
                <div
                  role="status"
                  className={`answer-feedback ${choice === currentLesson.answer ? "success" : "error"}`}
                >
                  <strong>
                    {choice === currentLesson.answer
                      ? "Ajoyib, to‘g‘ri topdingiz!"
                      : "Yaxshi urinish. Yana bir bor o‘ylab ko‘ring."}
                  </strong>
                  <p>
                    {choice === currentLesson.answer
                      ? currentLesson.explanation
                      : "Yuqoridagi tushuntirish va kod qatorlarini diqqat bilan o‘qing. Boshqa javobni tanlashingiz mumkin."}
                  </p>
                </div>
              )}
            </div>
            <div className="lesson-bottom">
              <button
                className="text-button"
                disabled={active.index === 0}
                onClick={() => openLesson(active.course, active.index - 1)}
              >
                <ChevronLeft size={16} /> Oldingi
              </button>
              {checked && choice === currentLesson.answer ? (
                <button
                  className="primary-button"
                  onClick={() => {
                    if (nextUnfinishedLesson !== undefined)
                      openLesson(active.course, nextUnfinishedLesson);
                    else {
                      setActive(null);
                      setToast(
                        "Barakalla! Kursni yakunladingiz. Yangi yo‘nalishni kashf eting.",
                      );
                    }
                  }}
                >
                  {nextUnfinishedLesson === undefined
                    ? "Kursni yakunlash"
                    : nextUnfinishedLesson < active.index
                      ? "Qolgan darsga o‘tish"
                      : "Keyingi dars"}
                  <ArrowRight size={17} />
                </button>
              ) : (
                <button
                  className="primary-button"
                  disabled={choice === null}
                  onClick={checkAnswer}
                >
                  Tekshirish <ArrowRight size={16} />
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
              <h2 id="settings-title">Sizning makoningiz</h2>
              <button
                className="icon-button"
                aria-label="Sozlamalarni yopish"
                onClick={() => setSettings(false)}
              >
                <X size={22} />
              </button>
            </div>
            <label className="name-label">
              Sizni qanday chaqiraylik?
              <input
                value={progress.name}
                maxLength={30}
                placeholder="Ismingiz"
                onChange={(e) =>
                  setProgress((p) => ({ ...p, name: e.target.value }))
                }
              />
            </label>
            <h3>Kunlik maqsadingiz</h3>
            <p className="muted">O‘zingizga qulay sur’atni tanlang.</p>
            <div className="goal-options">
              {[
                { n: 1, label: "Yengil" },
                { n: 3, label: "Muvozanatli" },
                { n: 5, label: "Jadal" },
              ].map(({ n, label }) => (
                <button
                  key={n}
                  aria-pressed={progress.goal === n}
                  className={progress.goal === n ? "selected" : ""}
                  onClick={() => setProgress((p) => ({ ...p, goal: n }))}
                >
                  <Target size={20} />
                  <strong>{n} mashq</strong>
                  <span>{label}</span>
                </button>
              ))}
            </div>
            <p className="storage-note">
              <Volume2 size={16} /> Natijalaringiz shu brauzerda saqlanadi.
              Hisob ochish talab qilinmaydi.
            </p>
            <button
              className="primary-button full-width"
              onClick={() => {
                setProgress((p) => ({
                  ...p,
                  name: p.name.trim() || "Do‘stim",
                }));
                setSettings(false);
                setToast("Sozlamalar saqlandi. Yangi marralar sari!");
              }}
            >
              Tayyor <Check size={17} />
            </button>
          </div>
        </div>
      )}
      {(toast || saveError) && (
        <div className="toast" role="status">
          {saveError
            ? "Brauzer xotirasiga saqlab bo‘lmadi. Natijalar faqat shu sessiyada qoladi."
            : toast}
          <button
            className="icon-button"
            aria-label="Xabarni yopish"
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
