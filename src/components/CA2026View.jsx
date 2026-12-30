import React, { useState, useMemo } from "react";
import {
  Newspaper,
  Calendar,
  Layers,
  Play,
  Zap,
  ChevronRight,
  Target,
  CheckCircle2,
  XCircle,
  BarChart3,
  Leaf,
  Scale,
  TrendingUp,
  Atom,
  Globe,
  Users,
  Landmark,
  MapPin,
  Shield,
  AlertTriangle,
  Sprout,
  Award,
  Bookmark,
  LayoutGrid,
  FileCheck,
} from "lucide-react";

const CA_MONTHS = [
  "Jan 2026", "Feb 2026", "Mar 2026", "Apr 2026",
  "May 2026", "Jun 2026", "Jul 2026", "Aug 2026",
  "Sep 2026", "Oct 2026", "Nov 2026", "Dec 2026",
];

const CA_SUBJECTS = [
  { name: "Environment & Ecology", icon: Leaf, color: "#16a34a", bg: "rgba(22,163,74,0.12)", topics: ["Biodiversity", "Climate Change", "Pollution", "Conservation", "Protected Areas", "Renewable Energy"] },
  { name: "Polity & Governance", icon: Scale, color: "#4f46e5", bg: "rgba(79,70,229,0.12)", topics: ["Constitutional Bodies", "Bills & Acts", "Supreme Court Judgments", "Federalism", "Welfare Schemes"] },
  { name: "Economy", icon: TrendingUp, color: "#d97706", bg: "rgba(217,119,6,0.12)", topics: ["Banking & Finance", "Inflation", "Monetary Policy", "Fiscal Policy", "External Sector", "Economic Reports"] },
  { name: "Science & Technology", icon: Atom, color: "#0284c7", bg: "rgba(2,132,199,0.12)", topics: ["Space & ISRO", "Biotechnology", "AI & Emerging Tech", "Defence Tech", "Health & Vaccines"] },
  { name: "International Relations", icon: Globe, color: "#e11d48", bg: "rgba(225,29,72,0.12)", topics: ["Multilateral Groups", "Bilateral Ties", "Summits", "Global Treaties", "Places in News"] },
  { name: "Social Issues", icon: Users, color: "#ea580c", bg: "rgba(234,88,12,0.12)", topics: ["Education", "Health", "Women & Child", "Marginalized Sections", "Demographic Trends"] },
  { name: "History & Culture", icon: Landmark, color: "#0d9488", bg: "rgba(13,148,136,0.12)", topics: ["Heritage Sites", "GI Tags", "Festivals & Arts", "Personalities", "Archaeology"] },
  { name: "Geography", icon: MapPin, color: "#7c3aed", bg: "rgba(124,58,237,0.12)", topics: ["Climatology", "Rivers & Lakes", "Volcanoes & Earthquakes", "Critical Minerals", "Borders"] },
  { name: "Internal Security", icon: Shield, color: "#0369a1", bg: "rgba(3,105,161,0.12)", topics: ["Cybersecurity", "Border Management", "LWE & Insurgency", "Maritime Security"] },
  { name: "Disaster Management", icon: AlertTriangle, color: "#dc2626", bg: "rgba(220,38,38,0.12)", topics: ["NDMA Guidelines", "Floods & Cyclones", "Heatwaves", "Early Warning Systems"] },
  { name: "Agriculture", icon: Sprout, color: "#15803d", bg: "rgba(21,128,61,0.12)", topics: ["MSP & Subsidies", "Crop Patterns", "Agri-Tech", "Soil & Irrigation"] },
  { name: "Reports, Indices & Rankings", icon: Award, color: "#b45309", bg: "rgba(180,83,9,0.12)", topics: ["Global Indices", "NITI Aayog Reports", "RBI & IMF Reports", "UN Publications"] },
];

