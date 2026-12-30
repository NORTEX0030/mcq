import React, { useMemo } from "react";
import {
  Target,
  FileCheck,
  Layers,
  BookOpen,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Zap,
  Calendar,
  Bookmark,
  BarChart3,
  Play,
  Leaf,
  Scale,
  TrendingUp,
  Atom,
  Globe,
  Landmark,
  MapPin,
} from "lucide-react";

export const DASHBOARD_SUBJECTS = [
  {
    name: "Environment & Ecology",
    match: ["Environment & Ecology", "Environment", "Ecology", "Environment and Ecology"],
    icon: Leaf,
    color: "#16a34a",
    bg: "rgba(22, 163, 74, 0.12)",
  },
  {
    name: "Polity & Governance",
    match: ["Polity & Governance", "Indian Polity", "Polity", "Governance", "Polity and Governance"],
    icon: Scale,
    color: "#4f46e5",
    bg: "rgba(79, 70, 229, 0.12)",
  },
  {
    name: "Economy",
    match: ["Economy", "Indian Economy", "Economics"],
    icon: TrendingUp,
    color: "#d97706",
    bg: "rgba(217, 119, 6, 0.12)",
  },
  {
    name: "Science & Technology",
    match: ["Science & Technology", "Science & Tech", "S&T", "Science and Technology"],
    icon: Atom,
    color: "#0284c7",
    bg: "rgba(2, 132, 199, 0.12)",
  },
  {
    name: "International Relations",
    match: ["International Relations", "IR"],
    icon: Globe,
    color: "#e11d48",
    bg: "rgba(225, 29, 72, 0.12)",
  },
  {
    name: "History & Culture",
    match: [
      "Ancient History",
      "Medieval History",
      "Modern History",
      "Art & Culture",
      "Art and Culture",
      "History & Culture",
      "History",
    ],
    icon: Landmark,
    color: "#0d9488",
    bg: "rgba(13, 148, 136, 0.12)",
  },
  {
    name: "Geography",
    match: ["Geography", "Indian Geography", "World Geography", "Physical Geography"],
    icon: MapPin,
    color: "#7c3aed",
    bg: "rgba(124, 58, 237, 0.12)",
  },
];

