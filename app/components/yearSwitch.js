"use client";

// Year picker for Dashboard and Analytics (QA R20). Shown only when the student has more
// than one year, i.e. after a promotion; the backend lists only the student's own years.
export default function YearSwitch({ years, value, onChange }) {
  if (!Array.isArray(years) || years.length < 2) return null;
  return (
    <label className="d-flex-al gap-8" style={{ alignSelf: "flex-end", fontSize: 14 }}>
      <span>Year</span>
      <select
        id="year-switch"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid var(--border-color, #c9d2d9)", background: "transparent", color: "inherit" }}
      >
        {years.map((y) => (
          <option key={y.key} value={y.key}>
            {y.name}{y.current ? " (current)" : ""}
          </option>
        ))}
      </select>
    </label>
  );
}