export default function CA2026View({ questions = [], history = {}, bookmarks = [], onStartQuiz }) {
  const [subTab, setSubTab] = useState("overview"); // overview | month | subject | test | progress
  const [selectedSubjectDetail, setSelectedSubjectDetail] = useState(null);

  // Practice Test configurator state
  const [cfgMonth, setCfgMonth] = useState("All");
  const [cfgSubject, setCfgSubject] = useState("All");
  const [cfgDifficulty, setCfgDifficulty] = useState("All");
  const [cfgCount, setCfgCount] = useState(10);
  const [cfgTimed, setCfgTimed] = useState(false);

  // Toast for Coming Soon empty states
  const [toast, setToast] = useState("");
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  // Single source of truth: CA 2026 questions
  const caQuestions = useMemo(
    () => questions.filter((q) => q.month?.includes("2026") || q.year === 2026 || q.category === "CA"),
    [questions]
  );

  // Real statistics calculated from user's history
  const stats = useMemo(() => {
    const attempted = caQuestions.filter((q) => !!history[q.id]);
    const correct = attempted.filter((q) => history[q.id]?.isCorrect).length;
    const incorrect = Math.max(0, attempted.length - correct);
    const accuracy = attempted.length > 0 ? ((correct / attempted.length) * 100).toFixed(1) : "0";
    const completion = caQuestions.length > 0 ? Math.round((attempted.length / caQuestions.length) * 100) : 0;

    const byMonth = CA_MONTHS.map((m) => {
      const mQs = caQuestions.filter((q) => q.month === m);
      const mAtt = mQs.filter((q) => !!history[q.id]);
      const mCor = mAtt.filter((q) => history[q.id]?.isCorrect).length;
      return {
        month: m,
        total: mQs.length,
        attempted: mAtt.length,
        correct: mCor,
        incorrect: Math.max(0, mAtt.length - mCor),
        completion: mQs.length > 0 ? Math.round((mAtt.length / mQs.length) * 100) : 0,
        accuracy: mAtt.length > 0 ? Math.round((mCor / mAtt.length) * 100) : null,
      };
    });

    const bySubject = CA_SUBJECTS.map((s) => {
      const sQs = caQuestions.filter((q) => q.subject === s.name);
      const sAtt = sQs.filter((q) => !!history[q.id]);
      const sCor = sAtt.filter((q) => history[q.id]?.isCorrect).length;
      return {
        ...s,
        total: sQs.length,
        attempted: sAtt.length,
        correct: sCor,
        completion: sQs.length > 0 ? Math.round((sAtt.length / sQs.length) * 100) : 0,
        accuracy: sAtt.length > 0 ? Math.round((sCor / sAtt.length) * 100) : null,
      };
    });

    const caBookmarks = bookmarks.filter((b) => b.month?.includes("2026") || b.year === 2026 || b.category === "CA");

    return {
      total: caQuestions.length,
      attempted: attempted.length,
      remaining: Math.max(0, caQuestions.length - attempted.length),
      correct,
      incorrect,
      accuracy,
      completion,
      byMonth,
      bySubject,
      caBookmarksCount: caBookmarks.length,
    };
  }, [caQuestions, history, bookmarks]);

  // Strict launcher: never falls back to random/other subjects
  const launchSet = (pool, label, mode = "practice", durationMin = null) => {
    if (!pool || pool.length === 0) {
      showToast(`Coming soon — no questions added for ${label} yet.`);
      return;
    }
    if (onStartQuiz) onStartQuiz(pool, label, mode, durationMin);
  };

  const launchConfiguredTest = () => {
    let pool = [...caQuestions];
    if (cfgMonth !== "All") pool = pool.filter((q) => q.month === cfgMonth);
    if (cfgSubject !== "All") pool = pool.filter((q) => q.subject === cfgSubject);
    if (cfgDifficulty !== "All") pool = pool.filter((q) => (q.difficulty || "Moderate") === cfgDifficulty);
    const selected = pool.slice(0, Number(cfgCount) || 10);
    // 2 minutes per GS/CA question when Timed Mode is enabled
    const durationMin = cfgTimed ? selected.length * 2 : null;
    launchSet(
      selected,
      `CA 2026 • ${cfgMonth} • ${cfgSubject}`,
      cfgTimed ? "test" : "practice",
      durationMin
    );
  };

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

      {/* Hero Banner */}
      <section
        className="glass-panel"
        style={{
          position: "relative",
          overflow: "hidden",
          padding: "24px 22px",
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

        <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "13px",
              background: "linear-gradient(135deg, #1d4ed8, #3b82f6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              flexShrink: 0,
            }}
          >
            <Newspaper size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: "clamp(20px, 3vw, 27px)", fontWeight: 800, color: "#0f172a" }}>
              Current Affairs (CA) 2026
            </h1>
            <p style={{ fontSize: "13.5px", color: "#334155", marginTop: "2px" }}>
              Practice unlimited MCQs from important Current Affairs of 2026 — subject-wise and month-wise.
            </p>
          </div>
        </div>
      </section>

      {/* 4 Statistics Cards */}
      <div className="grid-4">
        {[
          { label: "CA Questions", val: stats.total, icon: Target, color: "#2563eb", bg: "rgba(37,99,235,0.12)" },
          { label: "Correct Answers", val: stats.correct, icon: CheckCircle2, color: "#16a34a", bg: "rgba(22,163,74,0.12)" },
          { label: "Incorrect Answers", val: stats.incorrect, icon: XCircle, color: "#dc2626", bg: "rgba(220,38,38,0.12)" },
          { label: "Accuracy", val: `${stats.accuracy}%`, icon: BarChart3, color: "#1d4ed8", bg: "rgba(29,78,216,0.12)" },
        ].map((s) => (
          <div key={s.label} className="glass-panel" style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "11px", background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <s.icon size={20} color={s.color} />
            </div>
            <div>
              <div style={{ fontSize: "21px", fontWeight: 800, lineHeight: 1.1 }}>{s.val}</div>
              <div style={{ fontSize: "11.5px", color: "var(--text-muted)", fontWeight: 600 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* 5 Internal Navigation Tabs */}
      <div className="glass-panel ca-tabs-bar" style={{ padding: "6px", display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "6px" }}>
        {[
          { id: "overview", label: "Overview", icon: LayoutGrid },
          { id: "month", label: "Month-wise", icon: Calendar },
          { id: "subject", label: "Subject-wise", icon: Layers },
          { id: "test", label: "Practice Test", icon: FileCheck },
          { id: "progress", label: "My CA Progress", icon: BarChart3 },
        ].map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => { setSubTab(tab.id); setSelectedSubjectDetail(null); }}
              className={`glass-btn ${active ? "glass-btn-primary" : ""}`}
              style={{
                border: active ? "none" : "1px solid transparent",
                background: active ? undefined : "transparent",
                padding: "9px 8px",
                fontSize: "12px",
              }}
            >
              <tab.icon size={15} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================= OVERVIEW TAB ================= */}
      {subTab === "overview" && (
        <div style={{ display: "grid", gap: "16px" }}>
          <div className="ca-overview-grid">
            <div className="glass-panel" style={{ padding: "20px", display: "grid", gap: "14px", alignContent: "start" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <Newspaper size={20} color="var(--accent)" />
                <div>
                  <h2 style={{ fontSize: "16.5px", fontWeight: 800 }}>Explore CA 2026</h2>
                  <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                    Practice Current Affairs MCQs by Month or by Subject.
                  </p>
                </div>
              </div>

              <div className="ca-explore-cards">
                <button
                  onClick={() => setSubTab("month")}
                  className="glass-panel glass-interactive"
                  style={{ padding: "18px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", textAlign: "left", width: "100%", color: "var(--text-main)" }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: "rgba(37,99,235,0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Calendar size={20} color="#2563eb" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: "14px" }}>Month-wise CA</div>
                      <div style={{ fontSize: "11.5px", color: "var(--text-muted)" }}>Jan 2026 – Dec 2026</div>
                    </div>
                  </div>
                  <ChevronRight size={16} color="var(--text-muted)" />
                </button>

                <button
                  onClick={() => setSubTab("subject")}
                  className="glass-panel glass-interactive"
                  style={{ padding: "18px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", textAlign: "left", width: "100%", color: "var(--text-main)" }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: "rgba(79,70,229,0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Layers size={20} color="#4f46e5" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: "14px" }}>Subject-wise CA</div>
                      <div style={{ fontSize: "11.5px", color: "var(--text-muted)" }}>All 12 GS Subjects</div>
                    </div>
                  </div>
                  <ChevronRight size={16} color="var(--text-muted)" />
                </button>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: "20px", display: "grid", gap: "12px", alignContent: "start" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontWeight: 800, fontSize: "15.5px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <Calendar size={17} color="var(--accent)" /> 2026 Monthly Coverage
                </span>
                <button
                  onClick={() => setSubTab("month")}
                  style={{ background: "none", border: "none", color: "var(--accent)", fontWeight: 700, fontSize: "12px", cursor: "pointer" }}
                >
                  View All →
                </button>
              </div>
              <div className="ca-month-mini-grid">
                {stats.byMonth.map((m) => (
                  <button
                    key={m.month}
                    onClick={() => launchSet(caQuestions.filter((q) => q.month === m.month), `CA ${m.month}`)}
                    style={{
                      padding: "9px 10px",
                      borderRadius: "10px",
                      border: "1px solid var(--glass-border)",
                      background: "var(--surface-sub)",
                      color: "var(--text-main)",
                      fontSize: "12px",
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      cursor: "pointer",
                    }}
                  >
                    <Calendar size={13} color="var(--accent)" />
                    <span>{m.month}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="ca-bottom-grid">
            <div className="glass-panel" style={{ padding: "20px", display: "grid", gap: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontWeight: 800, fontSize: "15.5px", display: "flex", alignItems: "center", gap: "8px" }}>
                  <Layers size={18} color="var(--accent)" /> Subject-wise Current Affairs
                </span>
                <button
                  onClick={() => setSubTab("subject")}
                  style={{ background: "none", border: "none", color: "var(--accent)", fontWeight: 700, fontSize: "12px", cursor: "pointer" }}
                >
                  All 12 →
                </button>
              </div>

              <div className="ca-subjects-mini-grid">
                {stats.bySubject.slice(0, 10).map((subj) => (
                  <button
                    key={subj.name}
                    onClick={() => {
                      setSelectedSubjectDetail(subj);
                      setSubTab("subject");
                    }}
                    className="glass-panel glass-interactive"
                    style={{
                      padding: "14px 10px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      textAlign: "center",
                      gap: "7px",
                      width: "100%",
                      color: "var(--text-main)",
                    }}
                  >
                    <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: subj.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <subj.icon size={18} color={subj.color} />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: "12px", lineHeight: 1.25 }}>{subj.name}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-panel" style={{ padding: "20px", display: "grid", gap: "12px", alignContent: "start" }}>
              <div style={{ fontWeight: 800, fontSize: "15.5px", display: "flex", alignItems: "center", gap: "8px" }}>
                <Zap size={18} color="#f59e0b" /> Quick Practice
              </div>
              <button
                onClick={() => launchSet(caQuestions, "CA 2026 (Mixed Practice)")}
                className="glass-btn glass-btn-primary"
                style={{ justifyContent: "space-between", padding: "12px 15px", width: "100%" }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Play size={15} fill="#fff" /> Practice CA 2026 (Mixed)
                </span>
                <ChevronRight size={16} />
              </button>
              <button
                onClick={() => setSubTab("month")}
                className="glass-btn"
                style={{ justifyContent: "space-between", padding: "12px 15px", width: "100%" }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Calendar size={15} color="var(--accent)" /> Monthly CA Test
                </span>
                <ChevronRight size={16} color="var(--text-muted)" />
              </button>
              <button
                onClick={() => setSubTab("subject")}
                className="glass-btn"
                style={{ justifyContent: "space-between", padding: "12px 15px", width: "100%" }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Layers size={15} color="var(--accent)" /> Subject-wise CA Test
                </span>
                <ChevronRight size={16} color="var(--text-muted)" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MONTH-WISE TAB ================= */}
      {subTab === "month" && (
        <div className="ca-months-full-grid">
          {stats.byMonth.map((m) => (
            <div key={m.month} className="glass-panel" style={{ padding: "18px", display: "grid", gap: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 800, fontSize: "15px" }}>{m.month}</span>
                <span style={{ fontSize: "11px", fontWeight: 800, color: "var(--accent)", background: "rgba(37,99,235,0.1)", padding: "3px 8px", borderRadius: "999px" }}>
                  {m.total} Q
                </span>
              </div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                Attempted: <b>{m.attempted}</b> • Completion: <b>{m.completion}%</b>
                {m.accuracy !== null ? ` • Acc: ${m.accuracy}%` : ""}
              </div>
              <div style={{ height: "6px", borderRadius: "999px", background: "var(--divider)", overflow: "hidden" }}>
                <div style={{ width: `${m.completion}%`, height: "100%", background: "var(--accent)", borderRadius: "999px" }} />
              </div>
              <button
                onClick={() => launchSet(caQuestions.filter((q) => q.month === m.month), `CA ${m.month}`)}
                className="glass-btn glass-btn-primary"
                style={{ padding: "8px 12px", fontSize: "12px" }}
              >
                {m.total > 0 ? "Start Practice" : "Open (Coming Soon)"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ================= SUBJECT-WISE TAB ================= */}
      {subTab === "subject" && (
        selectedSubjectDetail ? (
          <div className="glass-panel" style={{ padding: "22px", display: "grid", gap: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
              <h2 style={{ fontSize: "20px", fontWeight: 800, display: "flex", alignItems: "center", gap: "10px" }}>
                <selectedSubjectDetail.icon size={22} color={selectedSubjectDetail.color} />
                {selectedSubjectDetail.name}
              </h2>
              <button onClick={() => setSelectedSubjectDetail(null)} className="glass-btn">All Subjects</button>
            </div>
            <div className="pill-row">
              {selectedSubjectDetail.topics.map((topic) => (
                <span key={topic} style={{ padding: "6px 12px", borderRadius: "999px", background: selectedSubjectDetail.bg, color: selectedSubjectDetail.color, fontSize: "12px", fontWeight: 700 }}>
                  {topic}
                </span>
              ))}
            </div>
            <div style={{ fontSize: "13px", color: "var(--text-muted)" }}>
              Questions: <b>{selectedSubjectDetail.total}</b> • Attempted: <b>{selectedSubjectDetail.attempted}</b> • Completion: <b>{selectedSubjectDetail.completion}%</b>
            </div>
            <button
              onClick={() => launchSet(caQuestions.filter((q) => q.subject === selectedSubjectDetail.name), `CA 2026 • ${selectedSubjectDetail.name}`)}
              className="glass-btn glass-btn-primary"
              style={{ justifySelf: "start" }}
            >
              {selectedSubjectDetail.total > 0 ? "Start Practice" : "Coming Soon"} <ChevronRight size={15} />
            </button>
          </div>
        ) : (
          <div className="ca-months-full-grid">
            {stats.bySubject.map((s) => (
              <div key={s.name} className="glass-panel" style={{ padding: "18px", display: "grid", gap: "10px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: s.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <s.icon size={18} color={s.color} />
                  </div>
                  <div style={{ fontWeight: 800, fontSize: "14px" }}>{s.name}</div>
                </div>
                <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                  {s.total} Q • {s.attempted} attempted • {s.completion}% done
                </div>
                <button onClick={() => setSelectedSubjectDetail(s)} className="glass-btn" style={{ fontSize: "12px", padding: "7px 12px" }}>
                  View Topics →
                </button>
              </div>
            ))}
          </div>
        )
      )}

      {/* ================= PRACTICE TEST TAB ================= */}
      {subTab === "test" && (
        <div className="glass-panel" style={{ padding: "22px", display: "grid", gap: "14px", maxWidth: "640px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: 800 }}>Configure CA 2026 Practice Test</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px" }}>
            <div>
              <label style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Month</label>
              <select value={cfgMonth} onChange={(e) => setCfgMonth(e.target.value)} style={{ width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)" }}>
                <option value="All">All Months (2026)</option>
                {CA_MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Subject</label>
              <select value={cfgSubject} onChange={(e) => setCfgSubject(e.target.value)} style={{ width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)" }}>
                <option value="All">All Subjects</option>
                {CA_SUBJECTS.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Difficulty</label>
              <select value={cfgDifficulty} onChange={(e) => setCfgDifficulty(e.target.value)} style={{ width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)" }}>
                <option value="All">All</option>
                <option value="Easy">Easy</option>
                <option value="Moderate">Moderate</option>
                <option value="Difficult">Difficult</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Questions</label>
              <input type="number" min={1} max={100} value={cfgCount} onChange={(e) => setCfgCount(e.target.value)} style={{ width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)" }} />
            </div>
          </div>
          <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: 700, cursor: "pointer" }}>
            <input type="checkbox" checked={cfgTimed} onChange={(e) => setCfgTimed(e.target.checked)} />
            Enable Timed Mode ({cfgTimed ? `${(Number(cfgCount) || 10) * 2} mins • 2 min/question` : "Untimed"})
          </label>
          <button onClick={launchConfiguredTest} className="glass-btn glass-btn-primary" style={{ justifySelf: "start" }}>
            <Play size={15} fill="#fff" /> Start CA Test
          </button>
        </div>
      )}

      {/* ================= MY CA PROGRESS TAB ================= */}
      {subTab === "progress" && (
        <div style={{ display: "grid", gap: "16px" }}>
          <div className="grid-4">
            <div className="glass-panel" style={{ padding: "16px" }}>
              <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700 }}>Completion</div>
              <div style={{ fontSize: "24px", fontWeight: 800, color: "var(--accent)" }}>{stats.completion}%</div>
            </div>
            <div className="glass-panel" style={{ padding: "16px" }}>
              <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700 }}>Remaining</div>
              <div style={{ fontSize: "24px", fontWeight: 800 }}>{stats.remaining}</div>
            </div>
            <div className="glass-panel" style={{ padding: "16px" }}>
              <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700 }}>CA Accuracy</div>
              <div style={{ fontSize: "24px", fontWeight: 800, color: "#16a34a" }}>{stats.accuracy}%</div>
            </div>
            <div className="glass-panel" style={{ padding: "16px", display: "flex", alignItems: "center", gap: "10px" }}>
              <Bookmark size={20} color="#7c3aed" />
              <div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700 }}>CA Bookmarks</div>
                <div style={{ fontSize: "20px", fontWeight: 800 }}>{stats.caBookmarksCount}</div>
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: "20px", display: "grid", gap: "12px" }}>
            <h3 style={{ fontWeight: 800, fontSize: "15.5px" }}>Subject-wise CA Progress</h3>
            {stats.bySubject.map((s) => (
              <div key={s.name}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12.5px", marginBottom: "4px" }}>
                  <span style={{ fontWeight: 700 }}>{s.name}</span>
                  <span style={{ color: "var(--text-muted)" }}>{s.attempted}/{s.total} • {s.accuracy ?? 0}%</span>
                </div>
                <div style={{ height: "7px", borderRadius: "999px", background: "var(--divider)", overflow: "hidden" }}>
                  <div style={{ width: `${s.completion}%`, height: "100%", borderRadius: "999px", background: s.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}