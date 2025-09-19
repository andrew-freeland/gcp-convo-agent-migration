import { z } from 'zod';

// ============================================================================
// SHARED ERROR MODEL
// ============================================================================

export const AppErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  cause: z.string().optional(),
  details: z.record(z.any()).optional(),
  timestamp: z.string().optional(),
  requestId: z.string().optional(),
});

export type AppError = z.infer<typeof AppErrorSchema>;

// ============================================================================
// ERROR CODES
// ============================================================================

export const ERROR_CODES = {
  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_PHONE: 'INVALID_PHONE',
  INVALID_EMAIL: 'INVALID_EMAIL',
  MISSING_REQUIRED_FIELD: 'MISSING_REQUIRED_FIELD',
  
  // Authentication errors
  AUTH_ERROR: 'AUTH_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INVALID_TOKEN: 'INVALID_TOKEN',
  
  // Resource errors
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  RESOURCE_EXISTS: 'RESOURCE_EXISTS',
  
  // External service errors
  EXTERNAL_SERVICE_ERROR: 'EXTERNAL_SERVICE_ERROR',
  FIRESTORE_ERROR: 'FIRESTORE_ERROR',
  SECRET_MANAGER_ERROR: 'SECRET_MANAGER_ERROR',
  TWILIO_ERROR: 'TWILIO_ERROR',
  
  // System errors
  SERVER_ERROR: 'SERVER_ERROR',
  TIMEOUT: 'TIMEOUT',
  RATE_LIMITED: 'RATE_LIMITED',
  CIRCUIT_BREAKER_OPEN: 'CIRCUIT_BREAKER_OPEN',
  
  // Business logic errors
  BUSINESS_RULE_VIOLATION: 'BUSINESS_RULE_VIOLATION',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',
  QUOTA_EXCEEDED: 'QUOTA_EXCEEDED',
} as const;

export type ErrorCode = typeof ERROR_CODES[keyof typeof ERROR_CODES];

// ============================================================================
// ERROR CREATION HELPERS
// ============================================================================

export function createAppError(
  code: ErrorCode,
  message: string,
  cause?: string,
  details?: Record<string, any>,
  requestId?: string
): AppError {
  return {
    code,
    message,
    cause,
    details,
    timestamp: new Date().toISOString(),
    requestId,
  };
}

// ============================================================================
// SPECIFIC ERROR CREATORS
// ============================================================================

export function createValidationError(
  message: string,
  details?: Record<string, any>,
  requestId?: string
): AppError {
  return createAppError(ERROR_CODES.VALIDATION_ERROR, message, undefined, details, requestId);
}

export function createInvalidPhoneError(
  phone: string,
  requestId?: string
): AppError {
  return createAppError(
    ERROR_CODES.INVALID_PHONE,
    `Invalid phone number format: ${phone}`,
    undefined,
    { phone },
    requestId
  );
}

export function createInvalidEmailError(
  email: string,
  requestId?: string
): AppError {
  return createAppError(
    ERROR_CODES.INVALID_EMAIL,
    `Invalid email format: ${email}`,
    undefined,
    { email },
    requestId
  );
}

export function createMissingFieldError(
  field: string,
  requestId?: string
): AppError {
  return createAppError(
    ERROR_CODES.MISSING_REQUIRED_FIELD,
    `Missing required field: ${field}`,
    undefined,
    { field },
    requestId
  );
}

export function createAuthError(
  message: string = 'Unauthorized',
  requestId?: string
): AppError {
  return createAppError(ERROR_CODES.AUTH_ERROR, message, undefined, undefined, requestId);
}

export function createUnauthorizedError(
  requestId?: string
): AppError {
  return createAppError(ERROR_CODES.UNAUTHORIZED, 'Unauthorized access', undefined, undefined, requestId);
}

export function createForbiddenError(
  message: string = 'Forbidden',
  requestId?: string
): AppError {
  return createAppError(ERROR_CODES.FORBIDDEN, message, undefined, undefined, requestId);
}

export function createInvalidTokenError(
  requestId?: string
): AppError {
  return createAppError(ERROR_CODES.INVALID_TOKEN, 'Invalid or expired token', undefined, undefined, requestId);
}

export function createNotFoundError(
  resource: string,
  requestId?: string
): AppError {
  return createAppError(
    ERROR_CODES.NOT_FOUND,
    `${resource} not found`,
    undefined,
    { resource },
    requestId
  );
}

