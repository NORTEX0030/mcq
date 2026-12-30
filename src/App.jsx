import React, { useState, useEffect, useMemo } from "react";
import TestAnalysisView from "./components/TestAnalysisView";
import DashboardView from "./components/DashboardView";
import AuthView from "./components/AuthView";
import {
  Home,
  Target,
  Layers,
  BookOpen,
  Newspaper,
  BarChart3,
  Bookmark,
  FileText,
  User,
  Sun,
  Moon,
  Flame,
  Search,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Flag,
  Award,
  ArrowLeft,
  Clock,
} from "lucide-react";
import { ALL_LOCAL_MCQS, SUBJECTS, YEARS } from "./data";
import PrelimsHub from "./components/PrelimsHub";
import CA2026View from "./components/CA2026View";
import ProfileView from "./components/ProfileView";
import NotesView from "./components/NotesView";

const SB_URL = (import.meta.env?.VITE_SUPABASE_URL || "").replace(/\/+$/, "");
const SB_KEY = import.meta.env?.VITE_SUPABASE_ANON_KEY || "";

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return `${h > 0 ? `${String(h).padStart(2, "0")}:` : ""}${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem("upsc_theme") === "dark");
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Supabase Auth Session State
  const [authSession, setAuthSession] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("upsc_auth_session") || "null");
      return saved?.access_token ? saved : null;
    } catch {
      return null;
    }
  });
  const [showAuthModal, setShowAuthModal] = useState(false);

  const handleSignOut = () => {
    localStorage.removeItem("upsc_auth_session");
    setAuthSession(null);
  };

  useEffect(() => {
    localStorage.setItem("upsc_theme", dark ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  }, [dark]);

  const [streak] = useState(() => {
    const today = new Date().toISOString().slice(0, 10);
    const last = localStorage.getItem("upsc_last_login");
    let count = Number(localStorage.getItem("upsc_streak") || "1");
    if (last !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      count = last === yesterday ? count + 1 : 1;
      localStorage.setItem("upsc_last_login", today);
      localStorage.setItem("upsc_streak", String(count));
    }
    return count;
  });

  const [profile, setProfile] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("upsc_profile") || "null") || {
          name: "Nitesh Yadav",
          targetExam: "UPSC CSE 2027",
          dailyTarget: 50,
        }
      );
    } catch {
      return { name: "Nitesh Yadav", targetExam: "UPSC CSE 2027", dailyTarget: 50 };
    }
  });
  const [savingMsg, setSavingMsg] = useState("");

  const [questions, setQuestions] = useState(ALL_LOCAL_MCQS);
  const [tab, setTab] = useState("home");
  const [selectedYear, setSelectedYear] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [quizList, setQuizList] = useState([]);
  const [quizLabel, setQuizLabel] = useState("");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [quizMode, setQuizMode] = useState("practice");
  const [quizDurationMin, setQuizDurationMin] = useState(null);
  const [quizEndTime, setQuizEndTime] = useState(null);
  const [quizRemainingSec, setQuizRemainingSec] = useState(0);
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [quizSummary, setQuizSummary] = useState(null);
  const [sessionAnswers, setSessionAnswers] = useState({});

  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("upsc_history") || "{}"); } catch { return {}; }
  });
  const [bookmarks, setBookmarks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("upsc_bookmarks_v2") || "[]"); } catch { return []; }
  });
  const [reviewIds, setReviewIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem("upsc_review_v2") || "[]"); } catch { return []; }
  });
  const [notes, setNotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem("upsc_notes") || "[]"); } catch { return []; }
  });

  useEffect(() => { localStorage.setItem("upsc_history", JSON.stringify(history)); }, [history]);
  useEffect(() => { localStorage.setItem("upsc_bookmarks_v2", JSON.stringify(bookmarks)); }, [bookmarks]);
  useEffect(() => { localStorage.setItem("upsc_review_v2", JSON.stringify(reviewIds)); }, [reviewIds]);
  useEffect(() => { localStorage.setItem("upsc_notes", JSON.stringify(notes)); }, [notes]);

  // Guest-safe derived values: hide personal progress when logged out
  const isLoggedIn = !!authSession;
  const visibleHistory = isLoggedIn ? history : {};
  const visibleBookmarks = isLoggedIn ? bookmarks : [];
  const visibleNotes = isLoggedIn ? notes : [];
  const visibleStreak = isLoggedIn ? streak : 0;

  useEffect(() => {
    if (!SB_URL || !SB_KEY) return;
    fetch(`${SB_URL}/rest/v1/mcqs?select=*&order=id.asc&limit=500`, {
      headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) setQuestions(rows);
      })
      .catch(() => {});
  }, []);

  // Optional Timed Mode countdown for quiz sessions
  useEffect(() => {
    if (tab !== "quiz" || !quizEndTime || quizSummary || testSubmitted) return;
    const tick = () => {
      const left = Math.floor((quizEndTime - Date.now()) / 1000);
      if (left <= 0) {
        setQuizRemainingSec(0);
        const attempted = quizList.filter((q) => !!sessionAnswers[q.id]?.selected).length;
        const unanswered = quizList.length - attempted;
        const isCsat = quizList.some((q) => q.paper === "CSAT");
        const pos = isCsat ? 2.5 : 2;
        const neg = pos / 3;
        const correct = quizList.filter((q) => sessionAnswers[q.id]?.selected === q.correct_option).length;
        const incorrect = attempted - correct;
        const score = Number((correct * pos - incorrect * neg).toFixed(2));
        setQuizSummary({
          attempted,
          unanswered,
          correct,
          incorrect,
          score,
          maxScore: quizList.length * pos,
          accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
        });
        setQuizEndTime(null);
      } else {
        setQuizRemainingSec(left);
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [tab, quizEndTime, quizSummary, testSubmitted, quizList, sessionAnswers]);

  const handleSaveProfile = async (updated) => {
    setProfile(updated);
    localStorage.setItem("upsc_profile", JSON.stringify(updated));
    if (!SB_URL || !SB_KEY) {
      setSavingMsg("Saved locally!");
      setTimeout(() => setSavingMsg(""), 2000);
      return;
    }
    try {
      const res = await fetch(`${SB_URL}/rest/v1/user_profiles?on_conflict=profile_name`, {
        method: "POST",
        headers: {
          apikey: SB_KEY,
          Authorization: `Bearer ${authSession?.access_token || SB_KEY}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates",
        },
        body: JSON.stringify({
          profile_name: updated.name,
          target_exam: updated.targetExam,
          daily_target: updated.dailyTarget,
          streak_days: streak,
          history,
          bookmarks,
          review_ids: reviewIds,
          notes,
          updated_at: new Date().toISOString(),
        }),
      });
      setSavingMsg(res.ok ? "Saved & synced!" : "Saved locally!");
    } catch {
      setSavingMsg("Saved locally!");
    }
    setTimeout(() => setSavingMsg(""), 2500);
  };

  const analytics = useMemo(() => {
    const entries = Object.values(visibleHistory);
    const total = entries.length;
    const correct = entries.filter((e) => e.isCorrect).length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    const bySubject = {};
    SUBJECTS.forEach((s) => (bySubject[s.name] = { attempted: 0, correct: 0 }));
    entries.forEach((e) => {
      const subj = e.subject || "Polity & Governance";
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
    return { total, correct, accuracy, subjectStats, weakAreas };
  }, [visibleHistory]);

  const themeTokens = {
    dark,
    bg: "var(--surface-sub)",
    surface: "var(--glass-bg-strong)",
    card: "var(--glass-bg)",
    border: "var(--glass-border)",
    track: "var(--divider)",
    text: "var(--text-main)",
    muted: "var(--text-muted)",
    accent: "var(--accent)",
    gold: "#f59e0b",
    green: "#16a34a",
    red: "#dc2626",
    shadow: "var(--glass-shadow)",
  };

  const navigate = (nextTab) => {
    setTab(nextTab);
    setDrawerOpen(false);
    setQuizSummary(null);
    setShowEndConfirm(false);
    if (nextTab !== "quiz") {
      setQuizEndTime(null);
      setQuizDurationMin(null);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startQuiz = (list, label, mode = "practice", durationMin = null) => {
    if (!list || list.length === 0) return;
    setSessionAnswers({});
    setQuizList(list);
    setQuizLabel(label);
    setQuizMode(mode);
    setQuizDurationMin(durationMin);
    if (mode === "test" && durationMin) {
      setQuizEndTime(Date.now() + durationMin * 60 * 1000);
      setQuizRemainingSec(durationMin * 60);
    } else {
      setQuizEndTime(null);
      setQuizRemainingSec(0);
    }
    setCurrentIdx(0);
    setTestSubmitted(false);
    setQuizSummary(null);
    setShowEndConfirm(false);
    navigate("quiz");
  };

  const handleSelectOption = (q, letter) => {
    if (quizMode === "practice" && sessionAnswers[q.id]?.selected) return;
    if (quizMode === "test" && testSubmitted) return;

    const entry = {
      selected: letter,
      isCorrect: letter === q.correct_option,
      subject: q.subject,
      topic: q.topic || null,
      year: q.year || null,
      ts: Date.now(),
    };

    setSessionAnswers((prev) => ({ ...prev, [q.id]: entry }));
    setHistory((prev) => ({ ...prev, [q.id]: entry }));
  };

  const toggleBookmark = (q) =>
    setBookmarks((prev) => (prev.some((b) => b.id === q.id) ? prev.filter((b) => b.id !== q.id) : [q, ...prev]));

  const toggleReview = (id) =>
    setReviewIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const navItems = [
    { id: "home", label: "Dashboard", icon: Home },
    { id: "practice", label: "Practice Questions", icon: Target },
    { id: "subjects", label: "Subject-wise", icon: Layers },
    { id: "pyq", label: "PYQs (Prelims)", icon: BookOpen },
    { id: "ca2026", label: "Current Affairs (CA)", icon: Newspaper },
    { id: "analysis", label: "Test Analysis", icon: BarChart3 },
    { id: "bookmarks", label: "Bookmarks", icon: Bookmark },
    { id: "notes", label: "Revision Notes", icon: FileText },
    { id: "profile", label: "Profile", icon: User },
  ];

  const renderSidebarLinks = () => (
    <>
      
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "22px", padding: "0 6px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "11px", background: "linear-gradient(135deg, #1d4ed8, #3b82f6)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 900 }}>
            U
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: "15px" }}>UPSC MCQ</div>
            <div style={{ fontSize: "10px", color: "var(--text-muted)" }}>Practice • Learn • Revise</div>
          </div>
        </div>
        <button className="glass-btn mobile-only" onClick={() => setDrawerOpen(false)} style={{ padding: "6px" }}>
          <X size={16} />
        </button>
      </div>
      <nav style={{ display: "grid", gap: "5px" }}>
        {navItems.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "11px",
                padding: "10px 13px",
                borderRadius: "12px",
                border: active ? "1px solid rgba(255,255,255,0.25)" : "1px solid transparent",
                background: active ? "linear-gradient(135deg, #1d4ed8, #2563eb)" : "transparent",
                color: active ? "#fff" : "var(--text-main)",
                fontSize: "13.5px",
                fontWeight: active ? 700 : 600,
                cursor: "pointer",
                textAlign: "left",
                transition: "all 0.16s ease",
              }}
            >
              <item.icon size={17} />
              {item.label}
            </button>
          );
        })}
      </nav>
    </>
  );

  const currentQ = quizList[currentIdx];
  const reveal = currentQ && ((quizMode === "practice" && !!sessionAnswers[currentQ.id]?.selected) || (quizMode === "test" && testSubmitted));

  return (
    <div className="app-layout">
      <aside className="sidebar-desktop glass-panel" style={{ borderRadius: 0 }}>
        {renderSidebarLinks()}
      </aside>

      <div className={`mobile-drawer-overlay ${drawerOpen ? "open" : ""}`} onClick={() => setDrawerOpen(false)} />
      <aside className={`mobile-drawer glass-panel ${drawerOpen ? "open" : ""}`} style={{ borderRadius: "0 20px 20px 0" }}>
        {renderSidebarLinks()}
      </aside>

      <div className="main-area">
        <header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 30,
            background: "var(--glass-bg-strong)",
            backdropFilter: "blur(16px)",
            borderBottom: "1px solid var(--glass-border)",
            padding: "10px 14px",
          }}
        >
          <div style={{ maxWidth: "1180px", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: 1, minWidth: 0 }}>
              <button className="glass-btn mobile-only" onClick={() => setDrawerOpen(true)} style={{ padding: "8px" }} aria-label="Open menu">
                <Menu size={18} />
              </button>
              <div style={{ position: "relative", flex: 1, maxWidth: "420px", minWidth: 0 }}>
                <Search size={15} color="var(--text-muted)" style={{ position: "absolute", left: "12px", top: "10px" }} />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && searchQuery.trim()) {
                      const s = searchQuery.toLowerCase();
                      startQuiz(
                        questions.filter((q) => `${q.question} ${q.subject} ${q.topic || ""}`.toLowerCase().includes(s)),
                        `Search: "${searchQuery}"`
                      );
                    }
                  }}
                  placeholder="Search topics, tests or questions..."
                  style={{
                    width: "100%",
                    padding: "8px 12px 8px 36px",
                    borderRadius: "999px",
                    border: "1px solid var(--glass-border)",
                    background: "var(--surface-sub)",
                    color: "var(--text-main)",
                    fontSize: "13px",
                    outline: "none",
                  }}
                />
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
              {isLoggedIn && (
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "6px 11px",
                    borderRadius: "999px",
                    background: "rgba(245, 158, 11, 0.14)",
                    color: "#d97706",
                    fontSize: "12px",
                    fontWeight: 800,
                  }}
                >
                  <Flame size={14} /> {visibleStreak} {visibleStreak === 1 ? "Day" : "Days"}
                </div>
              )}
              {authSession ? (
                <button onClick={handleSignOut} className="glass-btn" style={{ padding: "6px 12px", fontSize: "12px" }}>
                  Sign Out
                </button>
              ) : (
                <button onClick={() => setShowAuthModal(true)} className="glass-btn glass-btn-primary" style={{ padding: "6px 12px", fontSize: "12px" }}>
                  Sign In
                </button>
              )}
              <button
                onClick={() => setDark((d) => !d)}
                className="glass-btn"
                style={{ padding: "8px", borderRadius: "50%" }}
                aria-label="Toggle theme"
              >
                {dark ? <Sun size={16} color="#f59e0b" /> : <Moon size={16} color="#1d4ed8" />}
              </button>
            </div>
          </div>
        </header>

        <main className="content-wrap">
          {tab === "home" && (
            <DashboardView
              history={visibleHistory}
              bookmarks={visibleBookmarks}
              dailyTarget={isLoggedIn ? profile.dailyTarget : 50}
              onNavigate={navigate}
              onStartSubject={(subj) => {
                const list = questions.filter((q) => q.subject === subj);
                startQuiz(list.length ? list : questions, subj);
              }}
              onQuickAction={(action) => {
                if (action === "today" || action === "resume") startQuiz(questions, "Today's Practice");
                else if (action === "mock") navigate("mock");
                else if (action === "bookmarks") navigate("bookmarks");
                else if (action === "analysis") navigate("analysis");
              }}
            />
          )}

          {(tab === "practice" || tab === "mock" || tab === "prelims") && (
            <PrelimsHub questions={questions} onStartQuiz={startQuiz} onNavigate={navigate} />
          )}

          {tab === "ca2026" && (
            <CA2026View questions={questions} history={visibleHistory} bookmarks={visibleBookmarks} onStartQuiz={startQuiz} />
          )}

          {tab === "notes" && (
            <NotesView t={themeTokens} notes={visibleNotes} onSaveNotes={setNotes} />
          )}

          {(tab === "analysis" || tab === "profile" || tab === "settings") && !isLoggedIn ? (
            <div className="glass-panel page-enter" style={{ padding: "36px 24px", textAlign: "center", display: "grid", gap: "14px", justifyItems: "center" }}>
              <h2 style={{ fontSize: "20px", fontWeight: 800 }}>Sign in to view your progress</h2>
              <p style={{ fontSize: "13.5px", color: "var(--text-muted)", maxWidth: "420px" }}>
                Your test analysis, accuracy trends, streaks, bookmarks, and profile details are private and saved to your account.
              </p>
              <button onClick={() => setShowAuthModal(true)} className="glass-btn glass-btn-primary">
                Sign In / Create Account
              </button>
            </div>
          ) : tab === "analysis" ? (
            <TestAnalysisView history={visibleHistory} questions={questions} onNavigate={navigate} onStartQuiz={startQuiz} />
          ) : (tab === "profile" || tab === "settings") ? (
            <ProfileView
              t={themeTokens}
              profile={profile}
              onSaveProfile={handleSaveProfile}
              streak={visibleStreak}
              history={visibleHistory}
              bookmarks={visibleBookmarks}
              notes={visibleNotes}
              savingMsg={savingMsg}
            />
          ) : null}

          {(tab === "subjects" || tab === "pyq") && (
            <div className="page-enter" style={{ display: "grid", gap: "16px" }}>
              <h1 style={{ fontSize: "22px", fontWeight: 800 }}>
                {tab === "pyq" ? "PYQs (Prelims)" : "Subject-wise Library"}
              </h1>
              {tab === "pyq" && (
                <div className="pill-row">
                  {YEARS.map((y) => (
                    <button
                      key={y}
                      onClick={() => setSelectedYear(y)}
                      className={`glass-btn ${selectedYear === y ? "glass-btn-primary" : ""}`}
                      style={{ padding: "6px 12px", fontSize: "12px" }}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              )}
              <div className="grid-subjects">
                {SUBJECTS.map((s) => (
                  <div
                    key={s.name}
                    onClick={() => {
                      const list = questions.filter((q) => q.subject === s.name);
                      startQuiz(list.length ? list : questions, `${tab === "pyq" ? "PYQ " + selectedYear : "Subject"} • ${s.name}`);
                    }}
                    className="glass-panel glass-interactive"
                    style={{ padding: "16px", textAlign: "center" }}
                  >
                    <div style={{ fontWeight: 800, fontSize: "13.5px", color: s.color }}>{s.name}</div>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>Practice →</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "bookmarks" && (
            <div className="page-enter" style={{ display: "grid", gap: "14px" }}>
              <h1 style={{ fontSize: "22px", fontWeight: 800 }}>Bookmarks ({visibleBookmarks.length})</h1>
              {!isLoggedIn ? (
                <div className="glass-panel" style={{ padding: "20px", color: "var(--text-muted)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                  <span>Sign in to view your saved bookmarks.</span>
                  <button onClick={() => setShowAuthModal(true)} className="glass-btn glass-btn-primary">Sign In</button>
                </div>
              ) : visibleBookmarks.length === 0 ? (
                <div className="glass-panel" style={{ padding: "20px", color: "var(--text-muted)" }}>
                  No bookmarked questions yet.
                </div>
              ) : (
                visibleBookmarks.map((b) => (
                  <div key={b.id} className="glass-panel" style={{ padding: "16px", display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "12px" }}>
                    <div style={{ flex: "1 1 240px" }}>
                      <div style={{ fontSize: "11px", color: "var(--accent)", fontWeight: 700 }}>{b.subject}</div>
                      <div style={{ fontSize: "14px", marginTop: "4px" }}>{b.question}</div>
                    </div>
                    <button onClick={() => toggleBookmark(b)} className="glass-btn" style={{ color: "#dc2626" }}>
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "quiz" && quizSummary ? (
            <div className="page-enter" style={{ display: "grid", gap: "16px" }}>
              <div className="glass-panel" style={{ padding: "24px", display: "grid", gap: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                  <div>
                    <div style={{ fontSize: "11.5px", fontWeight: 800, color: "var(--accent)" }}>TEST SUMMARY</div>
                    <h2 style={{ fontSize: "22px", fontWeight: 800 }}>{quizLabel}</h2>
                  </div>
                  <button onClick={() => navigate("home")} className="glass-btn">
                    Back to Dashboard
                  </button>
                </div>

                <div className="grid-4">
                  <div className="glass-panel" style={{ padding: "14px" }}>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700 }}>Score</div>
                    <div style={{ fontSize: "24px", fontWeight: 800, color: "var(--accent)" }}>
                      {quizSummary.score} / {quizSummary.maxScore}
                    </div>
                  </div>
                  <div className="glass-panel" style={{ padding: "14px" }}>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700 }}>Attempted / Unanswered</div>
                    <div style={{ fontSize: "22px", fontWeight: 800 }}>
                      {quizSummary.attempted} / {quizSummary.unanswered}
                    </div>
                  </div>
                  <div className="glass-panel" style={{ padding: "14px" }}>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700 }}>Correct / Incorrect</div>
                    <div style={{ fontSize: "22px", fontWeight: 800 }}>
                      <span style={{ color: "#16a34a" }}>{quizSummary.correct}</span> / <span style={{ color: "#dc2626" }}>{quizSummary.incorrect}</span>
                    </div>
                  </div>
                  <div className="glass-panel" style={{ padding: "14px" }}>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700 }}>Accuracy</div>
                    <div style={{ fontSize: "24px", fontWeight: 800 }}>{quizSummary.accuracy}%</div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <button
                    onClick={() => {
                      setQuizSummary(null);
                      setQuizMode("practice");
                      setTestSubmitted(true);
                      setCurrentIdx(0);
                    }}
                    className="glass-btn glass-btn-primary"
                  >
                    Review Answers
                  </button>
                  <button onClick={() => navigate("home")} className="glass-btn">
                    Done
                  </button>
                </div>
              </div>
            </div>
          ) : tab === "quiz" && currentQ ? (
            <div className="page-enter" style={{ display: "grid", gap: "14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
                <button onClick={() => navigate("home")} className="glass-btn">
                  <ArrowLeft size={14} /> Back
                </button>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      padding: "6px 12px",
                      borderRadius: "10px",
                      background: quizEndTime ? (quizRemainingSec < 60 ? "rgba(220,38,38,0.16)" : "rgba(37,99,235,0.12)") : "var(--surface-sub)",
                      color: quizEndTime ? (quizRemainingSec < 60 ? "#dc2626" : "var(--accent)") : "var(--text-muted)",
                      fontSize: "12.5px",
                      fontWeight: 800,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    <Clock size={14} />
                    {quizEndTime ? formatClock(quizRemainingSec) : quizDurationMin ? `${quizDurationMin} min` : "Untimed"}
                  </div>
                  <button
                    onClick={() => setShowEndConfirm(true)}
                    className="glass-btn"
                    style={{ background: "rgba(220,38,38,0.12)", color: "#dc2626", borderColor: "rgba(220,38,38,0.28)" }}
                  >
                    End Test
                  </button>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: "20px" }}>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "5px 11px",
                    borderRadius: "8px",
                    background: "rgba(245, 158, 11, 0.14)",
                    color: "#d97706",
                    fontSize: "12px",
                    fontWeight: 800,
                    marginBottom: "12px",
                  }}
                >
                  <Award size={14} /> Asked in: {currentQ.exam_tags || `${currentQ.exam || "CSE"} ${currentQ.year || ""}`}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
                  <span style={{ fontSize: "12px", fontWeight: 800, color: "var(--accent)" }}>
                    Q {currentIdx + 1} / {quizList.length} • {currentQ.subject}
                  </span>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button onClick={() => toggleReview(currentQ.id)} className="glass-btn" style={{ padding: "6px 10px", fontSize: "12px" }}>
                      <Flag size={13} /> {reviewIds.includes(currentQ.id) ? "In Review" : "Review"}
                    </button>
                    <button onClick={() => toggleBookmark(currentQ)} className="glass-btn" style={{ padding: "6px 10px", fontSize: "12px" }}>
                      <Bookmark size={13} /> {bookmarks.some((b) => b.id === currentQ.id) ? "Saved" : "Save"}
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: "15.5px", lineHeight: 1.65, whiteSpace: "pre-line", marginBottom: "18px" }}>
                  {currentQ.question}
                </div>
                <div style={{ display: "grid", gap: "10px" }}>
                  {["A", "B", "C", "D"].map((letter) => {
                    const picked = sessionAnswers[currentQ.id]?.selected === letter;
                    const isCorrect = currentQ.correct_option === letter;
                    const borderColor = reveal ? (isCorrect ? "#16a34a" : picked ? "#dc2626" : "var(--glass-border)") : picked ? "var(--accent)" : "var(--glass-border)";
                    const bg = reveal ? (isCorrect ? "rgba(22,163,74,0.12)" : picked ? "rgba(220,38,38,0.12)" : "var(--glass-bg-strong)") : picked ? "rgba(37,99,235,0.12)" : "var(--glass-bg-strong)";
                    return (
                      <div
                        key={letter}
                        onClick={() => handleSelectOption(currentQ, letter)}
                        style={{ border: `1.5px solid ${borderColor}`, background: bg, borderRadius: "12px", padding: "12px 15px", cursor: "pointer" }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                          <span><b style={{ color: "var(--accent)" }}>{letter}.</b> {currentQ.options?.[letter]}</span>
                          {reveal && isCorrect && <CheckCircle2 size={18} color="#16a34a" />}
                          {reveal && picked && !isCorrect && <XCircle size={18} color="#dc2626" />}
                        </div>
                        {reveal && currentQ.explanations?.[letter] && (
                          <div style={{ marginTop: "6px", fontSize: "12.5px", color: isCorrect ? "#16a34a" : "var(--text-muted)" }}>
                            {currentQ.explanations[letter]}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: "20px", gap: "8px", flexWrap: "wrap" }}>
                  <button disabled={currentIdx === 0} onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))} className="glass-btn">
                    <ChevronLeft size={14} /> Prev
                  </button>
                  <button onClick={() => setShowEndConfirm(true)} className="glass-btn glass-btn-primary">
                    End Test & View Score
                  </button>
                  <button disabled={currentIdx >= quizList.length - 1} onClick={() => setCurrentIdx((i) => Math.min(quizList.length - 1, i + 1))} className="glass-btn">
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              </div>

              {showEndConfirm && (() => {
                const attempted = quizList.filter((q) => !!sessionAnswers[q.id]?.selected).length;
                const unanswered = quizList.length - attempted;
                const marked = quizList.filter((q) => reviewIds.includes(q.id)).length;
                return (
                  <div style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(15,23,42,0.55)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
                    <div className="glass-panel" style={{ width: "100%", maxWidth: "420px", padding: "22px", display: "grid", gap: "14px" }}>
                      <h3 style={{ fontWeight: 800, fontSize: "18px" }}>End Test Confirmation</h3>
                      <div style={{ display: "grid", gap: "8px", fontSize: "13.5px" }}>
                        <div>Total Questions: <b>{quizList.length}</b></div>
                        <div>Attempted: <b style={{ color: "#16a34a" }}>{attempted}</b></div>
                        <div>Unanswered: <b style={{ color: "#dc2626" }}>{unanswered}</b></div>
                        <div>Marked for Review: <b style={{ color: "#7c3aed" }}>{marked}</b></div>
                      </div>
                      <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                        <button onClick={() => setShowEndConfirm(false)} className="glass-btn">Continue</button>
                        <button
                          onClick={() => {
                            const isCsat = quizList.some((q) => q.paper === "CSAT");
                            const pos = isCsat ? 2.5 : 2;
                            const neg = pos / 3;
                            const correct = quizList.filter((q) => sessionAnswers[q.id]?.selected === q.correct_option).length;
                            const incorrect = attempted - correct;
                            const score = Number((correct * pos - incorrect * neg).toFixed(2));
                            setQuizSummary({
                              attempted,
                              unanswered,
                              correct,
                              incorrect,
                              score,
                              maxScore: quizList.length * pos,
                              accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
                            });
                            setQuizEndTime(null);
                            setShowEndConfirm(false);
                          }}
                          className="glass-btn glass-btn-primary"
                        >
                          Confirm & End Test
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : null}
        </main>
      <footer
          style={{
            marginTop: "auto",
            padding: "14px 20px",
            textAlign: "right",
            fontSize: "12px",
            color: "var(--text-muted)",
            borderTop: "1px solid var(--glass-border)",
          }}
        >
          © {new Date().getFullYear()} Developed by Nitesh Yadav
        </footer>
      </div>

      {/* Supabase Auth Modal */}
      {showAuthModal && (
        <AuthView
          onAuthSuccess={(session) => {
            setAuthSession(session);
            setShowAuthModal(false);
            if (session.user?.email) {
              setProfile((prev) => ({ ...prev, email: session.user.email }));
            }
          }}
          onClose={() => setShowAuthModal(false)}
        />
      )}
    </div>
  );
}