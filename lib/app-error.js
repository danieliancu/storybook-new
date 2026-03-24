export class AppError extends Error {
  constructor(code, message, status = 500, details = null) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function logServerError(scope, error, metadata = {}) {
  const payload = {
    scope,
    code: error instanceof AppError ? error.code : "INTERNAL_ERROR",
    message: error instanceof Error ? error.message : String(error),
    status: error instanceof AppError ? error.status : 500,
    details: error instanceof AppError ? error.details : null,
    metadata
  };

  console.error("[server-error]", JSON.stringify(payload, null, 2));
}

export function toErrorResponse(error) {
  if (error instanceof AppError) {
    return {
      status: error.status,
      body: {
        error: error.message,
        code: error.code,
        details: error.details
      }
    };
  }

  return {
    status: 500,
    body: {
      error: "An unexpected internal server error occurred.",
      code: "INTERNAL_ERROR"
    }
  };
}
