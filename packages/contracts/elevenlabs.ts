import { z } from 'zod';

// ============================================================================
// ELEVENLABS PAYLOAD SCHEMAS
// ============================================================================

// Base error schema
export const AppErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  cause: z.string().optional(),
  details: z.record(z.any()).optional(),
});

export type AppError = z.infer<typeof AppErrorSchema>;

// ============================================================================
// CALLER REGISTRY SCHEMAS
// ============================================================================

export const CallerLookupRequestSchema = z.object({
  system_caller_id: z.string().regex(/^\+[1-9]\d{1,14}$/, 'Must be E.164 format'),
  agent_id: z.string().optional(),
  called_number: z.string().optional(),
  call_sid: z.string().optional(),
});

export type CallerLookupRequest = z.infer<typeof CallerLookupRequestSchema>;

export const CallerLookupResponseSchema = z.object({
  isRegistered: z.boolean(),
  clientData: z.object({
    name: z.string(),
    business: z.string(),
    cslb: z.string(),
    phone_e164: z.string(),
    source: z.string(),
    lastChannel: z.string(),
    notes: z.string(),
    tags: z.array(z.string()),
    createdAt: z.string(),
    updatedAt: z.string(),
  }).optional(),
  reason: z.string().optional(),
  error: z.boolean().optional(),
});

export type CallerLookupResponse = z.infer<typeof CallerLookupResponseSchema>;

// ============================================================================
// CLIENT DATA INITIATION SCHEMAS
// ============================================================================

export const ClientInitRequestSchema = z.object({
  telephony: z.object({
    from: z.string().regex(/^\+[1-9]\d{1,14}$/, 'Must be E.164 format'),
  }).optional(),
  twilio: z.object({
    From: z.string().regex(/^\+[1-9]\d{1,14}$/, 'Must be E.164 format'),
  }).optional(),
  from: z.string().regex(/^\+[1-9]\d{1,14}$/, 'Must be E.164 format').optional(),
}).refine(
  (data) => data.telephony?.from || data.twilio?.From || data.from,
  'At least one phone number field is required'
);

export type ClientInitRequest = z.infer<typeof ClientInitRequestSchema>;

export const MemoryCallerStatusSchema = z.object({
  isRegistered: z.boolean(),
  business: z.string(),
  cslb: z.string(),
  name: z.string(),
  phone_e164: z.string().regex(/^\+[1-9]\d{1,14}$/, 'Must be E.164 format'),
  digits: z.string().regex(/^[0-9]+$/, 'Must be digits only'),
  lastChannel: z.string(),
  source: z.string(),
  notes: z.string(),
  tags: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
  error: z.boolean(),
});

export type MemoryCallerStatus = z.infer<typeof MemoryCallerStatusSchema>;

export const ClientInitResponseSchema = z.object({
  type: z.literal('conversation_initiation_client_data'),
  dynamic_variables: z.object({
    memorycaller_status: MemoryCallerStatusSchema,
  }),
});

export type ClientInitResponse = z.infer<typeof ClientInitResponseSchema>;

// ============================================================================
// POST-CALL EVENT SCHEMAS
// ============================================================================

export const PostCallEventSchema = z.object({
  call_sid: z.string(),
  transcript: z.string().optional(),
  duration: z.number().optional(),
  status: z.string(),
  metadata: z.record(z.any()).optional(),
});

export type PostCallEvent = z.infer<typeof PostCallEventSchema>;

export const PostCallResponseSchema = z.object({
  ok: z.boolean(),
  id: z.string().optional(),
  error: z.string().optional(),
});

export type PostCallResponse = z.infer<typeof PostCallResponseSchema>;

// ============================================================================
// INTAKE FORM SCHEMAS
// ============================================================================

export const IntakeFormSchema = z.object({
  // ElevenLabs Primary Fields (camelCase)
  phone: z.string().regex(/^\+[1-9]\d{1,14}$/, 'Must be E.164 format'),
  company: z.string(),
  name: z.string(),
  email: z.string().email('Must be valid email'),
  location: z.string(),
  constructionType: z.string(),
  jobTitle: z.string(),
  companySize: z.string(),
  painPoints: z.string(),
  currentTools: z.string(),
  featureInterest: z.array(z.string()),
  participateFeedback: z.boolean(),
  
  // System Fields (camelCase)
  contactMethod: z.enum(['text', 'phone', 'email']),
  isRepeat: z.boolean(),
  lastContactDate: z.string(),
  createdDate: z.string(),
  callCount: z.number().int().min(0),
  licenseNumber: z.string(),
  businessType: z.enum(['LLC', 'INC.', 'Sole Proprietorship']),
  languageUsed: z.string(),
});

