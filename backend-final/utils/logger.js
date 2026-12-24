const LEVELS = { error: 0, warn: 1, info: 2, http: 3, debug: 4 };

const configured = (process.env.LOG_LEVEL || "info").toLowerCase();
const currentLevel = LEVELS[configured] ?? LEVELS.info;

function write(level, message, meta) {
  if (LEVELS[level] > currentLevel) return;

  const suffix = meta ? ` ${JSON.stringify(meta)}` : "";
  const line = `[${new Date().toISOString()}] ${level.toUpperCase()}: ${message}${suffix}`;

  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

module.exports = {
  error: (message, meta) => write("error", message, meta),
  warn: (message, meta) => write("warn", message, meta),
  info: (message, meta) => write("info", message, meta),
  http: (message, meta) => write("http", message, meta),
  debug: (message, meta) => write("debug", message, meta),
};
