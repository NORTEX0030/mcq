import React, { useState, useMemo } from "react";
import {
  BarChart3,
  FileCheck,
  CheckCircle2,
  XCircle,
  Target,
  Clock,
  Layers,
  BookOpen,
  History,
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  ChevronRight,
  Leaf,
  Scale,
  Atom,
  Globe,
  Landmark,
  MapPin,
  Users,
  Sprout,
  Shield,
} from "lucide-react";

const GS_SUBJECT_META = [
  { name: "Environment & Ecology", aliases: ["Environment & Ecology", "Environment"], icon: Leaf, color: "#16a34a" },
  { name: "Polity & Governance", aliases: ["Polity & Governance", "Polity"], icon: Scale, color: "#4f46e5" },
  { name: "Economy", aliases: ["Economy"], icon: TrendingUp, color: "#d97706" },
  { name: "Science & Technology", aliases: ["Science & Technology", "Science & Tech"], icon: Atom, color: "#0284c7" },
  { name: "International Relations", aliases: ["International Relations", "IR"], icon: Globe, color: "#e11d48" },
  { name: "History & Culture", aliases: ["Ancient History", "Medieval History", "Modern History", "Art & Culture", "History & Culture"], icon: Landmark, color: "#0d9488" },
  { name: "Geography", aliases: ["Geography"], icon: MapPin, color: "#7c3aed" },
  { name: "Social Issues", aliases: ["Social Issues"], icon: Users, color: "#ea580c" },
  { name: "Agriculture", aliases: ["Agriculture"], icon: Sprout, color: "#15803d" },
  { name: "Internal Security", aliases: ["Internal Security"], icon: Shield, color: "#0369a1" },
  { name: "Disaster Management", aliases: ["Disaster Management"], icon: AlertTriangle, color: "#dc2626" },
];

const CSAT_CATEGORIES = [
  "Reading Comprehension",
  "Logical Reasoning",
  "Analytical Ability",
  "Basic Numeracy",
  "Data Interpretation",
  "Decision Making & Problem Solving",
];

