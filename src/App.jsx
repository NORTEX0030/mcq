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

// Use the browser's local calendar date (e.g. Asia/Kolkata) for daily practice totals.
const getLocalDateKey = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// Remove data written by older builds that stored progress globally in this browser.
// Current account progress is stored only in Supabase under auth.users.id.
const clearLegacyProgressStorage = () => {
  [
    "upsc_profile",
    "upsc_history",
    "upsc_bookmarks_v2",
    "upsc_review_v2",
    "upsc_notes",
    "upsc_mock_history",
    "upsc_total_practice_sec",
    "upsc_streak",
    "upsc_last_login",
    "upsc_longest_streak",
  ].forEach((key) => localStorage.removeItem(key));
};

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

  // Supabase Auth Session State. Only the session is kept in localStorage;
  // personal learning progress is loaded from and saved to Supabase per user UUID.
  const [authSession, setAuthSession] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("upsc_auth_session") || "null");
      return saved?.access_token && saved?.user?.id ? saved : null;
    } catch {
      return null;
    }
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [progressLoading, setProgressLoading] = useState(false);
  const [progressError, setProgressError] = useState("");
  const [loadedUserId, setLoadedUserId] = useState(null);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const [streak, setStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);
  const [totalPracticeSec, setTotalPracticeSec] = useState(0);
  const [todayPracticeSec, setTodayPracticeSec] = useState(0);
  const [practiceDate, setPracticeDate] = useState(getLocalDateKey);
  // Seconds accumulated in the currently active quiz session; flushed to Supabase in batches.
  const [practiceSessionSec, setPracticeSessionSec] = useState(0);
  const [mockHistory, setMockHistory] = useState([]);
  const [profile, setProfile] = useState({
    name: "",
    targetExam: "UPSC CSE 2027",
    dailyTarget: 50,
    targetYear: 2027,
    preparationStage: "Foundation",
    studyMode: "Full-time",
    preparationSince: "",
    currentFocus: ["GS Paper-I"],
  });
  const [savingMsg, setSavingMsg] = useState("");

  const clearAccountData = () => {
    setLoadedUserId(null);
    setProgressError("");
    setHistory({});
    setBookmarks([]);
    setReviewIds([]);
    setNotes([]);
    setMockHistory([]);
    setTotalPracticeSec(0);
    setTodayPracticeSec(0);
    setPracticeDate(getLocalDateKey());
    setPracticeSessionSec(0);
    setStreak(0);
    setLongestStreak(0);
    setProfile({ name: "", targetExam: "UPSC CSE 2027", dailyTarget: 50, targetYear: 2027, preparationStage: "Foundation", studyMode: "Full-time", preparationSince: "", currentFocus: ["GS Paper-I"] });
    setSessionAnswers({});
    setQuizSummary(null);
  };

  // Exchange the one-time Supabase refresh token for a fresh access/refresh pair.
  // Supabase rotates refresh tokens, so always persist the returned pair.
  const refreshAuthSession = async (currentSession) => {
    const refreshToken = currentSession?.refresh_token;
    if (!refreshToken || !SB_URL || !SB_KEY) {
      throw new Error("Your login session has expired. Sign out and sign in again.");
    }

    const refreshResponse = await fetch(`${SB_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: {
        apikey: SB_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    let refreshed = {};
    try { refreshed = await refreshResponse.json(); } catch { /* Non-JSON response */ }
    if (!refreshResponse.ok || !refreshed.access_token) {
      throw new Error(
        refreshed.error_description || refreshed.msg ||
        "Your login session has expired. Sign out and sign in again."
      );
    }

    const nextSession = {
      access_token: refreshed.access_token,
      refresh_token: refreshed.refresh_token || refreshToken,
      user: refreshed.user || currentSession.user,
      expires_at: Date.now() + Number(refreshed.expires_in || 3600) * 1000,
    };
    localStorage.setItem("upsc_auth_session", JSON.stringify(nextSession));
    setAuthSession(nextSession);
    return nextSession;
  };

  const handleDeleteAccount = async (confirmationEmail) => {
    if (!authSession?.access_token || !authSession?.user?.email) {
      return { success: false, error: "Your session is missing. Sign in again and retry." };
    }

    setDeletingAccount(true);
    try {
      const sendDeleteRequest = async (session) => {
        const response = await fetch("/api/delete-account", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ confirmationEmail }),
        });

        let result = {};
        try { result = await response.json(); } catch { /* Non-JSON error response */ }
        if (!response.ok) {
          const requestError = new Error(result.error || `Account deletion failed (HTTP ${response.status}).`);
          requestError.status = response.status;
          throw requestError;
        }
        return result;
      };

      let deletionResult;
      try {
        deletionResult = await sendDeleteRequest(authSession);
      } catch (firstError) {
        // The existing UI stores a refresh token but does not auto-refresh the
        // short-lived access token. Retry only when the API rejects that token.
        if (firstError.status !== 401 || !authSession.refresh_token) throw firstError;
        const refreshedSession = await refreshAuthSession(authSession);
        deletionResult = await sendDeleteRequest(refreshedSession);
      }

      // The server has deleted auth.users; ON DELETE CASCADE removes user_profiles.
      // Clear this browser immediately so no stale account data remains in memory/storage.
      localStorage.removeItem("upsc_auth_session");
      clearLegacyProgressStorage();
      clearAccountData();
      setAuthSession(null);
      setShowAuthModal(false);
      setTab("home");
      setQuizList([]);
      setQuizEndTime(null);
      setQuizDurationMin(null);
      setSavingMsg("");
      return { success: true, message: deletionResult.message };
    } catch (error) {
      return { success: false, error: error.message || "Unable to delete the account. Please retry." };
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleSignOut = async () => {
    const token = authSession?.access_token;
    // Clear this browser's account state immediately; the server session is revoked too.
    localStorage.removeItem("upsc_auth_session");
    clearLegacyProgressStorage();
    clearAccountData();
    setAuthSession(null);
    if (SB_URL && SB_KEY && token) {
      try {
        await fetch(`${SB_URL}/auth/v1/logout`, {
          method: "POST",
          headers: { apikey: SB_KEY, Authorization: `Bearer ${token}` },
        });
      } catch {
        // Local sign-out still completes if the network is unavailable.
      }
    }
  };

  useEffect(() => {
    localStorage.setItem("upsc_theme", dark ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  }, [dark]);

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

  // Never hydrate progress from browser storage: it is account-owned in Supabase.
  const [history, setHistory] = useState({});
  const [bookmarks, setBookmarks] = useState([]);
  const [reviewIds, setReviewIds] = useState([]);
  const [notes, setNotes] = useState([]);

  const isLoggedIn = !!authSession?.user?.id;
  const visibleHistory = isLoggedIn && loadedUserId === authSession.user.id ? history : {};
  const visibleBookmarks = isLoggedIn && loadedUserId === authSession.user.id ? bookmarks : [];
  const visibleNotes = isLoggedIn && loadedUserId === authSession.user.id ? notes : [];
  const visibleStreak = isLoggedIn && loadedUserId === authSession.user.id ? streak : 0;

  // Load exactly one row belonging to the signed-in Supabase Auth UUID.
  useEffect(() => {
    const user = authSession?.user;
    const token = authSession?.access_token;
    if (!user?.id || !token || !SB_URL || !SB_KEY) {
      setProgressLoading(false);
      setLoadedUserId(null);
      return;
    }

    let cancelled = false;
    setProgressLoading(true);
    setProgressError("");
    setLoadedUserId(null);
    setHistory({});
    setBookmarks([]);
    setReviewIds([]);
    setNotes([]);
    setMockHistory([]);
    setTotalPracticeSec(0);
    setTodayPracticeSec(0);
    setPracticeDate(getLocalDateKey());
    setPracticeSessionSec(0);
    setStreak(0);
    setLongestStreak(0);
    setProfile({ name: user.email || "UPSC Aspirant", email: user.email || "", targetExam: "UPSC CSE 2027", dailyTarget: 50, targetYear: 2027, preparationStage: "Foundation", studyMode: "Full-time", preparationSince: "", currentFocus: ["GS Paper-I"] });

    const headers = {
      apikey: SB_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    const loadAccount = async () => {
      try {
        const response = await fetch(
          `${SB_URL}/rest/v1/user_profiles?user_id=eq.${encodeURIComponent(user.id)}&select=*&limit=1`,
          { headers }
        );
        if (!response.ok) throw new Error(await response.text() || "Could not load account progress.");
        let rows = await response.json();
        let row = rows[0];

        // A newly registered Auth UUID gets a fresh, empty progress row.
        if (!row) {
          const insertResponse = await fetch(`${SB_URL}/rest/v1/user_profiles`, {
            method: "POST",
            headers: { ...headers, Prefer: "return=representation" },
            body: JSON.stringify({
              user_id: user.id,
              profile_name: user.email || "UPSC Aspirant",
              target_exam: "UPSC CSE 2027",
              daily_target: 50,
              streak_days: 1,
              last_login_date: new Date().toISOString().slice(0, 10),
              history: {},
              bookmarks: [],
              review_ids: [],
              notes: [],
              mock_history: [],
              total_practice_sec: 0,
              today_practice_sec: 0,
              practice_date: getLocalDateKey(),
              longest_streak: 1,
            }),
          });
          if (!insertResponse.ok) throw new Error(await insertResponse.text() || "Could not create your progress profile.");
          rows = await insertResponse.json();
          row = rows[0];
        }

        if (cancelled) return;
        const today = new Date().toISOString().slice(0, 10);
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        const priorStreak = Number(row.streak_days || 0);
        const nextStreak = row.last_login_date === today
          ? priorStreak
          : row.last_login_date === yesterday ? priorStreak + 1 : 1;
        const nextLongest = Math.max(Number(row.longest_streak || 0), nextStreak);

        setHistory(row.history && typeof row.history === "object" && !Array.isArray(row.history) ? row.history : {});
        setBookmarks(Array.isArray(row.bookmarks) ? row.bookmarks : []);
        setReviewIds(Array.isArray(row.review_ids) ? row.review_ids : []);
        setNotes(Array.isArray(row.notes) ? row.notes : []);
        setMockHistory(Array.isArray(row.mock_history) ? row.mock_history : []);
        setTotalPracticeSec(Number(row.total_practice_sec || 0));
        const localToday = getLocalDateKey();
        const storedPracticeDate = row.practice_date || row.last_login_date || localToday;
        setPracticeDate(localToday);
        setTodayPracticeSec(storedPracticeDate === localToday ? Number(row.today_practice_sec || 0) : 0);
        setStreak(nextStreak);
        setLongestStreak(nextLongest);
        setProfile({
          ...(row.profile_data && typeof row.profile_data === "object" ? row.profile_data : {}),
          name: row.profile_name || user.email || "UPSC Aspirant",
          email: user.email || "",
          targetExam: row.target_exam || "UPSC CSE 2027",
          dailyTarget: Number(row.daily_target || 50),
        });
        setLoadedUserId(user.id);
      } catch (error) {
        if (!cancelled) setProgressError(error.message || "Unable to load your account progress.");
      } finally {
        if (!cancelled) setProgressLoading(false);
      }
    };

    loadAccount();
    return () => { cancelled = true; };
  }, [authSession?.user?.id, authSession?.access_token]);

  // Save progress only after the matching account row has finished loading.
  // The UUID filter and RLS policy prevent cross-account writes.
  useEffect(() => {
    const userId = authSession?.user?.id;
    const token = authSession?.access_token;
    if (!userId || !token || loadedUserId !== userId || progressLoading || !SB_URL || !SB_KEY) return;

    const timer = setTimeout(async () => {
      setSavingMsg("Syncing...");
      try {
        const response = await fetch(
          `${SB_URL}/rest/v1/user_profiles?user_id=eq.${encodeURIComponent(userId)}`,
          {
            method: "PATCH",
            headers: {
              apikey: SB_KEY,
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
              Prefer: "return=minimal",
            },
            body: JSON.stringify({
              profile_name: profile.name || authSession.user.email || "UPSC Aspirant",
              target_exam: profile.targetExam || "UPSC CSE 2027",
              daily_target: Number(profile.dailyTarget || 50),
              streak_days: streak,
              last_login_date: new Date().toISOString().slice(0, 10),
              history,
              bookmarks,
              review_ids: reviewIds,
              notes,
              mock_history: mockHistory,
              total_practice_sec: totalPracticeSec,
              today_practice_sec: todayPracticeSec,
              practice_date: practiceDate,
              longest_streak: longestStreak,
              profile_data: profile,
              updated_at: new Date().toISOString(),
            }),
          }
        );
        if (!response.ok) throw new Error(await response.text() || "Progress sync failed.");
        setSavingMsg("Synced to account");
      } catch (error) {
        setSavingMsg(`Sync failed: ${error.message || "Please retry."}`);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [authSession?.user?.id, authSession?.access_token, loadedUserId, progressLoading, profile, history, bookmarks, reviewIds, notes, mockHistory, totalPracticeSec, todayPracticeSec, practiceDate, streak, longestStreak]);

  // Count time spent in active practice and mock-test question screens.
  // Time is buffered locally and written to the account row every 15 seconds,
  // then any remainder is flushed when the quiz ends, the user leaves, or signs out.
  const isPracticeTimerActive =
    isLoggedIn &&
    loadedUserId === authSession?.user?.id &&
    !progressLoading &&
    tab === "quiz" &&
    !quizSummary &&
    !testSubmitted;

  useEffect(() => {
    if (!isPracticeTimerActive) return undefined;
    const timerId = window.setInterval(() => {
      // Do not count time while the browser tab is in the background.
      if (document.visibilityState === "visible") {
        setPracticeSessionSec((seconds) => seconds + 1);
      }
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [isPracticeTimerActive]);

  // Reset the daily counter when the browser's local calendar day changes,
  // even if the app stays open overnight while the user is not practising.
  useEffect(() => {
    const checkLocalDay = () => {
      const localToday = getLocalDateKey();
      if (practiceDate !== localToday) {
        setPracticeDate(localToday);
        setTodayPracticeSec(0);
      }
    };
    const dayCheckId = window.setInterval(checkLocalDay, 30000);
    return () => window.clearInterval(dayCheckId);
  }, [practiceDate]);

  useEffect(() => {
    const addPracticeSeconds = (seconds) => {
      if (seconds <= 0) return;
      setTotalPracticeSec((total) => total + seconds);

      // Keep today's counter separate from the lifetime total. If local midnight
      // passed during a session, start the new day's counter at this batch.
      const localToday = getLocalDateKey();
      if (practiceDate !== localToday) {
        setPracticeDate(localToday);
        setTodayPracticeSec(seconds);
      } else {
        setTodayPracticeSec((today) => today + seconds);
      }
    };

    if (isPracticeTimerActive && practiceSessionSec >= 15) {
      addPracticeSeconds(15);
      setPracticeSessionSec((seconds) => Math.max(0, seconds - 15));
    } else if (!isPracticeTimerActive && practiceSessionSec > 0) {
      addPracticeSeconds(practiceSessionSec);
      setPracticeSessionSec(0);
    }
  }, [isPracticeTimerActive, practiceSessionSec, practiceDate]);

  // Guest-safe derived values: never expose one account's progress to another.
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
    if (!authSession?.user?.id || loadedUserId !== authSession.user.id) {
      setSavingMsg("Sign in and wait for your profile to load before saving.");
      return;
    }
    setProfile((current) => ({ ...current, ...updated, email: authSession.user.email || current.email }));
    setSavingMsg("Saving profile...");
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
          {isLoggedIn && progressLoading && (
            <div className="glass-panel" style={{ padding: "12px 16px", marginBottom: "12px", fontSize: "13px" }}>
              Loading your account progress...
            </div>
          )}
          {isLoggedIn && progressError && (
            <div className="glass-panel" style={{ padding: "12px 16px", marginBottom: "12px", color: "#dc2626", fontSize: "13px" }}>
              {progressError} Your personal progress is hidden until it can be loaded safely.
            </div>
          )}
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

          {(tab === "analysis" || tab === "profile" || tab === "settings") && (!isLoggedIn || loadedUserId !== authSession?.user?.id || !!progressError) ? (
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
              mockHistory={loadedUserId === authSession?.user?.id ? mockHistory : []}
              todayPracticeSec={loadedUserId === authSession?.user?.id ? todayPracticeSec + practiceSessionSec : 0}
              totalPracticeSec={loadedUserId === authSession?.user?.id ? totalPracticeSec + practiceSessionSec : 0}
              longestStreak={loadedUserId === authSession?.user?.id ? longestStreak : 0}
              accountEmail={authSession?.user?.email || ""}
              onDeleteAccount={handleDeleteAccount}
              deletingAccount={deletingAccount}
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
                              setMockHistory((prev) => [record, ...prev].slice(0, 50));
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
            clearAccountData();
            setAuthSession(session);
            setShowAuthModal(false);
          }}
          onClose={() => setShowAuthModal(false)}
        />
      )}
    </div>
  );
}