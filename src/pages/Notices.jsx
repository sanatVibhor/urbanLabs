import { useState } from "react";
import noticesSeed from "../data/notices.json";
import Badge from "../components/Badge";
import { useLocalCollection } from "../utils/useLocalCollection";

const CATEGORIES = ["General", "Fee", "Maintenance", "Mess", "Event"];

function todayIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function Notices() {
  const [notices, setNotices] = useLocalCollection("notices", noticesSeed.notices);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);

  const sorted = [...notices].sort((a, b) => new Date(b.postedOn) - new Date(a.postedOn));

  function submitNotice(e) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    const nextId = Math.max(0, ...notices.map((n) => n.id)) + 1;
    setNotices((prev) => [
      { id: nextId, title: title.trim(), body: body.trim(), category, postedOn: todayIso() },
      ...prev,
    ]);
    setTitle("");
    setBody("");
    setCategory(CATEGORIES[0]);
    setShowForm(false);
  }

  function removeNotice(id) {
    setNotices((prev) => prev.filter((n) => n.id !== id));
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Notice Board</h1>
          <p className="muted">{notices.length} announcements</p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Cancel" : "New Notice"}
        </button>
      </div>

      {showForm && (
        <form className="card form-card" onSubmit={submitNotice}>
          <div className="form-grid">
            <div className="field field-wide">
              <label className="field-label" htmlFor="notice-title">Title</label>
              <input
                id="notice-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Notice title…"
                required
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="notice-category">Category</label>
              <select id="notice-category" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field field-wide">
              <label className="field-label" htmlFor="notice-body">Message</label>
              <textarea
                id="notice-body"
                rows={3}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write the announcement…"
                required
              />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={!title.trim() || !body.trim()}>
              Post Notice
            </button>
          </div>
        </form>
      )}

      <div className="notice-board">
        {sorted.map((n) => (
          <article className="card notice-card" key={n.id}>
            <div className="notice-card-header">
              <Badge tone="badge-neutral">{n.category}</Badge>
              <div className="notice-card-actions">
                <span className="notice-card-date">{n.postedOn}</span>
                <button type="button" className="icon-btn" onClick={() => removeNotice(n.id)} aria-label="Delete notice">
                  ×
                </button>
              </div>
            </div>
            <h3>{n.title}</h3>
            <p>{n.body}</p>
          </article>
        ))}
        {sorted.length === 0 && <p className="muted">No notices posted yet.</p>}
      </div>
    </div>
  );
}
