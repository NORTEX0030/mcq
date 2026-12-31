import React, { useState, useEffect, useMemo } from "react";
import TestAnalysisView from "./components/TestAnalysisView";
import DashboardView, { DASHBOARD_SUBJECTS } from "./components/DashboardView";
import AuthView from "./components/AuthView";
import QuizView from "./components/QuizView";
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
} from "lucide-react";
import { ALL_LOCAL_MCQS, SUBJECTS, YEARS } from "./data";
import PrelimsHub from "./components/PrelimsHub";
import CA2026View from "./components/CA2026View";
import ProfileView from "./components/ProfileView";
import NotesView from "./components/NotesView";

const SB_URL = (import.meta.env?.VITE_SUPABASE_URL || "").replace(/\/+$/, "");
const SB_KEY = import.meta.env?.VITE_SUPABASE_ANON_KEY || "";

// Helper: Match any subject card name against all valid SQL/local subject variants
const filterQuestionsBySubject = (allQuestions, subjectName, matchList) => {
  const allowed =
    Array.isArray(matchList) && matchList.length > 0
      ? matchList
      : DASHBOARD_SUBJECTS.find(
          (s) => s.name.trim().toLowerCase() === String(subjectName || "").trim().toLowerCase()
        )?.match || [subjectName];

  const normalized = allowed.map((m) => String(m).trim().toLowerCase());
  return allQuestions.filter((q) =>
    normalized.includes(String(q.subject || "").trim().toLowerCase())
  );
};

