import React, { useState } from "react";
import { Lock, Mail, ArrowRight, UserPlus, LogIn, X } from "lucide-react";

const SB_URL = (import.meta.env?.VITE_SUPABASE_URL || "").replace(/\/+$/, "");
const SB_KEY = import.meta.env?.VITE_SUPABASE_ANON_KEY || "";

export default function AuthView({ onAuthSuccess, onClose }) {
  const [mode, setMode] = useState("login"); // login | signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!SB_URL || !SB_KEY) {
      setError("Supabase URL or Anon Key is missing in environment variables.");
      return;
    }
    if (!email.trim() || password.length < 6) {
      setError("Enter a valid email and a password of at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        mode === "signup"
          ? `${SB_URL}/auth/v1/signup`
          : `${SB_URL}/auth/v1/token?grant_type=password`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          apikey: SB_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error_description || data.msg || "Authentication failed.");
      }

      if (mode === "signup" && !data.access_token) {
        setInfo("Account created! Check your email to confirm, then sign in.");
        setMode("login");
      } else {
        const session = {
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          user: data.user,
          expires_at: Date.now() + (data.expires_in || 3600) * 1000,
        };
        localStorage.setItem("upsc_auth_session", JSON.stringify(session));
        onAuthSuccess(session);
      }
    } catch (err) {
      setError(err.message || "Unable to connect to authentication server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 90,
        background: "rgba(15, 23, 42, 0.55)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="glass-panel page-enter"
        style={{
          width: "100%",
          maxWidth: "420px",
          padding: "28px 24px",
          display: "grid",
          gap: "16px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "11px",
                background: "linear-gradient(135deg, #1d4ed8, #3b82f6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
              }}
            >
              {mode === "signup" ? <UserPlus size={19} /> : <LogIn size={19} />}
            </div>
            <div>
              <h2 style={{ fontSize: "19px", fontWeight: 800 }}>
                {mode === "signup" ? "Create Account" : "Sign In"}
              </h2>
              <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                Sync your UPSC Prelims progress across devices
              </p>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}
            >
              <X size={18} />
            </button>
          )}
        </div>

        {error && (
          <div style={{ padding: "9px 12px", borderRadius: "10px", background: "rgba(220,38,38,0.12)", color: "#dc2626", fontSize: "12.5px", fontWeight: 700 }}>
            {error}
          </div>
        )}
        {info && (
          <div style={{ padding: "9px 12px", borderRadius: "10px", background: "rgba(22,163,74,0.12)", color: "#15803d", fontSize: "12.5px", fontWeight: 700 }}>
            {info}
          </div>
        )}

        <div style={{ display: "grid", gap: "12px" }}>
          <div>
            <label style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "5px" }}>
              Email Address
            </label>
            <div style={{ position: "relative" }}>
              <Mail size={15} color="var(--text-muted)" style={{ position: "absolute", left: "12px", top: "11px" }} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={{
                  width: "100%",
                  padding: "10px 12px 10px 36px",
                  borderRadius: "11px",
                  border: "1px solid var(--glass-border)",
                  background: "var(--glass-bg-strong)",
                  color: "var(--text-main)",
                  fontSize: "13.5px",
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "5px" }}>
              Password
            </label>
            <div style={{ position: "relative" }}>
              <Lock size={15} color="var(--text-muted)" style={{ position: "absolute", left: "12px", top: "11px" }} />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: "100%",
                  padding: "10px 12px 10px 36px",
                  borderRadius: "11px",
                  border: "1px solid var(--glass-border)",
                  background: "var(--glass-bg-strong)",
                  color: "var(--text-main)",
                  fontSize: "13.5px",
                }}
              />
            </div>
          </div>
        </div>

        <button type="submit" disabled={loading} className="glass-btn glass-btn-primary" style={{ padding: "11px" }}>
          {loading ? "Please wait..." : mode === "signup" ? "Create Account" : "Sign In"}
          {!loading && <ArrowRight size={15} />}
        </button>

        <div style={{ textAlign: "center", fontSize: "12.5px", color: "var(--text-muted)" }}>
          {mode === "signup" ? "Already have an account?" : "New here?"}{" "}
          <button
            type="button"
            onClick={() => { setMode(mode === "signup" ? "login" : "signup"); setError(""); setInfo(""); }}
            style={{ background: "none", border: "none", color: "var(--accent)", fontWeight: 800, cursor: "pointer" }}
          >
            {mode === "signup" ? "Sign In" : "Create Account"}
          </button>
        </div>
      </form>
    </div>
  );
}