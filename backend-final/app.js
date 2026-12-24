const path = require("path");

require("dotenv").config({ path: path.join(__dirname, "..", ".env.development.local"), quiet: true });
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });
require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");

const connectDB = require("./config/database");
const { errorHandler, notFound } = require("./middleware/errorHandler");
const { apiLimiter } = require("./middleware/rateLimiter");
const ApiError = require("./utils/apiError");
const logger = require("./utils/logger");

const authRoutes = require("./routes/authRoutes");
const resourceRouter = require("./routes/resourceRoutes");
const courseController = require("./controllers/courseController");
const assignmentController = require("./controllers/assignmentController");
const certificateController = require("./controllers/certificateController");
const studySessionController = require("./controllers/studySessionController");

const app = express();

app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

const allowedOrigins = new Set(
  (process.env.CORS_ORIGIN || "http://localhost:5173,http://localhost:4173,http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.has(origin)) return callback(null, true);
      if (origin.endsWith(".v0.build") || origin.endsWith(".vercel.app")) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Accept", "Authorization", "X-Requested-With"],
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

function sanitize(value) {
  if (Array.isArray(value)) return value.map(sanitize);
  if (value && typeof value === "object") {
    const clean = {};
    for (const [key, nested] of Object.entries(value)) {
      if (key.startsWith("$") || key.includes(".")) continue;
      clean[key] = sanitize(nested);
    }
    return clean;
  }
  if (typeof value === "string") {
    return value.replace(/<\/?script\b[^>]*>/gi, "");
  }
  return value;
}

app.use((req, res, next) => {
  if (req.body && typeof req.body === "object") {
    req.body = sanitize(req.body);
  }
  next();
});

if (process.env.NODE_ENV !== "production" && process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "EduLearn API is healthy",
    database: ["disconnected", "connected", "connecting", "disconnecting"][
      require("mongoose").connection.readyState
    ],
    timestamp: new Date().toISOString(),
  });
});

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "EduLearn LMS API",
    version: "1.0.0",
  });
});

app.use("/api", apiLimiter);

app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    logger.error(`Database connection failed: ${error.message}`);
    next(new ApiError("Database unavailable. Please try again shortly.", 503));
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/courses", resourceRouter(courseController));
app.use("/api/assignments", resourceRouter(assignmentController));
app.use("/api/certificates", resourceRouter(certificateController));
app.use("/api/study-sessions", resourceRouter(studySessionController));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
