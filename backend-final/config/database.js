const mongoose = require("mongoose");
const logger = require("../utils/logger");

const MONGO_OPTIONS = {
  serverSelectionTimeoutMS: 10000,
  maxPoolSize: 10,
};

let connectionPromise = null;
let listenersRegistered = false;

function getUri() {
  return process.env.MONGODB_URI || process.env.MONGO_URI;
}

function registerListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on("error", (err) => {
    logger.error(`MongoDB connection error: ${err.message}`);
  });

  mongoose.connection.on("disconnected", () => {
    logger.warn("MongoDB disconnected");
  });

  mongoose.connection.on("reconnected", () => {
    logger.info("MongoDB reconnected");
  });
}

async function connectDB() {
  const uri = getUri();
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionPromise) {
    registerListeners();
    connectionPromise = mongoose
      .connect(uri, MONGO_OPTIONS)
      .then((conn) => {
        logger.info(`MongoDB connected: ${conn.connection.host}`);
        return conn.connection;
      })
      .catch((error) => {
        // Allow a later request to retry a failed cold-start connection.
        connectionPromise = null;
        throw error;
      });
  }

  return connectionPromise;
}

module.exports = connectDB;
