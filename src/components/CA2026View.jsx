    import React, { useState } from "react";
import { Calendar, Layers, Play, Zap, ChevronRight, BookOpen } from "lucide-react";
import { SUBJECTS, MONTHS_2026 } from "../data/constants";

export default function CA2026View({ t, questions, history, onStartQuiz }) {
  const [subTab, setSubTab] = useState("overview"); // overview | month | subject
  const card = {
    backgroundColor: t.card,
    border: `1px solid ${t.border}`,
    borderRadius: "16px",
    padding: "18px",
    boxShadow: t.shadow,
  };

  const caQuestions = questions.filter((q) => q.month || q.year === 2026);
  const attempted = caQuestions.filter((q) => history[q.id]).length;
  const correct = caQuestions.filter((q) => history[q.id]?.isCorrect).length;
  const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div
        style={{
          ...card,
          background: t.dark
            ? "linear-gradient(125deg, #1e3a8a 0%, #0f172a 100%)"
            : "linear-gradient(125deg, #dbeafe 0%, #eff6ff 60%, #fef3c7 100%)",
        }}
      >
        <h1 style={{ fontSize: "24px", fontWeight: 800, marginBottom: "6px" }}>
          Current Affairs (CA) 2026
        </h1>
        <p style={{ fontSize: "13.5px", color: t.muted }}>
          Practice Current Affairs MCQs of 2026 — organised both month-wise (Jan–Dec) and subject-wise.
        </p>
      </div>

      {/* Stats Strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "12px" }}>
        {[
          { label: "CA Questions", val: caQuestions.length, color: t.accent },
          { label: "Correct", val: correct, color: t.green },
          { label: "Incorrect", val: Math.max(0, attempted - correct), color: t.red },
          { label: "Accuracy", val: `${accuracy}%`, color: t.accent },
        ].map((s) => (
          <div key={s.label} style={{ ...card, padding: "14px 16px" }}>
            <div style={{ fontSize: "22px", fontWeight: 800, color: s.color }}>{s.val}</div>
            <div style={{ fontSize: "11.5px", color: t.muted, fontWeight: 600 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Sub-navigation Tabs */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        {[
          { id: "overview", label: "Overview" },
          { id: "month", label: "Month-wise" },
          { id: "subject", label: "Subject-wise" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSubTab(tab.id)}
            style={{
              padding: "8px 16px",
              borderRadius: "10px",
              border: `1px solid ${subTab === tab.id ? t.accent : t.border}`,
              backgroundColor: subTab === tab.id ? t.accent : t.surface,
              color: subTab === tab.id ? "#fff" : t.text,
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {(subTab === "overview" || subTab === "month") && (
        <div style={card}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 800, fontSize: "15px", marginBottom: "14px" }}>
            <Calendar size={18} color={t.accent} /> 2026 Monthly Coverage (Jan – Dec)
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))", gap: "10px" }}>
            {MONTHS_2026.map((m) => (
              <button
                key={m}
                onClick={() => {
                  const list = questions.filter((q) => q.month === m);
                  onStartQuiz(list.length ? list : questions, `CA 2026 • ${m}`);
                }}
                style={{
                  padding: "11px 12px",
                  borderRadius: "10px",
                  border: `1px solid ${t.border}`,
                  backgroundColor: t.bg,
                  color: t.text,
                  fontSize: "13px",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                {m}
                <ChevronRight size={14} color={t.muted} />
              </button>
            ))}
          </div>
        </div>
      )}

      {(subTab === "overview" || subTab === "subject") && (
        <div style={card}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 800, fontSize: "15px", marginBottom: "14px" }}>
            <Layers size={18} color={t.accent} /> Subject-wise Current Affairs
          </div>
          <div className="subject-grid">
            {SUBJECTS.map((subj) => (
              <div
                key={subj.name}
                onClick={() => {
                  const list = questions.filter((q) => q.subject === subj.name);
                  onStartQuiz(list.length ? list : questions, `CA 2026 • ${subj.name}`);
                }}
                style={{
                  padding: "14px 12px",
                  borderRadius: "12px",
                  border: `1px solid ${t.border}`,
                  backgroundColor: t.bg,
                  textAlign: "center",
                  cursor: "pointer",
                }}
              >
                <div
                  style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "9px",
                    backgroundColor: `${subj.color}1c`,
                    margin: "0 auto 8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <BookOpen size={17} color={subj.color} />
                </div>
                <div style={{ fontSize: "12.5px", fontWeight: 700 }}>{subj.name}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === "overview" && (
        <div style={card}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 800, fontSize: "15px", marginBottom: "10px" }}>
            <Zap size={17} color={t.gold} /> Quick Practice
          </div>
          <div style={{ display: "grid", gap: "8px" }}>
            <button
              onClick={() => onStartQuiz(questions, "CA 2026 (Mixed Practice)")}
              style={{
                padding: "12px 16px",
                borderRadius: "10px",
                border: "none",
                backgroundColor: t.accent,
                color: "#fff",
                fontWeight: 700,
                fontSize: "13px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                cursor: "pointer",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Play size={15} /> Practice CA 2026 (Mixed)
              </span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}   