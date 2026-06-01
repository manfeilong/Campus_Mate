import { isDomainError } from "./domain-error.js";
import { ErrorCodes } from "./error-codes.js";
import { sendError } from "./utils.js";

export function handleRouteError(res, error) {
  if (isDomainError(error)) {
    sendError(res, error.status, error.message, error.details ?? null, error.code ?? ErrorCodes.DOMAIN_ERROR);
    return true;
  }
  throw error;
}