// Helper: Strict filter for UPSC CSE Prelims full year-wise paper (excludes CDS, NDA, CAPF & unnumbered rows)
const getStrictCseYearPaper = (allQuestions, year) => {
  if (!year || year === "All") return [];
  const targetYear = String(year);
  const seenQno = new Set();

  return allQuestions
    .filter((q) => {
      if (String(q.year) !== targetYear) return false;
      const cat = String(q.category || "PYQ").trim().toUpperCase();
      if (cat !== "PYQ") return false;

      // STRICT: only official numbered paper questions (Q1..Q100) enter full-paper mode
      const qno = Number(q.paper_qno);
      if (!Number.isInteger(qno) || qno < 1 || qno > 100) return false;

      const examName = String(q.exam_name || "").trim().toUpperCase();
      const examTag = String(q.exam_tags || "").trim().toLowerCase();
      const isCse =
        examName === "CSE" ||
        examTag.startsWith("upsc cse prelims") ||
        (examTag.includes("cse") &&
          !examTag.includes("cds") &&
          !examTag.includes("nda") &&
          !examTag.includes("capf"));
      if (!isCse) return false;

      // Guard against duplicate paper_qno rows
      if (seenQno.has(qno)) return false;
      seenQno.add(qno);
      return true;
    })
    .sort((a, b) => Number(a.paper_qno) - Number(b.paper_qno));
};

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

  // Paginated Supabase loader: bypasses PostgREST's 1,000-row cap and scales past 30,000+ MCQs
  useEffect(() => {
    if (!SB_URL || !SB_KEY) return;
    let cancelled = false;

    const loadAllMcqs = async () => {
      const pageSize = 1000;
      const maxRows = 100000;
      let offset = 0;
      let allRows = [];

      try {
        while (offset < maxRows) {
          const res = await fetch(
            `${SB_URL}/rest/v1/mcqs?select=*&order=id.asc&limit=${pageSize}&offset=${offset}`,
            {
              headers: {
                apikey: SB_KEY,
                Authorization: `Bearer ${SB_KEY}`,
              },
            }
          );
          if (!res.ok) break;

          const chunk = await res.json();
          if (!Array.isArray(chunk) || chunk.length === 0) break;

          allRows = allRows.concat(chunk);

          // Update progressively so the UI has data quickly while remaining batches load
          if (!cancelled && allRows.length > 0) {
            setQuestions([...allRows]);
          }

          if (chunk.length < pageSize) break;
          offset += pageSize;
        }
      } catch {
        // Keep existing local/partial questions on network failure
      }
    };

    loadAllMcqs();
    return () => {
      cancelled = true;
    };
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
      const rawSubj = e.subject || "Polity & Governance";
      const matched = DASHBOARD_SUBJECTS.find((s) =>
        s.match.some((m) => m.trim().toLowerCase() === String(rawSubj).trim().toLowerCase())
      );
      const subj = matched ? matched.name : rawSubj;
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

  const cseYearPaper = useMemo(
    () => getStrictCseYearPaper(questions, selectedYear),
    [questions, selectedYear]
  );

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

  const handleClearOption = (qId) => {
    setSessionAnswers((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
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
              onStartSubject={(subj, matchList) => {
                const list = filterQuestionsBySubject(questions, subj, matchList);
                if (list.length === 0) {
                  alert(`No questions found yet for "${subj}".`);
                  return;
                }
                startQuiz(list, subj);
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
                <>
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

                  {selectedYear !== "All" && (
                    <div
                      className="glass-panel"
                      style={{
                        padding: "16px 20px",
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "12px",
                        border: "1px solid rgba(37,99,235,0.45)",
                        background: "rgba(37,99,235,0.08)",
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 800, fontSize: "15px" }}>
                          UPSC CSE Prelims {selectedYear} — Full Official Paper
                        </div>
                        <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "3px" }}>
                          {cseYearPaper.length} CSE Questions • Exact paper order (Q1→Q100) • 2 Hours (120 min) • UPSC
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          if (cseYearPaper.length === 0) {
                            alert(`No UPSC CSE Prelims questions loaded for ${selectedYear} yet.`);
                            return;
                          }
                          startQuiz(
                            cseYearPaper,
                            `UPSC CSE Prelims ${selectedYear} — Full Paper`,
                            "test",
                            120
                          );
                        }}
                        className="glass-btn glass-btn-primary"
                        style={{ padding: "9px 20px", fontSize: "13px", fontWeight: 800 }}
                      >
                        Start →
                      </button>
                    </div>
                  )}
                </>
              )}
              <div className="grid-subjects">
                {SUBJECTS.map((s) => (
                  <div
                    key={s.name}
                    onClick={() => {
                      let list = filterQuestionsBySubject(questions, s.name);
                      if (tab === "pyq" && selectedYear !== "All") {
                        list = list.filter((q) => String(q.year) === String(selectedYear));
                      }
                      if (list.length === 0) {
                        alert(
                          `No questions found for ${s.name}${
                            tab === "pyq" && selectedYear !== "All" ? ` (${selectedYear})` : ""
                          }.`
                        );
                        return;
                      }
                      startQuiz(
                        list,
                        `${tab === "pyq" ? "PYQ " + selectedYear : "Subject"} • ${s.name}`
                      );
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
                    Preview All Answers & Explanations
                  </button>
                  <button onClick={() => navigate("home")} className="glass-btn">
                    Done
                  </button>
                </div>
              </div>
            </div>
          ) : tab === "quiz" && currentQ ? (
            <>
              <QuizView
                quizList={quizList}
                quizLabel={quizLabel}
                quizMode={quizMode}
                quizDurationMin={quizDurationMin}
                quizEndTime={quizEndTime}
                quizRemainingSec={quizRemainingSec}
                testSubmitted={testSubmitted}
                currentIdx={currentIdx}
                setCurrentIdx={setCurrentIdx}
                sessionAnswers={sessionAnswers}
                reviewIds={reviewIds}
                bookmarks={bookmarks}
                onSelectOption={handleSelectOption}
                onClearOption={handleClearOption}
                onToggleReview={toggleReview}
                onToggleBookmark={toggleBookmark}
                onRequestEndTest={() => setShowEndConfirm(true)}
                onBackHome={() => navigate("home")}
              />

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
                            if (quizMode === "test") {
                              try {
                                const prev = JSON.parse(localStorage.getItem("upsc_mock_history") || "[]");
                                const record = {
                                  config: { title: quizLabel, paper: isCsat ? "CSAT" : "GS", durationMin: quizDurationMin || 0 },
                                  total: quizList.length,
                                  correct,
                                  incorrect,
                                  unattempted: unanswered,
                                  accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
                                  score,
                                  maxScore: quizList.length * pos,
                                  negativeMarks: Number((incorrect * neg).toFixed(2)),
                                  timeTakenSec: quizDurationMin ? Math.max(0, quizDurationMin * 60 - quizRemainingSec) : 0,
                                  submittedAt: new Date().toISOString(),
                                };
                                localStorage.setItem("upsc_mock_history", JSON.stringify([record, ...prev].slice(0, 50)));
                              } catch {}
                            }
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
            </>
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