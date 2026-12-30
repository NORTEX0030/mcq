import React, { useState, useEffect, useMemo } from "react";
import {
  CheckCircle2,
  XCircle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Database,
  Search,
  RotateCcw,
  BookOpen,
  Award,
  AlertCircle,
  X,
  Copy,
  Check,
} from "lucide-react";

const SAMPLE_MCQS = [
  {
    id: 1,
    subject: "Polity",
    topic: "Fundamental Rights",
    year: 2024,
    difficulty: "Medium",
    question:
      "With reference to the Constitution of India, consider the following statements about Article 21:\n1. It is available to both citizens and non-citizens.\n2. It protects against both arbitrary executive action and arbitrary legislative action.\nWhich of the statements given above is/are correct?",
    options: {
      A: "1 only",
      B: "2 only",
      C: "Both 1 and 2",
      D: "Neither 1 nor 2",
    },
    correct_option: "C",
    explanations: {
      A: "False — Statement 2 is also correct following the Maneka Gandhi case (1978).",
      B: "False — Statement 1 is also correct; Article 21 applies to every 'person', not just citizens.",
      C: "True — Both statements are correct. Article 21 uses the word 'person' (citizens and foreigners alike), and Maneka Gandhi v. Union of India expanded it to protect against arbitrary laws as well as executive action.",
      D: "False — Both statements are factually correct under constitutional jurisprudence.",
    },
    overall_explanation:
      "In Gopalan (1950), Article 21 only protected against arbitrary executive action. Maneka Gandhi (1978) overruled this narrow view and introduced 'due process of law' standards requiring laws to be fair, just, and reasonable.",
  },
  {
    id: 2,
    subject: "Economy",
    topic: "Monetary Policy",
    year: 2023,
    difficulty: "Medium",
    question:
      "When the Reserve Bank of India (RBI) raises the Repo Rate, what is the most likely immediate effect in the economy?",
    options: {
      A: "Borrowing becomes cheaper for commercial banks",
      B: "Liquidity in the banking system tends to increase",
      C: "Inflationary pressures are generally expected to moderate",
      D: "Currency supply automatically expands",
    },
    correct_option: "C",
    explanations: {
      A: "False — A higher repo rate increases the cost at which commercial banks borrow short-term funds from the RBI.",
      B: "False — Higher borrowing costs discourage credit creation, tightening rather than increasing liquidity.",
      C: "True — Costlier credit reduces aggregate demand and money flow, which typically helps cool down inflation.",
      D: "False — Monetary tightening contracts broad money growth rather than expanding it.",
    },
    overall_explanation:
      "The Repo Rate is the RBI's primary policy rate under the Liquidity Adjustment Facility (LAF) used to signal interest rates and manage inflation.",
  },
  {
    id: 3,
    subject: "History",
    topic: "Modern India",
    year: 2022,
    difficulty: "Easy",
    question:
      "Which of the following movements was launched immediately after the failure of the Cripps Mission in 1942?",
    options: {
      A: "Non-Cooperation Movement",
      B: "Civil Disobedience Movement",
      C: "Quit India Movement",
      D: "Swadeshi Movement",
    },
    correct_option: "C",
    explanations: {
      A: "False — Launched in 1920 following the Rowlatt Act, Jallianwala Bagh massacre, and Khilafat issue.",
      B: "False — Launched in 1930 with the Dandi March after the Purna Swaraj resolution.",
      C: "True — The Quit India Movement (August Kranti) began in August 1942 after the Cripps Mission failed to satisfy Indian demands for complete independence.",
      D: "False — Launched in 1905 against the Partition of Bengal.",
    },
    overall_explanation:
      "The failure of the Cripps Mission (March 1942) led the All-India Congress Committee to pass the Quit India resolution on August 8, 1942, in Bombay.",
  },
  {
    id: 4,
    subject: "Geography",
    topic: "Indian Monsoon",
    year: 2023,
    difficulty: "Medium",
    question:
      "Which of the following phenomena is generally associated with a stronger-than-normal Indian Southwest Monsoon?",
    options: {
      A: "Strong El Niño event",
      B: "Positive Indian Ocean Dipole (IOD)",
      C: "Weak Mascarene High",
      D: "Negative Indian Ocean Dipole (IOD)",
    },
    correct_option: "B",
    explanations: {
      A: "False — El Niño typically suppresses Indian monsoon rainfall by altering Walker circulation.",
      B: "True — A positive IOD means warmer waters in the western Indian Ocean relative to the east, enhancing moisture-laden winds toward India.",
      C: "False — A strong Mascarene High drives stronger cross-equatorial monsoon winds toward the Indian subcontinent.",
      D: "False — A negative IOD tends to pull moisture away from India toward Australia and Indonesia.",
    },
    overall_explanation:
      "A positive IOD can even partially offset the negative impact of an El Niño year on the Indian monsoon.",
  },
  {
    id: 5,
    subject: "Environment",
    topic: "Biodiversity",
    year: 2024,
    difficulty: "Medium",
    question:
      "Which of the following is an example of ex-situ conservation of biodiversity?",
    options: {
      A: "National Parks",
      B: "Wildlife Sanctuaries",
      C: "Seed Banks and Cryopreservation",
      D: "Biosphere Reserves",
    },
    correct_option: "C",
    explanations: {
      A: "False — National Parks conserve species within their natural habitats (in-situ).",
      B: "False — Wildlife Sanctuaries are in-situ protected areas.",
      C: "True — Seed banks and cryopreservation store genetic material outside natural habitats, making them ex-situ methods.",
      D: "False — Biosphere Reserves are large in-situ conservation landscapes.",
    },
    overall_explanation:
      "In-situ protects species where they naturally live; ex-situ removes and preserves them in controlled facilities such as zoos, botanical gardens, and gene banks.",
  },
  {
    id: 6,
    subject: "Science & Tech",
    topic: "Biotechnology",
    year: 2023,
    difficulty: "Hard",
    question:
      "In the context of gene editing, what is the primary role of the 'guide RNA' (gRNA) in the CRISPR-Cas9 system?",
    options: {
      A: "To cut both strands of DNA directly",
      B: "To direct the Cas9 enzyme to the specific target DNA sequence",
      C: "To repair the broken DNA strand via ligation",
      D: "To convert RNA back into complementary DNA",
    },
    correct_option: "B",
    explanations: {
      A: "False — The Cas9 protein acts as the molecular scissors that cleave the DNA strands.",
      B: "True — The gRNA contains a sequence complementary to the target DNA, guiding Cas9 to the exact genomic location.",
      C: "False — DNA repair is carried out by the cell's own repair machinery (NHEJ or HDR).",
      D: "False — That is the role of reverse transcriptase, not guide RNA.",
    },
    overall_explanation:
      "CRISPR-Cas9 consists of two key components: the Cas9 endonuclease (cuts DNA) and the guide RNA (locates the exact sequence to cut).",
  },
  {
    id: 7,
    subject: "Anthropology",
    topic: "Socio-Cultural Anthropology",
    year: 2022,
    difficulty: "Medium",
    question:
      "Who among the following introduced the concept of 'Participant Observation' as a cornerstone of anthropological fieldwork during the Trobriand Islands study?",
    options: {
      A: "A.R. Radcliffe-Brown",
      B: "Bronislaw Malinowski",
      C: "Claude Lévi-Strauss",
      D: "E.B. Tylor",
    },
    correct_option: "B",
    explanations: {
      A: "False — Radcliffe-Brown pioneered Structural-Functionalism and worked on the Andaman Islanders.",
      B: "True — Malinowski popularized long-term immersive fieldwork and participant observation in 'Argonauts of the Western Pacific' (1922).",
      C: "False — Lévi-Strauss is the founder of Structuralism in anthropology.",
      D: "False — E.B. Tylor was a classical evolutionist ('armchair anthropologist') known for his 1871 definition of culture.",
    },
    overall_explanation:
      "Malinowski emphasized grasping 'the native's point of view' through extended residence, learning the local language, and participating in daily life.",
  },
  {
    id: 8,
    subject: "Polity",
    topic: "Parliament",
    year: 2021,
    difficulty: "Easy",
    question:
      "Under the Indian Constitution, who has the final authority to decide whether a bill is a Money Bill or not?",
    options: {
      A: "President of India",
      B: "Finance Minister",
      C: "Speaker of the Lok Sabha",
      D: "Chairman of the Rajya Sabha",
    },
    correct_option: "C",
    explanations: {
      A: "False — The President gives prior recommendation to introduce a Money Bill but does not certify it.",
      B: "False — The Finance Minister introduces it but holds no certification authority.",
      C: "True — Under Article 110(3), the Speaker of the Lok Sabha has the final decision on whether a bill is a Money Bill.",
      D: "False — The Rajya Sabha Chairman has no authority to certify a Money Bill.",
    },
    overall_explanation:
      "Article 110(3) declares the Speaker's decision final, though the Supreme Court has held that the certification can be subjected to judicial review in cases of gross constitutional violation.",
  },
];

