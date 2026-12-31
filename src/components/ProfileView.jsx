import React, { useState, useMemo, useRef } from "react";
import {
  User,
  Mail,
  Phone,
  Calendar,
  CheckCircle2,
  Target,
  Edit3,
  Camera,
  X,
  Save,
  BookOpen,
  Layers,
  Bookmark,
  FileText,
  Flame,
  Clock,
  Award,
  Trophy,
  Lock,
  Sparkles,
  Trash2,
} from "lucide-react";

const PREP_STAGES = [
  "Foundation",
  "Beginner",
  "Intermediate",
  "Advanced",
  "Revision",
  "Test Practice",
];

const STUDY_MODES = [
  "Full-time",
  "Part-time",
  "Self-study",
  "Coaching + Self-study",
];

const FOCUS_OPTIONS = [
  "GS Paper-I",
  "CSAT Paper-II",
  "Current Affairs",
  "PYQs",
  "Revision",
  "Mock Tests",
];

function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const remainingSeconds = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${remainingSeconds}s`;
  return `${remainingSeconds}s`;
}

export default function ProfileView({
  profile = {},
  onSaveProfile,
  history = {},
  bookmarks = [],
  notes = [],
  streak = 0,
  mockHistory = [],
  todayPracticeSec = 0,
  totalPracticeSec = 0,
  longestStreak = 0,
  accountEmail = "",
  onDeleteAccount,
  deletingAccount = false,
  savingMsg = "",
}) {
  const [showEdit, setShowEdit] = useState(false);
  const [formError, setFormError] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmationEmail, setDeleteConfirmationEmail] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const fileInputRef = useRef(null);

  // Local editable form state synced when modal opens
  const [draft, setDraft] = useState({
    name: profile.name || "",
    email: profile.email || "",
    phone: profile.phone || "",
    avatarUrl: profile.avatarUrl || "",
    targetYear: profile.targetYear || 2027,
    preparationStage: profile.preparationStage || "Foundation",
    studyMode: profile.studyMode || "Full-time",
    preparationSince: profile.preparationSince || "",
    currentFocus: Array.isArray(profile.currentFocus)
      ? profile.currentFocus
      : ["GS Paper-I"],
  });

  const openEditModal = () => {
    setFormError("");
    setDraft({
      name: profile.name || "",
      email: profile.email || "",
      phone: profile.phone || "",
      avatarUrl: profile.avatarUrl || "",
      targetYear: profile.targetYear || 2027,
      preparationStage: profile.preparationStage || "Foundation",
      studyMode: profile.studyMode || "Full-time",
      preparationSince: profile.preparationSince || "",
      currentFocus: Array.isArray(profile.currentFocus)
        ? profile.currentFocus
        : ["GS Paper-I"],
    });
    setShowEdit(true);
  };

  // All statistics are supplied by App from the signed-in user's Supabase row.
  // Do not read personal progress from browser localStorage.
  const stats = useMemo(() => {
    const safeMockTests = Array.isArray(mockHistory) ? mockHistory : [];
    const totalMockCompleted = safeMockTests.length;
    const totalMcqAttempts = Object.keys(history || {}).length;
    const activeBookmarks = Array.isArray(bookmarks) ? bookmarks.length : 0;
    const activeNotes = Array.isArray(notes)
      ? notes.filter((n) => !n.archived).length
      : 0;

    return {
      totalMockCompleted,
      totalMcqAttempts,
      activeBookmarks,
      activeNotes,
      todayPracticeSec: Math.max(0, Number(todayPracticeSec || 0)),
      totalPracticeSec: Math.max(0, Number(totalPracticeSec || 0)),
      longestStreak: Math.max(Number(longestStreak || 0), Number(streak || 0)),
    };
  }, [history, bookmarks, notes, streak, mockHistory, todayPracticeSec, totalPracticeSec, longestStreak]);

  // Achievements computed strictly from real data
  const achievements = useMemo(() => {
    return [
      {
        id: "first-mock",
        title: "First Mock Completed",
        icon: CheckCircle2,
        color: "#2563eb",
        current: stats.totalMockCompleted,
        target: 1,
        unlocked: stats.totalMockCompleted >= 1,
      },
      {
        id: "streak-7",
        title: "7-Day Streak",
        icon: Flame,
        color: "#ea580c",
        current: stats.longestStreak,
        target: 7,
        unlocked: stats.longestStreak >= 7,
      },
      {
        id: "mcq-1000",
        title: "1,000+ MCQs",
        icon: Target,
        color: "#7c3aed",
        current: stats.totalMcqAttempts,
        target: 1000,
        unlocked: stats.totalMcqAttempts >= 1000,
      },
      {
        id: "mock-5",
        title: "5 Mock Tests Completed",
        icon: Trophy,
        color: "#d97706",
        current: stats.totalMockCompleted,
        target: 5,
        unlocked: stats.totalMockCompleted >= 5,
      },
      {
        id: "notes-10",
        title: "10+ Notes Created",
        icon: BookOpen,
        color: "#16a34a",
        current: stats.activeNotes,
        target: 10,
        unlocked: stats.activeNotes >= 10,
      },
    ];
  }, [stats]);

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFormError("Please upload a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFormError("Image size must be under 2 MB.");
      return;
    }
    setFormError("");
    const reader = new FileReader();
    reader.onload = () => {
      setDraft((prev) => ({ ...prev, avatarUrl: String(reader.result || "") }));
    };
    reader.readAsDataURL(file);
  };

  const toggleFocus = (item) => {
    setDraft((prev) => {
      const exists = prev.currentFocus.includes(item);
      return {
        ...prev,
        currentFocus: exists
          ? prev.currentFocus.filter((x) => x !== item)
          : [...prev.currentFocus, item],
      };
    });
  };

  const handleSubmitEdit = (e) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setFormError("Full name is required.");
      return;
    }
    const yearNum = Number(draft.targetYear);
    if (!yearNum || yearNum < 2026 || yearNum > 2035) {
      setFormError("Enter a valid target year (2026–2035).");
      return;
    }
    setFormError("");
    if (onSaveProfile) {
      onSaveProfile({
        ...profile,
        name: draft.name.trim(),
        email: draft.email.trim(),
        phone: draft.phone.trim(),
        avatarUrl: draft.avatarUrl,
        targetExam: "UPSC CSE (Prelims)",
        targetYear: yearNum,
        preparationStage: draft.preparationStage,
        studyMode: draft.studyMode,
        preparationSince: draft.preparationSince,
        currentFocus: draft.currentFocus,
        dailyTarget: profile.dailyTarget || 50,
      });
    }
    setShowEdit(false);
  };

  const displayJoinDate = profile.accountCreatedAt
    ? new Date(profile.accountCreatedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Synced on first save";

  const displayPrepSince = profile.preparationSince
    ? new Date(profile.preparationSince).toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
      })
    : "Not set";

  return (
    <div className="page-enter" style={{ display: "grid", gap: "18px" }}>
      {/* Hero Banner */}
      <section
        className="glass-panel"
        style={{
          position: "relative",
          overflow: "hidden",
          padding: "22px 24px",
          background:
            "linear-gradient(120deg, rgba(255,255,255,0.92) 0%, rgba(224,242,254,0.88) 55%, rgba(191,219,254,0.75) 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px", position: "relative", zIndex: 1 }}>
          <div
            style={{
              width: "46px",
              height: "46px",
              borderRadius: "13px",
              background: "linear-gradient(135deg, #1d4ed8, #3b82f6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              flexShrink: 0,
            }}
          >
            <User size={23} />
          </div>
          <div>
            <h1 style={{ fontSize: "clamp(20px, 3vw, 27px)", fontWeight: 800, color: "#0f172a" }}>
              My Profile
            </h1>
            <p style={{ fontSize: "13.5px", color: "#334155", marginTop: "2px" }}>
              Manage your account, preparation details and personal learning records.
            </p>
          </div>
        </div>
      </section>

      {/* Personal Identity Card */}
      <section className="glass-panel profile-identity-card" style={{ padding: "22px" }}>
        <div className="profile-identity-left">
          <div style={{ position: "relative", width: "84px", height: "84px", flexShrink: 0 }}>
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name || "User"}
                style={{ width: "84px", height: "84px", borderRadius: "50%", objectFit: "cover", border: "3px solid rgba(59,130,246,0.35)" }}
              />
            ) : (
              <div
                style={{
                  width: "84px",
                  height: "84px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #1d4ed8, #3b82f6)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontSize: "32px",
                  fontWeight: 800,
                }}
              >
                {(profile.name || "U").slice(0, 1).toUpperCase()}
              </div>
            )}
            <button
              onClick={openEditModal}
              aria-label="Change profile photo"
              style={{
                position: "absolute",
                right: 0,
                bottom: 0,
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                border: "2px solid #fff",
                background: "#1d4ed8",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <Camera size={13} />
            </button>
          </div>

          <div style={{ display: "grid", gap: "5px", minWidth: 0 }}>
            <h2 style={{ fontSize: "21px", fontWeight: 800, color: "var(--text-main)" }}>
              {profile.name || "Set Your Name"}
            </h2>
            <div style={{ display: "flex", alignItems: "center", gap: "7px", fontSize: "13px", color: "var(--text-muted)" }}>
              <Mail size={14} /> {profile.email || "Add email in Edit Profile"}
            </div>
            {profile.phone && (
              <div style={{ display: "flex", alignItems: "center", gap: "7px", fontSize: "13px", color: "var(--text-muted)" }}>
                <Phone size={14} /> {profile.phone}
              </div>
            )}
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px", marginTop: "2px", fontSize: "12px", color: "var(--text-muted)" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <Calendar size={13} /> Joined: {displayJoinDate}
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", padding: "2px 9px", borderRadius: "999px", background: "rgba(22,163,74,0.14)", color: "#15803d", fontWeight: 800, fontSize: "11px" }}>
                <CheckCircle2 size={12} /> Active
              </span>
            </div>
          </div>
        </div>

        <div className="profile-identity-mid">
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 800, fontSize: "16px", color: "var(--text-main)" }}>
            <Target size={19} color="var(--accent)" />
            UPSC CSE (Prelims)
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "6px" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, padding: "4px 10px", borderRadius: "999px", background: "rgba(37,99,235,0.12)", color: "var(--accent)" }}>
              Target Year: {profile.targetYear || 2027}
            </span>
            <span style={{ fontSize: "12px", fontWeight: 700, padding: "4px 10px", borderRadius: "999px", background: "var(--surface-sub)", color: "var(--text-main)", border: "1px solid var(--glass-border)" }}>
              Stage: {profile.preparationStage || "Foundation"}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" }}>
          <button onClick={openEditModal} className="glass-btn">
            <Edit3 size={14} /> Edit Profile
          </button>
          {savingMsg && (
            <span style={{ fontSize: "11.5px", color: "#16a34a", fontWeight: 700 }}>
              {savingMsg}
            </span>
          )}
        </div>
      </section>

      {/* Main Split: Left (Preparation Overview + Learning Activity) | Right (Preparation Details) */}
      <div className="profile-main-grid">
        <div style={{ display: "grid", gap: "16px" }}>
          {/* Preparation Overview (4 Cards) */}
          <section className="glass-panel" style={{ padding: "20px", display: "grid", gap: "14px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: 800, display: "flex", alignItems: "center", gap: "8px" }}>
              <Layers size={18} color="var(--accent)" /> Preparation Overview
            </h3>
            <div className="grid-4">
              {[
                { label: "Mock Tests", val: stats.totalMockCompleted, icon: BookOpen, color: "#2563eb", bg: "rgba(37,99,235,0.12)" },
                { label: "MCQs Practised", val: stats.totalMcqAttempts, icon: Target, color: "#16a34a", bg: "rgba(22,163,74,0.12)" },
                { label: "Bookmarks", val: stats.activeBookmarks, icon: Bookmark, color: "#7c3aed", bg: "rgba(124,58,237,0.12)" },
                { label: "Revision Notes", val: stats.activeNotes, icon: FileText, color: "#d97706", bg: "rgba(217,119,6,0.12)" },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    padding: "14px",
                    borderRadius: "14px",
                    background: "var(--surface-sub)",
                    border: "1px solid var(--glass-border)",
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >
                  <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: item.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <item.icon size={19} color={item.color} />
                  </div>
                  <div>
                    <div style={{ fontSize: "20px", fontWeight: 800, lineHeight: 1.1 }}>{item.val}</div>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 600 }}>{item.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Learning Activity */}
          <section className="glass-panel" style={{ padding: "20px", display: "grid", gap: "14px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: 800, display: "flex", alignItems: "center", gap: "8px" }}>
              <Flame size={18} color="#ea580c" /> Learning Activity
            </h3>
            <div
              className="profile-activity-grid"
              style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))", gap: "12px" }}
            >
              <div style={{ padding: "14px", borderRadius: "14px", background: "var(--surface-sub)", border: "1px solid var(--glass-border)", display: "flex", alignItems: "center", gap: "12px" }}>
                <Clock size={26} color="#0d9488" />
                <div>
                  <div style={{ fontSize: "20px", fontWeight: 800 }}>{formatTime(stats.todayPracticeSec)}</div>
                  <div style={{ fontSize: "11.5px", color: "var(--text-muted)", fontWeight: 600 }}>Today Time Spent</div>
                </div>
              </div>
              <div style={{ padding: "14px", borderRadius: "14px", background: "var(--surface-sub)", border: "1px solid var(--glass-border)", display: "flex", alignItems: "center", gap: "12px" }}>
                <Clock size={26} color="#0284c7" />
                <div>
                  <div style={{ fontSize: "20px", fontWeight: 800 }}>{formatTime(stats.totalPracticeSec)}</div>
                  <div style={{ fontSize: "11.5px", color: "var(--text-muted)", fontWeight: 600 }}>Total Time Spent</div>
                </div>
              </div>
              <div style={{ padding: "14px", borderRadius: "14px", background: "var(--surface-sub)", border: "1px solid var(--glass-border)", display: "flex", alignItems: "center", gap: "12px" }}>
                <Flame size={26} color="#ea580c" />
                <div>
                  <div style={{ fontSize: "20px", fontWeight: 800 }}>{streak} {streak === 1 ? "Day" : "Days"}</div>
                  <div style={{ fontSize: "11.5px", color: "var(--text-muted)", fontWeight: 600 }}>Current Streak</div>
                </div>
              </div>
              <div style={{ padding: "14px", borderRadius: "14px", background: "var(--surface-sub)", border: "1px solid var(--glass-border)", display: "flex", alignItems: "center", gap: "12px" }}>
                <Calendar size={26} color="#2563eb" />
                <div>
                  <div style={{ fontSize: "20px", fontWeight: 800 }}>{stats.longestStreak} {stats.longestStreak === 1 ? "Day" : "Days"}</div>
                  <div style={{ fontSize: "11.5px", color: "var(--text-muted)", fontWeight: 600 }}>Longest Streak</div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Preparation Details */}
        <section className="glass-panel" style={{ padding: "20px", display: "grid", gap: "14px", alignContent: "start" }}>
          <h3 style={{ fontSize: "16px", fontWeight: 800, display: "flex", alignItems: "center", gap: "8px" }}>
            <Sparkles size={18} color="var(--accent)" /> Preparation Details
          </h3>
          <div style={{ display: "grid", gap: "12px", fontSize: "13px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "10px", borderBottom: "1px solid var(--divider)" }}>
              <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Exam Target</span>
              <b>UPSC CSE (Prelims)</b>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "10px", borderBottom: "1px solid var(--divider)" }}>
              <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Study Mode</span>
              <b>{profile.studyMode || "Full-time"}</b>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "10px", borderBottom: "1px solid var(--divider)" }}>
              <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Preparation Since</span>
              <b>{displayPrepSince}</b>
            </div>
            <div style={{ display: "grid", gap: "6px" }}>
              <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Current Focus</span>
              <div className="pill-row">
                {(Array.isArray(profile.currentFocus) && profile.currentFocus.length > 0
                  ? profile.currentFocus
                  : ["GS Paper-I"]
                ).map((f) => (
                  <span
                    key={f}
                    style={{
                      fontSize: "11.5px",
                      fontWeight: 700,
                      padding: "4px 10px",
                      borderRadius: "999px",
                      background: "rgba(22,163,74,0.12)",
                      color: "#15803d",
                    }}
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Achievements */}
      <section className="glass-panel" style={{ padding: "20px", display: "grid", gap: "14px" }}>
        <h3 style={{ fontSize: "16px", fontWeight: 800, display: "flex", alignItems: "center", gap: "8px" }}>
          <Award size={18} color="var(--accent)" /> Achievements
        </h3>
        <div className="profile-achievements-grid">
          {achievements.map((ach) => {
            const pct = Math.min(100, Math.round((ach.current / ach.target) * 100));
            return (
              <div
                key={ach.id}
                style={{
                  padding: "16px 12px",
                  borderRadius: "14px",
                  background: "var(--surface-sub)",
                  border: `1px solid ${ach.unlocked ? `${ach.color}55` : "var(--glass-border)"}`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  gap: "8px",
                  opacity: ach.unlocked ? 1 : 0.72,
                }}
              >
                <div
                  style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "50%",
                    background: ach.unlocked ? `${ach.color}1e` : "var(--divider)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {ach.unlocked ? (
                    <ach.icon size={22} color={ach.color} />
                  ) : (
                    <Lock size={18} color="var(--text-muted)" />
                  )}
                </div>
                <div style={{ fontWeight: 800, fontSize: "12.5px", lineHeight: 1.3 }}>{ach.title}</div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700 }}>
                  {ach.unlocked ? "Unlocked!" : `${Math.min(ach.current, ach.target)} / ${ach.target}`}
                </div>
                {!ach.unlocked && (
                  <div style={{ width: "100%", height: "5px", borderRadius: "999px", background: "var(--divider)", overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: ach.color, borderRadius: "999px" }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Account deletion: server verifies the current session and uses a server-only admin key. */}
      <section
        className="glass-panel"
        style={{
          padding: "20px",
          display: "grid",
          gap: "10px",
          border: "1px solid rgba(220,38,38,0.35)",
        }}
      >
        <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#dc2626", display: "flex", alignItems: "center", gap: "8px" }}>
          <Trash2 size={18} /> Danger Zone
        </h3>
        <p style={{ fontSize: "12.5px", color: "var(--text-muted)", lineHeight: 1.6 }}>
          Permanently delete this account and its preparation data, including MCQ history, bookmarks, mock tests, notes, streaks and practice time. The shared MCQ question bank will not be deleted. This action cannot be undone.
        </p>
        <div>
          <button
            type="button"
            className="glass-btn"
            onClick={() => {
              setDeleteConfirmationEmail("");
              setDeleteError("");
              setShowDeleteConfirm(true);
            }}
            disabled={!accountEmail || deletingAccount}
            style={{ color: "#dc2626", border: "1px solid rgba(220,38,38,0.45)" }}
          >
            <Trash2 size={14} /> Delete Account
          </button>
        </div>
      </section>

      {showDeleteConfirm && (
        <div style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(15,23,42,0.72)", backdropFilter: "blur(7px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <form
            className="glass-panel"
            onSubmit={async (event) => {
              event.preventDefault();
              setDeleteError("");
              if (deleteConfirmationEmail.trim().toLowerCase() !== accountEmail.trim().toLowerCase()) {
                setDeleteError("Enter the signed-in email address exactly to confirm deletion.");
                return;
              }
              const result = await onDeleteAccount?.(deleteConfirmationEmail.trim());
              if (!result?.success) setDeleteError(result?.error || "Account deletion failed. Please retry.");
            }}
            style={{ width: "100%", maxWidth: "480px", padding: "24px", display: "grid", gap: "14px" }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <h3 style={{ fontSize: "18px", fontWeight: 800, color: "#dc2626" }}>Permanently delete account?</h3>
              <button type="button" onClick={() => setShowDeleteConfirm(false)} disabled={deletingAccount} className="glass-btn" style={{ padding: "6px" }} aria-label="Close delete account dialog">
                <X size={16} />
              </button>
            </div>
            <p style={{ fontSize: "13px", color: "var(--text-muted)", lineHeight: 1.6 }}>
              This permanently removes your Supabase login and the associated user profile/progress row. Your MCQ question bank is separate and will remain untouched. You cannot undo this action.
            </p>
            <div style={{ display: "grid", gap: "6px" }}>
              <label style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-muted)" }}>Type your account email to confirm: {accountEmail}</label>
              <input
                type="email"
                autoComplete="off"
                value={deleteConfirmationEmail}
                onChange={(event) => setDeleteConfirmationEmail(event.target.value)}
                placeholder="Enter your account email"
                disabled={deletingAccount}
                style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)" }}
              />
            </div>
            {deleteError && (
              <div role="alert" style={{ padding: "9px 12px", borderRadius: "9px", background: "rgba(220,38,38,0.12)", color: "#dc2626", fontSize: "12.5px", fontWeight: 700 }}>
                {deleteError}
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", flexWrap: "wrap" }}>
              <button type="button" onClick={() => setShowDeleteConfirm(false)} disabled={deletingAccount} className="glass-btn">Cancel</button>
              <button
                type="submit"
                disabled={deletingAccount || deleteConfirmationEmail.trim().toLowerCase() !== accountEmail.trim().toLowerCase()}
                className="glass-btn"
                style={{ background: "#dc2626", color: "#fff", border: "1px solid #dc2626", opacity: deletingAccount ? 0.7 : 1 }}
              >
                <Trash2 size={14} /> {deletingAccount ? "Deleting account..." : "Permanently Delete"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEdit && (
        <div style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(15,23,42,0.55)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <form onSubmit={handleSubmitEdit} className="glass-panel" style={{ width: "100%", maxWidth: "540px", maxHeight: "90vh", overflowY: "auto", padding: "22px", display: "grid", gap: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontWeight: 800, fontSize: "18px" }}>Edit Profile</h3>
              <button type="button" onClick={() => setShowEdit(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-main)" }}>
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div style={{ padding: "8px 12px", borderRadius: "9px", background: "rgba(220,38,38,0.12)", color: "#dc2626", fontSize: "12.5px", fontWeight: 700 }}>
                {formError}
              </div>
            )}

            {/* Avatar Upload / Remove */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarUpload} style={{ display: "none" }} />
              <button type="button" onClick={() => fileInputRef.current?.click()} className="glass-btn" style={{ fontSize: "12px" }}>
                <Camera size={14} /> {draft.avatarUrl ? "Replace Photo" : "Upload Photo"}
              </button>
              {draft.avatarUrl && (
                <button type="button" onClick={() => setDraft((p) => ({ ...p, avatarUrl: "" }))} className="glass-btn" style={{ fontSize: "12px", color: "#dc2626" }}>
                  <Trash2 size={14} /> Remove
                </button>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Full Name *</label>
                <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} style={{ width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)" }} />
              </div>
              <div>
                <label style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Email Address</label>
                <input type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} style={{ width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)" }} />
              </div>
              <div>
                <label style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Contact Number (Optional)</label>
                <input value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} style={{ width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)" }} />
              </div>
              <div>
                <label style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Target Year (Prelims)</label>
                <input type="number" min={2026} max={2035} value={draft.targetYear} onChange={(e) => setDraft({ ...draft, targetYear: e.target.value })} style={{ width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)" }} />
              </div>
              <div>
                <label style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Preparation Stage</label>
                <select value={draft.preparationStage} onChange={(e) => setDraft({ ...draft, preparationStage: e.target.value })} style={{ width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)" }}>
                  {PREP_STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Study Mode</label>
                <select value={draft.studyMode} onChange={(e) => setDraft({ ...draft, studyMode: e.target.value })} style={{ width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)" }}>
                  {STUDY_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Preparation Since</label>
                <input type="date" value={draft.preparationSince} onChange={(e) => setDraft({ ...draft, preparationSince: e.target.value })} style={{ width: "100%", padding: "9px 10px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--glass-bg-strong)", color: "var(--text-main)" }} />
              </div>
            </div>

            <div>
              <label style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "6px" }}>Current Focus (select one or more)</label>
              <div className="pill-row">
                {FOCUS_OPTIONS.map((item) => {
                  const active = draft.currentFocus.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleFocus(item)}
                      style={{
                        padding: "6px 11px",
                        borderRadius: "999px",
                        border: "1px solid var(--glass-border)",
                        background: active ? "var(--accent)" : "var(--surface-sub)",
                        color: active ? "#fff" : "var(--text-main)",
                        fontSize: "11.5px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", paddingTop: "6px" }}>
              <button type="button" onClick={() => setShowEdit(false)} className="glass-btn">Cancel</button>
              <button type="submit" className="glass-btn glass-btn-primary">
                <Save size={14} /> Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}