export type IntakeForm = z.infer<typeof IntakeFormSchema>;

export const IntakeAckSchema = z.object({
  ok: z.boolean(),
  id: z.string(),
  isUpdate: z.boolean(),
  callCount: z.number().int().min(0),
  error: z.string().optional(),
});

export type IntakeAck = z.infer<typeof IntakeAckSchema>;

// ============================================================================
// COMPLIANCE CHECK SCHEMAS (FUTURE)
// ============================================================================

export const ComplianceRequestSchema = z.object({
  licenseNumber: z.string(),
  businessName: z.string(),
  contactName: z.string(),
  phone: z.string().regex(/^\+[1-9]\d{1,14}$/, 'Must be E.164 format'),
});

export type ComplianceRequest = z.infer<typeof ComplianceRequestSchema>;

export const ComplianceResponseSchema = z.object({
  isValid: z.boolean(),
  status: z.string(),
  details: z.string().optional(),
  error: z.string().optional(),
});

export type ComplianceResponse = z.infer<typeof ComplianceResponseSchema>;

// ============================================================================
// CONTACT LOOKUP SCHEMAS
// ============================================================================

export const ContactLookupRequestSchema = z.object({
  phone_e164: z.string().regex(/^\+[1-9]\d{1,14}$/, 'Must be E.164 format').optional(),
  phone: z.string().optional(),
}).refine(
  (data) => data.phone_e164 || data.phone,
  'At least one phone field is required'
);

export type ContactLookupRequest = z.infer<typeof ContactLookupRequestSchema>;

export const ContactLookupResponseSchema = z.union([
  z.null(),
  z.object({
    phone_e164: z.string(),
    name: z.string(),
    business: z.string(),
    cslb: z.string(),
    isRegistered: z.boolean(),
  })
]);

export type ContactLookupResponse = z.infer<typeof ContactLookupResponseSchema>;

// ============================================================================
// HEALTH CHECK SCHEMAS
// ============================================================================

export const HealthCheckResponseSchema = z.object({
  status: z.literal('healthy'),
  timestamp: z.string(),
  service: z.string(),
  version: z.string(),
});

export type HealthCheckResponse = z.infer<typeof HealthCheckResponseSchema>;

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

export function validateCallerLookupRequest(data: unknown): CallerLookupRequest {
  return CallerLookupRequestSchema.parse(data);
}

export function validateClientInitRequest(data: unknown): ClientInitRequest {
  return ClientInitRequestSchema.parse(data);
}

export function validatePostCallEvent(data: unknown): PostCallEvent {
  return PostCallEventSchema.parse(data);
}

export function validateIntakeForm(data: unknown): IntakeForm {
  return IntakeFormSchema.parse(data);
}

export function validateComplianceRequest(data: unknown): ComplianceRequest {
  return ComplianceRequestSchema.parse(data);
}

export function validateContactLookupRequest(data: unknown): ContactLookupRequest {
  return ContactLookupRequestSchema.parse(data);
}

// ============================================================================
// ERROR CREATION HELPERS
// ============================================================================

export function createAppError(
  code: string,
  message: string,
  cause?: string,
  details?: Record<string, any>
): AppError {
  return {
    code,
    message,
    cause,
    details,
  };
}

export function createValidationError(message: string, details?: Record<string, any>): AppError {
  return createAppError('VALIDATION_ERROR', message, undefined, details);
}

export function createAuthError(message: string = 'Unauthorized'): AppError {
  return createAppError('AUTH_ERROR', message);
}

export function createNotFoundError(resource: string): AppError {
  return createAppError('NOT_FOUND', `${resource} not found`);
}

export function createServerError(message: string, cause?: string): AppError {
  return createAppError('SERVER_ERROR', message, cause);
}
