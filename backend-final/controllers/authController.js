const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const ApiError = require("../utils/apiError");
const ApiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const logger = require("../utils/logger");

const TOKEN_COOKIE_NAME = "token";

const generateToken = (id) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new ApiError("Authentication is not configured on the server", 500);
  }
  return jwt.sign({ id }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

const setTokenCookie = (res, token) => {
  const isProduction = process.env.NODE_ENV === "production";
  const expiresInMs = parseDuration(process.env.JWT_COOKIE_EXPIRE_DAYS || "7");

  res.cookie(TOKEN_COOKIE_NAME, token, {
    expires: new Date(Date.now() + expiresInMs),
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  });
};

const clearTokenCookie = (res) => {
  res.cookie(TOKEN_COOKIE_NAME, "none", {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
    path: "/",
  });
};

function parseDuration(days) {
  const numeric = Number(days);
  const valid = Number.isFinite(numeric) && numeric > 0 ? numeric : 7;
  return valid * 24 * 60 * 60 * 1000;
}

const sanitizeUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  full_name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  bio: user.bio,
  notifications_enabled: user.notifications_enabled !== false,
  email_verified: user.emailVerified,
  created_at: user.createdAt,
});

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existingUser = await User.findOne({ email: String(email).toLowerCase() });
  if (existingUser) {
    throw ApiError.conflict("An account with this email already exists");
  }

  const user = await User.create({
    name,
    email: String(email).toLowerCase(),
    password,
    role: role === "instructor" ? "instructor" : "student",
    lastLogin: Date.now(),
  });

  const token = generateToken(user._id);
  setTokenCookie(res, token);

  logger.info(`User registered: ${user.email}`);

  res
    .status(201)
    .json(ApiResponse.created({ user: sanitizeUser(user), token }, "Registration successful"));
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  let user;
  try {
    user = await User.findByCredentials(email, password);
  } catch (error) {
    throw ApiError.tooManyRequests(error.message);
  }

  if (!user) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  if (user.lockUntil && user.lockUntil > Date.now()) {
    const waitTime = Math.ceil((user.lockUntil - Date.now()) / 60000);
    throw ApiError.tooManyRequests(`Account locked. Try again in ${waitTime} minutes`);
  }

  const token = generateToken(user._id);
  setTokenCookie(res, token);

  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  logger.info(`User logged in: ${user.email}`);

  res.json(ApiResponse.success({ user: sanitizeUser(user), token }, "Login successful"));
});

exports.logout = asyncHandler(async (req, res) => {
  clearTokenCookie(res);
  logger.info(`User logged out: ${req.user?.email || "unknown"}`);
  res.json(ApiResponse.success(null, "Logged out successfully"));
});

exports.getMe = asyncHandler(async (req, res) => {
  res.json(ApiResponse.success({ user: sanitizeUser(req.user) }));
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, bio, avatar, notifications_enabled } = req.body;

  const updates = {};
  if (name !== undefined) updates.name = name;
  if (bio !== undefined) updates.bio = bio;
  if (avatar !== undefined) updates.avatar = avatar;
  if (notifications_enabled !== undefined) {
    updates.notifications_enabled = Boolean(notifications_enabled);
  }

  if (Object.keys(updates).length === 0) {
    throw ApiError.badRequest("No valid fields to update");
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw ApiError.notFound("User not found");
  }

  logger.info(`Profile updated: ${user.email}`);

  res.json(ApiResponse.success({ user: sanitizeUser(user) }, "Profile updated successfully"));
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+password");
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw ApiError.unauthorized("Current password is incorrect");
  }

  user.password = newPassword;
  user.passwordChangedAt = Date.now();
  await user.save();

  const token = generateToken(user._id);
  setTokenCookie(res, token);

  logger.info(`Password changed: ${user.email}`);

  res.json(ApiResponse.success({ token }, "Password changed successfully"));
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() });
  if (!user) {
    throw ApiError.notFound("No user found with that email");
  }

  const resetToken = crypto.randomBytes(20).toString("hex");

  user.passwordResetToken = crypto.createHash("sha256").update(resetToken).digest("hex");
  user.passwordResetExpires = Date.now() + 60 * 60 * 1000;
  await user.save({ validateBeforeSave: false });

  logger.info(`Password reset requested: ${user.email}`);

  res.json(
    ApiResponse.success(
      {
        resetToken: process.env.NODE_ENV === "development" ? resetToken : undefined,
      },
      "Password reset request received"
    )
  );
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw ApiError.badRequest("Invalid or expired reset token");
  }

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.passwordChangedAt = Date.now();
  await user.save();

  const token = generateToken(user._id);
  setTokenCookie(res, token);

  logger.info(`Password reset completed: ${user.email}`);

  res.json(ApiResponse.success({ token }, "Password reset successfully"));
});

exports.verifyEmail = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex");

  const user = await User.findOne({ emailVerificationToken: hashedToken });
  if (!user) {
    throw ApiError.badRequest("Invalid verification token");
  }

  user.emailVerified = true;
  user.emailVerificationToken = undefined;
  await user.save({ validateBeforeSave: false });

  res.json(ApiResponse.success(null, "Email verified successfully"));
});

exports.resendVerification = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() });
  if (!user) {
    throw ApiError.notFound("No user found with that email");
  }

  if (user.emailVerified) {
    throw ApiError.badRequest("Email is already verified");
  }

  const verificationToken = crypto.randomBytes(20).toString("hex");
  user.emailVerificationToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  await user.save({ validateBeforeSave: false });
  logger.info(`Verification email resent: ${user.email}`);

  res.json(ApiResponse.success(null, "Verification request received"));
});

exports.deleteAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    throw ApiError.notFound("User not found");
  }

  user.isActive = false;
  await user.save({ validateBeforeSave: false });
  clearTokenCookie(res);

  logger.info(`Account deactivated: ${user.email}`);

  res.json(ApiResponse.success(null, "Account deactivated successfully"));
});