function formatDuration(sec) {
  if (!sec || sec <= 0) return "0m";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export default function TestAnalysisView({
  history = {},
  questions = [],
  onNavigate,
  onStartQuiz,
}) {
  const [activeTab, setActiveTab] = useState("overall"); // overall | gs | csat | subject | topic | history
  const [trendMetric, setTrendMetric] = useState("accuracy"); // accuracy | score | correct
  const [dateRange, setDateRange] = useState("all"); // 7 | 30 | 90 | all
  const [subjectSort, setSubjectSort] = useState("most"); // highest | lowest | most | least
  const [selectedTopicSubject, setSelectedTopicSubject] = useState("All");
  const [historyFilter, setHistoryFilter] = useState("ALL"); // ALL | GS | CSAT

  // Load completed mock tests from localStorage
  const completedTests = useMemo(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("upsc_mock_history") || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }, []);

  // Question lookup map for paper/subject/topic metadata
  const qMap = useMemo(() => {
    const m = {};
    questions.forEach((q) => { m[q.id] = q; });
    return m;
  }, [questions]);

  // Filter completed tests by active paper tab & date range
  const filteredTests = useMemo(() => {
    const now = Date.now();
    const maxAgeMs = dateRange === "all" ? Infinity : Number(dateRange) * 86400000;
    return completedTests.filter((t) => {
      const ageOk = !t.submittedAt || now - new Date(t.submittedAt).getTime() <= maxAgeMs;
      if (!ageOk) return false;
      if (activeTab === "gs") return t.config?.paper === "GS";
      if (activeTab === "csat") return t.config?.paper === "CSAT";
      if (activeTab === "history" && historyFilter !== "ALL") return t.config?.paper === historyFilter;
      return true;
    });
  }, [completedTests, activeTab, dateRange, historyFilter]);

  // Filter individual attempted questions in `history` by paper & date range
  const filteredAttempts = useMemo(() => {
    const now = Date.now();
    const maxAgeMs = dateRange === "all" ? Infinity : Number(dateRange) * 86400000;
    return Object.entries(history)
      .map(([id, entry]) => {
        const meta = qMap[id] || {};
        return {
          id,
          ...entry,
          paper: entry.paper || meta.paper || "GS",
          subject: entry.subject || meta.subject || "General",
          topic: entry.topic || meta.topic || "General",
        };
      })
      .filter((a) => {
        const ageOk = !a.ts || now - a.ts <= maxAgeMs;
        if (!ageOk) return false;
        if (activeTab === "gs") return a.paper === "GS";
        if (activeTab === "csat") return a.paper === "CSAT";
        return true;
      });
  }, [history, qMap, activeTab, dateRange]);

  // Aggregate KPI metrics
  const kpis = useMemo(() => {
    const correct = filteredAttempts.filter((a) => a.isCorrect).length;
    const incorrect = filteredAttempts.length - correct;
    const attempted = correct + incorrect;
    const accuracy = attempted > 0 ? Number(((correct / attempted) * 100).toFixed(1)) : 0;
    const totalTestTimeSec = filteredTests.reduce((sum, t) => sum + (t.timeTakenSec || 0), 0);
    const totalUnattempted = filteredTests.reduce((sum, t) => sum + (t.unattempted || 0), 0);
    const avgTimePerQ =
      filteredTests.length > 0 && totalTestTimeSec > 0
        ? Math.round(totalTestTimeSec / Math.max(1, filteredTests.reduce((s, t) => s + (t.correct || 0) + (t.incorrect || 0), 0)))
        : 0;
    const durations = filteredTests.map((t) => t.timeTakenSec || 0).filter((d) => d > 0);
    const fastest = durations.length > 0 ? Math.min(...durations) : 0;
    const slowest = durations.length > 0 ? Math.max(...durations) : 0;

    return {
      testsAttempted: filteredTests.length,
      correct,
      incorrect,
      attempted,
      unattempted: totalUnattempted,
      accuracy,
      totalTestTimeSec,
      avgTimePerQ,
      fastest,
      slowest,
    };
  }, [filteredAttempts, filteredTests]);

  // Subject-wise stats (updates live as MCQs are solved)
  const subjectStats = useMemo(() => {
    const list = GS_SUBJECT_META.map((meta) => {
      const hits = filteredAttempts.filter((a) => meta.aliases.includes(a.subject));
      const correct = hits.filter((a) => a.isCorrect).length;
      const incorrect = hits.length - correct;
      const accuracy = hits.length > 0 ? Math.round((correct / hits.length) * 100) : 0;
      const totalAvailable = questions.filter((q) => meta.aliases.includes(q.subject)).length;
      return {
        ...meta,
        attempted: hits.length,
        correct,
        incorrect,
        accuracy,
        totalAvailable,
      };
    });

    if (subjectSort === "highest") return [...list].sort((a, b) => b.accuracy - a.accuracy);
    if (subjectSort === "lowest") return [...list].sort((a, b) => a.accuracy - b.accuracy);
    if (subjectSort === "least") return [...list].sort((a, b) => a.attempted - b.attempted);
    return [...list].sort((a, b) => b.attempted - a.attempted);
  }, [filteredAttempts, questions, subjectSort]);

  // CSAT category stats
  const csatStats = useMemo(() => {
    return CSAT_CATEGORIES.map((cat) => {
      const hits = filteredAttempts.filter((a) => a.paper === "CSAT" && (a.subject === cat || a.topic === cat));
      const correct = hits.filter((a) => a.isCorrect).length;
      const incorrect = hits.length - correct;
      return {
        name: cat,
        attempted: hits.length,
        correct,
        incorrect,
        accuracy: hits.length > 0 ? Math.round((correct / hits.length) * 100) : 0,
      };
    });
  }, [filteredAttempts]);

  // Topic-wise stats
  const topicStats = useMemo(() => {
    const map = {};
    filteredAttempts.forEach((a) => {
      if (selectedTopicSubject !== "All" && a.subject !== selectedTopicSubject) return;
      const key = `${a.subject}|||${a.topic}`;
      if (!map[key]) map[key] = { subject: a.subject, topic: a.topic, attempted: 0, correct: 0, incorrect: 0 };
      map[key].attempted += 1;
      if (a.isCorrect) map[key].correct += 1;
      else map[key].incorrect += 1;
    });
    return Object.values(map)
      .map((t) => ({ ...t, accuracy: t.attempted > 0 ? Math.round((t.correct / t.attempted) * 100) : 0 }))
      .sort((a, b) => b.attempted - a.attempted);
  }, [filteredAttempts, selectedTopicSubject]);

  // Strengths & Weaknesses (with minimum sample threshold check)
  const MIN_SAMPLE = 3; // reliable classification once >= 3 evaluated questions
  const strengths = subjectStats.filter((s) => s.attempted >= MIN_SAMPLE && s.accuracy >= 70);
  const weakAreas = subjectStats.filter((s) => s.attempted >= MIN_SAMPLE && s.accuracy < 60);

  // Dual-color Doughnut SVG math (Green = Correct, Red = Incorrect)
  const ringSize = 136;
  const stroke = 16;
  const r = (ringSize - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const totalDist = Math.max(1, kpis.correct + kpis.incorrect + kpis.unattempted);
  const correctLen = (kpis.correct / totalDist) * circ;
  const incorrectLen = (kpis.incorrect / totalDist) * circ;

  // Score Trend SVG Line Chart points
  const trendData = useMemo(() => {
    const rev = [...filteredTests].reverse().slice(-10);
    return rev.map((t, i) => ({
      label: `T${i + 1}`,
      title: t.config?.title || `Test ${i + 1}`,
      accuracy: t.accuracy || 0,
      score: t.score || 0,
      correct: t.correct || 0,
      maxScore: t.maxScore || 200,
    }));
  }, [filteredTests]);

  const maxTrendVal =
    trendMetric === "accuracy"
      ? 100
      : Math.max(10, ...trendData.map((d) => (trendMetric === "score" ? d.maxScore : d.correct)));

  return (
    <div className="page-enter" style={{ display: "grid", gap: "18px" }}>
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
        <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div style={{ width: "46px", height: "46px", borderRadius: "13px", background: "linear-gradient(135deg, #1d4ed8, #3b82f6)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flexShrink: 0 }}>
              <BarChart3 size={23} />
            </div>
            <div>
              <h1 style={{ fontSize: "clamp(20px, 3vw, 27px)", fontWeight: 800, color: "#0f172a" }}>Test Analysis</h1>
              <p style={{ fontSize: "13.5px", color: "#334155", marginTop: "2px" }}>
                Analyse your performance, identify weak areas and track your improvement.
              </p>
            </div>
          </div>

          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            style={{ padding: "8px 12px", borderRadius: "10px", border: "1px solid rgba(15,23,42,0.12)", background: "rgba(255,255,255,0.9)", color: "#0f172a", fontSize: "12.5px", fontWeight: 700 }}
          >
            <option value="all">All Time</option>
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 3 Months</option>
          </select>
        </div>
      </section>

      {/* 6 Navigation Tabs */}
      <div className="glass-panel ta-tabs-bar" style={{ padding: "6px", display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: "6px" }}>
        {[
          { id: "overall", label: "Overall", icon: BarChart3 },
          { id: "gs", label: "GS (Paper-I)", icon: Layers },
          { id: "csat", label: "CSAT (Paper-II)", icon: BookOpen },
          { id: "subject", label: "Subject-wise", icon: Target },
          { id: "topic", label: "Topic-wise", icon: FileCheck },
          { id: "history", label: "Test History", icon: History },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`glass-btn ${active ? "glass-btn-primary" : ""}`}
              style={{ border: active ? "none" : "1px solid transparent", background: active ? undefined : "transparent", padding: "9px 6px", fontSize: "12px" }}
            >
              <tab.icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 5 Performance Summary KPI Cards */}
      <div className="ta-kpi-grid">
        {[
          { label: "Tests Attempted", val: kpis.testsAttempted, icon: FileCheck, color: "#2563eb", bg: "rgba(37,99,235,0.12)" },
          { label: "Correct Answers", val: kpis.correct, icon: CheckCircle2, color: "#16a34a", bg: "rgba(22,163,74,0.12)" },
          { label: "Incorrect Answers", val: kpis.incorrect, icon: XCircle, color: "#dc2626", bg: "rgba(220,38,38,0.12)" },
          { label: "Overall Accuracy", val: `${kpis.accuracy}%`, icon: Target, color: "#1d4ed8", bg: "rgba(29,78,216,0.12)" },
          { label: "Total Test Time", val: formatDuration(kpis.totalTestTimeSec), icon: Clock, color: "#7c3aed", bg: "rgba(124,58,237,0.12)" },
        ].map((s) => (
          <div key={s.label} className="glass-panel" style={{ padding: "14px 15px", display: "flex", alignItems: "center", gap: "11px" }}>
            <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <s.icon size={19} color={s.color} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: "20px", fontWeight: 800, lineHeight: 1.1 }}>{s.val}</div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 600 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ================= OVERALL / GS / CSAT VIEW ================= */}
      {(activeTab === "overall" || activeTab === "gs" || activeTab === "csat") && (
        <div style={{ display: "grid", gap: "16px" }}>
          {/* Row 1: Score Trend | Performance Breakdown (Circular Green/Red) | Time Management */}
          <div className="ta-middle-grid">
            {/* Score Trend Line Chart */}
            <div className="glass-panel" style={{ padding: "18px", display: "grid", gap: "12px", alignContent: "start" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <span style={{ fontWeight: 800, fontSize: "15px", display: "flex", alignItems: "center", gap: "7px" }}>
                  <TrendingUp size={17} color="var(--accent)" /> Score Trend
                </span>
                <select
                  value={trendMetric}
                  onChange={(e) => setTrendMetric(e.target.value)}
                  style={{ padding: "5px 9px", borderRadius: "8px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)", fontSize: "11.5px", fontWeight: 700 }}
                >
                  <option value="accuracy">Accuracy %</option>
                  <option value="score">Marks Obtained</option>
                  <option value="correct">Correct Answers</option>
                </select>
              </div>

              {trendData.length < 2 ? (
                <div style={{ padding: "28px 12px", textAlign: "center", color: "var(--text-muted)", fontSize: "13px" }}>
                  Not enough completed mock tests yet to plot a trend line. Complete at least 2 tests to track progression.
                </div>
              ) : (
                <svg viewBox="0 0 320 140" style={{ width: "100%", height: "140px", overflow: "visible" }}>
                  {[0, 25, 50, 75, 100].map((pct) => {
                    const y = 120 - (pct / 100) * 100;
                    return (
                      <g key={pct}>
                        <line x1="28" y1={y} x2="310" y2={y} stroke="var(--divider)" strokeWidth="1" />
                        <text x="0" y={y + 3} fontSize="9" fill="var(--text-muted)">{pct}</text>
                      </g>
                    );
                  })}
                  <polyline
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={trendData
                      .map((d, i) => {
                        const x = 35 + (i / Math.max(1, trendData.length - 1)) * 270;
                        const y = 120 - ((d[trendMetric] || 0) / Math.max(1, maxTrendVal)) * 100;
                        return `${x},${y}`;
                      })
                      .join(" ")}
                  />
                  {trendData.map((d, i) => {
                    const x = 35 + (i / Math.max(1, trendData.length - 1)) * 270;
                    const y = 120 - ((d[trendMetric] || 0) / Math.max(1, maxTrendVal)) * 100;
                    return (
                      <g key={d.label}>
                        <circle cx={x} cy={y} r="4" fill="#fff" stroke="var(--accent)" strokeWidth="2.2" />
                        <text x={x} y="136" fontSize="9.5" textAnchor="middle" fill="var(--text-muted)">{d.label}</text>
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>

            {/* Circular Performance Breakdown (Green = Correct, Red = Incorrect) */}
            <div className="glass-panel" style={{ padding: "18px", display: "grid", gap: "12px", alignContent: "start" }}>
              <div style={{ fontWeight: 800, fontSize: "15px", display: "flex", alignItems: "center", gap: "7px" }}>
                <Target size={17} color="var(--accent)" /> Performance Breakdown
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-around", gap: "14px" }}>
                <div style={{ position: "relative", width: ringSize, height: ringSize }}>
                  <svg width={ringSize} height={ringSize} style={{ transform: "rotate(-90deg)" }}>
                    <circle cx={ringSize / 2} cy={ringSize / 2} r={r} fill="none" stroke="var(--divider)" strokeWidth={stroke} />
                    {kpis.correct > 0 && (
                      <circle cx={ringSize / 2} cy={ringSize / 2} r={r} fill="none" stroke="#16a34a" strokeWidth={stroke} strokeDasharray={`${correctLen} ${circ}`} strokeDashoffset={0} />
                    )}
                    {kpis.incorrect > 0 && (
                      <circle cx={ringSize / 2} cy={ringSize / 2} r={r} fill="none" stroke="#dc2626" strokeWidth={stroke} strokeDasharray={`${incorrectLen} ${circ}`} strokeDashoffset={-correctLen} />
                    )}
                  </svg>
                  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ fontSize: "21px", fontWeight: 800 }}>{kpis.accuracy}%</span>
                    <span style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: 700 }}>Accuracy</span>
                  </div>
                </div>

                <div style={{ display: "grid", gap: "9px", fontSize: "12.5px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#16a34a" }} />
                    <span>Correct (<b>{kpis.correct}</b>)</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#dc2626" }} />
                    <span>Incorrect (<b>{kpis.incorrect}</b>)</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ width: "10px", height: "10px", borderRadius: "3px", background: "var(--divider)" }} />
                    <span>Unattempted (<b>{kpis.unattempted}</b>)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Time Management */}
            <div className="glass-panel" style={{ padding: "18px", display: "grid", gap: "12px", alignContent: "start" }}>
              <div style={{ fontWeight: 800, fontSize: "15px", display: "flex", alignItems: "center", gap: "7px" }}>
                <Clock size={17} color="var(--accent)" /> Time Management
              </div>
              <div style={{ display: "grid", gap: "10px" }}>
                {[
                  { label: "Avg. Time / Question", val: kpis.avgTimePerQ > 0 ? formatDuration(kpis.avgTimePerQ) : "—" },
                  { label: "Fastest Test", val: kpis.fastest > 0 ? formatDuration(kpis.fastest) : "—" },
                  { label: "Slowest Test", val: kpis.slowest > 0 ? formatDuration(kpis.slowest) : "—" },
                ].map((item) => (
                  <div key={item.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", borderRadius: "10px", background: "var(--surface-sub)", fontSize: "13px" }}>
                    <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>{item.label}</span>
                    <b style={{ color: "var(--text-main)" }}>{item.val}</b>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Row 2: Subject-wise (Dual Green/Red Bars) | Strengths & Weaknesses | Recent Tests */}
          <div className="ta-bottom-grid">
            <div className="glass-panel" style={{ padding: "18px", display: "grid", gap: "12px", alignContent: "start" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 800, fontSize: "15px", display: "flex", alignItems: "center", gap: "7px" }}>
                  <Layers size={17} color="var(--accent)" />
                  {activeTab === "csat" ? "CSAT Category Performance" : "Subject-wise Performance (GS)"}
                </span>
                <button onClick={() => setActiveTab("subject")} style={{ background: "none", border: "none", color: "var(--accent)", fontWeight: 700, fontSize: "12px", cursor: "pointer" }}>
                  View All →
                </button>
              </div>

              <div style={{ display: "grid", gap: "11px" }}>
                {(activeTab === "csat" ? csatStats : subjectStats.slice(0, 6)).map((s) => {
                  const total = Math.max(1, s.correct + s.incorrect);
                  const greenPct = s.attempted > 0 ? (s.correct / total) * 100 : 0;
                  const redPct = s.attempted > 0 ? (s.incorrect / total) * 100 : 0;
                  return (
                    <div key={s.name} style={{ display: "grid", gap: "4px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12.5px" }}>
                        <span style={{ fontWeight: 700 }}>{s.name}</span>
                        <span style={{ color: "var(--text-muted)", fontWeight: 700 }}>
                          {s.attempted} Q • <span style={{ color: "#16a34a" }}>{s.correct}✓</span> <span style={{ color: "#dc2626" }}>{s.incorrect}✗</span> ({s.accuracy}%)
                        </span>
                      </div>
                      {/* Dual-colour progress bar: Green for Right, Red for Wrong */}
                      <div style={{ height: "9px", borderRadius: "999px", background: "var(--divider)", display: "flex", overflow: "hidden" }}>
                        <div style={{ width: `${greenPct}%`, height: "100%", background: "#16a34a", transition: "width 0.4s ease" }} />
                        <div style={{ width: `${redPct}%`, height: "100%", background: "#dc2626", transition: "width 0.4s ease" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="glass-panel" style={{ padding: "18px", display: "grid", gap: "12px", alignContent: "start" }}>
              <div style={{ fontWeight: 800, fontSize: "15px", display: "flex", alignItems: "center", gap: "7px" }}>
                <ShieldCheck size={17} color="var(--accent)" /> Strengths & Weaknesses
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div style={{ padding: "10px", borderRadius: "12px", background: "rgba(22,163,74,0.09)", border: "1px solid rgba(22,163,74,0.2)" }}>
                  <div style={{ fontWeight: 800, fontSize: "12px", color: "#15803d", marginBottom: "6px" }}>✓ Strengths</div>
                  {strengths.length === 0 ? (
                    <div style={{ fontSize: "11.5px", color: "var(--text-muted)" }}>Solve more questions to identify strengths.</div>
                  ) : (
                    strengths.slice(0, 4).map((s) => (
                      <div key={s.name} style={{ fontSize: "12px", fontWeight: 700, marginBottom: "3px" }}>{s.name} ({s.accuracy}%)</div>
                    ))
                  )}
                </div>
                <div style={{ padding: "10px", borderRadius: "12px", background: "rgba(220,38,38,0.09)", border: "1px solid rgba(220,38,38,0.2)" }}>
                  <div style={{ fontWeight: 800, fontSize: "12px", color: "#b91c1c", marginBottom: "6px" }}>▲ Areas to Improve</div>
                  {weakAreas.length === 0 ? (
                    <div style={{ fontSize: "11.5px", color: "var(--text-muted)" }}>Insufficient data or all areas on track.</div>
                  ) : (
                    weakAreas.slice(0, 4).map((s) => (
                      <div key={s.name} style={{ fontSize: "12px", fontWeight: 700, marginBottom: "3px" }}>{s.name} ({s.accuracy}%)</div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Recent Tests */}
            <div className="glass-panel" style={{ padding: "18px", display: "grid", gap: "12px", alignContent: "start" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 800, fontSize: "15px" }}>Recent Tests</span>
                <button onClick={() => setActiveTab("history")} style={{ background: "none", border: "none", color: "var(--accent)", fontWeight: 700, fontSize: "12px", cursor: "pointer" }}>
                  View All →
                </button>
              </div>
              {filteredTests.length === 0 ? (
                <div style={{ fontSize: "13px", color: "var(--text-muted)", lineHeight: 1.5 }}>
                  No completed mock tests yet.
                  <div style={{ marginTop: "10px" }}>
                    <button onClick={() => onNavigate && onNavigate("mock")} className="glass-btn glass-btn-primary" style={{ fontSize: "12px", padding: "7px 14px" }}>
                      Start Your First Mock Test
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: "grid", gap: "8px" }}>
                  {filteredTests.slice(0, 4).map((t, idx) => (
                    <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 11px", borderRadius: "10px", background: "var(--surface-sub)", fontSize: "12.5px" }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.config?.title || "Mock Test"}</div>
                        <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{t.score}/{t.maxScore} marks</div>
                      </div>
                      <span style={{ fontWeight: 800, padding: "3px 8px", borderRadius: "999px", fontSize: "11px", background: t.accuracy >= 70 ? "rgba(22,163,74,0.14)" : t.accuracy >= 50 ? "rgba(245,158,11,0.14)" : "rgba(220,38,38,0.14)", color: t.accuracy >= 70 ? "#15803d" : t.accuracy >= 50 ? "#b45309" : "#b91c1c" }}>
                        {t.accuracy}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= SUBJECT-WISE TAB ================= */}
      {activeTab === "subject" && (
        <div className="glass-panel" style={{ padding: "20px", display: "grid", gap: "14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
            <h2 style={{ fontSize: "18px", fontWeight: 800 }}>Detailed Subject-wise Performance</h2>
            <select value={subjectSort} onChange={(e) => setSubjectSort(e.target.value)} style={{ padding: "7px 10px", borderRadius: "9px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)", fontSize: "12px", fontWeight: 700 }}>
              <option value="most">Most Attempted</option>
              <option value="least">Least Attempted</option>
              <option value="highest">Highest Accuracy</option>
              <option value="lowest">Lowest Accuracy</option>
            </select>
          </div>
          <div style={{ display: "grid", gap: "14px" }}>
            {subjectStats.map((s) => {
              const total = Math.max(1, s.correct + s.incorrect);
              const greenPct = s.attempted > 0 ? (s.correct / total) * 100 : 0;
              const redPct = s.attempted > 0 ? (s.incorrect / total) * 100 : 0;
              return (
                <div key={s.name} style={{ padding: "12px 14px", borderRadius: "12px", background: "var(--surface-sub)", display: "grid", gap: "6px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "6px" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 800, fontSize: "14px" }}>
                      <s.icon size={16} color={s.color} /> {s.name}
                    </span>
                    <span style={{ fontSize: "12.5px", fontWeight: 700 }}>
                      {s.attempted} attempted • <span style={{ color: "#16a34a" }}>{s.correct} Right</span> • <span style={{ color: "#dc2626" }}>{s.incorrect} Wrong</span> • {s.accuracy}%
                    </span>
                  </div>
                  <div style={{ height: "10px", borderRadius: "999px", background: "var(--divider)", display: "flex", overflow: "hidden" }}>
                    <div style={{ width: `${greenPct}%`, height: "100%", background: "#16a34a" }} />
                    <div style={{ width: `${redPct}%`, height: "100%", background: "#dc2626" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= TOPIC-WISE TAB ================= */}
      {activeTab === "topic" && (
        <div className="glass-panel" style={{ padding: "20px", display: "grid", gap: "14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
            <h2 style={{ fontSize: "18px", fontWeight: 800 }}>Topic-wise Analysis</h2>
            <select value={selectedTopicSubject} onChange={(e) => setSelectedTopicSubject(e.target.value)} style={{ padding: "7px 10px", borderRadius: "9px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)", fontSize: "12px", fontWeight: 700 }}>
              <option value="All">All Subjects</option>
              {GS_SUBJECT_META.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
            </select>
          </div>
          {topicStats.length === 0 ? (
            <div style={{ color: "var(--text-muted)", fontSize: "13px" }}>No topic attempts recorded yet.</div>
          ) : (
            <div style={{ display: "grid", gap: "10px" }}>
              {topicStats.map((tp) => {
                const total = Math.max(1, tp.correct + tp.incorrect);
                return (
                  <div key={`${tp.subject}-${tp.topic}`} style={{ padding: "12px", borderRadius: "12px", background: "var(--surface-sub)", display: "grid", gap: "6px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                      <span><b>{tp.topic}</b> <span style={{ color: "var(--text-muted)" }}>({tp.subject})</span></span>
                      <span><b>{tp.attempted} Q</b> • <span style={{ color: "#16a34a" }}>{tp.correct}✓</span> <span style={{ color: "#dc2626" }}>{tp.incorrect}✗</span> ({tp.accuracy}%)</span>
                    </div>
                    <div style={{ height: "8px", borderRadius: "999px", background: "var(--divider)", display: "flex", overflow: "hidden" }}>
                      <div style={{ width: `${(tp.correct / total) * 100}%`, height: "100%", background: "#16a34a" }} />
                      <div style={{ width: `${(tp.incorrect / total) * 100}%`, height: "100%", background: "#dc2626" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= TEST HISTORY TAB ================= */}
      {activeTab === "history" && (
        <div className="glass-panel" style={{ padding: "20px", display: "grid", gap: "14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
            <h2 style={{ fontSize: "18px", fontWeight: 800 }}>Completed Test History</h2>
            <div className="pill-row">
              {["ALL", "GS", "CSAT"].map((p) => (
                <button key={p} onClick={() => setHistoryFilter(p)} className={`glass-btn ${historyFilter === p ? "glass-btn-primary" : ""}`} style={{ padding: "6px 12px", fontSize: "12px" }}>
                  {p}
                </button>
              ))}
            </div>
          </div>
          {filteredTests.length === 0 ? (
            <div style={{ color: "var(--text-muted)", fontSize: "13px" }}>No completed mock tests found for this filter.</div>
          ) : (
            <div style={{ display: "grid", gap: "10px" }}>
              {filteredTests.map((t, i) => (
                <div key={i} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "10px", padding: "12px 14px", borderRadius: "12px", background: "var(--surface-sub)" }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "14px" }}>{t.config?.title || "Mock Test"}</div>
                    <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                      {t.config?.paper} • {t.submittedAt ? new Date(t.submittedAt).toLocaleDateString("en-IN") : ""} • Time: {formatDuration(t.timeTakenSec)}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "13px", fontWeight: 700 }}>
                    <span>{t.score} / {t.maxScore}</span>
                    <span style={{ color: "#16a34a" }}>{t.correct}✓</span>
                    <span style={{ color: "#dc2626" }}>{t.incorrect}✗</span>
                    <span style={{ color: "var(--accent)" }}>{t.accuracy}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}