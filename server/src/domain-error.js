import { ErrorCodes } from "./error-codes.js";

export class DomainError extends Error {
  constructor(status, message, code = ErrorCodes.DOMAIN_ERROR, details = null) {
    super(message);
    this.name = "DomainError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function isDomainError(error) {
  return (
    error instanceof DomainError ||
    (error &&
      typeof error === "object" &&
      typeof error.status === "number" &&
      typeof error.message === "string")
  );
}