export function createConflictError(
  message: string,
  details?: Record<string, any>,
  requestId?: string
): AppError {
  return createAppError(ERROR_CODES.CONFLICT, message, undefined, details, requestId);
}

export function createResourceExistsError(
  resource: string,
  requestId?: string
): AppError {
  return createAppError(
    ERROR_CODES.RESOURCE_EXISTS,
    `${resource} already exists`,
    undefined,
    { resource },
    requestId
  );
}

export function createExternalServiceError(
  service: string,
  message: string,
  cause?: string,
  requestId?: string
): AppError {
  return createAppError(
    ERROR_CODES.EXTERNAL_SERVICE_ERROR,
    `${service} error: ${message}`,
    cause,
    { service },
    requestId
  );
}

export function createFirestoreError(
  message: string,
  cause?: string,
  requestId?: string
): AppError {
  return createAppError(
    ERROR_CODES.FIRESTORE_ERROR,
    `Firestore error: ${message}`,
    cause,
    undefined,
    requestId
  );
}

export function createSecretManagerError(
  message: string,
  cause?: string,
  requestId?: string
): AppError {
  return createAppError(
    ERROR_CODES.SECRET_MANAGER_ERROR,
    `Secret Manager error: ${message}`,
    cause,
    undefined,
    requestId
  );
}

export function createTwilioError(
  message: string,
  cause?: string,
  requestId?: string
): AppError {
  return createAppError(
    ERROR_CODES.TWILIO_ERROR,
    `Twilio error: ${message}`,
    cause,
    undefined,
    requestId
  );
}

export function createServerError(
  message: string,
  cause?: string,
  requestId?: string
): AppError {
  return createAppError(ERROR_CODES.SERVER_ERROR, message, cause, undefined, requestId);
}

export function createTimeoutError(
  service: string,
  timeout: number,
  requestId?: string
): AppError {
  return createAppError(
    ERROR_CODES.TIMEOUT,
    `${service} request timed out after ${timeout}ms`,
    undefined,
    { service, timeout },
    requestId
  );
}

export function createRateLimitError(
  service: string,
  retryAfter?: number,
  requestId?: string
): AppError {
  return createAppError(
    ERROR_CODES.RATE_LIMITED,
    `Rate limit exceeded for ${service}`,
    undefined,
    { service, retryAfter },
    requestId
  );
}

export function createCircuitBreakerError(
  service: string,
  requestId?: string
): AppError {
  return createAppError(
    ERROR_CODES.CIRCUIT_BREAKER_OPEN,
    `Circuit breaker is open for ${service}`,
    undefined,
    { service },
    requestId
  );
}

export function createBusinessRuleViolationError(
  rule: string,
  message: string,
  requestId?: string
): AppError {
  return createAppError(
    ERROR_CODES.BUSINESS_RULE_VIOLATION,
    `Business rule violation: ${message}`,
    undefined,
    { rule },
    requestId
  );
}

export function createInsufficientPermissionsError(
  resource: string,
  action: string,
  requestId?: string
): AppError {
  return createAppError(
    ERROR_CODES.INSUFFICIENT_PERMISSIONS,
    `Insufficient permissions to ${action} ${resource}`,
    undefined,
    { resource, action },
    requestId
  );
}

export function createQuotaExceededError(
  quota: string,
  limit: number,
  requestId?: string
): AppError {
  return createAppError(
    ERROR_CODES.QUOTA_EXCEEDED,
    `Quota exceeded for ${quota}: ${limit}`,
    undefined,
    { quota, limit },
    requestId
  );
}

// ============================================================================
// ERROR RESPONSE HELPERS
// ============================================================================

export function createErrorResponse(
  error: AppError,
  statusCode: number = 500
): { statusCode: number; body: AppError } {
  return {
    statusCode,
    body: error,
  };
}

export function createValidationErrorResponse(
  message: string,
  details?: Record<string, any>,
  requestId?: string
): { statusCode: number; body: AppError } {
  return createErrorResponse(createValidationError(message, details, requestId), 400);
}

export function createAuthErrorResponse(
  requestId?: string
): { statusCode: number; body: AppError } {
  return createErrorResponse(createUnauthorizedError(requestId), 401);
}

