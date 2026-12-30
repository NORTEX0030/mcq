import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  Target,
  FileCheck,
  BookOpen,
  ChevronRight,
  Clock,
  Award,
  Layers,
  Flag,
  ChevronLeft,
  RotateCcw,
  ShieldCheck,
  Play,
  BarChart3,
  FileText,
  X,
} from "lucide-react";
import { SUBJECTS, YEARS } from "../data";
import { DASHBOARD_SUBJECTS } from "./DashboardView";

const GS_CATEGORIES = [
  "Topic-wise",
  "Subject-wise",
  "Mixed Practice",
  "Difficulty-wise",
  "Daily Challenge",
];

const CSAT_CATEGORIES = [
  "Reading Comprehension",
  "Logical Reasoning",
  "Analytical Ability",
  "Basic Numeracy",
  "Data Interpretation",
  "Decision Making & Problem Solving",
];

const DIFFICULTIES = ["All", "Easy", "Moderate", "Difficult"];

const MOCK_CONFIGS = {
  GS: {
    "Full-Length": [
      { id: "gs-fl-1", title: "UPSC Prelims Full Test — 01", paper: "GS", questions: 100, marks: 200, durationMin: 120, pos: 2, neg: 2 / 3 },
      { id: "gs-fl-2", title: "UPSC Prelims Full Test — 02", paper: "GS", questions: 100, marks: 200, durationMin: 120, pos: 2, neg: 2 / 3 },
      { id: "gs-fl-3", title: "UPSC Prelims Full Test — 03", paper: "GS", questions: 100, marks: 200, durationMin: 120, pos: 2, neg: 2 / 3 },
    ],
    Sectional: [
      { id: "gs-sec-env", title: "Environment & Ecology Sectional", paper: "GS", subject: "Environment & Ecology", questions: 25, marks: 50, durationMin: 30, pos: 2, neg: 2 / 3 },
      { id: "gs-sec-pol", title: "Polity & Governance Sectional", paper: "GS", subject: "Polity & Governance", questions: 30, marks: 60, durationMin: 40, pos: 2, neg: 2 / 3 },
      { id: "gs-sec-eco", title: "Economy Sectional", paper: "GS", subject: "Economy", questions: 25, marks: 50, durationMin: 35, pos: 2, neg: 2 / 3 },
    ],
    "Subject-wise": [
      { id: "gs-sub-his", title: "History & Culture Subject Test", paper: "GS", subject: "History & Culture", questions: 30, marks: 60, durationMin: 40, pos: 2, neg: 2 / 3 },
      { id: "gs-sub-geo", title: "Geography Subject Test", paper: "GS", subject: "Geography", questions: 25, marks: 50, durationMin: 35, pos: 2, neg: 2 / 3 },
      { id: "gs-sub-sci", title: "Science & Tech Subject Test", paper: "GS", subject: "Science & Technology", questions: 25, marks: 50, durationMin: 35, pos: 2, neg: 2 / 3 },
    ],
  },
  CSAT: {
    "Full-Length": [
      { id: "csat-fl-1", title: "CSAT Full-Length Mock — 01", paper: "CSAT", questions: 80, marks: 200, durationMin: 120, pos: 2.5, neg: 2.5 / 3 },
      { id: "csat-fl-2", title: "CSAT Full-Length Mock — 02", paper: "CSAT", questions: 80, marks: 200, durationMin: 120, pos: 2.5, neg: 2.5 / 3 },
    ],
    Sectional: [
      { id: "csat-sec-lr", title: "CSAT Logical Reasoning Sectional", paper: "CSAT", category: "Logical Reasoning", questions: 20, marks: 50, durationMin: 30, pos: 2.5, neg: 2.5 / 3 },
      { id: "csat-sec-num", title: "CSAT Basic Numeracy Sectional", paper: "CSAT", category: "Basic Numeracy", questions: 25, marks: 62.5, durationMin: 40, pos: 2.5, neg: 2.5 / 3 },
    ],
    "Subject-wise": [
      { id: "csat-sub-rc", title: "CSAT Reading Comprehension Test", paper: "CSAT", category: "Reading Comprehension", questions: 25, marks: 62.5, durationMin: 40, pos: 2.5, neg: 2.5 / 3 },
      { id: "csat-sub-di", title: "CSAT Data Interpretation Test", paper: "CSAT", category: "Data Interpretation", questions: 20, marks: 50, durationMin: 35, pos: 2.5, neg: 2.5 / 3 },
    ],
  },
};

const ACTIVE_EXAM_KEY = "upsc_active_mock_exam_v1";

