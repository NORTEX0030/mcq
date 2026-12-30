import React, { useState, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Flag,
  Clock,
  CheckCircle2,
  XCircle,
  Award,
  ArrowLeft,
  Lightbulb,
  Target,
  Layers,
  X,
  BarChart3,
  Eye,
} from "lucide-react";

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return `${h > 0 ? `${String(h).padStart(2, "0")}:` : ""}${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export default function QuizView({
  quizList = [],
  quizLabel = "",
  quizMode = "practice", // "practice" | "test"
  quizDurationMin = null,
  quizEndTime = null,
  quizRemainingSec = 0,
  testSubmitted = false,
  currentIdx = 0,
  setCurrentIdx,
  sessionAnswers = {},
  reviewIds = [],
  bookmarks = [],
  onSelectOption,
  onClearOption,
  onToggleReview,
  onToggleBookmark,
  onRequestEndTest,
  onBackHome,
}) {
  const [infoTab, setInfoTab] = useState("explanation"); // explanation | takeaways | concepts
  const [visitedIds, setVisitedIds] = useState(() =>
    quizList[0] ? { [quizList[0].id]: true } : {}
  );

  const currentQ = quizList[currentIdx];

  // Mark question as visited when navigating
  const goToIndex = (idx) => {
    const target = quizList[idx];
    if (!target) return;
    setVisitedIds((prev) => ({ ...prev, [target.id]: true }));
    setCurrentIdx(idx);
    setInfoTab("explanation");
  };

  // Reveal logic:
  // - Preview Mode (testSubmitted === true): ALWAYS reveal, including unattempted questions
  // - Practice Mode (untimed): instant reveal as soon as user clicks an option
  // - Test Mode (timed / fixed): hidden until testSubmitted === true
  const reveal = useMemo(() => {
    if (!currentQ) return false;
    if (testSubmitted) return true;
    if (quizMode === "practice") return !!sessionAnswers[currentQ.id]?.selected;
    return false;
  }, [currentQ, quizMode, sessionAnswers, testSubmitted]);

  // Live session stats
  const sessionStats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    let incorrect = 0;
    let marked = 0;
    quizList.forEach((q) => {
      if (reviewIds.includes(q.id)) marked++;
      const ans = sessionAnswers[q.id];
      if (ans?.selected) {
        attempted++;
        if (ans.isCorrect) correct++;
        else incorrect++;
      }
    });
    const accuracy = attempted > 0 ? ((correct / attempted) * 100).toFixed(1) : "0";
    const progressPct = quizList.length > 0 ? Math.round((attempted / quizList.length) * 100) : 0;
    return {
      attempted,
      correct,
      incorrect,
      marked,
      notVisited: Math.max(0, quizList.length - Object.keys(visitedIds).length),
      accuracy,
      progressPct,
    };
  }, [quizList, sessionAnswers, reviewIds, visitedIds]);

  const getPaletteStyle = (q, idx) => {
    const isCurrent = idx === currentIdx;
    const ans = sessionAnswers[q.id];
    const isMarked = reviewIds.includes(q.id);
    const isVisited = !!visitedIds[q.id] || isCurrent;

    if (isCurrent) {
      return { bg: "#2563eb", color: "#fff", border: "#1d4ed8" };
    }
    if (isMarked) {
      return { bg: "#7c3aed", color: "#fff", border: "#6d28d9" };
    }
    if (ans?.selected) {
      if (quizMode === "practice" || testSubmitted) {
        return ans.isCorrect
          ? { bg: "#16a34a", color: "#fff", border: "#15803d" }
          : { bg: "#dc2626", color: "#fff", border: "#b91c1c" };
      }
      return { bg: "#16a34a", color: "#fff", border: "#15803d" };
    }
    if (isVisited) {
      return { bg: "var(--surface-sub)", color: "var(--text-main)", border: "var(--glass-border)" };
    }
    return { bg: "transparent", color: "var(--text-muted)", border: "var(--glass-border)" };
  };

  if (!currentQ) return null;

  const isBookmarked = bookmarks.some((b) => b.id === currentQ.id);
  const isMarked = reviewIds.includes(currentQ.id);
  const pickedLetter = sessionAnswers[currentQ.id]?.selected || null;

  return (
    <div className="page-enter" style={{ display: "grid", gap: "14px" }}>
      {/* Top Bar */}
      <div
        className="glass-panel"
        style={{
          padding: "12px 16px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "10px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <button onClick={onBackHome} className="glass-btn" style={{ padding: "7px 12px", fontSize: "12.5px" }}>
            <ArrowLeft size={14} /> Back
          </button>
          <div>
            <div style={{ fontWeight: 800, fontSize: "14.5px", color: "var(--text-main)" }}>
              {currentQ.subject}
              {currentQ.chapter ? ` • ${currentQ.chapter}` : ""}
            </div>
            <div style={{ fontSize: "11.5px", color: "var(--text-muted)" }}>
              {testSubmitted ? "Preview Mode (All Explanations Unlocked)" : quizMode === "practice" ? "Practice Mode (Instant Explanation)" : "Test Mode (Answers revealed at end)"}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "11.5px", fontWeight: 700, padding: "5px 10px", borderRadius: "999px", background: "var(--surface-sub)", color: "var(--text-main)" }}>
            Difficulty: {currentQ.difficulty || "Moderate"}
          </span>
          {testSubmitted ? (
            <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "6px 12px", borderRadius: "10px", background: "rgba(22,163,74,0.14)", color: "#15803d", fontSize: "12px", fontWeight: 800 }}>
              <Eye size={14} /> Reviewing
            </span>
          ) : (
            <button
              onClick={onRequestEndTest}
              className="glass-btn"
              style={{ background: "rgba(220,38,38,0.12)", color: "#dc2626", borderColor: "rgba(220,38,38,0.28)", padding: "7px 13px", fontSize: "12.5px" }}
            >
              End Test
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="quiz-layout-grid">
        {/* LEFT: Question Card + Options + Full Option-by-Option Explanation */}
        <div className="glass-panel" style={{ padding: "20px", display: "grid", gap: "16px", alignContent: "start" }}>
          {/* Question Header Row */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <span style={{ fontSize: "13px", fontWeight: 800, color: "var(--accent)", background: "rgba(37,99,235,0.1)", padding: "4px 10px", borderRadius: "8px" }}>
                Q. {currentIdx + 1} of {quizList.length}
              </span>
              {(currentQ.exam_tags || currentQ.year) && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "11.5px", fontWeight: 800, color: "#d97706", background: "rgba(245,158,11,0.14)", padding: "4px 10px", borderRadius: "8px" }}>
                  <Award size={13} /> {currentQ.exam_tags || `${currentQ.exam || "CSE"} ${currentQ.year}`}
                </span>
              )}
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <button onClick={() => onToggleBookmark(currentQ)} className="glass-btn" style={{ padding: "6px 10px", fontSize: "12px" }}>
                <Bookmark size={13} fill={isBookmarked ? "currentColor" : "none"} /> {isBookmarked ? "Saved" : "Bookmark"}
              </button>
              <button onClick={() => onToggleReview(currentQ.id)} className="glass-btn" style={{ padding: "6px 10px", fontSize: "12px", color: isMarked ? "#7c3aed" : "var(--text-main)" }}>
                <Flag size={13} /> {isMarked ? "Marked" : "Review"}
              </button>
            </div>
          </div>

          {/* Question Statement */}
          <div style={{ fontSize: "15.5px", lineHeight: 1.65, whiteSpace: "pre-line", fontWeight: 500, color: "var(--text-main)" }}>
            {currentQ.question}
          </div>

          {/* Options A–D */}
          <div style={{ display: "grid", gap: "10px" }}>
            {["A", "B", "C", "D"].map((letter) => {
              const isPicked = pickedLetter === letter;
              const isCorrect = currentQ.correct_option === letter;

              let borderColor = "var(--glass-border)";
              let bg = "var(--glass-bg-strong)";
              if (reveal) {
                if (isCorrect) {
                  borderColor = "#16a34a";
                  bg = "rgba(22,163,74,0.12)";
                } else if (isPicked && !isCorrect) {
                  borderColor = "#dc2626";
                  bg = "rgba(220,38,38,0.12)";
                }
              } else if (isPicked) {
                borderColor = "var(--accent)";
                bg = "rgba(37,99,235,0.12)";
              }

              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => onSelectOption(currentQ, letter)}
                  style={{
                    textAlign: "left",
                    width: "100%",
                    border: `1.5px solid ${borderColor}`,
                    background: bg,
                    borderRadius: "12px",
                    padding: "13px 15px",
                    cursor: reveal ? "default" : "pointer",
                    color: "var(--text-main)",
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "10px",
                    transition: "all 0.15s ease",
                  }}
                >
                  <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                    <span
                      style={{
                        width: "22px",
                        height: "22px",
                        borderRadius: "50%",
                        border: `1.5px solid ${reveal && isCorrect ? "#16a34a" : reveal && isPicked ? "#dc2626" : isPicked ? "var(--accent)" : "var(--text-muted)"}`,
                        background: reveal && isCorrect ? "#16a34a" : reveal && isPicked ? "#dc2626" : isPicked ? "var(--accent)" : "transparent",
                        color: (reveal && (isCorrect || isPicked)) || isPicked ? "#fff" : "var(--text-main)",
                        fontSize: "11.5px",
                        fontWeight: 800,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        marginTop: "1px",
                      }}
                    >
                      {letter}
                    </span>
                    <span style={{ fontSize: "14px", lineHeight: 1.5 }}>{currentQ.options?.[letter]}</span>
                  </div>
                  {reveal && isCorrect && <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0 }} />}
                  {reveal && isPicked && !isCorrect && <XCircle size={18} color="#dc2626" style={{ flexShrink: 0 }} />}
                </button>
              );
            })}
          </div>

          {/* Explanation Panel (Shown instantly in Practice Mode, or in Preview after Test ends) */}
          {reveal && (
            <div style={{ borderRadius: "14px", border: "1px solid var(--glass-border)", background: "var(--surface-sub)", overflow: "hidden" }}>
              {/* 3 Tabs */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", borderBottom: "1px solid var(--divider)" }}>
                {[
                  { id: "explanation", label: "Explanation", icon: Lightbulb },
                  { id: "takeaways", label: "Key Takeaways", icon: Target },
                  { id: "concepts", label: "Related Concepts", icon: Layers },
                ].map((t) => {
                  const active = infoTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setInfoTab(t.id)}
                      style={{
                        padding: "10px 8px",
                        border: "none",
                        background: active ? "linear-gradient(135deg, #1d4ed8, #2563eb)" : "transparent",
                        color: active ? "#fff" : "var(--text-main)",
                        fontWeight: 700,
                        fontSize: "12.5px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        cursor: "pointer",
                      }}
                    >
                      <t.icon size={14} /> {t.label}
                    </button>
                  );
                })}
              </div>

              <div style={{ padding: "16px", display: "grid", gap: "10px" }}>
                {infoTab === "explanation" && (
                  <>
                    {!pickedLetter && testSubmitted && (
                      <div style={{ fontSize: "12px", fontWeight: 800, color: "#d97706", background: "rgba(245,158,11,0.14)", padding: "5px 10px", borderRadius: "8px", justifySelf: "start" }}>
                        Unattempted — Showing Full Explanation
                      </div>
                    )}
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 800, fontSize: "14.5px", color: "#15803d" }}>
                      <CheckCircle2 size={18} color="#16a34a" />
                      Correct Answer: {currentQ.correct_option}) {currentQ.options?.[currentQ.correct_option]}
                    </div>
                    <div style={{ display: "grid", gap: "8px", marginTop: "4px" }}>
                      {["A", "B", "C", "D"].map((letter) => {
                        const isCorrect = currentQ.correct_option === letter;
                        const text = currentQ.explanations?.[letter];
                        if (!text) return null;
                        return (
                          <div
                            key={letter}
                            style={{
                              padding: "9px 12px",
                              borderRadius: "10px",
                              background: isCorrect ? "rgba(22,163,74,0.1)" : "rgba(220,38,38,0.06)",
                              borderLeft: `3px solid ${isCorrect ? "#16a34a" : "#dc2626"}`,
                              fontSize: "13px",
                              lineHeight: 1.55,
                            }}
                          >
                            <b style={{ color: isCorrect ? "#15803d" : "#b91c1c" }}>
                              Option {letter} ({isCorrect ? "Correct" : "Incorrect"}):
                            </b>{" "}
                            <span>{text}</span>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {infoTab === "takeaways" && (
                  <div style={{ fontSize: "13.5px", lineHeight: 1.6, color: "var(--text-main)" }}>
                    {currentQ.takeaways || `Focus on the core concept behind "${currentQ.topic || currentQ.subject}". Re-read the difference between the correct option (${currentQ.correct_option}) and the distractor statements.`}
                  </div>
                )}

                {infoTab === "concepts" && (
                  <div style={{ fontSize: "13.5px", lineHeight: 1.6, color: "var(--text-main)" }}>
                    {currentQ.related_concepts || `Subject: ${currentQ.subject}${currentQ.chapter ? ` • Chapter: ${currentQ.chapter}` : ""}${currentQ.topic ? ` • Topic: ${currentQ.topic}` : ""}`}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Bottom Navigation Bar */}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "10px", paddingTop: "12px", borderTop: "1px solid var(--divider)" }}>
            <button disabled={currentIdx === 0} onClick={() => goToIndex(Math.max(0, currentIdx - 1))} className="glass-btn">
              <ChevronLeft size={15} /> Previous
            </button>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {!testSubmitted && pickedLetter && (
                <button onClick={() => onClearOption(currentQ.id)} className="glass-btn" style={{ fontSize: "12px" }}>
                  <X size={13} /> Clear Response
                </button>
              )}
              <button onClick={() => onToggleReview(currentQ.id)} className="glass-btn" style={{ fontSize: "12px", color: isMarked ? "#7c3aed" : "var(--text-main)" }}>
                <Flag size={13} /> {isMarked ? "Unmark Review" : "Mark for Review"}
              </button>
            </div>

            <button
              onClick={() => {
                if (currentIdx < quizList.length - 1) goToIndex(currentIdx + 1);
                else if (testSubmitted) onBackHome();
                else onRequestEndTest();
              }}
              className="glass-btn glass-btn-primary"
            >
              {currentIdx < quizList.length - 1 ? "Next" : testSubmitted ? "Finish Preview" : "Submit"} <ChevronRight size={15} />
            </button>
          </div>
        </div>

        {/* RIGHT: Timer + Progress + Question Palette + Session Summary */}
        <aside style={{ display: "grid", gap: "14px", alignContent: "start" }}>
          {/* Timer & Progress */}
          <div className="glass-panel" style={{ padding: "16px", display: "grid", gap: "12px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontWeight: 800, fontSize: "13px", color: quizEndTime && quizRemainingSec < 60 ? "#dc2626" : "var(--text-main)" }}>
                <Clock size={15} color={quizEndTime ? "var(--accent)" : "var(--text-muted)"} />
                {testSubmitted
                  ? "Preview Mode"
                  : quizEndTime
                  ? formatClock(quizRemainingSec)
                  : quizDurationMin
                  ? `${quizDurationMin} min`
                  : "Practice (Untimed)"}
              </span>
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "5px" }}>
                <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Progress</span>
                <b>{sessionStats.attempted} / {quizList.length} ({sessionStats.progressPct}%)</b>
              </div>
              <div style={{ height: "7px", borderRadius: "999px", background: "var(--divider)", overflow: "hidden" }}>
                <div style={{ width: `${sessionStats.progressPct}%`, height: "100%", background: "var(--accent)", borderRadius: "999px", transition: "width 0.3s ease" }} />
              </div>
            </div>
          </div>

          {/* Question Palette */}
          <div className="glass-panel" style={{ padding: "16px", display: "grid", gap: "12px" }}>
            <div style={{ fontWeight: 800, fontSize: "13.5px" }}>Question Palette</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "7px" }}>
              {quizList.map((q, idx) => {
                const st = getPaletteStyle(q, idx);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    style={{
                      height: "34px",
                      borderRadius: "8px",
                      border: `1.5px solid ${st.border}`,
                      background: st.bg,
                      color: st.color,
                      fontWeight: 800,
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", fontSize: "11px", color: "var(--text-muted)", paddingTop: "6px", borderTop: "1px solid var(--divider)" }}>
              <span>● Current: <b style={{ color: "#2563eb" }}>1</b></span>
              <span>● Answered: <b style={{ color: "#16a34a" }}>{sessionStats.correct}</b></span>
              <span>● Incorrect: <b style={{ color: "#dc2626" }}>{sessionStats.incorrect}</b></span>
              <span>● Marked: <b style={{ color: "#7c3aed" }}>{sessionStats.marked}</b></span>
            </div>
          </div>

          {/* Live Session Summary */}
          <div className="glass-panel" style={{ padding: "16px", display: "grid", gap: "10px" }}>
            <div style={{ fontWeight: 800, fontSize: "13.5px", display: "flex", alignItems: "center", gap: "6px" }}>
              <BarChart3 size={15} color="var(--accent)" /> Session Summary
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "6px", textAlign: "center" }}>
              <div>
                <div style={{ fontSize: "10.5px", color: "var(--text-muted)" }}>Attempted</div>
                <div style={{ fontSize: "16px", fontWeight: 800 }}>{sessionStats.attempted}</div>
              </div>
              <div>
                <div style={{ fontSize: "10.5px", color: "var(--text-muted)" }}>Correct</div>
                <div style={{ fontSize: "16px", fontWeight: 800, color: "#16a34a" }}>
                  {quizMode === "practice" || testSubmitted ? sessionStats.correct : "—"}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "10.5px", color: "var(--text-muted)" }}>Incorrect</div>
                <div style={{ fontSize: "16px", fontWeight: 800, color: "#dc2626" }}>
                  {quizMode === "practice" || testSubmitted ? sessionStats.incorrect : "—"}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "10.5px", color: "var(--text-muted)" }}>Accuracy</div>
                <div style={{ fontSize: "16px", fontWeight: 800, color: "var(--accent)" }}>
                  {quizMode === "practice" || testSubmitted ? `${sessionStats.accuracy}%` : "—"}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}