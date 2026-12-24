const { validationResult } = require("express-validator");
const ApiError = require("../utils/apiError");

module.exports = function validate(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  const first = errors.array()[0];
  next(ApiError.badRequest(first.msg));
};
