export function initials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean).slice(0, 2);
  if (parts.length === 0) return "S";
  return parts.map((part) => part[0].toUpperCase()).join("");
}

export function roleLabel(role) {
  if (role === "instructor") return "Instructor";
  if (role === "admin") return "Administrator";
  return "Student";
}

function parseDate(value) {
  if (!value) return null;
  const text = String(value);
  const date = new Date(text.length === 10 ? `${text}T00:00:00` : text);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(
  value,
  options = { day: "numeric", month: "short", year: "numeric" },
  fallback = "—"
) {
  const date = parseDate(value);
  if (!date) return fallback;
  return date.toLocaleDateString("en-GB", options);
}

export function dateParts(value) {
  const date = parseDate(value);
  if (!date) return { month: "TBD", day: "—" };
  return {
    month: date.toLocaleDateString("en-GB", { month: "short" }),
    day: date.getDate(),
  };
}
