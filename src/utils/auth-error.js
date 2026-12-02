import { errors } from "jose";

const AUTH_ERRORS = new Set([
  "UNAUTHORIZED",
  "INVALID_TOKEN_PAYLOAD",
  "SESSION_NOT_FOUND",
  "INVALID_SESSION",
  "SESSION_EXPIRED",
  "SESSION_REVOKED",
]);

export const isAuthError = (error) => {
  return (
    AUTH_ERRORS.has(error.message) ||
    error instanceof errors.JWTExpired ||
    error instanceof errors.JWTInvalid ||
    error instanceof errors.JWTClaimValidationFailed ||
    error instanceof errors.JWSInvalid ||
    error instanceof errors.JWSSignatureVerificationFailed ||
    error instanceof errors.JOSEAlgNotAllowed
  );
};