// Shared subject matcher so "Polity & Governance" matches "Indian Polity",
// "History & Culture" matches Ancient/Medieval/Modern/Art & Culture, etc.
function matchesSubject(qSubject, targetName) {
  if (!qSubject || !targetName) return false;
  const qNorm = String(qSubject).trim().toLowerCase();
  const tNorm = String(targetName).trim().toLowerCase();
  if (qNorm === tNorm) return true;
  const cfg = DASHBOARD_SUBJECTS.find(
    (s) =>
      s.name.trim().toLowerCase() === tNorm ||
      s.match.some((m) => m.trim().toLowerCase() === tNorm)
  );
  if (cfg) {
    return cfg.match.some((m) => m.trim().toLowerCase() === qNorm);
  }
  return false;
}

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return `${h > 0 ? `${String(h).padStart(2, "0")}:` : ""}${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export default function PrelimsHub({ questions = [], onStartQuiz, onNavigate }) {
  // Top Prelims Navigation Tabs
  const [prelimsTab, setPrelimsTab] = useState("practice"); // practice | pyq

  // Practice Panel State
  const [practicePaper, setPracticePaper] = useState("GS"); // GS | CSAT
  const [gsCategory, setGsCategory] = useState("Topic-wise");
  const [csatCategory, setCsatCategory] = useState(CSAT_CATEGORIES[0]);
  const [selectedSubject, setSelectedSubject] = useState(SUBJECTS[0].name);
  const [selectedChapter, setSelectedChapter] = useState("All");
  const [selectedTopic, setSelectedTopic] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [timedOpt, setTimedOpt] = useState(false);
  const [toast, setToast] = useState("");

  // Mock Tests Panel State
  const [mockPaper, setMockPaper] = useState("GS"); // GS | CSAT
  const [mockTab, setMockTab] = useState("Full-Length"); // Full-Length | Sectional | Subject-wise

  // Resource Modal
  const [resourceModal, setResourceModal] = useState(null); // null | 'gs' | 'csat' | 'pattern' | 'trends'

  // Pre-Test Instructions & Active Exam Session (Timestamp-based, refresh-safe)
  const [pendingExam, setPendingExam] = useState(null);
  const [activeExam, setActiveExam] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(ACTIVE_EXAM_KEY) || "null");
      if (saved && saved.endTime && saved.questions?.length && !saved.submitted) {
        return saved;
      }
    } catch {}
    return null;
  });
  const [examResult, setExamResult] = useState(null);
  const [remainingSec, setRemainingSec] = useState(0);
  const [showSubmitSummary, setShowSubmitSummary] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  // Dependent GS Data Dropdowns (Subject -> Chapter -> Topic)
  const gsQuestions = useMemo(
    () => questions.filter((q) => (q.paper || "GS") === "GS"),
    [questions]
  );

  const chaptersForSubject = useMemo(() => {
    const list = gsQuestions
      .filter((q) => matchesSubject(q.subject, selectedSubject) && q.chapter)
      .map((q) => q.chapter);
    return ["All", ...Array.from(new Set(list))];
  }, [gsQuestions, selectedSubject]);

  const topicsForChapter = useMemo(() => {
    const list = gsQuestions
      .filter(
        (q) =>
          matchesSubject(q.subject, selectedSubject) &&
          (selectedChapter === "All" || q.chapter === selectedChapter) &&
          q.topic
      )
      .map((q) => q.topic);
    return ["All", ...Array.from(new Set(list))];
  }, [gsQuestions, selectedSubject, selectedChapter]);

  useEffect(() => {
    setSelectedChapter("All");
    setSelectedTopic("All");
  }, [selectedSubject]);

  useEffect(() => {
    setSelectedTopic("All");
  }, [selectedChapter]);

  // PYQ Trends from actual question bank
  const pyqStats = useMemo(() => {
    const byYear = {};
    const bySubject = {};
    questions.forEach((q) => {
      if (q.year) byYear[q.year] = (byYear[q.year] || 0) + 1;
      if (q.subject) bySubject[q.subject] = (bySubject[q.subject] || 0) + 1;
    });
    return { byYear, bySubject, total: questions.length };
  }, [questions]);

  // Persist Active Exam
  useEffect(() => {
    if (activeExam) {
      localStorage.setItem(ACTIVE_EXAM_KEY, JSON.stringify(activeExam));
    } else {
      localStorage.removeItem(ACTIVE_EXAM_KEY);
    }
  }, [activeExam]);

  const finalizeExam = useCallback((examObj) => {
    if (!examObj || examObj.submitted) return;
    const pos = examObj.config.pos;
    const neg = examObj.config.neg;
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;

    examObj.questions.forEach((q) => {
      const ans = examObj.responses[q.id];
      if (!ans) unattempted += 1;
      else if (ans === q.correct_option) correct += 1;
      else incorrect += 1;
    });

    const rawScore = correct * pos - incorrect * neg;
    const maxScore = examObj.questions.length * pos;
    const attempted = correct + incorrect;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const timeTakenSec = Math.max(
      0,
      Math.min(
        examObj.config.durationMin * 60,
        Math.floor((Date.now() - examObj.startTime) / 1000)
      )
    );

    const result = {
      config: examObj.config,
      total: examObj.questions.length,
      correct,
      incorrect,
      unattempted,
      accuracy,
      score: Number(rawScore.toFixed(2)),
      maxScore,
      negativeMarks: Number((incorrect * neg).toFixed(2)),
      timeTakenSec,
      qualifyingPassed: examObj.config.paper === "CSAT" ? rawScore >= maxScore * 0.33 : null,
      submittedAt: new Date().toISOString(),
    };

    try {
      const prevHist = JSON.parse(localStorage.getItem("upsc_mock_history") || "[]");
      localStorage.setItem("upsc_mock_history", JSON.stringify([result, ...prevHist].slice(0, 30)));
    } catch {}

    setActiveExam(null);
    setShowSubmitSummary(false);
    setExamResult(result);
  }, []);

  // Timestamp-derived countdown timer
  useEffect(() => {
    if (!activeExam || activeExam.submitted) return;
    const tick = () => {
      const left = Math.floor((activeExam.endTime - Date.now()) / 1000);
      if (left <= 0) {
        setRemainingSec(0);
        finalizeExam(activeExam);
      } else {
        setRemainingSec(left);
        if ([1800, 900, 300, 60].includes(left)) {
          showToast(`${Math.ceil(left / 60)} minute(s) remaining!`);
        }
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [activeExam, finalizeExam]);

  const handleStartPractice = () => {
    let pool = questions.filter((q) => (q.paper || "GS") === practicePaper);

    if (practicePaper === "GS") {
      if (gsCategory !== "Mixed Practice" && gsCategory !== "Daily Challenge") {
        pool = pool.filter((q) => matchesSubject(q.subject, selectedSubject));
      }
      if (selectedChapter !== "All") {
        pool = pool.filter((q) => q.chapter === selectedChapter);
      }
      if (selectedTopic !== "All") {
        pool = pool.filter((q) => q.topic === selectedTopic);
      }
    } else {
      pool = pool.filter((q) => q.subject === csatCategory || q.topic === csatCategory);
    }

    if (difficulty !== "All") {
      pool = pool.filter((q) => (q.difficulty || "Moderate") === difficulty);
    }

    if (pool.length === 0) {
      showToast(`No ${practicePaper} questions match these filters yet.`);
      return;
    }

    const mode =
      (practicePaper === "GS" && (gsCategory === "Mixed Practice" || gsCategory === "Daily Challenge") && timedOpt) ||
      (practicePaper === "CSAT" && timedOpt)
        ? "test"
        : "practice";

    // Dynamic timer rule: GS = 2 min/question, CSAT = 2.5 min/question
    const perQuestionMin = practicePaper === "CSAT" ? 2.5 : 2;
    const durationMin = mode === "test" ? Math.ceil(pool.length * perQuestionMin) : null;

    const label =
      practicePaper === "GS"
        ? `GS • ${gsCategory} • ${selectedSubject}`
        : `CSAT • ${csatCategory}`;

    onStartQuiz(pool, label, mode, durationMin);
  };

  const launchMockExam = (config) => {
    let pool = questions.filter((q) => (q.paper || "GS") === config.paper);
    if (config.subject) {
      pool = pool.filter((q) => matchesSubject(q.subject, config.subject));
    }
    if (config.category) {
      pool = pool.filter(
        (q) => q.subject === config.category || q.topic === config.category
      );
    }
    if (pool.length === 0) {
      showToast(`No ${config.paper} questions available for "${config.subject || config.category || config.title}" yet.`);
      setPendingExam(null);
      return;
    }

    const selected = pool.slice(0, config.questions || pool.length);
    setPendingExam(null);
    setExamResult(null);
    onStartQuiz(selected, config.title, "test", config.durationMin);
  };

  const getPaletteState = (q) => {
    if (!activeExam) return "not-visited";
    const ans = !!activeExam.responses[q.id];
    const mark = !!activeExam.marked[q.id];
    const vis = !!activeExam.visited[q.id];
    if (ans && mark) return "answered-marked";
    if (mark) return "marked";
    if (ans) return "answered";
    if (vis) return "not-answered";
    return "not-visited";
  };

  const paletteColor = {
    answered: { bg: "#16a34a", color: "#fff", border: "#15803d" },
    "not-answered": { bg: "#dc2626", color: "#fff", border: "#b91c1c" },
    marked: { bg: "#7c3aed", color: "#fff", border: "#6d28d9" },
    "answered-marked": { bg: "#2563eb", color: "#fff", border: "#1d4ed8" },
    "not-visited": { bg: "var(--surface-sub)", color: "var(--text-main)", border: "var(--glass-border)" },
  };

  // ================= ACTIVE EXAMINATION VIEW =================
  if (activeExam) {
    const q = activeExam.questions[activeExam.currentIdx];
    const counts = activeExam.questions.reduce(
      (acc, item) => {
        if (activeExam.responses[item.id]) acc.answered++;
        else acc.unanswered++;
        if (activeExam.marked[item.id]) acc.marked++;
        return acc;
      },
      { answered: 0, unanswered: 0, marked: 0 }
    );

    const goToIdx = (idx) => {
      const target = activeExam.questions[idx];
      if (!target) return;
      setActiveExam((prev) => ({
        ...prev,
        currentIdx: idx,
        visited: { ...prev.visited, [target.id]: true },
      }));
    };

    const setAnswer = (letter) => {
      setActiveExam((prev) => ({
        ...prev,
        responses: { ...prev.responses, [q.id]: letter },
      }));
    };

    const clearResponse = () => {
      setActiveExam((prev) => {
        const next = { ...prev.responses };
        delete next[q.id];
        return { ...prev, responses: next };
      });
    };

    const toggleMark = () => {
      setActiveExam((prev) => ({
        ...prev,
        marked: { ...prev.marked, [q.id]: !prev.marked[q.id] },
      }));
    };

    return (
      <div className="page-enter" style={{ display: "grid", gap: "16px" }}>
        {/* Exam Header Bar */}
        <div
          className="glass-panel"
          style={{
            padding: "14px 18px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <div>
            <div style={{ fontWeight: 800, fontSize: "16px" }}>{activeExam.config.title}</div>
            <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
              {activeExam.config.paper} Paper • +{activeExam.config.pos} / -{activeExam.config.neg.toFixed(2)} negative marking
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 14px",
                borderRadius: "10px",
                background: remainingSec < 300 ? "rgba(220,38,38,0.16)" : "rgba(37,99,235,0.12)",
                color: remainingSec < 300 ? "#dc2626" : "var(--accent)",
                fontWeight: 800,
                fontSize: "15px",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              <Clock size={16} /> {formatClock(remainingSec)}
            </div>
            <button onClick={() => setShowSubmitSummary(true)} className="glass-btn glass-btn-primary">
              Submit Test
            </button>
          </div>
        </div>

        <div className="prelims-exam-grid">
          {/* Question Area */}
          <div className="glass-panel" style={{ padding: "20px", display: "grid", gap: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
              <span style={{ fontSize: "13px", fontWeight: 800, color: "var(--accent)" }}>
                Question {activeExam.currentIdx + 1} of {activeExam.questions.length}
              </span>
              <span style={{ fontSize: "11.5px", fontWeight: 700, padding: "4px 10px", borderRadius: "999px", background: "var(--surface-sub)" }}>
                {q.subject} • {q.difficulty || "Moderate"}
              </span>
            </div>

            <div style={{ fontSize: "15.5px", lineHeight: 1.65, whiteSpace: "pre-line" }}>{q.question}</div>

            <div style={{ display: "grid", gap: "10px" }}>
              {["A", "B", "C", "D"].map((letter) => {
                const picked = activeExam.responses[q.id] === letter;
                return (
                  <button
                    key={letter}
                    onClick={() => setAnswer(letter)}
                    style={{
                      textAlign: "left",
                      padding: "13px 15px",
                      borderRadius: "12px",
                      border: `1.5px solid ${picked ? "var(--accent)" : "var(--glass-border)"}`,
                      background: picked ? "rgba(37,99,235,0.12)" : "var(--glass-bg-strong)",
                      color: "var(--text-main)",
                      fontSize: "14px",
                      cursor: "pointer",
                      display: "flex",
                      gap: "10px",
                      alignItems: "flex-start",
                    }}
                  >
                    <strong style={{ color: "var(--accent)" }}>{letter}.</strong>
                    <span>{q.options?.[letter]}</span>
                  </button>
                );
              })}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "10px", paddingTop: "12px", borderTop: "1px solid var(--divider)" }}>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button onClick={toggleMark} className="glass-btn" style={{ color: activeExam.marked[q.id] ? "#7c3aed" : "var(--text-main)" }}>
                  <Flag size={14} /> {activeExam.marked[q.id] ? "Unmark Review" : "Mark for Review"}
                </button>
                <button onClick={clearResponse} className="glass-btn">
                  <RotateCcw size={14} /> Clear
                </button>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button disabled={activeExam.currentIdx === 0} onClick={() => goToIdx(activeExam.currentIdx - 1)} className="glass-btn">
                  <ChevronLeft size={14} /> Prev
                </button>
                <button
                  onClick={() => {
                    if (activeExam.currentIdx < activeExam.questions.length - 1) goToIdx(activeExam.currentIdx + 1);
                    else setShowSubmitSummary(true);
                  }}
                  className="glass-btn glass-btn-primary"
                >
                  {activeExam.currentIdx < activeExam.questions.length - 1 ? "Save & Next" : "Finish"} <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Question Palette */}
          <div className="glass-panel" style={{ padding: "16px", display: "grid", gap: "14px", alignContent: "start" }}>
            <div style={{ fontWeight: 800, fontSize: "14px" }}>Question Palette</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "8px" }}>
              {activeExam.questions.map((item, idx) => {
                const st = getPaletteState(item);
                const c = paletteColor[st];
                return (
                  <button
                    key={item.id}
                    onClick={() => goToIdx(idx)}
                    style={{
                      height: "36px",
                      borderRadius: "9px",
                      border: `1.5px solid ${idx === activeExam.currentIdx ? "#0f172a" : c.border}`,
                      background: c.bg,
                      color: c.color,
                      fontWeight: 800,
                      fontSize: "12.5px",
                      cursor: "pointer",
                    }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div style={{ display: "grid", gap: "6px", fontSize: "11.5px", color: "var(--text-muted)", paddingTop: "8px", borderTop: "1px solid var(--divider)" }}>
              <span>● Answered: <b style={{ color: "#16a34a" }}>{counts.answered}</b></span>
              <span>● Unanswered: <b style={{ color: "#dc2626" }}>{counts.unanswered}</b></span>
              <span>● Marked for Review: <b style={{ color: "#7c3aed" }}>{counts.marked}</b></span>
            </div>
          </div>
        </div>

        {/* Submit Confirmation Summary Modal */}
        {showSubmitSummary && (
          <div style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(15,23,42,0.55)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
            <div className="glass-panel" style={{ width: "100%", maxWidth: "420px", padding: "22px", display: "grid", gap: "14px" }}>
              <h3 style={{ fontWeight: 800, fontSize: "18px" }}>Confirm Test Submission</h3>
              <div style={{ display: "grid", gap: "8px", fontSize: "13.5px" }}>
                <div>Total Questions: <b>{activeExam.questions.length}</b></div>
                <div>Answered: <b style={{ color: "#16a34a" }}>{counts.answered}</b></div>
                <div>Unanswered: <b style={{ color: "#dc2626" }}>{counts.unanswered}</b></div>
                <div>Marked for Review: <b style={{ color: "#7c3aed" }}>{counts.marked}</b></div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button onClick={() => setShowSubmitSummary(false)} className="glass-btn">Resume Test</button>
                <button onClick={() => finalizeExam(activeExam)} className="glass-btn glass-btn-primary">Confirm & Submit</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ================= EXAM RESULT SCREEN =================
  if (examResult) {
    return (
      <div className="page-enter" style={{ display: "grid", gap: "16px" }}>
        <div className="glass-panel" style={{ padding: "24px", display: "grid", gap: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
            <div>
              <div style={{ fontSize: "12px", fontWeight: 800, color: "var(--accent)" }}>EXAMINATION RESULT</div>
              <h2 style={{ fontSize: "22px", fontWeight: 800 }}>{examResult.config.title}</h2>
            </div>
            <button onClick={() => setExamResult(null)} className="glass-btn">Back to Prelims</button>
          </div>

          <div className="grid-4">
            <div className="glass-panel" style={{ padding: "14px" }}>
              <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700 }}>Score</div>
              <div style={{ fontSize: "24px", fontWeight: 800, color: "var(--accent)" }}>{examResult.score} / {examResult.maxScore}</div>
            </div>
            <div className="glass-panel" style={{ padding: "14px" }}>
              <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700 }}>Correct / Incorrect</div>
              <div style={{ fontSize: "22px", fontWeight: 800 }}>
                <span style={{ color: "#16a34a" }}>{examResult.correct}</span> / <span style={{ color: "#dc2626" }}>{examResult.incorrect}</span>
              </div>
            </div>
            <div className="glass-panel" style={{ padding: "14px" }}>
              <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700 }}>Accuracy</div>
              <div style={{ fontSize: "24px", fontWeight: 800 }}>{examResult.accuracy}%</div>
            </div>
            <div className="glass-panel" style={{ padding: "14px" }}>
              <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700 }}>Negative Marks</div>
              <div style={{ fontSize: "24px", fontWeight: 800, color: "#dc2626" }}>-{examResult.negativeMarks}</div>
            </div>
          </div>

          {examResult.config.paper === "CSAT" && (
            <div
              style={{
                padding: "12px 16px",
                borderRadius: "12px",
                background: examResult.qualifyingPassed ? "rgba(22,163,74,0.12)" : "rgba(220,38,38,0.12)",
                color: examResult.qualifyingPassed ? "#15803d" : "#b91c1c",
                fontWeight: 700,
                fontSize: "13px",
              }}
            >
              CSAT Qualifying Paper (33% required): {examResult.qualifyingPassed ? "Qualified" : "Not Qualified Yet"} — scored independently from GS merit.
            </div>
          )}

          <div style={{ fontSize: "13px", color: "var(--text-muted)" }}>
            Time Taken: <b>{formatClock(examResult.timeTakenSec)}</b> • Unattempted: <b>{examResult.unattempted}</b>
          </div>
        </div>
      </div>
    );
  }

  // ================= MAIN PRELIMS LANDING PAGE =================
  const visibleMocks = MOCK_CONFIGS[mockPaper]?.[mockTab] || [];

  return (
    <div className="page-enter" style={{ display: "grid", gap: "18px" }}>
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: "20px",
            right: "20px",
            zIndex: 90,
            padding: "12px 18px",
            borderRadius: "12px",
            background: "#0f172a",
            color: "#fff",
            fontSize: "13px",
            fontWeight: 700,
            boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
          }}
        >
          {toast}
        </div>
      )}

      {/* 2. HERO SECTION */}
      <section
        className="glass-panel"
        style={{
          position: "relative",
          overflow: "hidden",
          padding: "26px 24px",
          background:
            "linear-gradient(120deg, rgba(255,255,255,0.92) 0%, rgba(224,242,254,0.88) 55%, rgba(191,219,254,0.75) 100%)",
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 260 140"
          style={{
            position: "absolute",
            right: "10px",
            bottom: "-8px",
            width: "240px",
            height: "130px",
            opacity: 0.14,
            pointerEvents: "none",
          }}
        >
          <path d="M130 12 L130 28" stroke="#1e3a8a" strokeWidth="3" />
          <path d="M90 62 C90 36, 170 36, 170 62 Z" fill="#1e3a8a" />
          <rect x="76" y="62" width="108" height="10" rx="2" fill="#1e3a8a" />
          <rect x="44" y="72" width="172" height="68" rx="4" fill="#1e3a8a" />
          {[58, 82, 106, 130, 154, 178].map((x) => (
            <rect key={x} x={x} y="84" width="12" height="44" fill="#e0f2fe" />
          ))}
        </svg>

        <div style={{ position: "relative", zIndex: 1, maxWidth: "680px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
            <div
              style={{
                width: "46px",
                height: "46px",
                borderRadius: "13px",
                background: "linear-gradient(135deg, #1d4ed8, #3b82f6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                flexShrink: 0,
              }}
            >
              <Target size={23} />
            </div>
            <div>
              <h1 style={{ fontSize: "clamp(20px, 3vw, 28px)", fontWeight: 800, color: "#0f172a" }}>
                UPSC Prelims Preparation
              </h1>
              <p style={{ fontSize: "13.5px", color: "#334155", marginTop: "2px" }}>
                Practice, test and analyse for UPSC CSE Prelims (GS & CSAT)
              </p>
            </div>
          </div>

          <div className="pill-row" style={{ marginTop: "12px" }}>
            {["Practice MCQs", "Mock Tests", "Previous Year Questions"].map((tag) => (
              <span
                key={tag}
                style={{
                  fontSize: "11.5px",
                  fontWeight: 700,
                  padding: "5px 11px",
                  borderRadius: "999px",
                  background: "rgba(255,255,255,0.88)",
                  border: "1px solid rgba(255,255,255,0.95)",
                  color: "#15803d",
                }}
              >
                ✓ {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 3. PRELIMS NAVIGATION TABS (Practice & PYQ only) */}
      <div className="glass-panel" style={{ padding: "6px", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "6px" }}>
        {[
          { id: "practice", label: "Practice Questions", icon: Target },
          { id: "pyq", label: "PYQs (Prelims)", icon: BookOpen },
        ].map((item) => {
          const active = prelimsTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setPrelimsTab(item.id);
                if (item.id === "pyq" && onNavigate) onNavigate("pyq");
              }}
              className={`glass-btn ${active ? "glass-btn-primary" : ""}`}
              style={{
                border: active ? "none" : "1px solid transparent",
                background: active ? undefined : "transparent",
                padding: "11px 8px",
                fontSize: "clamp(11.5px, 1.8vw, 13.5px)",
              }}
            >
              <item.icon size={16} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 4 & 5. SPLIT PANELS: PRACTICE QUESTIONS (LEFT) + MOCK TESTS (RIGHT) */}
      <div className="grid-2">
        {/* Practice Questions Panel */}
        <section className="glass-panel" style={{ padding: "20px", display: "grid", gap: "14px", alignContent: "start" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Target size={21} color="var(--accent)" />
            <div>
              <h2 style={{ fontSize: "17px", fontWeight: 800 }}>Practice Questions</h2>
              <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                Topic-wise, subject-wise and mixed practice for GS & CSAT.
              </p>
            </div>
          </div>

          {/* Paper Selection */}
          <div className="pill-row">
            {["GS", "CSAT"].map((p) => (
              <button
                key={p}
                onClick={() => setPracticePaper(p)}
                className={`glass-btn ${practicePaper === p ? "glass-btn-primary" : ""}`}
                style={{ flex: 1 }}
              >
                {p === "GS" ? "GS (Paper-I)" : "CSAT (Paper-II)"}
              </button>
            ))}
          </div>

          {/* Dynamic Categories */}
          <div className="pill-row">
            {(practicePaper === "GS" ? GS_CATEGORIES : CSAT_CATEGORIES).map((cat) => {
              const active = practicePaper === "GS" ? gsCategory === cat : csatCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => (practicePaper === "GS" ? setGsCategory(cat) : setCsatCategory(cat))}
                  style={{
                    padding: "6px 11px",
                    borderRadius: "10px",
                    border: "1px solid var(--glass-border)",
                    background: active ? "var(--accent)" : "var(--surface-sub)",
                    color: active ? "#fff" : "var(--text-main)",
                    fontSize: "11.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Dynamic Dependent Filters */}
          {practicePaper === "GS" ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "10px" }}>
              <div>
                <label style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Subject</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  style={{ width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)", fontSize: "12.5px" }}
                >
                  {SUBJECTS.map((s) => (
                    <option key={s.name} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Chapter</label>
                <select
                  value={selectedChapter}
                  onChange={(e) => setSelectedChapter(e.target.value)}
                  style={{ width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)", fontSize: "12.5px" }}
                >
                  {chaptersForSubject.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Topic</label>
                <select
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  style={{ width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)", fontSize: "12.5px" }}
                >
                  {topicsForChapter.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "10px" }}>
              <div>
                <label style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>CSAT Category</label>
                <select
                  value={csatCategory}
                  onChange={(e) => setCsatCategory(e.target.value)}
                  style={{ width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)", fontSize: "12.5px" }}
                >
                  {CSAT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  style={{ width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)", fontSize: "12.5px" }}
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Optional Timer Toggle only where allowed */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", fontSize: "12px", color: "var(--text-muted)" }}>
            <span>
              {practicePaper === "GS" && gsCategory !== "Mixed Practice" && gsCategory !== "Daily Challenge"
                ? "Untimed Learning Mode (time tracked in background)"
                : `Optional Timed Mode (${practicePaper === "CSAT" ? "2.5" : "2"} min/question)`}
            </span>
            {(practicePaper === "CSAT" || gsCategory === "Mixed Practice" || gsCategory === "Daily Challenge") && (
              <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontWeight: 700, color: "var(--text-main)", cursor: "pointer" }}>
                <input type="checkbox" checked={timedOpt} onChange={(e) => setTimedOpt(e.target.checked)} />
                Timed Mode
              </label>
            )}
          </div>

          <button onClick={handleStartPractice} className="glass-btn glass-btn-primary">
            <Play size={15} fill="#fff" /> Start Practice
          </button>
        </section>

        {/* Mock Tests Panel */}
        <section className="glass-panel" style={{ padding: "20px", display: "grid", gap: "14px", alignContent: "start" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <FileCheck size={21} color="var(--accent)" />
            <div>
              <h2 style={{ fontSize: "17px", fontWeight: 800 }}>Mock Tests</h2>
              <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                Separate timed exams for GS (Paper-I) and CSAT (Paper-II).
              </p>
            </div>
          </div>

          <div className="pill-row">
            {["GS", "CSAT"].map((p) => (
              <button
                key={p}
                onClick={() => setMockPaper(p)}
                className={`glass-btn ${mockPaper === p ? "glass-btn-primary" : ""}`}
                style={{ flex: 1 }}
              >
                {p === "GS" ? "GS (Paper-I)" : "CSAT (Paper-II)"}
              </button>
            ))}
          </div>

          <div className="pill-row">
            {["Full-Length", "Sectional", "Subject-wise"].map((mt) => (
              <button
                key={mt}
                onClick={() => setMockTab(mt)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "10px",
                  border: "1px solid var(--glass-border)",
                  background: mockTab === mt ? "var(--accent)" : "var(--surface-sub)",
                  color: mockTab === mt ? "#fff" : "var(--text-main)",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {mt} Tests
              </button>
            ))}
          </div>

          <div style={{ display: "grid", gap: "10px" }}>
            {visibleMocks.map((test) => (
              <div
                key={test.id}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                  padding: "12px 14px",
                  borderRadius: "14px",
                  background: "var(--surface-sub)",
                  border: "1px solid var(--glass-border)",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: "13.5px" }}>{test.title}</div>
                  <div style={{ fontSize: "11.5px", color: "var(--text-muted)", display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "3px" }}>
                    <span>{test.paper}</span>
                    <span>{test.questions} Q</span>
                    <span>{test.durationMin} min</span>
                    <span>{test.marks} Marks</span>
                  </div>
                </div>
                <button
                  onClick={() => setPendingExam(test)}
                  className="glass-btn glass-btn-primary"
                  style={{ padding: "7px 14px", fontSize: "12px" }}
                >
                  Attempt Test →
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 6. EXPLORE PRELIMS RESOURCES */}
      <section style={{ display: "grid", gap: "12px" }}>
        <h2 style={{ fontSize: "16.5px", fontWeight: 800, display: "flex", alignItems: "center", gap: "8px" }}>
          <Layers size={18} color="var(--accent)" /> Explore Prelims Resources
        </h2>
        <div className="grid-4">
          {[
            { id: "gs", title: "GS Syllabus (Prelims)", sub: "Subject & topic coverage", icon: BookOpen, color: "#7c3aed" },
            { id: "csat", title: "CSAT Syllabus", sub: "Topics & question pattern", icon: FileText, color: "#16a34a" },
            { id: "pattern", title: "Exam Pattern", sub: "GS & CSAT marking & time", icon: Award, color: "#d97706" },
            { id: "trends", title: "Previous Year Trends", sub: "Actual PYQ bank distribution", icon: BarChart3, color: "#2563eb" },
          ].map((card) => (
            <button
              key={card.id}
              onClick={() => setResourceModal(card.id)}
              className="glass-panel glass-interactive"
              style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px", textAlign: "left", width: "100%", color: "var(--text-main)" }}
            >
              <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: `${card.color}1a`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <card.icon size={18} color={card.color} />
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: "13px" }}>{card.title}</div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{card.sub}</div>
              </div>
              <ChevronRight size={15} color="var(--text-muted)" />
            </button>
          ))}
        </div>
      </section>

      {/* Pre-Test Instructions Modal */}
      {pendingExam && (
        <div style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(15,23,42,0.55)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <div className="glass-panel" style={{ width: "100%", maxWidth: "480px", padding: "22px", display: "grid", gap: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontWeight: 800, fontSize: "18px" }}>Pre-Test Instructions</h3>
              <button onClick={() => setPendingExam(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-main)" }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ fontSize: "13.5px", display: "grid", gap: "8px", lineHeight: 1.5 }}>
              <div><b>Test:</b> {pendingExam.title}</div>
              <div><b>Paper:</b> {pendingExam.paper} ({pendingExam.paper === "CSAT" ? "Qualifying — 33% needed" : "Merit-oriented"})</div>
              <div><b>Questions:</b> {pendingExam.questions} • <b>Marks:</b> {pendingExam.marks}</div>
              <div><b>Duration:</b> {pendingExam.durationMin} minutes (timer starts after clicking Start Test)</div>
              <div><b>Marking Scheme:</b> +{pendingExam.pos} for Correct, -{pendingExam.neg.toFixed(3)} for Incorrect, 0 for Unattempted</div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                <ShieldCheck size={14} style={{ verticalAlign: "middle", marginRight: 4 }} />
                Responses and remaining time are saved continuously so an accidental refresh will not lose progress.
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button onClick={() => setPendingExam(null)} className="glass-btn">Cancel</button>
              <button onClick={() => launchMockExam(pendingExam)} className="glass-btn glass-btn-primary">Start Test</button>
            </div>
          </div>
        </div>
      )}

      {/* Prelims Resource Info Modal */}
      {resourceModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(15,23,42,0.55)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <div className="glass-panel" style={{ width: "100%", maxWidth: "520px", maxHeight: "85vh", overflowY: "auto", padding: "22px", display: "grid", gap: "12px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontWeight: 800, fontSize: "18px" }}>
                {resourceModal === "gs" && "GS Paper-I Syllabus (Prelims)"}
                {resourceModal === "csat" && "CSAT Paper-II Syllabus"}
                {resourceModal === "pattern" && "UPSC Prelims Exam Pattern"}
                {resourceModal === "trends" && "PYQ Bank Distribution"}
              </h3>
              <button onClick={() => setResourceModal(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-main)" }}>
                <X size={18} />
              </button>
            </div>

            {resourceModal === "gs" && (
              <ul style={{ paddingLeft: "18px", fontSize: "13.5px", lineHeight: 1.7 }}>
                <li>Current events of national and international importance</li>
                <li>History of India and Indian National Movement</li>
                <li>Indian and World Geography</li>
                <li>Indian Polity and Governance</li>
                <li>Economic and Social Development</li>
                <li>Environmental Ecology, Biodiversity and Climate Change</li>
                <li>General Science</li>
              </ul>
            )}

            {resourceModal === "csat" && (
              <ul style={{ paddingLeft: "18px", fontSize: "13.5px", lineHeight: 1.7 }}>
                {CSAT_CATEGORIES.map((c) => <li key={c}>{c}</li>)}
              </ul>
            )}

            {resourceModal === "pattern" && (
              <div style={{ display: "grid", gap: "10px", fontSize: "13px", lineHeight: 1.6 }}>
                <div style={{ padding: "12px", borderRadius: "10px", background: "var(--surface-sub)" }}>
                  <b>GS Paper-I:</b> 100 questions • 200 marks • 2 hours • +2 correct / -0.667 incorrect (1/3 negative marking). Determines Prelims cutoff.
                </div>
                <div style={{ padding: "12px", borderRadius: "10px", background: "var(--surface-sub)" }}>
                  <b>CSAT Paper-II:</b> 80 questions • 200 marks • 2 hours • +2.5 correct / -0.833 incorrect (1/3 negative marking). Qualifying at 33% (66 marks).
                </div>
              </div>
            )}

            {resourceModal === "trends" && (
              <div style={{ display: "grid", gap: "8px", fontSize: "13px" }}>
                <div style={{ color: "var(--text-muted)" }}>Actual questions currently loaded: <b>{pyqStats.total}</b></div>
                {Object.entries(pyqStats.bySubject).map(([subj, count]) => (
                  <div key={subj} style={{ display: "flex", justifyContent: "space-between", padding: "6px 10px", borderRadius: "8px", background: "var(--surface-sub)" }}>
                    <span>{subj}</span><b>{count} Q</b>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}