/**
 * Domain-safe error type used by services, repositories, and middlewares
 * to return structured HTTP failures.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details: unknown;

  /**
   * Creates a typed application error that can be serialized by the error middleware.
   *
   * @param statusCode HTTP status code to return.
   * @param code Stable machine-readable error code.
   * @param message Human-readable error message.
   * @param details Optional payload with validation issues or extra context.
   */
  constructor(statusCode: number, code: string, message: string, details: unknown = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

/**
 * Type guard for narrowing unknown errors to {@link AppError}.
 *
 * @param error Unknown thrown error.
 * @returns True when the error is an instance of {@link AppError}.
 */
export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}
