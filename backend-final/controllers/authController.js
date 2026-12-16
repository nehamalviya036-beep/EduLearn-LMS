const User = require("../models/User");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const ApiError = require("../utils/apiError");
const ApiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const logger = require("../utils/logger");

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

// Set token in cookie
const sendTokenCookie = (user, statusCode, res) => {
  const token = generateToken(user._id);

  const options = {
    expires: new Date(
      Date.now() + (process.env.JWT_COOKIE_EXPIRE || 7) * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  };

  res.cookie("token", token, options);

  return token;
};

// Sanitize user data for response
const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  bio: user.bio,
  emailVerified: user.emailVerified,
  createdAt: user.createdAt,
});

// REGISTER
exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });

  if (existingUser) {
    return next(ApiError.conflict("Email already registered"));
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: role || "student",
  });

  const token = sendTokenCookie(user, 201, res);

  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  logger.info(`User registered: ${user.email}`);

  res.status(201).json(
    ApiResponse.created(
      {
        user: sanitizeUser(user),
        token,
      },
      "Registration successful"
    )
  );
});

// LOGIN
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findByCredentials(email, password);

  if (!user) {
    return next(ApiError.unauthorized("Invalid email or password"));
  }

  if (user.lockUntil && user.lockUntil > Date.now()) {
    const waitTime = Math.ceil((user.lockUntil - Date.now()) / 60000);
    return next(
      ApiError.tooManyRequests(
        `Account locked. Try again in ${waitTime} minutes`
      )
    );
  }

  const token = sendTokenCookie(user, 200, res);

  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  logger.info(`User logged in: ${user.email}`);

  res.status(200).json(
    ApiResponse.success(
      {
        user: sanitizeUser(user),
        token,
      },
      "Login successful"
    )
  );
});

// LOGOUT
exports.logout = asyncHandler(async (req, res, next) => {
  res.cookie("token", "none", {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  logger.info(`User logged out: ${req.user?.email || "unknown"}`);

  res.status(200).json(ApiResponse.success(null, "Logged out successfully"));
});

// GET CURRENT USER
exports.getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return next(ApiError.notFound("User not found"));
  }

  res.status(200).json(ApiResponse.success({ user: sanitizeUser(user) }));
});

// UPDATE PROFILE
exports.updateProfile = asyncHandler(async (req, res, next) => {
  const { name, bio, avatar } = req.body;

  const fieldsToUpdate = {};
  if (name) fieldsToUpdate.name = name;
  if (bio !== undefined) fieldsToUpdate.bio = bio;
  if (avatar !== undefined) fieldsToUpdate.avatar = avatar;

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $set: fieldsToUpdate },
    { new: true, runValidators: true }
  );

  if (!user) {
    return next(ApiError.notFound("User not found"));
  }

  logger.info(`Profile updated: ${user.email}`);

  res
    .status(200)
    .json(
      ApiResponse.success({ user: sanitizeUser(user) }, "Profile updated successfully")
    );
});

// CHANGE PASSWORD
exports.changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user.id).select("+password");

  const isMatch = await user.comparePassword(currentPassword);

  if (!isMatch) {
    return next(ApiError.unauthorized("Current password is incorrect"));
  }

  user.password = newPassword;
  user.passwordChangedAt = Date.now();
  await user.save();

  const token = sendTokenCookie(user, 200, res);

  logger.info(`Password changed: ${user.email}`);

  res
    .status(200)
    .json(ApiResponse.success({ token }, "Password changed successfully"));
});

// FORGOT PASSWORD
exports.forgotPassword = asyncHandler(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });

  if (!user) {
    return next(ApiError.notFound("No user found with that email"));
  }

  const resetToken = crypto.randomBytes(20).toString("hex");

  user.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  user.passwordResetExpires = Date.now() + 60 * 60 * 1000;

  await user.save({ validateBeforeSave: false });

  const resetUrl = `${req.protocol}://${req.get(
    "host"
  )}/api/auth/reset-password/${resetToken}`;

  logger.info(`Password reset requested: ${user.email}`);

  res.status(200).json(
    ApiResponse.success(
      {
        message: "Password reset token generated",
        resetToken: process.env.NODE_ENV === "development" ? resetToken : undefined,
        resetUrl: process.env.NODE_ENV === "development" ? resetUrl : undefined,
      },
      "Check your email for password reset instructions"
    )
  );
});

// RESET PASSWORD
exports.resetPassword = asyncHandler(async (req, res, next) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    return next(ApiError.badRequest("Invalid or expired reset token"));
  }

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.passwordChangedAt = Date.now();

  await user.save();

  const token = sendTokenCookie(user, 200, res);

  logger.info(`Password reset completed: ${user.email}`);

  res
    .status(200)
    .json(ApiResponse.success({ token }, "Password reset successfully"));
});

// VERIFY EMAIL
exports.verifyEmail = asyncHandler(async (req, res, next) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
  });

  if (!user) {
    return next(ApiError.badRequest("Invalid verification token"));
  }

  user.emailVerified = true;
  user.emailVerificationToken = undefined;

  await user.save({ validateBeforeSave: false });

  logger.info(`Email verified: ${user.email}`);

  res
    .status(200)
    .json(ApiResponse.success(null, "Email verified successfully"));
});

// RESEND VERIFICATION EMAIL
exports.resendVerification = asyncHandler(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });

  if (!user) {
    return next(ApiError.notFound("No user found with that email"));
  }

  if (user.emailVerified) {
    return next(ApiError.badRequest("Email already verified"));
  }

  const verificationToken = crypto.randomBytes(20).toString("hex");

  user.emailVerificationToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

  await user.save({ validateBeforeSave: false });

  const verifyUrl = `${req.protocol}://${req.get(
    "host"
  )}/api/auth/verify-email/${verificationToken}`;

  logger.info(`Verification email resent: ${user.email}`);

  res.status(200).json(
    ApiResponse.success(
      {
        verifyUrl: process.env.NODE_ENV === "development" ? verifyUrl : undefined,
      },
      "Verification email sent"
    )
  );
});

// DELETE ACCOUNT
exports.deleteAccount = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return next(ApiError.notFound("User not found"));
  }

  user.isActive = false;
  await user.save({ validateBeforeSave: false });

  res.cookie("token", "none", {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  logger.info(`Account deleted: ${user.email}`);

  res
    .status(200)
    .json(ApiResponse.success(null, "Account deactivated successfully"));
});
