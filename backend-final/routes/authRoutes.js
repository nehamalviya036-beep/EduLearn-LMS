const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  deleteAccount,
} = require("../controllers/authController");
const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  authLimiter,
  loginLimiter,
  createAccountLimiter,
  passwordResetLimiter,
} = require("../middleware/rateLimiter");

// Validation rules
const registerValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email")
    .toLowerCase(),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
    .matches(/\d/)
    .withMessage("Password must contain at least one number"),
  body("role")
    .optional()
    .isIn(["student", "instructor"])
    .withMessage("Invalid role"),
];

const loginValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email")
    .toLowerCase(),
  body("password").notEmpty().withMessage("Password is required"),
];

const updateProfileValidation = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),
  body("bio")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Bio cannot exceed 500 characters"),
  body("avatar").optional({ values: "falsy" }).trim().isURL().withMessage("Avatar must be a valid URL"),
  body("notifications_enabled")
    .optional()
    .isBoolean()
    .withMessage("notifications_enabled must be a boolean")
    .toBoolean(),
];

const changePasswordValidation = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),
  body("newPassword")
    .notEmpty()
    .withMessage("New password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
    .matches(/\d/)
    .withMessage("Password must contain at least one number")
    .custom((value, { req }) => value !== req.body.currentPassword)
    .withMessage("New password must be different from current password"),
];

const forgotPasswordValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email")
    .toLowerCase(),
];

const resetPasswordValidation = [
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
    .matches(/\d/)
    .withMessage("Password must contain at least one number"),
];

// Public routes
router.post(
  "/register",
  createAccountLimiter,
  registerValidation,
  validate,
  register
);

router.post("/login", loginLimiter, loginValidation, validate, login);

router.post(
  "/forgot-password",
  passwordResetLimiter,
  forgotPasswordValidation,
  validate,
  forgotPassword
);

router.put(
  "/reset-password/:token",
  passwordResetLimiter,
  resetPasswordValidation,
  validate,
  resetPassword
);

router.put("/verify-email/:token", verifyEmail);

router.post(
  "/resend-verification",
  authLimiter,
  forgotPasswordValidation,
  validate,
  resendVerification
);

// Protected routes (require authentication)
router.use(protect);

router.post("/logout", logout);
router.get("/me", getMe);
router.put("/profile", updateProfileValidation, validate, updateProfile);
router.put(
  "/change-password",
  changePasswordValidation,
  validate,
  changePassword
);
router.delete("/account", deleteAccount);

// Admin only routes
router.get("/admin/users", authorize("admin"), (req, res) => {
  res.json({ message: "Admin users endpoint - to be implemented" });
});

module.exports = router;
