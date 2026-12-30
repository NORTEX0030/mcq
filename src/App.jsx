import React, { useState, useEffect, useMemo } from "react";
import {
  Home,
  BookOpen,
  Newspaper,
  User,
  Sun,
  Moon,
  Bookmark,
  Flag,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Search,
  Database,
  Award,
  AlertTriangle,
  TrendingUp,
  RotateCcw,
  Shield,
  Target,
  Clock,
  Layers,
  X,
  Copy,
  Check,
  Sparkles,
  FileText,
  ArrowLeft,
} from "lucide-react";

const UPSC_EXAMS = [
  {
    id: "CSE",
    name: "Civil Services Examination (CSE)",
    short: "CSE",
    tag: "IAS • IPS • IFS • Group A/B",
    desc: "Recruitment for IAS, IPS, Indian Foreign Service, and other Group A/B civil services.",
  },
  {
    id: "IFoS",
    name: "Indian Forest Service (IFoS)",
    short: "IFoS",
    tag: "Shared CSE Prelims",
    desc: "Uses the CSE Prelims alongside a separate IFoS Main exam and interview.",
  },
  {
    id: "ESE",
    name: "Engineering Services (ESE / IES)",
    short: "ESE / IES",
    tag: "Technical Group A/B",
    desc: "Technical Group A/B posts across engineering disciplines.",
  },
  {
    id: "CMS",
    name: "Combined Medical Services (CMS)",
    short: "CMS",
    tag: "Medical Officer Cadres",
    desc: "Medical officer roles in central health, railways, and municipal services.",
  },
  {
    id: "IES_ISS",
    name: "Indian Economic / Statistical Service",
    short: "IES / ISS",
    tag: "Specialist Cadres",
    desc: "Specialist economics and statistics cadres.",
  },
  {
    id: "GEO",
    name: "Combined Geo-Scientist Exam",
    short: "Geo-Scientist",
    tag: "Earth Sciences",
    desc: "Geology, geophysics, chemistry, and hydrogeology roles.",
  },
  {
    id: "CAPF",
    name: "CAPF Assistant Commandants",
    short: "CAPF (AC)",
    tag: "BSF • CRPF • CISF • ITBP • SSB",
    desc: "Officer entry for central armed police forces.",
  },
  {
    id: "CDS",
    name: "Combined Defence Services (CDS)",
    short: "CDS",
    tag: "Twice a Year",
    desc: "Officer training entry for IMA, INA, AFA, and OTA.",
  },
  {
    id: "NDA",
    name: "NDA & Naval Academy (NDA & NA)",
    short: "NDA & NA",
    tag: "10+2 • Twice a Year",
    desc: "10+2 entry for armed forces academies.",
  },
];

const SUBJECTS = [
  "Ancient History",
  "Medieval History",
  "Modern History",
  "Art & Culture",
  "Geography",
  "Polity",
  "Economy",
  "Environment",
  "Science & Tech",
  "International Relations",
];

const YEARS = ["All", 2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013];

