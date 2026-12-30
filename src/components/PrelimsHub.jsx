import React, { useState } from "react";
import { Target, FileCheck, BookOpen, ChevronRight, Clock, Award, Layers } from "lucide-react";
import { SUBJECTS } from "../data";

export default function PrelimsHub({ questions, onStartQuiz }) {
  const [paper, setPaper] = useState("GS");
  const [practiceTab, setPracticeTab] = useState("Topic-wise");
  const [selectedSubject, setSelectedSubject] = useState(SUBJECTS[0].name);
  const [mockTab, setMockTab] = useState("Full-Length");

  const startFiltered = () => {
    const filtered = questions.filter(
      (q) =>
        (q.paper || "GS") === paper &&
        (practiceTab === "Mixed Practice" || q.subject === selectedSubject)
    );
    onStartQuiz(
      filtered.length ? filtered : questions,
      `${paper} • ${practiceTab} • ${selectedSubject}`
    );
  };

  return (
    <div className="page-enter" style={{ display: "grid", gap: "18px" }}>
      <div
        className="glass-panel"
        style={{
          padding: "24px 20px",
          background:
            "linear-gradient(125deg, rgba(29,78,216,0.14) 0%, rgba(255,255,255,0.65) 55%, rgba(251,191,36,0.16) 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #1d4ed8, #3b82f6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              flexShrink: 0,
            }}
          >
            <Target size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: "clamp(20px, 3vw, 28px)", fontWeight: 800 }}>
              UPSC Prelims Preparation
            </h1>
            <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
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
                padding: "4px 10px",
                borderRadius: "999px",
                background: "var(--glass-bg-strong)",
                border: "1px solid var(--glass-border)",
                color: "#16a34a",
              }}
            >
              ✓ {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <div className="glass-panel" style={{ padding: "20px", display: "grid", gap: "14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Target size={20} color="var(--accent)" />
            <div>
              <h2 style={{ fontSize: "17px", fontWeight: 800 }}>Practice Questions</h2>
              <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                Topic-wise, subject-wise and mixed practice for GS & CSAT.
              </p>
            </div>
          </div>

          <div className="pill-row">
            {["GS", "CSAT"].map((p) => (
              <button
                key={p}
                onClick={() => setPaper(p)}
                className={`glass-btn ${paper === p ? "glass-btn-primary" : ""}`}
                style={{ flex: 1 }}
              >
                {p === "GS" ? "GS (Paper-I)" : "CSAT (Paper-II)"}
              </button>
            ))}
          </div>

          <div className="pill-row">
            {["Topic-wise", "Subject-wise", "Mixed Practice", "Difficulty-wise", "Daily Challenge"].map((m) => (
              <button
                key={m}
                onClick={() => setPracticeTab(m)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "10px",
                  border: "1px solid var(--glass-border)",
                  background: practiceTab === m ? "var(--accent)" : "var(--surface-sub)",
                  color: practiceTab === m ? "#fff" : "var(--text-main)",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {m}
              </button>
            ))}
          </div>

          <div style={{ display: "grid", gap: "8px" }}>
            <label style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-muted)" }}>
              Subject
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "12px",
                border: "1px solid var(--glass-border)",
                background: "var(--glass-bg-strong)",
                color: "var(--text-main)",
                fontSize: "13px",
                fontWeight: 600,
              }}
            >
              {SUBJECTS.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <button onClick={startFiltered} className="glass-btn glass-btn-primary">
            Start Practice <ChevronRight size={16} />
          </button>
        </div>

        <div className="glass-panel" style={{ padding: "20px", display: "grid", gap: "14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <FileCheck size={20} color="var(--accent)" />
            <div>
              <h2 style={{ fontSize: "17px", fontWeight: 800 }}>Mock Tests</h2>
              <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                UPSC Prelims mock tests for GS (Paper-I) and CSAT (Paper-II).
              </p>
            </div>
          </div>

          <div className="pill-row">
            {["Full-Length", "Sectional", "Subject-wise"].map((mt) => (
              <button
                key={mt}
                onClick={() => setMockTab(mt)}
                className={`glass-btn ${mockTab === mt ? "glass-btn-primary" : ""}`}
                style={{ fontSize: "12px", padding: "7px 12px" }}
              >
                {mt} Tests
              </button>
            ))}
          </div>

          <div style={{ display: "grid", gap: "10px" }}>
            {[1, 2, 3].map((num) => (
              <div
                key={num}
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
                <div>
                  <div style={{ fontWeight: 800, fontSize: "13.5px" }}>
                    UPSC Prelims {mockTab} Test – 0{num}
                  </div>
                  <div style={{ fontSize: "11.5px", color: "var(--text-muted)", display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "3px" }}>
                    <span><Layers size={11} /> {paper === "GS" ? "100 Q" : "80 Q"}</span>
                    <span><Clock size={11} /> 2 Hours</span>
                    <span><Award size={11} /> 200 Marks</span>
                  </div>
                </div>
                <button
                  onClick={() => onStartQuiz(questions, `Mock Test 0${num} • ${paper}`, "test")}
                  className="glass-btn glass-btn-primary"
                  style={{ padding: "7px 14px", fontSize: "12px" }}
                >
                  Attempt →
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid-4">
        {[
          { title: "GS Syllabus (Prelims)", sub: "Subject & topic coverage", icon: BookOpen, color: "#7c3aed" },
          { title: "CSAT Syllabus", sub: "Topics & question pattern", icon: Layers, color: "#16a34a" },
          { title: "Exam Pattern", sub: "GS & CSAT marking & time", icon: Award, color: "#d97706" },
          { title: "Previous Year Trends", sub: "Topic-wise weightage", icon: Target, color: "#2563eb" },
        ].map((item) => (
          <div
            key={item.title}
            className="glass-panel glass-interactive"
            style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}
          >
            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "10px",
                background: `${item.color}1a`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <item.icon size={18} color={item.color} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: "13px" }}>{item.title}</div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{item.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}