const SQL_SCHEMA = `create table public.mcqs (
  id bigint generated always as identity primary key,
  subject text not null,
  topic text,
  year int,
  difficulty text default 'Medium',
  question text not null,
  options jsonb not null,
  correct_option text not null check (correct_option in ('A', 'B', 'C', 'D')),
  explanations jsonb not null,
  overall_explanation text,
  created_at timestamptz default now()
);

create index idx_mcqs_subject on public.mcqs (subject);
create index idx_mcqs_subject_topic on public.mcqs (subject, topic);
create index idx_mcqs_year on public.mcqs (year);

alter table public.mcqs enable row level security;

create policy "Allow public read access on mcqs"
  on public.mcqs for select
  using (true);`;

const SUBJECTS = [
  "All",
  "Polity",
  "Economy",
  "History",
  "Geography",
  "Environment",
  "Science & Tech",
  "Anthropology",
];

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#0f172a",
    color: "#f1f5f9",
    fontFamily:
      "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Inter, sans-serif",
    paddingBottom: "64px",
  },
  header: {
    position: "sticky",
    top: 0,
    zIndex: 20,
    backgroundColor: "rgba(15, 23, 42, 0.92)",
    backdropFilter: "blur(10px)",
    borderBottom: "1px solid #1e293b",
    padding: "14px 20px",
  },
  headerInner: {
    maxWidth: "980px",
    margin: "0 auto",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
  },
  container: {
    maxWidth: "980px",
    margin: "0 auto",
    padding: "24px 20px",
  },
  card: {
    backgroundColor: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "14px",
    padding: "24px",
    marginBottom: "18px",
  },
  btn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 14px",
    borderRadius: "8px",
    border: "1px solid #334155",
    backgroundColor: "#1e293b",
    color: "#e2e8f0",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer",
  },
  btnPrimary: {
    backgroundColor: "#2563eb",
    borderColor: "#3b82f6",
    color: "#ffffff",
  },
  pill: (active) => ({
    padding: "6px 13px",
    borderRadius: "999px",
    border: `1px solid ${active ? "#3b82f6" : "#334155"}`,
    backgroundColor: active ? "#1d4ed8" : "#0f172a",
    color: active ? "#ffffff" : "#cbd5e1",
    fontSize: "12px",
    fontWeight: 600,
    cursor: "pointer",
  }),
  input: {
    backgroundColor: "#0f172a",
    border: "1px solid #334155",
    borderRadius: "8px",
    padding: "9px 12px",
    color: "#f8fafc",
    fontSize: "13px",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  },
};