const SAMPLE_MCQS = [
  {
    id: 1,
    exam: "CSE",
    year: 2024,
    subject: "Polity",
    topic: "Fundamental Rights",
    question:
      "With reference to the Constitution of India, consider the following statements about Article 21:\n1. It is available to both citizens and non-citizens.\n2. It protects against both arbitrary executive action and arbitrary legislative action.\nWhich of the statements given above is/are correct?",
    options: {
      A: "1 only",
      B: "2 only",
      C: "Both 1 and 2",
      D: "Neither 1 nor 2",
    },
    correct_option: "C",
    explanations: {
      A: "False — Statement 2 is also correct following the Maneka Gandhi case (1978).",
      B: "False — Statement 1 is also correct; Article 21 applies to every 'person', not just citizens.",
      C: "True — Both statements are correct. Article 21 protects citizens and foreigners alike against arbitrary executive and legislative action.",
      D: "False — Both statements are constitutionally correct.",
    },
    overall_explanation:
      "Maneka Gandhi v. Union of India (1978) expanded Article 21 to include protection against arbitrary legislation via fair, just, and reasonable procedure.",
  },
  {
    id: 2,
    exam: "CSE",
    year: 2023,
    subject: "Economy",
    topic: "Monetary Policy",
    question:
      "When the Reserve Bank of India (RBI) raises the Repo Rate, what is the most likely immediate effect in the economy?",
    options: {
      A: "Borrowing becomes cheaper for commercial banks",
      B: "Liquidity in the banking system tends to increase",
      C: "Inflationary pressures are generally expected to moderate",
      D: "Currency supply automatically expands",
    },
    correct_option: "C",
    explanations: {
      A: "False — Higher repo rate makes short-term borrowing costlier for banks.",
      B: "False — Costlier credit tightens liquidity instead of expanding it.",
      C: "True — Higher rates moderate credit demand and typically cool inflationary pressure.",
      D: "False — Monetary tightening contracts money growth.",
    },
    overall_explanation:
      "The Repo Rate is the RBI's benchmark policy rate under the Liquidity Adjustment Facility (LAF).",
  },
  {
    id: 3,
    exam: "CDS",
    year: 2024,
    subject: "Modern History",
    topic: "Quit India Movement",
    question:
      "Which of the following movements was launched immediately after the failure of the Cripps Mission in 1942?",
    options: {
      A: "Non-Cooperation Movement",
      B: "Civil Disobedience Movement",
      C: "Quit India Movement",
      D: "Swadeshi Movement",
    },
    correct_option: "C",
    explanations: {
      A: "False — Launched in 1920 after the Rowlatt Act and Khilafat issue.",
      B: "False — Launched in 1930 with the Dandi March.",
      C: "True — Quit India (August Kranti) began in August 1942 following the Cripps Mission's failure.",
      D: "False — Launched in 1905 against the Partition of Bengal.",
    },
    overall_explanation:
      "The AICC passed the Quit India Resolution on August 8, 1942, in Bombay.",
  },
  {
    id: 4,
    exam: "CAPF",
    year: 2023,
    subject: "Geography",
    topic: "Indian Monsoon",
    question:
      "Which of the following phenomena is generally associated with a stronger-than-normal Indian Southwest Monsoon?",
    options: {
      A: "Strong El Niño event",
      B: "Positive Indian Ocean Dipole (IOD)",
      C: "Weak Mascarene High",
      D: "Negative Indian Ocean Dipole (IOD)",
    },
    correct_option: "B",
    explanations: {
      A: "False — El Niño typically suppresses Indian monsoon rainfall.",
      B: "True — A positive IOD warms the western Indian Ocean, driving stronger moisture-laden winds toward India.",
      C: "False — A strong Mascarene High strengthens cross-equatorial monsoon winds.",
      D: "False — A negative IOD shifts convection away from India.",
    },
    overall_explanation:
      "A positive IOD can partially offset the drying effect of an El Niño event.",
  },
  {
    id: 5,
    exam: "IFoS",
    year: 2024,
    subject: "Environment",
    topic: "Biodiversity Conservation",
    question:
      "Which of the following is an example of ex-situ conservation of biodiversity?",
    options: {
      A: "National Parks",
      B: "Wildlife Sanctuaries",
      C: "Seed Banks and Cryopreservation",
      D: "Biosphere Reserves",
    },
    correct_option: "C",
    explanations: {
      A: "False — National Parks are in-situ (natural habitat) conservation.",
      B: "False — Wildlife Sanctuaries are in-situ protected areas.",
      C: "True — Seed banks and cryopreservation store genetic material outside natural habitats.",
      D: "False — Biosphere Reserves are large in-situ landscapes.",
    },
    overall_explanation:
      "Ex-situ conservation preserves species outside their natural ecosystems, such as gene banks and botanical gardens.",
  },
  {
    id: 6,
    exam: "CSE",
    year: 2023,
    subject: "Science & Tech",
    topic: "Biotechnology",
    question:
      "In the CRISPR-Cas9 gene editing system, what is the primary role of the 'guide RNA' (gRNA)?",
    options: {
      A: "To cut both strands of DNA directly",
      B: "To direct the Cas9 enzyme to the specific target DNA sequence",
      C: "To repair the broken DNA strand via ligation",
      D: "To convert RNA back into complementary DNA",
    },
    correct_option: "B",
    explanations: {
      A: "False — Cas9 is the endonuclease enzyme that cuts DNA.",
      B: "True — gRNA matches the target DNA sequence to guide Cas9 accurately.",
      C: "False — Cellular mechanisms (NHEJ/HDR) perform the repair.",
      D: "False — That is reverse transcriptase.",
    },
    overall_explanation:
      "CRISPR-Cas9 pairs Cas9 (molecular scissors) with guide RNA (target locator).",
  },
];

const SQL_SCHEMA = `create table if not exists public.mcqs (
  id bigint generated always as identity primary key,
  exam text default 'CSE',
  year int,
  subject text not null,
  topic text,
  difficulty text default 'Medium',
  question text not null,
  options jsonb not null,
  correct_option text not null check (correct_option in ('A', 'B', 'C', 'D')),
  explanations jsonb not null,
  overall_explanation text,
  created_at timestamptz default now()
);

create index if not exists idx_mcqs_exam_year on public.mcqs (exam, year);
create index if not exists idx_mcqs_subject on public.mcqs (subject);
alter table public.mcqs enable row level security;

create policy "Allow public read access on mcqs"
  on public.mcqs for select using (true);`;

const getTheme = (dark) =>
  dark
    ? {
        bg: "#0b1120",
        surface: "#111827",
        card: "#162033",
        border: "#25324a",
        text: "#f1f5f9",
        muted: "#94a3b8",
        accent: "#3b82f6",
        accentSoft: "rgba(59, 130, 246, 0.14)",
        gold: "#f59e0b",
        goldSoft: "rgba(245, 158, 11, 0.14)",
        green: "#22c55e",
        greenSoft: "rgba(34, 197, 94, 0.12)",
        red: "#ef4444",
        redSoft: "rgba(239, 68, 68, 0.12)",
        navBg: "rgba(17, 24, 39, 0.94)",
      }
    : {
        bg: "#f4f6fb",
        surface: "#ffffff",
        card: "#ffffff",
        border: "#e2e8f0",
        text: "#0f172a",
        muted: "#64748b",
        accent: "#1d4ed8",
        accentSoft: "rgba(29, 78, 216, 0.08)",
        gold: "#d97706",
        goldSoft: "rgba(217, 119, 6, 0.10)",
        green: "#16a34a",
        greenSoft: "rgba(22, 163, 74, 0.10)",
        red: "#dc2626",
        redSoft: "rgba(220, 38, 38, 0.09)",
        navBg: "rgba(255, 255, 255, 0.95)",
      };

