class ApiError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace?.(this, this.constructor);
  }

  static badRequest(message = "Bad request") {
    return new ApiError(message, 400);
  }

  static unauthorized(message = "Not authorized") {
    return new ApiError(message, 401);
  }

  static forbidden(message = "Forbidden") {
    return new ApiError(message, 403);
  }

  static notFound(message = "Resource not found") {
    return new ApiError(message, 404);
  }

  static conflict(message = "Resource already exists") {
    return new ApiError(message, 409);
  }

  static tooManyRequests(message = "Too many requests") {
    return new ApiError(message, 429);
  }
}

module.exports = ApiError;
