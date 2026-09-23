import { useState } from "react";
import messMenuSeed from "../data/messMenu.json";
import { useLocalCollection } from "../utils/useLocalCollection";

const MEALS = ["Breakfast", "Lunch", "Snacks", "Dinner"];

export default function MessMenu() {
  const [menu, setMenu, reset] = useLocalCollection("messMenu", messMenuSeed.messMenu);
  const [editing, setEditing] = useState(null); // { day, meal }
  const [draft, setDraft] = useState("");

  const todayName = new Date().toLocaleDateString("en-US", { weekday: "long" });

  function startEdit(day, meal, current) {
    setEditing({ day, meal });
    setDraft(current);
  }

  function saveEdit() {
    setMenu((prev) =>
      prev.map((row) =>
        row.day === editing.day ? { ...row, meals: { ...row.meals, [editing.meal]: draft } } : row
      )
    );
    setEditing(null);
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Mess Menu</h1>
          <p className="muted">Weekly menu — click any item to edit it.</p>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            if (confirm("Reset the mess menu to the default weekly plan?")) reset();
          }}
        >
          Reset to default
        </button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="data-table mess-table">
            <thead>
              <tr>
                <th>Day</th>
                {MEALS.map((m) => (
                  <th key={m}>{m}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {menu.map((row) => (
                <tr key={row.day} className={row.day === todayName ? "is-today" : ""}>
                  <td data-label="Day" className="mess-day-cell">
                    {row.day}
                    {row.day === todayName && <span className="today-tag">Today</span>}
                  </td>
                  {MEALS.map((meal) => (
                    <td data-label={meal} key={meal}>
                      {editing && editing.day === row.day && editing.meal === meal ? (
                        <div className="mess-edit-row">
                          <input
                            className="mess-edit-input"
                            value={draft}
                            autoFocus
                            onChange={(e) => setDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") saveEdit();
                              if (e.key === "Escape") setEditing(null);
                            }}
                          />
                          <button type="button" className="btn btn-accent btn-sm" onClick={saveEdit}>
                            Save
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="mess-item-btn"
                          onClick={() => startEdit(row.day, meal, row.meals[meal])}
                        >
                          {row.meals[meal]}
                        </button>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
