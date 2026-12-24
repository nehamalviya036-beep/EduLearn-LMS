const rateLimit = require("express-rate-limit");

function limiter(windowMs, max) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    validate: false,
    message: {
      success: false,
      message: "Too many requests. Please wait a moment and try again.",
    },
  });
}

const MINUTE = 60 * 1000;

module.exports = {
  apiLimiter: limiter(15 * MINUTE, 600),
  authLimiter: limiter(15 * MINUTE, 120),
  loginLimiter: limiter(15 * MINUTE, 50),
  createAccountLimiter: limiter(60 * MINUTE, 50),
  passwordResetLimiter: limiter(60 * MINUTE, 20),
};