export function createForbiddenErrorResponse(
  message: string = 'Forbidden',
  requestId?: string
): { statusCode: number; body: AppError } {
  return createErrorResponse(createForbiddenError(message, requestId), 403);
}

export function createNotFoundErrorResponse(
  resource: string,
  requestId?: string
): { statusCode: number; body: AppError } {
  return createErrorResponse(createNotFoundError(resource, requestId), 404);
}

export function createConflictErrorResponse(
  message: string,
  details?: Record<string, any>,
  requestId?: string
): { statusCode: number; body: AppError } {
  return createErrorResponse(createConflictError(message, details, requestId), 409);
}

export function createServerErrorResponse(
  message: string,
  cause?: string,
  requestId?: string
): { statusCode: number; body: AppError } {
  return createErrorResponse(createServerError(message, cause, requestId), 500);
}

// ============================================================================
// ERROR CLASSIFICATION
// ============================================================================

export function isClientError(error: AppError): boolean {
  return [
    ERROR_CODES.VALIDATION_ERROR,
    ERROR_CODES.INVALID_PHONE,
    ERROR_CODES.INVALID_EMAIL,
    ERROR_CODES.MISSING_REQUIRED_FIELD,
    ERROR_CODES.AUTH_ERROR,
    ERROR_CODES.UNAUTHORIZED,
    ERROR_CODES.FORBIDDEN,
    ERROR_CODES.INVALID_TOKEN,
    ERROR_CODES.NOT_FOUND,
    ERROR_CODES.CONFLICT,
    ERROR_CODES.RESOURCE_EXISTS,
    ERROR_CODES.BUSINESS_RULE_VIOLATION,
    ERROR_CODES.INSUFFICIENT_PERMISSIONS,
  ].includes(error.code as ErrorCode);
}

export function isServerError(error: AppError): boolean {
  return [
    ERROR_CODES.EXTERNAL_SERVICE_ERROR,
    ERROR_CODES.FIRESTORE_ERROR,
    ERROR_CODES.SECRET_MANAGER_ERROR,
    ERROR_CODES.TWILIO_ERROR,
    ERROR_CODES.SERVER_ERROR,
    ERROR_CODES.TIMEOUT,
    ERROR_CODES.RATE_LIMITED,
    ERROR_CODES.CIRCUIT_BREAKER_OPEN,
    ERROR_CODES.QUOTA_EXCEEDED,
  ].includes(error.code as ErrorCode);
}

export function isRetryableError(error: AppError): boolean {
  return [
    ERROR_CODES.EXTERNAL_SERVICE_ERROR,
    ERROR_CODES.FIRESTORE_ERROR,
    ERROR_CODES.SECRET_MANAGER_ERROR,
    ERROR_CODES.TWILIO_ERROR,
    ERROR_CODES.SERVER_ERROR,
    ERROR_CODES.TIMEOUT,
    ERROR_CODES.RATE_LIMITED,
    ERROR_CODES.CIRCUIT_BREAKER_OPEN,
  ].includes(error.code as ErrorCode);
}

export function getHttpStatusCode(error: AppError): number {
  if (isClientError(error)) {
    switch (error.code) {
      case ERROR_CODES.VALIDATION_ERROR:
      case ERROR_CODES.INVALID_PHONE:
      case ERROR_CODES.INVALID_EMAIL:
      case ERROR_CODES.MISSING_REQUIRED_FIELD:
        return 400;
      case ERROR_CODES.AUTH_ERROR:
      case ERROR_CODES.UNAUTHORIZED:
      case ERROR_CODES.INVALID_TOKEN:
        return 401;
      case ERROR_CODES.FORBIDDEN:
      case ERROR_CODES.INSUFFICIENT_PERMISSIONS:
        return 403;
      case ERROR_CODES.NOT_FOUND:
        return 404;
      case ERROR_CODES.CONFLICT:
      case ERROR_CODES.RESOURCE_EXISTS:
        return 409;
      case ERROR_CODES.BUSINESS_RULE_VIOLATION:
        return 422;
      default:
        return 400;
    }
  }
  
  if (isServerError(error)) {
    switch (error.code) {
      case ERROR_CODES.RATE_LIMITED:
        return 429;
      case ERROR_CODES.QUOTA_EXCEEDED:
        return 429;
      default:
        return 500;
    }
  }
  
  return 500;
}
