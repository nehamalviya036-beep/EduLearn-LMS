const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const hpp = require("hpp");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

// Import utilities and config
const connectDB = require("./config/database");
const { errorHandler, notFound } = require("./middleware/errorHandler");
const { apiLimiter } = require("./middleware/rateLimiter");
const logger = require("./utils/logger");

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, "logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Initialize express app
const app = express();

// Trust proxy (for rate limiting behind reverse proxy)
app.set("trust proxy", 1);

// ======================
// SECURITY MIDDLEWARE
// ======================

// Set security HTTP headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN?.split(",") || [
    "http://localhost:5173",
    "http://localhost:3000",
  ],
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: [
    "Origin",
    "X-Requested-With",
    "Content-Type",
    "Accept",
    "Authorization",
    "X-Request-ID",
  ],
};
app.use(cors(corsOptions));

// Body parser
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Cookie parser
app.use(cookieParser());

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Data sanitization against XSS (custom implementation for Express 5)
app.use((req, res, next) => {
  if (req.body) {
    const sanitize = (obj) => {
      for (const key in obj) {
        if (typeof obj[key] === "string") {
          obj[key] = obj[key].replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
        } else if (typeof obj[key] === "object" && obj[key] !== null) {
          sanitize(obj[key]);
        }
      }
    };
    sanitize(req.body);
  }
  next();
});

// Prevent parameter pollution
app.use(
  hpp({
    whitelist: [
      "price",
      "rating",
      "category",
      "level",
      "duration",
      "page",
      "limit",
      "sort",
    ],
  })
);

// ======================
// LOGGING MIDDLEWARE
// ======================

// HTTP request logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(
    morgan("combined", {
      stream: {
        write: (message) => logger.http(message.trim()),
      },
    })
  );
}

// ======================
// RATE LIMITING
// ======================

// Apply general rate limiting to all routes
app.use("/api", apiLimiter);

// ======================
// ROUTES
// ======================

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
  });
});

// API info endpoint
app.get("/api", (req, res) => {
  res.json({
    success: true,
    message: "EduLearn LMS API",
    version: "1.0.0",
    documentation: "/api/docs",
    endpoints: {
      auth: "/api/auth",
      courses: "/api/courses",
      users: "/api/users",
      assignments: "/api/assignments",
      certificates: "/api/certificates",
    },
  });
});

// Test API (backward compatibility)
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "EduLearn LMS Backend is Running!",
    documentation: "/api",
  });
});

// Import route handlers
const authRoutes = require("./routes/authRoutes");

// Mount routes
app.use("/api/auth", authRoutes);

// ======================
// ERROR HANDLING
// ======================

// Handle 404 routes
app.all("*", notFound);

// Global error handler
app.use(errorHandler);

// ======================
// SERVER STARTUP
// ======================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start listening
    const server = app.listen(PORT, () => {
      logger.info(`
╔════════════════════════════════════════════════════════════╗
║                    EduLearn LMS Server                      ║
╠════════════════════════════════════════════════════════════╣
║  Status   : Running                                         ║
║  Port     : ${PORT}                                              ║
║  Mode     : ${process.env.NODE_ENV || "development"}                                    ║
║  Health   : http://localhost:${PORT}/health                      ║
║  API      : http://localhost:${PORT}/api                         ║
╚════════════════════════════════════════════════════════════╝
      `);
    });

    // Handle unhandled rejections
    process.on("unhandledRejection", (err, promise) => {
      logger.error(`Unhandled Rejection: ${err.message}`, {
        stack: err.stack,
      });
      server.close(() => process.exit(1));
    });

    // Handle uncaught exceptions
    process.on("uncaughtException", (err) => {
      logger.error(`Uncaught Exception: ${err.message}`, {
        stack: err.stack,
      });
      process.exit(1);
    });

    return server;
  } catch (error) {
    logger.error(`Server startup failed: ${error.message}`);
    process.exit(1);
  }
};

// Start the server
startServer();

module.exports = app; // For testing
