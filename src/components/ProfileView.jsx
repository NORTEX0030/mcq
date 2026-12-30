import React, { useState } from "react";
import {
  Save,
  Flame,
  Clock,
  FileCheck,
  Bookmark,
  BookOpen,
  History,
  CheckCircle2,
  XCircle,
  Target,
  BarChart3,
  Check,
} from "lucide-react";

export default function ProfileView({
  t,
  profile,
  onSaveProfile,
  analytics,
  streak,
  bookmarks,
  notes,
  onNavigate,
  savingMsg,
}) {
  const [name, setName] = useState(profile.name);
  const [targetExam, setTargetExam] = useState(profile.targetExam);
  const [dailyTarget, setDailyTarget] = useState(profile.dailyTarget);

  const card = {
    backgroundColor: t.card,
    border: `1px solid ${t.border}`,
    borderRadius: "16px",
    padding: "18px",
    boxShadow: t.shadow,
  };

  const ringR = 52;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC - (analytics.accuracy / 100) * ringC;
  const incorrect = Math.max(0, analytics.total - analytics.correct);

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div>
        <h1 style={{ fontSize: "22px", fontWeight: 800 }}>My Profile</h1>
        <p style={{ fontSize: "13px", color: t.muted }}>
          Your preparation data, progress and saved content in one place.
        </p>
      </div>

      {/* Editable Profile Banner + Save to DB */}
      <div
        style={{
          ...card,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px", flex: "1 1 260px" }}>
          <div
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #1d4ed8, #3b82f6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontSize: "24px",
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            {(name || "U").slice(0, 1).toUpperCase()}
          </div>
          <div style={{ display: "grid", gap: "6px", flex: 1 }}>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
              style={{
                fontSize: "17px",
                fontWeight: 800,
                backgroundColor: t.bg,
                color: t.text,
                border: `1px solid ${t.border}`,
                borderRadius: "8px",
                padding: "6px 10px",
              }}
            />
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <input
                value={targetExam}
                onChange={(e) => setTargetExam(e.target.value)}
                placeholder="Target: UPSC CSE 2027"
                style={{
                  fontSize: "12px",
                  backgroundColor: t.bg,
                  color: t.text,
                  border: `1px solid ${t.border}`,
                  borderRadius: "8px",
                  padding: "5px 9px",
                  flex: "1 1 150px",
                }}
              />
              <input
                type="number"
                value={dailyTarget}
                onChange={(e) => setDailyTarget(Number(e.target.value) || 20)}
                style={{
                  fontSize: "12px",
                  backgroundColor: t.bg,
                  color: t.text,
                  border: `1px solid ${t.border}`,
                  borderRadius: "8px",
                  padding: "5px 9px",
                  width: "90px",
                }}
                title="Daily MCQ Target"
              />
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" }}>
          <button
            onClick={() => onSaveProfile({ name: name.trim() || "Aspirant", targetExam, dailyTarget })}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              padding: "10px 18px",
              borderRadius: "10px",
              border: "none",
              backgroundColor: t.accent,
              color: "#fff",
              fontWeight: 700,
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            <Save size={15} /> Save Profile
          </button>
          {savingMsg && (
            <span style={{ fontSize: "11px", color: t.green, display: "inline-flex", alignItems: "center", gap: "4px", fontWeight: 700 }}>
              <Check size={12} /> {savingMsg}
            </span>
          )}
        </div>
      </div>

      {/* 4 Summary Metric Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px" }}>
        {[
          { label: "Questions Attempted", val: analytics.total, icon: Target, color: t.accent },
          { label: "Correct Answers", val: analytics.correct, icon: CheckCircle2, color: t.green },
          { label: "Incorrect Answers", val: incorrect, icon: XCircle, color: t.red },
          { label: "Overall Accuracy", val: `${analytics.accuracy}%`, icon: BarChart3, color: t.accent },
        ].map((m) => (
          <div key={m.label} style={{ ...card, display: "flex", alignItems: "center", gap: "12px", padding: "15px" }}>
            <m.icon size={24} color={m.color} />
            <div>
              <div style={{ fontSize: "20px", fontWeight: 800 }}>{m.val}</div>
              <div style={{ fontSize: "11px", color: t.muted, fontWeight: 600 }}>{m.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Progress Ring + Subject Bars + Streak Column */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "14px" }}>
        <div style={{ ...card, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontWeight: 800, fontSize: "15px", marginBottom: "14px", alignSelf: "flex-start" }}>
            Preparation Progress
          </div>
          <div style={{ position: "relative", width: 132, height: 132 }}>
            <svg width={132} height={132} style={{ transform: "rotate(-90deg)" }}>
              <circle cx={66} cy={66} r={ringR} fill="none" stroke={t.track} strokeWidth={13} />
              <circle
                cx={66}
                cy={66}
                r={ringR}
                fill="none"
                stroke={t.accent}
                strokeWidth={13}
                strokeDasharray={ringC}
                strokeDashoffset={ringOffset}
                strokeLinecap="round"
              />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: "26px", fontWeight: 800 }}>{analytics.accuracy}%</span>
              <span style={{ fontSize: "10px", color: t.muted, fontWeight: 700 }}>Accuracy</span>
            </div>
          </div>
        </div>

        <div style={card}>
          <div style={{ fontWeight: 800, fontSize: "15px", marginBottom: "12px" }}>Subject-wise Performance</div>
          <div style={{ display: "grid", gap: "10px" }}>
            {analytics.subjectStats.slice(0, 7).map((s) => (
              <div key={s.name}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
                  <span style={{ fontWeight: 700 }}>{s.name}</span>
                  <span style={{ color: t.muted, fontWeight: 700 }}>{s.accuracy ?? 0}%</span>
                </div>
                <div style={{ height: "7px", borderRadius: "999px", backgroundColor: t.track, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${s.accuracy ?? 0}%`,
                      height: "100%",
                      borderRadius: "999px",
                      backgroundColor: t.accent,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gap: "12px" }}>
          <div style={{ ...card, display: "flex", alignItems: "center", gap: "12px", padding: "14px" }}>
            <Flame size={26} color={t.gold} />
            <div>
              <div style={{ fontSize: "11px", color: t.muted, fontWeight: 700 }}>Your Streak</div>
              <div style={{ fontSize: "20px", fontWeight: 800 }}>{streak} {streak === 1 ? "Day" : "Days"}</div>
            </div>
          </div>
          <div style={{ ...card, display: "flex", alignItems: "center", gap: "12px", padding: "14px" }}>
            <Clock size={26} color={t.accent} />
            <div>
              <div style={{ fontSize: "11px", color: t.muted, fontWeight: 700 }}>Daily Target</div>
              <div style={{ fontSize: "20px", fontWeight: 800 }}>{dailyTarget} MCQs/day</div>
            </div>
          </div>
          <div style={{ ...card, display: "flex", alignItems: "center", gap: "12px", padding: "14px" }}>
            <FileCheck size={26} color="#8b5cf6" />
            <div>
              <div style={{ fontSize: "11px", color: t.muted, fontWeight: 700 }}>Weak Areas</div>
              <div style={{ fontSize: "20px", fontWeight: 800 }}>{analytics.weakAreas.length} Subjects</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Shortcuts */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
        {[
          { label: "Saved Bookmarks", count: bookmarks.length, icon: Bookmark, tab: "bookmarks", color: "#8b5cf6" },
          { label: "Revision Notes", count: notes.length, icon: BookOpen, tab: "notes", color: t.accent },
          { label: "Test Analysis", count: "View", icon: History, tab: "analysis", color: t.green },
        ].map((item) => (
          <div
            key={item.label}
            onClick={() => onNavigate(item.tab)}
            style={{ ...card, display: "flex", alignItems: "center", gap: "12px", cursor: "pointer", padding: "14px 16px" }}
          >
            <item.icon size={22} color={item.color} />
            <div>
              <div style={{ fontSize: "12px", color: t.muted, fontWeight: 700 }}>{item.label}</div>
              <div style={{ fontSize: "18px", fontWeight: 800 }}>{item.count}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}