export default function App() {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem("upsc_theme");
    return saved ? saved === "dark" : true;
  });
  const t = getTheme(dark);

  useEffect(() => {
    localStorage.setItem("upsc_theme", dark ? "dark" : "light");
    document.body.style.backgroundColor = t.bg;
  }, [dark, t.bg]);

  const envUrl = import.meta.env?.VITE_SUPABASE_URL || "";
  const envKey = import.meta.env?.VITE_SUPABASE_ANON_KEY || "";
  const [dbUrl, setDbUrl] = useState(() => localStorage.getItem("upsc_sb_url") || envUrl);
  const [dbKey, setDbKey] = useState(() => localStorage.getItem("upsc_sb_key") || envKey);
  const [questions, setQuestions] = useState(SAMPLE_MCQS);
  const [dataSource, setDataSource] = useState("sample");
  const [showDbModal, setShowDbModal] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  // Navigation: 'home' | 'pyq' | 'ca' | 'profile' | 'quiz'
  const [tab, setTab] = useState("home");
  const [selectedExam, setSelectedExam] = useState("CSE");
  const [selectedYear, setSelectedYear] = useState("All");
  const [selectedSubject, setSelectedSubject] = useState("All");
  const [quizFilterLabel, setQuizFilterLabel] = useState("");
  const [quizList, setQuizList] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [quizMode, setQuizMode] = useState("practice"); // 'practice' | 'test'
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Persistent user data
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("upsc_history") || "{}");
    } catch {
      return {};
    }
  });
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("upsc_bookmarks_v2") || "[]");
    } catch {
      return [];
    }
  });
  const [reviewIds, setReviewIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("upsc_review_v2") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("upsc_history", JSON.stringify(history));
  }, [history]);
  useEffect(() => {
    localStorage.setItem("upsc_bookmarks_v2", JSON.stringify(bookmarks));
  }, [bookmarks]);
  useEffect(() => {
    localStorage.setItem("upsc_review_v2", JSON.stringify(reviewIds));
  }, [reviewIds]);

  const fetchSupabase = async (url, key) => {
    if (!url || !key) return;
    try {
      const clean = url.replace(/\/+$/, "");
      const res = await fetch(`${clean}/rest/v1/mcqs?select=*&order=id.asc&limit=500`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0) {
        setQuestions(rows);
        setDataSource("supabase");
      } else {
        setDataSource("supabase-empty");
        setQuestions(SAMPLE_MCQS);
      }
    } catch {
      setDataSource("sample");
      setQuestions(SAMPLE_MCQS);
    }
  };

  useEffect(() => {
    if (dbUrl && dbKey) fetchSupabase(dbUrl, dbKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Analytics
  const analytics = useMemo(() => {
    const entries = Object.values(history);
    const total = entries.length;
    const correct = entries.filter((e) => e.isCorrect).length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    const bySubject = {};
    SUBJECTS.forEach((s) => {
      bySubject[s] = { attempted: 0, correct: 0 };
    });
    entries.forEach((e) => {
      const subj = e.subject || "Polity";
      if (!bySubject[subj]) bySubject[subj] = { attempted: 0, correct: 0 };
      bySubject[subj].attempted += 1;
      if (e.isCorrect) bySubject[subj].correct += 1;
    });

    const subjectStats = Object.entries(bySubject)
      .map(([name, val]) => ({
        name,
        attempted: val.attempted,
        correct: val.correct,
        accuracy: val.attempted > 0 ? Math.round((val.correct / val.attempted) * 100) : null,
      }))
      .sort((a, b) => (a.accuracy ?? 101) - (b.accuracy ?? 101));

    const weakAreas = subjectStats.filter((s) => s.attempted > 0 && s.accuracy < 60);
    const strongAreas = subjectStats.filter((s) => s.attempted > 0 && s.accuracy >= 80);

    return { total, correct, accuracy, subjectStats, weakAreas, strongAreas };
  }, [history]);

  const startQuiz = (list, label) => {
    setQuizList(list);
    setQuizFilterLabel(label);
    setCurrentIdx(0);
    setTestSubmitted(false);
    setTab("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openFilteredPyqQuiz = (subject) => {
    const filtered = questions.filter((q) => {
      const examMatch = !q.exam || selectedExam === "All" || q.exam === selectedExam;
      const yearMatch = selectedYear === "All" || q.year === Number(selectedYear);
      const subjMatch = subject === "All" || q.subject === subject;
      return examMatch && yearMatch && subjMatch;
    });
    const list = filtered.length > 0 ? filtered : questions.filter((q) => subject === "All" || q.subject === subject);
    const label = `${selectedExam} • ${selectedYear === "All" ? "All Years" : selectedYear} • ${subject}`;
    startQuiz(list, label);
  };

  const handleSelectOption = (q, letter) => {
    if (quizMode === "practice" && history[q.id]?.selected) return;
    if (quizMode === "test" && testSubmitted) return;
    const isCorrect = letter === q.correct_option;
    setHistory((prev) => ({
      ...prev,
      [q.id]: {
        selected: letter,
        isCorrect,
        subject: q.subject,
        exam: q.exam || "CSE",
        year: q.year || null,
        ts: Date.now(),
      },
    }));
  };

  const toggleBookmark = (q) => {
    setBookmarks((prev) =>
      prev.some((b) => b.id === q.id)
        ? prev.filter((b) => b.id !== q.id)
        : [q, ...prev]
    );
  };

  const toggleReview = (id) => {
    setReviewIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const cardStyle = {
    backgroundColor: t.card,
    border: `1px solid ${t.border}`,
    borderRadius: "16px",
    padding: "18px",
    boxShadow: dark ? "none" : "0 2px 10px rgba(15, 23, 42, 0.04)",
  };

  const currentQ = quizList[currentIdx];
  const reveal =
    currentQ &&
    ((quizMode === "practice" && !!history[currentQ.id]?.selected) ||
      (quizMode === "test" && testSubmitted));

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: t.bg,
        color: t.text,
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Inter, sans-serif",
        paddingBottom: "88px",
        transition: "background-color 0.2s ease, color 0.2s ease",
      }}
    >
      {/* Top App Bar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          backgroundColor: t.navBg,
          backdropFilter: "blur(12px)",
          borderBottom: `1px solid ${t.border}`,
          padding: "12px 16px",
        }}
      >
        <div
          style={{
            maxWidth: "1040px",
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <div
            onClick={() => setTab("home")}
            style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                background: "linear-gradient(135deg, #1d4ed8, #3b82f6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontWeight: 800,
                fontSize: "15px",
              }}
            >
              U
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "15px", letterSpacing: "-0.02em" }}>
                UPSC Command Center
              </div>
              <div style={{ fontSize: "11px", color: t.muted }}>
                {dataSource === "supabase"
                  ? `Supabase Live • ${questions.length} MCQs`
                  : "Prelims • PYQs • CA 2027"}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              onClick={() => setShowDbModal(true)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "7px 11px",
                borderRadius: "10px",
                border: `1px solid ${t.border}`,
                backgroundColor: t.surface,
                color: t.text,
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <Database size={14} color={dataSource === "supabase" ? t.green : t.accent} />
              <span className="hide-xs">{dataSource === "supabase" ? "Live DB" : "DB"}</span>
            </button>

            <button
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle Light/Dark Mode"
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                border: `1px solid ${t.border}`,
                backgroundColor: t.surface,
                color: t.text,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
              title={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {dark ? <Sun size={18} color="#f59e0b" /> : <Moon size={18} color="#1d4ed8" />}
            </button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: "1040px", margin: "0 auto", padding: "20px 16px" }}>
        {/* ================= HOME DASHBOARD ================= */}
        {tab === "home" && (
          <div style={{ display: "grid", gap: "20px" }}>
            {/* Hero Banner */}
            <div
              style={{
                ...cardStyle,
                background: dark
                  ? "linear-gradient(135deg, #172554 0%, #0f172a 100%)"
                  : "linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 100%)",
                color: "#ffffff",
                border: "none",
                padding: "26px 22px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", opacity: 0.9, marginBottom: "8px", fontWeight: 600 }}>
                <Sparkles size={14} /> UPSC ALL-EXAM PRELIMS ARCHIVE
              </div>
              <h1 style={{ fontSize: "clamp(22px, 4vw, 30px)", fontWeight: 800, marginBottom: "8px", lineHeight: 1.2 }}>
                Master Every UPSC Exam with Precision
              </h1>
              <p style={{ fontSize: "14px", opacity: 0.88, maxWidth: "600px", lineHeight: 1.55, marginBottom: "18px" }}>
                Curated PYQs across CSE, IFoS, ESE, CMS, IES/ISS, Geo-Scientist, CAPF, CDS & NDA — complete with option-by-option True/False explanations and automatic weak-area tracking.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                <button
                  onClick={() => setTab("pyq")}
                  style={{
                    padding: "10px 18px",
                    borderRadius: "10px",
                    border: "none",
                    backgroundColor: "#ffffff",
                    color: "#1e3a8a",
                    fontWeight: 700,
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  Explore PYQs →
                </button>
                <button
                  onClick={() => setTab("ca")}
                  style={{
                    padding: "10px 18px",
                    borderRadius: "10px",
                    border: "1px solid rgba(255,255,255,0.35)",
                    backgroundColor: "rgba(255,255,255,0.12)",
                    color: "#ffffff",
                    fontWeight: 600,
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  Current Affairs 2027
                </button>
              </div>
            </div>

            {/* Key Stats Strip */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: "12px",
              }}
            >
              {[
                { label: "Total Solved", val: analytics.total, icon: Target, color: t.accent },
                { label: "Accuracy", val: `${analytics.accuracy}%`, icon: TrendingUp, color: t.green },
                { label: "For Review", val: reviewIds.length, icon: Flag, color: t.gold },
                { label: "Bookmarked", val: bookmarks.length, icon: Bookmark, color: "#8b5cf6" },
              ].map((stat) => (
                <div key={stat.label} style={{ ...cardStyle, padding: "16px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                    <span style={{ fontSize: "12px", color: t.muted, fontWeight: 600 }}>{stat.label}</span>
                    <stat.icon size={16} color={stat.color} />
                  </div>
                  <div style={{ fontSize: "24px", fontWeight: 800 }}>{stat.val}</div>
                </div>
              ))}
            </div>

            {/* Quick Action Cards (Weak Areas + Review Queue) */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: "12px",
              }}
            >
              <div style={cardStyle}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, marginBottom: "10px" }}>
                  <AlertTriangle size={17} color={t.red} /> Priority Weak Areas
                </div>
                {analytics.weakAreas.length === 0 ? (
                  <p style={{ fontSize: "13px", color: t.muted, lineHeight: 1.5 }}>
                    Solve more MCQs to unlock automatic weak-area diagnostics (subjects below 60% accuracy appear here).
                  </p>
                ) : (
                  <div style={{ display: "grid", gap: "8px" }}>
                    {analytics.weakAreas.slice(0, 3).map((w) => (
                      <div
                        key={w.name}
                        onClick={() => openFilteredPyqQuiz(w.name)}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "8px 12px",
                          borderRadius: "10px",
                          backgroundColor: t.redSoft,
                          cursor: "pointer",
                          fontSize: "13px",
                        }}
                      >
                        <span style={{ fontWeight: 600 }}>{w.name}</span>
                        <span style={{ color: t.red, fontWeight: 700 }}>{w.accuracy}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={cardStyle}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, marginBottom: "10px" }}>
                  <Flag size={17} color={t.gold} /> Final Check / Review Queue
                </div>
                <p style={{ fontSize: "13px", color: t.muted, lineHeight: 1.5, marginBottom: "12px" }}>
                  {reviewIds.length === 0
                    ? "Flag any tricky question during practice to revisit it together during final revision."
                    : `You have ${reviewIds.length} question(s) marked for focused final checking.`}
                </p>
                {reviewIds.length > 0 && (
                  <button
                    onClick={() =>
                      startQuiz(
                        questions.filter((q) => reviewIds.includes(q.id)),
                        "Final Check • Marked for Review"
                      )
                    }
                    style={{
                      padding: "8px 14px",
                      borderRadius: "9px",
                      border: "none",
                      backgroundColor: t.gold,
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    Revise Flagged Questions
                  </button>
                )}
              </div>
            </div>

            {/* Exams Grid Preview */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <h2 style={{ fontSize: "17px", fontWeight: 800 }}>UPSC Exams Covered</h2>
                <button
                  onClick={() => setTab("pyq")}
                  style={{ background: "none", border: "none", color: t.accent, fontWeight: 700, fontSize: "13px", cursor: "pointer" }}
                >
                  View all →
                </button>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
                  gap: "12px",
                }}
              >
                {UPSC_EXAMS.map((ex) => (
                  <div
                    key={ex.id}
                    onClick={() => {
                      setSelectedExam(ex.id);
                      setTab("pyq");
                    }}
                    style={{
                      ...cardStyle,
                      padding: "14px 16px",
                      cursor: "pointer",
                      transition: "transform 0.15s ease",
                    }}
                  >
                    <div style={{ fontSize: "11px", fontWeight: 700, color: t.accent, marginBottom: "4px" }}>
                      {ex.tag}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "4px" }}>
                      {ex.name}
                    </div>
                    <div style={{ fontSize: "12px", color: t.muted, lineHeight: 1.4 }}>
                      {ex.desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= PYQ SECTION ================= */}
        {tab === "pyq" && (
          <div style={{ display: "grid", gap: "18px" }}>
            <div>
              <h1 style={{ fontSize: "22px", fontWeight: 800, marginBottom: "4px" }}>
                Previous Year Questions (PYQ)
              </h1>
              <p style={{ fontSize: "13px", color: t.muted }}>
                Select an exam, pick a year, and launch any subject.
              </p>
            </div>

            {/* Exam Selector */}
            <div style={{ ...cardStyle, padding: "14px" }}>
              <div style={{ fontSize: "11px", fontWeight: 700, color: t.muted, textTransform: "uppercase", marginBottom: "8px", letterSpacing: "0.05em" }}>
                1. Choose UPSC Exam
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {UPSC_EXAMS.map((ex) => {
                  const active = selectedExam === ex.id;
                  return (
                    <button
                      key={ex.id}
                      onClick={() => setSelectedExam(ex.id)}
                      style={{
                        padding: "7px 13px",
                        borderRadius: "999px",
                        border: `1px solid ${active ? t.accent : t.border}`,
                        backgroundColor: active ? t.accent : t.surface,
                        color: active ? "#fff" : t.text,
                        fontSize: "12px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {ex.short}
                    </button>
                  );
                })}
              </div>
              <div style={{ fontSize: "12px", color: t.muted, marginTop: "8px" }}>
                {UPSC_EXAMS.find((e) => e.id === selectedExam)?.desc}
              </div>
            </div>

            {/* Year Selector ABOVE subjects */}
            <div style={{ ...cardStyle, padding: "14px" }}>
              <div style={{ fontSize: "11px", fontWeight: 700, color: t.muted, textTransform: "uppercase", marginBottom: "8px", letterSpacing: "0.05em" }}>
                2. Select Year
              </div>
              <div style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "4px" }}>
                {YEARS.map((y) => {
                  const active = selectedYear === y;
                  return (
                    <button
                      key={y}
                      onClick={() => setSelectedYear(y)}
                      style={{
                        flexShrink: 0,
                        padding: "7px 14px",
                        borderRadius: "9px",
                        border: `1px solid ${active ? t.gold : t.border}`,
                        backgroundColor: active ? t.goldSoft : t.surface,
                        color: active ? t.gold : t.text,
                        fontSize: "13px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {y}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subjects Grid */}
            <div>
              <div style={{ fontSize: "11px", fontWeight: 700, color: t.muted, textTransform: "uppercase", marginBottom: "10px", letterSpacing: "0.05em" }}>
                3. Select Subject ({selectedExam} • {selectedYear === "All" ? "All Years" : selectedYear})
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                  gap: "12px",
                }}
              >
                <div
                  onClick={() => openFilteredPyqQuiz("All")}
                  style={{
                    ...cardStyle,
                    cursor: "pointer",
                    borderColor: t.accent,
                    backgroundColor: t.accentSoft,
                  }}
                >
                  <div style={{ fontSize: "11px", fontWeight: 700, color: t.accent, marginBottom: "4px" }}>
                    FULL MIX
                  </div>
                  <div style={{ fontWeight: 800, fontSize: "15px" }}>All 10 Subjects</div>
                  <div style={{ fontSize: "12px", color: t.muted, marginTop: "4px" }}>
                    Practice combined set →
                  </div>
                </div>

                {SUBJECTS.map((subj) => {
                  const st = analytics.subjectStats.find((s) => s.name === subj);
                  return (
                    <div
                      key={subj}
                      onClick={() => openFilteredPyqQuiz(subj)}
                      style={{ ...cardStyle, cursor: "pointer" }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                        <span style={{ fontSize: "11px", fontWeight: 700, color: t.gold }}>
                          {selectedYear === "All" ? "ALL YEARS" : selectedYear}
                        </span>
                        {st?.accuracy !== null && (
                          <span
                            style={{
                              fontSize: "11px",
                              fontWeight: 700,
                              color: st.accuracy >= 80 ? t.green : st.accuracy >= 60 ? t.gold : t.red,
                            }}
                          >
                            {st.accuracy}% acc
                          </span>
                        )}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: "14px" }}>{subj}</div>
                      <div style={{ fontSize: "11.5px", color: t.muted, marginTop: "4px" }}>
                        {st?.attempted || 0} attempted
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ================= CURRENT AFFAIRS 2027 ================= */}
        {tab === "ca" && (
          <div style={{ display: "grid", gap: "18px" }}>
            <div style={cardStyle}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "4px 10px", borderRadius: "999px", backgroundColor: t.goldSoft, color: t.gold, fontSize: "11px", fontWeight: 800, marginBottom: "10px" }}>
                <Clock size={12} /> UPSC 2027 EDITION
              </div>
              <h1 style={{ fontSize: "22px", fontWeight: 800, marginBottom: "6px" }}>
                Current Affairs Section 2027
              </h1>
              <p style={{ fontSize: "13px", color: t.muted, lineHeight: 1.55 }}>
                Subject-wise Current Affairs MCQs compiled from PDFs will appear here with statement-by-statement explanations. Until you share the PDFs, each module is marked <strong>Coming Soon</strong>.
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                gap: "12px",
              }}
            >
              {SUBJECTS.map((subj) => (
                <div
                  key={subj}
                  style={{
                    ...cardStyle,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "12px",
                    opacity: 0.92,
                  }}
                >
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                      <FileText size={18} color={t.accent} />
                      <span
                        style={{
                          fontSize: "10.5px",
                          fontWeight: 800,
                          padding: "3px 8px",
                          borderRadius: "999px",
                          backgroundColor: t.goldSoft,
                          color: t.gold,
                        }}
                      >
                        COMING SOON
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: "15px" }}>{subj}</div>
                    <div style={{ fontSize: "12px", color: t.muted, marginTop: "4px" }}>
                      PDF-based CA 2027 MCQ bank
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= QUIZ / PRACTICE VIEW ================= */}
        {tab === "quiz" && (
          <div style={{ display: "grid", gap: "14px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
              <button
                onClick={() => setTab("pyq")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "7px 12px",
                  borderRadius: "9px",
                  border: `1px solid ${t.border}`,
                  backgroundColor: t.surface,
                  color: t.text,
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                <ArrowLeft size={14} /> Back to PYQ
              </button>

              <div style={{ fontSize: "12px", color: t.muted, fontWeight: 600 }}>
                {quizFilterLabel}
              </div>

              <div style={{ display: "flex", gap: "6px" }}>
                {["practice", "test"].map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      setQuizMode(m);
                      setTestSubmitted(false);
                    }}
                    style={{
                      padding: "6px 11px",
                      borderRadius: "8px",
                      border: `1px solid ${quizMode === m ? t.accent : t.border}`,
                      backgroundColor: quizMode === m ? t.accent : t.surface,
                      color: quizMode === m ? "#fff" : t.text,
                      fontSize: "11.5px",
                      fontWeight: 700,
                      cursor: "pointer",
                      textTransform: "capitalize",
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {!currentQ ? (
              <div style={{ ...cardStyle, textAlign: "center", color: t.muted }}>
                No questions found for this selection.
              </div>
            ) : (
              <div style={cardStyle}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", fontSize: "12px" }}>
                    <span style={{ color: t.accent, fontWeight: 800 }}>
                      Q {currentIdx + 1} / {quizList.length}
                    </span>
                    <span style={{ padding: "2px 8px", borderRadius: "6px", backgroundColor: t.accentSoft, color: t.accent, fontWeight: 700 }}>
                      {currentQ.subject}
                    </span>
                    {currentQ.year && (
                      <span style={{ padding: "2px 8px", borderRadius: "6px", backgroundColor: t.goldSoft, color: t.gold, fontWeight: 700 }}>
                        {currentQ.exam || "CSE"} {currentQ.year}
                      </span>
                    )}
                  </div>

                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      onClick={() => toggleReview(currentQ.id)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                        padding: "6px 10px",
                        borderRadius: "8px",
                        border: `1px solid ${reviewIds.includes(currentQ.id) ? t.gold : t.border}`,
                        backgroundColor: reviewIds.includes(currentQ.id) ? t.goldSoft : t.surface,
                        color: reviewIds.includes(currentQ.id) ? t.gold : t.text,
                        fontSize: "12px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      <Flag size={13} fill={reviewIds.includes(currentQ.id) ? t.gold : "none"} />
                      {reviewIds.includes(currentQ.id) ? "In Review" : "Review"}
                    </button>

                    <button
                      onClick={() => toggleBookmark(currentQ)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                        padding: "6px 10px",
                        borderRadius: "8px",
                        border: `1px solid ${bookmarks.some((b) => b.id === currentQ.id) ? "#8b5cf6" : t.border}`,
                        backgroundColor: bookmarks.some((b) => b.id === currentQ.id) ? "rgba(139,92,246,0.14)" : t.surface,
                        color: bookmarks.some((b) => b.id === currentQ.id) ? "#8b5cf6" : t.text,
                        fontSize: "12px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      <Bookmark size={13} fill={bookmarks.some((b) => b.id === currentQ.id) ? "#8b5cf6" : "none"} />
                      {bookmarks.some((b) => b.id === currentQ.id) ? "Saved" : "Bookmark"}
                    </button>
                  </div>
                </div>

                <div style={{ fontSize: "16px", lineHeight: 1.65, whiteSpace: "pre-line", marginBottom: "18px", fontWeight: 500 }}>
                  {currentQ.question}
                </div>

                <div style={{ display: "grid", gap: "10px" }}>
                  {["A", "B", "C", "D"].map((letter) => {
                    const picked = history[currentQ.id]?.selected === letter;
                    const isCorrect = currentQ.correct_option === letter;
                    let border = t.border;
                    let bg = t.surface;
                    if (reveal) {
                      if (isCorrect) {
                        border = t.green;
                        bg = t.greenSoft;
                      } else if (picked && !isCorrect) {
                        border = t.red;
                        bg = t.redSoft;
                      }
                    } else if (picked) {
                      border = t.accent;
                      bg = t.accentSoft;
                    }

                    return (
                      <div
                        key={letter}
                        onClick={() => handleSelectOption(currentQ, letter)}
                        style={{
                          border: `1.5px solid ${border}`,
                          backgroundColor: bg,
                          borderRadius: "12px",
                          padding: "13px 15px",
                          cursor: "pointer",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
                          <div style={{ display: "flex", gap: "10px" }}>
                            <span style={{ fontWeight: 800, color: t.accent, minWidth: "18px" }}>{letter}.</span>
                            <span style={{ fontSize: "14px", lineHeight: 1.5 }}>{currentQ.options?.[letter]}</span>
                          </div>
                          {reveal && isCorrect && <CheckCircle2 size={18} color={t.green} />}
                          {reveal && picked && !isCorrect && <XCircle size={18} color={t.red} />}
                        </div>

                        {reveal && currentQ.explanations?.[letter] && (
                          <div
                            style={{
                              marginTop: "8px",
                              paddingTop: "8px",
                              borderTop: `1px dashed ${t.border}`,
                              fontSize: "12.5px",
                              color: isCorrect ? t.green : t.muted,
                              lineHeight: 1.5,
                            }}
                          >
                            {currentQ.explanations[letter]}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {reveal && currentQ.overall_explanation && (
                  <div
                    style={{
                      marginTop: "16px",
                      padding: "14px",
                      borderRadius: "12px",
                      backgroundColor: t.accentSoft,
                      border: `1px solid ${t.accent}`,
                      fontSize: "13px",
                      lineHeight: 1.6,
                    }}
                  >
                    <div style={{ fontWeight: 800, color: t.accent, marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                      <Award size={15} /> Key Takeaway
                    </div>
                    {currentQ.overall_explanation}
                  </div>
                )}

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "20px", paddingTop: "14px", borderTop: `1px solid ${t.border}` }}>
                  <button
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      padding: "8px 14px",
                      borderRadius: "9px",
                      border: `1px solid ${t.border}`,
                      backgroundColor: t.surface,
                      color: t.text,
                      opacity: currentIdx === 0 ? 0.45 : 1,
                      cursor: "pointer",
                      fontWeight: 700,
                      fontSize: "13px",
                    }}
                  >
                    <ChevronLeft size={15} /> Prev
                  </button>

                  {quizMode === "test" && !testSubmitted && (
                    <button
                      onClick={() => setTestSubmitted(true)}
                      style={{
                        padding: "8px 16px",
                        borderRadius: "9px",
                        border: "none",
                        backgroundColor: t.accent,
                        color: "#fff",
                        fontWeight: 700,
                        fontSize: "13px",
                        cursor: "pointer",
                      }}
                    >
                      Submit & Check
                    </button>
                  )}

                  <button
                    disabled={currentIdx >= quizList.length - 1}
                    onClick={() => setCurrentIdx((i) => Math.min(quizList.length - 1, i + 1))}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      padding: "8px 14px",
                      borderRadius: "9px",
                      border: `1px solid ${t.border}`,
                      backgroundColor: t.surface,
                      color: t.text,
                      opacity: currentIdx >= quizList.length - 1 ? 0.45 : 1,
                      cursor: "pointer",
                      fontWeight: 700,
                      fontSize: "13px",
                    }}
                  >
                    Next <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= PROFILE & ANALYTICS ================= */}
        {tab === "profile" && (
          <div style={{ display: "grid", gap: "18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
              <div>
                <h1 style={{ fontSize: "22px", fontWeight: 800 }}>Performance Profile</h1>
                <p style={{ fontSize: "13px", color: t.muted }}>
                  Accuracy diagnostics, weak areas, final review queue & permanent bookmarks.
                </p>
              </div>
              <button
                onClick={() => {
                  if (window.confirm("Reset all saved MCQ attempt history?")) {
                    setHistory({});
                  }
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "7px 12px",
                  borderRadius: "9px",
                  border: `1px solid ${t.border}`,
                  backgroundColor: t.surface,
                  color: t.text,
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <RotateCcw size={13} /> Reset Stats
              </button>
            </div>

            {/* Subject Accuracy Bars */}
            <div style={cardStyle}>
              <h2 style={{ fontSize: "15px", fontWeight: 800, marginBottom: "14px" }}>
                Subject-Wise Accuracy & Focus Areas
              </h2>
              <div style={{ display: "grid", gap: "12px" }}>
                {analytics.subjectStats.map((s) => {
                  const barColor =
                    s.accuracy === null
                      ? t.border
                      : s.accuracy >= 80
                      ? t.green
                      : s.accuracy >= 60
                      ? t.gold
                      : t.red;
                  return (
                    <div key={s.name}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                        <span style={{ fontWeight: 600 }}>{s.name}</span>
                        <span style={{ color: t.muted, fontWeight: 600 }}>
                          {s.accuracy === null ? "Not attempted" : `${s.accuracy}% (${s.correct}/${s.attempted})`}
                        </span>
                      </div>
                      <div style={{ height: "8px", borderRadius: "999px", backgroundColor: t.bg, overflow: "hidden" }}>
                        <div
                          style={{
                            width: `${s.accuracy ?? 0}%`,
                            height: "100%",
                            backgroundColor: barColor,
                            borderRadius: "999px",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Permanent Bookmarks */}
            <div style={cardStyle}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <h2 style={{ fontSize: "15px", fontWeight: 800, display: "flex", alignItems: "center", gap: "7px" }}>
                  <Bookmark size={16} color="#8b5cf6" /> Permanent Bookmarks ({bookmarks.length})
                </h2>
                {bookmarks.length > 0 && (
                  <button
                    onClick={() => startQuiz(bookmarks, "Permanent Bookmarks")}
                    style={{
                      padding: "6px 12px",
                      borderRadius: "8px",
                      border: "none",
                      backgroundColor: "#8b5cf6",
                      color: "#fff",
                      fontSize: "12px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Practice All
                  </button>
                )}
              </div>
              {bookmarks.length === 0 ? (
                <p style={{ fontSize: "13px", color: t.muted }}>
                  No bookmarked questions yet. Tap "Bookmark" on any question to save it here permanently until removed.
                </p>
              ) : (
                <div style={{ display: "grid", gap: "10px" }}>
                  {bookmarks.map((b) => (
                    <div
                      key={b.id}
                      style={{
                        padding: "12px",
                        borderRadius: "10px",
                        border: `1px solid ${t.border}`,
                        backgroundColor: t.surface,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: "12px",
                      }}
                    >
                      <div style={{ fontSize: "13px", lineHeight: 1.5, flex: 1 }}>
                        <div style={{ fontSize: "11px", fontWeight: 700, color: t.accent, marginBottom: "3px" }}>
                          {b.subject} {b.year ? `• ${b.exam || "CSE"} ${b.year}` : ""}
                        </div>
                        {b.question.slice(0, 140)}{b.question.length > 140 ? "..." : ""}
                      </div>
                      <button
                        onClick={() => toggleBookmark(b)}
                        style={{
                          padding: "5px 9px",
                          borderRadius: "7px",
                          border: `1px solid ${t.border}`,
                          background: "transparent",
                          color: t.red,
                          fontSize: "11px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation Bar (iOS / Android / PC Friendly) */}
      <nav
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 40,
          backgroundColor: t.navBg,
          backdropFilter: "blur(14px)",
          borderTop: `1px solid ${t.border}`,
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
        }}
      >
        <div
          style={{
            maxWidth: "600px",
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            padding: "8px 6px",
          }}
        >
          {[
            { id: "home", label: "Home", icon: Home },
            { id: "pyq", label: "PYQ", icon: BookOpen },
            { id: "ca", label: "CA 2027", icon: Newspaper },
            { id: "profile", label: "Profile", icon: User },
          ].map((item) => {
            const active = tab === item.id || (tab === "quiz" && item.id === "pyq");
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                style={{
                  background: "none",
                  border: "none",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "3px",
                  color: active ? t.accent : t.muted,
                  fontWeight: active ? 800 : 600,
                  fontSize: "11px",
                  cursor: "pointer",
                  padding: "4px 0",
                }}
              >
                <item.icon size={20} strokeWidth={active ? 2.4 : 1.9} />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Supabase Settings Modal */}
      {showDbModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            zIndex: 60,
          }}
        >
          <div style={{ ...cardStyle, width: "100%", maxWidth: "520px", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
              <div style={{ fontWeight: 800, fontSize: "16px" }}>Supabase Database Connection</div>
              <button
                onClick={() => setShowDbModal(false)}
                style={{ background: "none", border: "none", color: t.text, cursor: "pointer" }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ display: "grid", gap: "10px", marginBottom: "16px" }}>
              <input
                placeholder="Supabase Project URL"
                value={dbUrl}
                onChange={(e) => setDbUrl(e.target.value)}
                style={{
                  padding: "10px 12px",
                  borderRadius: "9px",
                  border: `1px solid ${t.border}`,
                  backgroundColor: t.bg,
                  color: t.text,
                  fontSize: "13px",
                }}
              />
              <input
                placeholder="Publishable / Anon Key"
                value={dbKey}
                onChange={(e) => setDbKey(e.target.value)}
                style={{
                  padding: "10px 12px",
                  borderRadius: "9px",
                  border: `1px solid ${t.border}`,
                  backgroundColor: t.bg,
                  color: t.text,
                  fontSize: "13px",
                }}
              />
              <button
                onClick={() => {
                  localStorage.setItem("upsc_sb_url", dbUrl.trim());
                  localStorage.setItem("upsc_sb_key", dbKey.trim());
                  fetchSupabase(dbUrl.trim(), dbKey.trim());
                  setShowDbModal(false);
                }}
                style={{
                  padding: "10px",
                  borderRadius: "9px",
                  border: "none",
                  backgroundColor: t.accent,
                  color: "#fff",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Save & Sync Database
              </button>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
              <span style={{ fontSize: "12px", color: t.muted, fontWeight: 700 }}>SQL Schema (includes exam & year columns)</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(SQL_SCHEMA);
                  setCopiedSql(true);
                  setTimeout(() => setCopiedSql(false), 1800);
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "4px 9px",
                  borderRadius: "7px",
                  border: `1px solid ${t.border}`,
                  backgroundColor: t.surface,
                  color: t.text,
                  fontSize: "11px",
                  cursor: "pointer",
                }}
              >
                {copiedSql ? <Check size={12} color={t.green} /> : <Copy size={12} />}
                {copiedSql ? "Copied" : "Copy"}
              </button>
            </div>
            <pre
              style={{
                backgroundColor: t.bg,
                border: `1px solid ${t.border}`,
                borderRadius: "9px",
                padding: "10px",
                fontSize: "11px",
                overflowX: "auto",
                color: t.accent,
              }}
            >
              {SQL_SCHEMA}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}