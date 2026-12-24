const jwt = require("jsonwebtoken");
const User = require("../models/User");
const ApiError = require("../utils/apiError");
const asyncHandler = require("../utils/asyncHandler");

function extractToken(req) {
  const header = req.headers.authorization;
  if (typeof header === "string" && header.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }
  return req.cookies?.token || null;
}

const protect = asyncHandler(async (req, res, next) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return next(new ApiError("Authentication is not configured on the server", 500));
  }

  const token = extractToken(req);
  if (!token) {
    return next(ApiError.unauthorized("Not authorized. Please sign in."));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, secret);
  } catch {
    return next(ApiError.unauthorized("Session expired. Please sign in again."));
  }

  const user = await User.findById(decoded.id);
  if (!user || user.isActive === false) {
    return next(ApiError.unauthorized("This account is no longer active"));
  }

  if (user.changedPasswordAfter?.(decoded.iat)) {
    return next(ApiError.unauthorized("Password was changed. Please sign in again."));
  }

  req.user = user;
  next();
});

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(ApiError.forbidden("You do not have permission to perform this action"));
  }
  next();
};

module.exports = { protect, authorize };