export default function DashboardView({
  history = {},
  bookmarks = [],
  onNavigate,
  onStartSubject,
  onQuickAction,
  dailyTarget = 50,
}) {
  const stats = useMemo(() => {
    const entries = Object.values(history);
    const attempted = entries.length;
    const correct = entries.filter((e) => e.isCorrect).length;
    const incorrect = Math.max(0, attempted - correct);
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    // Last attempted entry for Continue Learning
    const sorted = [...entries].sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const latest = sorted[0] || null;

    // Subject progress map (case-insensitive & trimmed to prevent mismatches)
    const subjectProgress = {};
    DASHBOARD_SUBJECTS.forEach((subj) => {
      const normalizedMatch = subj.match.map((m) => m.trim().toLowerCase());
      const hits = entries.filter(
        (e) => e.subject && normalizedMatch.includes(String(e.subject).trim().toLowerCase())
      );
      const c = hits.filter((e) => e.isCorrect).length;
      subjectProgress[subj.name] = {
        attempted: hits.length,
        accuracy: hits.length > 0 ? Math.round((c / hits.length) * 100) : null,
      };
    });

    return { attempted, correct, incorrect, accuracy, latest, subjectProgress };
  }, [history]);

  const ringSize = 118;
  const stroke = 12;
  const r = (ringSize - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (stats.accuracy / 100) * circ;

  const latestSubject = stats.latest?.subject || "No attempts yet";
  const latestTopic =
    stats.latest?.topic || (stats.latest ? "Recent Practice" : "Start a quiz to track progress");
  const latestMatchedConfig = stats.latest?.subject
    ? DASHBOARD_SUBJECTS.find((s) =>
        s.match.some(
          (m) => m.trim().toLowerCase() === String(stats.latest.subject).trim().toLowerCase()
        )
      )
    : null;
  const latestPct = latestMatchedConfig
    ? stats.subjectProgress[latestMatchedConfig.name]?.accuracy ?? 0
    : 0;

  return (
    <div className="page-enter" style={{ display: "grid", gap: "18px" }}>
      {/* Hero Banner */}
      <section
        className="glass-panel dash-hero"
        style={{
          position: "relative",
          overflow: "hidden",
          padding: "26px 24px",
          background:
            "linear-gradient(120deg, rgba(255,255,255,0.92) 0%, rgba(224,242,254,0.88) 55%, rgba(191,219,254,0.72) 100%)",
        }}
      >
        {/* Subtle Institutional Dome Silhouette */}
        <svg
          aria-hidden="true"
          viewBox="0 0 260 140"
          style={{
            position: "absolute",
            right: "12px",
            bottom: "-6px",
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
          <rect x="58" y="84" width="12" height="44" fill="#e0f2fe" />
          <rect x="82" y="84" width="12" height="44" fill="#e0f2fe" />
          <rect x="106" y="84" width="12" height="44" fill="#e0f2fe" />
          <rect x="130" y="84" width="12" height="44" fill="#e0f2fe" />
          <rect x="154" y="84" width="12" height="44" fill="#e0f2fe" />
          <rect x="178" y="84" width="12" height="44" fill="#e0f2fe" />
        </svg>

        <div style={{ position: "relative", zIndex: 1, maxWidth: "680px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
            <div
              style={{
                width: "4px",
                height: "44px",
                borderRadius: "4px",
                background: "linear-gradient(180deg, #1d4ed8, #3b82f6)",
              }}
            />
            <div>
              <h1
                style={{
                  fontSize: "clamp(20px, 3.2vw, 28px)",
                  fontWeight: 800,
                  color: "#0f172a",
                  letterSpacing: "-0.02em",
                }}
              >
                UPSC CSE MCQ Practice Platform
              </h1>
              <p style={{ fontSize: "13.5px", color: "#334155", fontWeight: 500, marginTop: "2px" }}>
                Subject-wise MCQs • Topic Tests • Full-length Mocks • PYQs (Prelims)
              </p>
            </div>
          </div>

          <div className="pill-row" style={{ marginTop: "14px", alignItems: "center" }}>
            <span
              style={{
                padding: "5px 14px",
                borderRadius: "999px",
                background: "linear-gradient(135deg, #1d4ed8, #2563eb)",
                color: "#fff",
                fontSize: "12px",
                fontWeight: 700,
              }}
            >
              GS (Prelims)
            </span>
            <span style={{ fontSize: "12.5px", color: "#334155", fontWeight: 600 }}>
              Environment | Polity | Economy | S&T | And More
            </span>
          </div>
        </div>
      </section>

      {/* Four Main Feature Cards */}
      <section className="grid-4">
        {[
          {
            id: "practice",
            title: "Practice Questions",
            sub: "Topic-wise & Mixed Practice",
            icon: Target,
            color: "#2563eb",
            bg: "rgba(37, 99, 235, 0.12)",
          },
          {
            id: "mock",
            title: "Mock Tests",
            sub: "Prelims Simulation",
            icon: FileCheck,
            color: "#7c3aed",
            bg: "rgba(124, 58, 237, 0.12)",
          },
          {
            id: "subjects",
            title: "Subject-wise",
            sub: "All GS Subjects",
            icon: Layers,
            color: "#059669",
            bg: "rgba(5, 150, 105, 0.12)",
          },
          {
            id: "pyq",
            title: "PYQs (Prelims)",
            sub: "Year-wise Questions",
            icon: BookOpen,
            color: "#d97706",
            bg: "rgba(217, 119, 6, 0.12)",
          },
        ].map((card) => (
          <button
            key={card.id}
            onClick={() => onNavigate(card.id)}
            className="glass-panel glass-interactive"
            style={{
              padding: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              textAlign: "left",
              width: "100%",
              color: "var(--text-main)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "12px",
                  background: card.bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <card.icon size={21} color={card.color} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 800,
                    fontSize: "14px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {card.title}
                </div>
                <div style={{ fontSize: "11.5px", color: "var(--text-muted)", marginTop: "2px" }}>
                  {card.sub}
                </div>
              </div>
            </div>
            <ChevronRight size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
          </button>
        ))}
      </section>

      {/* 3-Column Row: Preparation Overview | Quick Start | Continue Learning */}
      <section className="dash-middle-grid">
        {/* Preparation Overview */}
        <div className="glass-panel" style={{ padding: "20px", display: "grid", gap: "14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 800, fontSize: "15.5px" }}>
            <BarChart3 size={18} color="var(--accent)" />
            Your Preparation Overview
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-around",
              gap: "18px",
            }}
          >
            <div style={{ position: "relative", width: ringSize, height: ringSize, flexShrink: 0 }}>
              <svg width={ringSize} height={ringSize} style={{ transform: "rotate(-90deg)" }}>
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={r}
                  fill="none"
                  stroke="var(--divider)"
                  strokeWidth={stroke}
                />
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={r}
                  fill="none"
                  stroke="url(#dashRingGrad)"
                  strokeWidth={stroke}
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                  style={{ transition: "stroke-dashoffset 0.6s ease" }}
                />
                <defs>
                  <linearGradient id="dashRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#1d4ed8" />
                    <stop offset="100%" stopColor="#38bdf8" />
                  </linearGradient>
                </defs>
              </svg>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span style={{ fontSize: "24px", fontWeight: 800 }}>{stats.accuracy}%</span>
                <span style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: 700 }}>
                  Accuracy
                </span>
              </div>
            </div>

            <div style={{ display: "grid", gap: "12px", minWidth: "150px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <Target size={19} color="#2563eb" />
                <div>
                  <div style={{ fontSize: "18px", fontWeight: 800, lineHeight: 1.1 }}>
                    {stats.attempted}
                  </div>
                  <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                    Questions Attempted
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <CheckCircle2 size={19} color="#16a34a" />
                <div>
                  <div style={{ fontSize: "18px", fontWeight: 800, lineHeight: 1.1 }}>
                    {stats.correct}
                  </div>
                  <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Correct Answers</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <XCircle size={19} color="#dc2626" />
                <div>
                  <div style={{ fontSize: "18px", fontWeight: 800, lineHeight: 1.1 }}>
                    {stats.incorrect}
                  </div>
                  <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                    Incorrect Answers
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Start */}
        <div className="glass-panel" style={{ padding: "20px", display: "grid", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 800, fontSize: "15.5px" }}>
            <Zap size={18} color="#f59e0b" />
            Quick Start
          </div>

          <div style={{ display: "grid", gap: "8px" }}>
            {[
              { id: "today", label: `Today's Practice (${dailyTarget} MCQs)`, icon: Play, color: "#1d4ed8" },
              { id: "mock", label: "Weekly Mock Test", icon: Calendar, color: "#7c3aed" },
              { id: "bookmarks", label: `Revise Bookmarks (${bookmarks.length})`, icon: Bookmark, color: "#059669" },
              { id: "analysis", label: "Analyse Performance", icon: BarChart3, color: "#d97706" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => onQuickAction(item.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 12px",
                  borderRadius: "12px",
                  border: "1px solid var(--glass-border)",
                  background: "var(--surface-sub)",
                  color: "var(--text-main)",
                  fontSize: "13px",
                  fontWeight: 700,
                  cursor: "pointer",
                  width: "100%",
                  textAlign: "left",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: "9px", minWidth: 0 }}>
                  <item.icon size={15} color={item.color} style={{ flexShrink: 0 }} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {item.label}
                  </span>
                </span>
                <ChevronRight size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
              </button>
            ))}
          </div>
        </div>

        {/* Continue Learning */}
        <div
          className="glass-panel"
          style={{
            padding: "20px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: "14px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontWeight: 800, fontSize: "15.5px" }}>Continue Learning</span>
            <button
              onClick={() => onQuickAction("resume")}
              aria-label="Resume learning"
              style={{
                width: "30px",
                height: "30px",
                borderRadius: "50%",
                border: "none",
                background: "var(--accent)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <Play size={13} fill="#fff" />
            </button>
          </div>

          <div
            style={{
              height: "74px",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 60%, #38bdf8 100%)",
              display: "flex",
              alignItems: "flex-end",
              padding: "10px 12px",
              color: "#fff",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.02em",
            }}
          >
            {stats.latest ? "RESUME RECENT SESSION" : "READY TO BEGIN"}
          </div>

          <div>
            <div style={{ fontWeight: 800, fontSize: "14.5px" }}>{latestSubject}</div>
            <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "2px" }}>
              {latestTopic}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "10px" }}>
              <div
                style={{
                  flex: 1,
                  height: "7px",
                  borderRadius: "999px",
                  background: "var(--divider)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${latestPct}%`,
                    height: "100%",
                    borderRadius: "999px",
                    background: "linear-gradient(90deg, #1d4ed8, #38bdf8)",
                    transition: "width 0.5s ease",
                  }}
                />
              </div>
              <span style={{ fontSize: "12px", fontWeight: 800, color: "var(--accent)" }}>
                {latestPct}%
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Explore by Subject */}
      <section style={{ display: "grid", gap: "12px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <h2
            style={{
              fontSize: "17px",
              fontWeight: 800,
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <Layers size={18} color="var(--accent)" />
            Explore by Subject
          </h2>
          <button
            onClick={() => onNavigate("subjects")}
            style={{
              background: "none",
              border: "none",
              color: "var(--accent)",
              fontWeight: 700,
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            View All →
          </button>
        </div>

        <div className="dash-subjects-grid">
          {DASHBOARD_SUBJECTS.map((subj) => {
            const p = stats.subjectProgress[subj.name];
            return (
              <button
                key={subj.name}
                onClick={() => onStartSubject(subj.name, subj.match)}
                className="glass-panel glass-interactive"
                style={{
                  padding: "16px 12px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  gap: "8px",
                  width: "100%",
                  color: "var(--text-main)",
                }}
              >
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "12px",
                    background: subj.bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <subj.icon size={20} color={subj.color} />
                </div>
                <div style={{ fontWeight: 700, fontSize: "12.5px", lineHeight: 1.3 }}>
                  {subj.name}
                </div>
                {p?.accuracy !== null && (
                  <div style={{ fontSize: "11px", fontWeight: 800, color: subj.color }}>
                    {p.accuracy}% • {p.attempted} Q
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}