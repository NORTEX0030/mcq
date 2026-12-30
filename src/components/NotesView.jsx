import React, { useState } from "react";
import { Plus, Pin, Trash2, Search, BookOpen } from "lucide-react";
import { SUBJECTS } from "../data/constants";

export default function NotesView({ t, notes, onSaveNotes }) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState(SUBJECTS[0].name);
  const [body, setBody] = useState("");
  const [search, setSearch] = useState("");

  const card = {
    backgroundColor: t.card,
    border: `1px solid ${t.border}`,
    borderRadius: "16px",
    padding: "18px",
    boxShadow: t.shadow,
  };

  const addNote = (e) => {
    e.preventDefault();
    if (!title.trim() && !body.trim()) return;
    const newNote = {
      id: Date.now(),
      title: title.trim() || "Untitled Note",
      subject,
      body: body.trim(),
      pinned: false,
      createdAt: new Date().toLocaleDateString("en-IN"),
    };
    onSaveNotes([newNote, ...notes]);
    setTitle("");
    setBody("");
  };

  const togglePin = (id) =>
    onSaveNotes(notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)));

  const removeNote = (id) =>
    onSaveNotes(notes.filter((n) => n.id !== id));

  const filtered = [...notes]
    .filter((n) =>
      `${n.title} ${n.subject} ${n.body}`.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div>
        <h1 style={{ fontSize: "22px", fontWeight: 800 }}>Revision Notes</h1>
        <p style={{ fontSize: "13px", color: t.muted }}>
          Save important facts, current affairs pointers, and quick revision notes by subject.
        </p>
      </div>

      <form onSubmit={addNote} style={{ ...card, display: "grid", gap: "10px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 180px", gap: "10px" }}>
          <input
            placeholder="Note title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{
              padding: "10px 12px",
              borderRadius: "9px",
              border: `1px solid ${t.border}`,
              backgroundColor: t.bg,
              color: t.text,
              fontSize: "13px",
            }}
          />
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            style={{
              padding: "10px 12px",
              borderRadius: "9px",
              border: `1px solid ${t.border}`,
              backgroundColor: t.bg,
              color: t.text,
              fontSize: "13px",
            }}
          >
            {SUBJECTS.map((s) => (
              <option key={s.name} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <textarea
          rows={3}
          placeholder="Write your revision note or key fact..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          style={{
            padding: "10px 12px",
            borderRadius: "9px",
            border: `1px solid ${t.border}`,
            backgroundColor: t.bg,
            color: t.text,
            fontSize: "13px",
            resize: "vertical",
          }}
        />
        <button
          type="submit"
          style={{
            justifySelf: "start",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "9px 16px",
            borderRadius: "10px",
            border: "none",
            backgroundColor: t.accent,
            color: "#fff",
            fontWeight: 700,
            fontSize: "13px",
            cursor: "pointer",
          }}
        >
          <Plus size={15} /> Save Note
        </button>
      </form>

      <div style={{ position: "relative" }}>
        <Search size={15} color={t.muted} style={{ position: "absolute", left: "12px", top: "11px" }} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notes..."
          style={{
            width: "100%",
            padding: "9px 12px 9px 36px",
            borderRadius: "10px",
            border: `1px solid ${t.border}`,
            backgroundColor: t.card,
            color: t.text,
            fontSize: "13px",
          }}
        />
      </div>

      {filtered.length === 0 ? (
        <div style={{ ...card, textAlign: "center", color: t.muted, fontSize: "13px" }}>
          No notes yet. Create your first revision note above!
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "12px" }}>
          {filtered.map((n) => (
            <div key={n.id} style={card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px", marginBottom: "8px" }}>
                <div>
                  <span style={{ fontSize: "10.5px", fontWeight: 700, color: t.accent, display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <BookOpen size={11} /> {n.subject}
                  </span>
                  <div style={{ fontWeight: 800, fontSize: "15px", marginTop: "2px" }}>{n.title}</div>
                </div>
                <div style={{ display: "flex", gap: "6px" }}>
                  <button
                    onClick={() => togglePin(n.id)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: n.pinned ? t.gold : t.muted }}
                    title="Pin note"
                  >
                    <Pin size={15} fill={n.pinned ? t.gold : "none"} />
                  </button>
                  <button
                    onClick={() => removeNote(n.id)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: t.red }}
                    title="Delete note"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <p style={{ fontSize: "13px", color: t.muted, lineHeight: 1.55, whiteSpace: "pre-line" }}>{n.body}</p>
              <div style={{ fontSize: "10.5px", color: t.muted, marginTop: "10px", opacity: 0.8 }}>{n.createdAt}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}