export default function App() {
  const envUrl = import.meta.env?.VITE_SUPABASE_URL || "";
  const envKey = import.meta.env?.VITE_SUPABASE_ANON_KEY || "";

  const [dbUrl, setDbUrl] = useState(
    () => localStorage.getItem("upsc_sb_url") || envUrl
  );
  const [dbKey, setDbKey] = useState(
    () => localStorage.getItem("upsc_sb_key") || envKey
  );
  const [questions, setQuestions] = useState(SAMPLE_MCQS);
  const [dataSource, setDataSource] = useState("sample");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [subject, setSubject] = useState("All");
  const [search, setSearch] = useState("");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [mode, setMode] = useState("practice"); // 'practice' | 'test'
  const [testSubmitted, setTestSubmitted] = useState(false);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("upsc_bookmarks") || "[]");
    } catch {
      return [];
    }
  });

  const [showModal, setShowModal] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    localStorage.setItem("upsc_bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);

  const fetchFromSupabase = async (url, key) => {
    if (!url || !key) return;
    setLoading(true);
    setError("");
    try {
      const cleanUrl = url.replace(/\/+$/, "");
      const res = await fetch(
        `${cleanUrl}/rest/v1/mcqs?select=*&order=id.asc&limit=500`,
        {
          headers: {
            apikey: key,
            Authorization: `Bearer ${key}`,
          },
        }
      );
      if (!res.ok) throw new Error(`Supabase returned ${res.status}`);
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0) {
        setQuestions(rows);
        setDataSource("supabase");
        setCurrentIdx(0);
      } else {
        setDataSource("supabase-empty");
        setError(
          "Connected to Supabase! Your `mcqs` table is currently empty, so showing the 8 built-in sample MCQs."
        );
        setQuestions(SAMPLE_MCQS);
      }
    } catch (e) {
      setError(`Could not load from Supabase (${e.message}). Using sample MCQs.`);
      setQuestions(SAMPLE_MCQS);
      setDataSource("sample");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (dbUrl && dbKey) {
      fetchFromSupabase(dbUrl, dbKey);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (subject !== "All" && q.subject !== subject) return false;
      if (onlyBookmarked && !bookmarks.includes(q.id)) return false;
      if (search.trim()) {
        const s = search.toLowerCase();
        const hay = `${q.question} ${q.topic || ""} ${q.subject || ""}`.toLowerCase();
        if (!hay.includes(s)) return false;
      }
      return true;
    });
  }, [questions, subject, onlyBookmarked, bookmarks, search]);

  useEffect(() => {
    setCurrentIdx(0);
  }, [subject, onlyBookmarked, search]);

  const currentQ = filtered[currentIdx];

  const stats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    questions.forEach((q) => {
      if (answers[q.id]) {
        attempted++;
        if (answers[q.id] === q.correct_option) correct++;
      }
    });
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    return { attempted, correct, accuracy, bookmarked: bookmarks.length };
  }, [questions, answers, bookmarks]);

  const handleSelect = (letter) => {
    if (!currentQ) return;
    if (mode === "practice" && answers[currentQ.id]) return;
    if (mode === "test" && testSubmitted) return;
    setAnswers((prev) => ({ ...prev, [currentQ.id]: letter }));
  };

  const toggleBookmark = (id) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSaveDb = (e) => {
    e.preventDefault();
    localStorage.setItem("upsc_sb_url", dbUrl.trim());
    localStorage.setItem("upsc_sb_key", dbKey.trim());
    fetchFromSupabase(dbUrl.trim(), dbKey.trim());
    setShowModal(false);
  };

  const copySql = () => {
    navigator.clipboard.writeText(SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 1800);
  };

  const reveal =
    currentQ &&
    ((mode === "practice" && !!answers[currentQ.id]) ||
      (mode === "test" && testSubmitted));

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <BookOpen size={22} color="#60a5fa" />
            <div>
              <div style={{ fontWeight: 700, fontSize: "16px" }}>
                UPSC MCQ Bank
              </div>
              <div style={{ fontSize: "11px", color: "#94a3b8" }}>
                {dataSource === "supabase"
                  ? `Live Supabase (${questions.length} loaded)`
                  : `Sample Bank (${SAMPLE_MCQS.length} MCQs)`}
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              fontSize: "12px",
              color: "#cbd5e1",
            }}
          >
            <span>Attempted: <b>{stats.attempted}</b></span>
            <span>Correct: <b style={{ color: "#4ade80" }}>{stats.correct}</b></span>
            <span>Accuracy: <b style={{ color: "#60a5fa" }}>{stats.accuracy}%</b></span>
            <button style={styles.btn} onClick={() => setShowModal(true)}>
              <Database size={14} />
              {dataSource === "supabase" ? "DB Connected" : "Connect Supabase"}
            </button>
          </div>
        </div>
      </header>

      <main style={styles.container}>
        {error && (
          <div
            style={{
              ...styles.card,
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              borderColor: "#d97706",
              backgroundColor: "rgba(217, 119, 6, 0.12)",
              fontSize: "13px",
              color: "#fde68a",
            }}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Filter Bar */}
        <div style={{ ...styles.card, padding: "16px" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              marginBottom: "12px",
            }}
          >
            {SUBJECTS.map((s) => (
              <button
                key={s}
                style={styles.pill(subject === s)}
                onClick={() => setSubject(s)}
              >
                {s}
              </button>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <div style={{ position: "relative", flex: "1 1 220px" }}>
              <Search
                size={14}
                color="#64748b"
                style={{ position: "absolute", left: "10px", top: "11px" }}
              />
              <input
                style={{ ...styles.input, paddingLeft: "32px" }}
                placeholder="Search topic, keyword, or question..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              style={styles.pill(onlyBookmarked)}
              onClick={() => setOnlyBookmarked((v) => !v)}
            >
              <Bookmark size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
              Bookmarked ({stats.bookmarked})
            </button>

            <button
              style={styles.pill(mode === "practice")}
              onClick={() => {
                setMode("practice");
                setTestSubmitted(false);
              }}
            >
              Practice Mode
            </button>
            <button
              style={styles.pill(mode === "test")}
              onClick={() => {
                setMode("test");
                setTestSubmitted(false);
              }}
            >
              Test Mode
            </button>

            <button
              style={styles.btn}
              onClick={() => {
                setAnswers({});
                setTestSubmitted(false);
              }}
              title="Reset attempts"
            >
              <RotateCcw size={13} /> Reset
            </button>
          </div>
        </div>

        {/* Question Card */}
        {loading ? (
          <div style={{ ...styles.card, textAlign: "center", color: "#94a3b8" }}>
            Loading questions from Supabase...
          </div>
        ) : !currentQ ? (
          <div style={{ ...styles.card, textAlign: "center", color: "#94a3b8" }}>
            No questions match your current filter.
          </div>
        ) : (
          <div style={styles.card}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "8px",
                marginBottom: "16px",
              }}
            >
              <div style={{ display: "flex", gap: "8px", alignItems: "center", fontSize: "12px" }}>
                <span style={{ color: "#60a5fa", fontWeight: 700 }}>
                  Q {currentIdx + 1} / {filtered.length}
                </span>
                <span style={{ background: "#0f172a", padding: "3px 8px", borderRadius: "6px", border: "1px solid #334155" }}>
                  {currentQ.subject}
                </span>
                {currentQ.topic && (
                  <span style={{ color: "#94a3b8" }}>{currentQ.topic}</span>
                )}
                {currentQ.year && (
                  <span style={{ color: "#fbbf24" }}>PYQ {currentQ.year}</span>
                )}
              </div>

              <button
                style={styles.btn}
                onClick={() => toggleBookmark(currentQ.id)}
              >
                <Bookmark
                  size={14}
                  fill={bookmarks.includes(currentQ.id) ? "#f59e0b" : "none"}
                  color={bookmarks.includes(currentQ.id) ? "#f59e0b" : "#cbd5e1"}
                />
                {bookmarks.includes(currentQ.id) ? "Saved" : "Save"}
              </button>
            </div>

            <div
              style={{
                fontSize: "16px",
                lineHeight: 1.65,
                whiteSpace: "pre-line",
                marginBottom: "20px",
                color: "#f8fafc",
              }}
            >
              {currentQ.question}
            </div>

            <div style={{ display: "grid", gap: "10px" }}>
              {["A", "B", "C", "D"].map((letter) => {
                const text = currentQ.options?.[letter];
                const picked = answers[currentQ.id] === letter;
                const isCorrect = currentQ.correct_option === letter;

                let borderColor = "#334155";
                let bg = "#0f172a";
                if (reveal) {
                  if (isCorrect) {
                    borderColor = "#22c55e";
                    bg = "rgba(34, 197, 94, 0.12)";
                  } else if (picked && !isCorrect) {
                    borderColor = "#ef4444";
                    bg = "rgba(239, 68, 68, 0.12)";
                  }
                } else if (picked) {
                  borderColor = "#3b82f6";
                  bg = "rgba(59, 130, 246, 0.16)";
                }

                return (
                  <div
                    key={letter}
                    onClick={() => handleSelect(letter)}
                    style={{
                      border: `1px solid ${borderColor}`,
                      backgroundColor: bg,
                      borderRadius: "10px",
                      padding: "13px 16px",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: "12px",
                      }}
                    >
                      <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                        <span
                          style={{
                            fontWeight: 700,
                            fontSize: "13px",
                            color: "#93c5fd",
                            minWidth: "20px",
                          }}
                        >
                          {letter}.
                        </span>
                        <span style={{ fontSize: "14px", lineHeight: 1.5 }}>
                          {text}
                        </span>
                      </div>
                      {reveal && isCorrect && (
                        <CheckCircle2 size={18} color="#4ade80" style={{ flexShrink: 0 }} />
                      )}
                      {reveal && picked && !isCorrect && (
                        <XCircle size={18} color="#f87171" style={{ flexShrink: 0 }} />
                      )}
                    </div>

                    {reveal && currentQ.explanations?.[letter] && (
                      <div
                        style={{
                          marginTop: "8px",
                          paddingTop: "8px",
                          borderTop: "1px dashed #334155",
                          fontSize: "12.5px",
                          lineHeight: 1.5,
                          color: isCorrect ? "#bbf7d0" : "#cbd5e1",
                        }}
                      >
                        {currentQ.explanations[letter]}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {reveal && currentQ.overall_explanation && (
              <div
                style={{
                  marginTop: "18px",
                  padding: "14px 16px",
                  backgroundColor: "rgba(59, 130, 246, 0.1)",
                  border: "1px solid #1d4ed8",
                  borderRadius: "10px",
                  fontSize: "13px",
                  lineHeight: 1.6,
                  color: "#dbeafe",
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                  <Award size={15} /> Key Takeaway
                </div>
                {currentQ.overall_explanation}
              </div>
            )}

            {/* Navigation */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "22px",
                paddingTop: "16px",
                borderTop: "1px solid #334155",
              }}
            >
              <button
                style={{ ...styles.btn, opacity: currentIdx === 0 ? 0.5 : 1 }}
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              >
                <ChevronLeft size={15} /> Previous
              </button>

              {mode === "test" && !testSubmitted && (
                <button
                  style={{ ...styles.btn, ...styles.btnPrimary }}
                  onClick={() => setTestSubmitted(true)}
                >
                  Submit Test & Reveal Answers
                </button>
              )}

              <button
                style={{
                  ...styles.btn,
                  opacity: currentIdx >= filtered.length - 1 ? 0.5 : 1,
                }}
                disabled={currentIdx >= filtered.length - 1}
                onClick={() =>
                  setCurrentIdx((i) => Math.min(filtered.length - 1, i + 1))
                }
              >
                Next <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Supabase Modal */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            zIndex: 50,
          }}
        >
          <div
            style={{
              ...styles.card,
              width: "100%",
              maxWidth: "560px",
              maxHeight: "90vh",
              overflowY: "auto",
              marginBottom: 0,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
              }}
            >
              <div style={{ fontWeight: 700, fontSize: "16px" }}>
                Connect Supabase Database
              </div>
              <button
                style={{ ...styles.btn, padding: "4px 8px" }}
                onClick={() => setShowModal(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveDb} style={{ display: "grid", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "12px", color: "#94a3b8", display: "block", marginBottom: "4px" }}>
                  Supabase Project URL
                </label>
                <input
                  style={styles.input}
                  placeholder="https://your-project.supabase.co"
                  value={dbUrl}
                  onChange={(e) => setDbUrl(e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: "12px", color: "#94a3b8", display: "block", marginBottom: "4px" }}>
                  Publishable / Anon Key
                </label>
                <input
                  style={styles.input}
                  placeholder="sb_publishable_..."
                  value={dbKey}
                  onChange={(e) => setDbKey(e.target.value)}
                />
              </div>
              <button type="submit" style={{ ...styles.btn, ...styles.btnPrimary, justifyContent: "center" }}>
                Save & Load Questions
              </button>
            </form>

            <div style={{ marginTop: "20px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "8px",
                }}
              >
                <span style={{ fontSize: "12px", color: "#94a3b8", fontWeight: 600 }}>
                  SQL Schema (Run in Supabase SQL Editor)
                </span>
                <button style={{ ...styles.btn, padding: "4px 10px" }} onClick={copySql}>
                  {copiedSql ? <Check size={13} color="#4ade80" /> : <Copy size={13} />}
                  {copiedSql ? "Copied" : "Copy SQL"}
                </button>
              </div>
              <pre
                style={{
                  backgroundColor: "#0f172a",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                  padding: "12px",
                  fontSize: "11px",
                  overflowX: "auto",
                  color: "#93c5fd",
                  margin: 0,
                }}
              >
                {SQL_SCHEMA}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}