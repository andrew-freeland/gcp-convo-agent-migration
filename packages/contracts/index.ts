// ============================================================================
// CONTRACTS PACKAGE EXPORTS
// ============================================================================

// ElevenLabs contracts
export * from './elevenlabs';

// Twilio contracts
export * from './twilio';

// Error handling
export * from './errors';

// ============================================================================
// RE-EXPORT COMMON TYPES
// ============================================================================

export type {
  // ElevenLabs types
  CallerLookupRequest,
  CallerLookupResponse,
  ClientInitRequest,
  ClientInitResponse,
  MemoryCallerStatus,
  PostCallEvent,
  PostCallResponse,
  IntakeForm,
  IntakeAck,
  ComplianceRequest,
  ComplianceResponse,
  ContactLookupRequest,
  ContactLookupResponse,
  HealthCheckResponse,
  
  // Twilio types
  TwilioSignature,
  TwilioWebhookRequest,
  TwilioMediaStreamEvent,
  TwilioTwimlResponse,
  TwilioSmsRequest,
  TwilioStatusCallback,
  
  // Error types
  AppError,
  ErrorCode,
} from './elevenlabs';

export type {
  AppError as AppErrorType,
  ErrorCode as ErrorCodeType,
} from './errors';

// ============================================================================
// RE-EXPORT VALIDATION FUNCTIONS
// ============================================================================

export {
  // ElevenLabs validation
  validateCallerLookupRequest,
  validateClientInitRequest,
  validatePostCallEvent,
  validateIntakeForm,
  validateComplianceRequest,
  validateContactLookupRequest,
  
  // Twilio validation
  validateTwilioWebhookRequest,
  validateTwilioMediaStreamEvent,
  validateTwilioSmsRequest,
  validateTwilioStatusCallback,
  
  // Error creation
  createAppError,
  createValidationError,
  createAuthError,
  createNotFoundError,
  createServerError,
} from './elevenlabs';

export {
  // Error creation helpers
  createValidationError as createValidationErrorHelper,
  createInvalidPhoneError,
  createInvalidEmailError,
  createMissingFieldError,
  createAuthError as createAuthErrorHelper,
  createUnauthorizedError,
  createForbiddenError,
  createInvalidTokenError,
  createNotFoundError as createNotFoundErrorHelper,
  createConflictError,
  createResourceExistsError,
  createExternalServiceError,
  createFirestoreError,
  createSecretManagerError,
  createTwilioError,
  createServerError as createServerErrorHelper,
  createTimeoutError,
  createRateLimitError,
  createCircuitBreakerError,
  createBusinessRuleViolationError,
  createInsufficientPermissionsError,
  createQuotaExceededError,
  
  // Error response helpers
  createErrorResponse,
  createValidationErrorResponse,
  createAuthErrorResponse,
  createForbiddenErrorResponse,
  createNotFoundErrorResponse,
  createConflictErrorResponse,
  createServerErrorResponse,
  
  // Error classification
  isClientError,
  isServerError,
  isRetryableError,
  getHttpStatusCode,
  
  // Error codes
  ERROR_CODES,
} from './errors';

// ============================================================================
// RE-EXPORT TWILIO UTILITIES
// ============================================================================

export {
  // Twilio utility functions
  extractPhoneNumber,
  extractCallSid,
  extractMessageSid,
  isInboundCall,
  isOutboundCall,
  isCallCompleted,
  isCallFailed,
  hasRecording,
  hasTranscription,
  
  // TwiML generation
  createSayTwiml,
  createPlayTwiml,
  createGatherTwiml,
  createRecordTwiml,
  createHangupTwiml,
  createRedirectTwiml,
} from './twilio';
