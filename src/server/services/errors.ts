export type ServiceErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "NOT_ALLOWED_IN_PHASE"
  | "GIFT_NOT_PLACED"
  | "CONFLICT"
  | "VALIDATION"
  | "RATE_LIMITED";

/** Expected failure of a use case; actions turn it into a message, pages into 404 or a notice. */
export class ServiceError extends Error {
  constructor(
    readonly code: ServiceErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = "ServiceError";
  }
}
