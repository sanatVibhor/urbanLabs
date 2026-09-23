import { useEffect, useMemo, useRef, useState } from "react";

const ALL_OPTION = { id: "all", name: "All Students", course: "", isAll: true };

export default function StudentSelect({ students, value, onChange, allowAll = true, label = "Student", placeholder = "Search or select a student…" }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const rootRef = useRef(null);
  const inputRef = useRef(null);

  const options = useMemo(() => (allowAll ? [ALL_OPTION, ...students] : students), [students, allowAll]);

  const selected = useMemo(
    () => options.find((o) => String(o.id) === String(value)) || null,
    [options, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) => o.name.toLowerCase().includes(q) || (o.course || "").toLowerCase().includes(q)
    );
  }, [options, query]);

  useEffect(() => {
    function onClickOutside(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function openList() {
    setOpen(true);
    setHighlight(0);
  }

  function selectOption(opt) {
    onChange(opt.id);
    setQuery("");
    setOpen(false);
  }

  function handleQueryChange(v) {
    setQuery(v);
    setHighlight(0);
  }

  function handleKeyDown(e) {
    if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
      openList();
      return;
    }
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[highlight]) selectOption(filtered[highlight]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
      inputRef.current?.blur();
    }
  }

  const displayValue = open ? query : selected?.name || "";

  return (
    <div className="combobox" ref={rootRef}>
      <label className="field-label" htmlFor="student-search">
        {label}
      </label>
      <div className={`combobox-input-wrap ${open ? "is-open" : ""}`}>
        <input
          id="student-search"
          ref={inputRef}
          className="combobox-input"
          type="text"
          autoComplete="off"
          placeholder={placeholder}
          value={displayValue}
          onFocus={openList}
          onClick={openList}
          onChange={(e) => handleQueryChange(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          className="combobox-toggle"
          aria-label="Toggle student list"
          onClick={() => (open ? setOpen(false) : openList())}
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
            <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {open && (
          <ul className="combobox-list" role="listbox">
            {filtered.length === 0 && <li className="combobox-empty">No students found</li>}
            {filtered.map((opt, i) => (
              <li
                key={opt.id}
                role="option"
                aria-selected={String(opt.id) === String(value)}
                className={`combobox-option ${i === highlight ? "is-highlighted" : ""} ${
                  opt.isAll ? "is-all" : ""
                } ${String(opt.id) === String(value) ? "is-selected" : ""}`}
                onMouseEnter={() => setHighlight(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => selectOption(opt)}
              >
                <span className="combobox-option-name">{opt.name}</span>
                {!opt.isAll && <span className="combobox-option-meta">{opt.course} · {opt.roomNo}</span>}
                {opt.isAll && <span className="combobox-option-meta">Generate bills for everyone</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
