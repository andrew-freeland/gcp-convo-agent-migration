import { z } from 'zod';

// ============================================================================
// TWILIO SIGNATURE VERIFICATION SCHEMAS
// ============================================================================

export const TwilioSignatureSchema = z.object({
  'X-Twilio-Signature': z.string(),
  'X-Twilio-Request-Id': z.string().optional(),
});

export type TwilioSignature = z.infer<typeof TwilioSignatureSchema>;

// ============================================================================
// TWILIO WEBHOOK SCHEMAS
// ============================================================================

export const TwilioWebhookRequestSchema = z.object({
  CallSid: z.string(),
  From: z.string().regex(/^\+[1-9]\d{1,14}$/, 'Must be E.164 format'),
  To: z.string().regex(/^\+[1-9]\d{1,14}$/, 'Must be E.164 format'),
  CallStatus: z.enum(['ringing', 'in-progress', 'completed', 'busy', 'failed', 'no-answer']),
  Direction: z.enum(['inbound', 'outbound']),
  AccountSid: z.string(),
  ApiVersion: z.string(),
  CallerName: z.string().optional(),
  CallerCity: z.string().optional(),
  CallerState: z.string().optional(),
  CallerCountry: z.string().optional(),
  CallerZip: z.string().optional(),
  CalledCity: z.string().optional(),
  CalledState: z.string().optional(),
  CalledCountry: z.string().optional(),
  CalledZip: z.string().optional(),
  CallDuration: z.string().optional(),
  RecordingUrl: z.string().url().optional(),
  RecordingSid: z.string().optional(),
  RecordingDuration: z.string().optional(),
  TranscriptionText: z.string().optional(),
  TranscriptionSid: z.string().optional(),
  TranscriptionStatus: z.string().optional(),
  TranscriptionUrl: z.string().url().optional(),
});

export type TwilioWebhookRequest = z.infer<typeof TwilioWebhookRequestSchema>;

// ============================================================================
// TWILIO MEDIA STREAM SCHEMAS
// ============================================================================

export const TwilioMediaStreamEventSchema = z.object({
  event: z.enum(['start', 'media', 'stop']),
  sequenceNumber: z.string(),
  streamSid: z.string(),
  callSid: z.string(),
  tracks: z.array(z.string()),
  media: z.object({
    track: z.string(),
    chunk: z.string(),
    timestamp: z.string(),
    payload: z.string(),
  }).optional(),
});

export type TwilioMediaStreamEvent = z.infer<typeof TwilioMediaStreamEventSchema>;

// ============================================================================
// TWILIO TWIML SCHEMAS
// ============================================================================

export const TwilioTwimlResponseSchema = z.object({
  response: z.object({
    say: z.object({
      voice: z.string().optional(),
      language: z.string().optional(),
      _: z.string(),
    }).optional(),
    play: z.object({
      url: z.string().url(),
      loop: z.number().optional(),
    }).optional(),
    gather: z.object({
      input: z.array(z.string()).optional(),
      timeout: z.number().optional(),
      numDigits: z.number().optional(),
      action: z.string().optional(),
      method: z.enum(['GET', 'POST']).optional(),
      say: z.object({
        voice: z.string().optional(),
        language: z.string().optional(),
        _: z.string(),
      }).optional(),
    }).optional(),
    record: z.object({
      timeout: z.number().optional(),
      maxLength: z.number().optional(),
      action: z.string().optional(),
      method: z.enum(['GET', 'POST']).optional(),
      recordingStatusCallback: z.string().optional(),
    }).optional(),
    hangup: z.object({}).optional(),
    redirect: z.object({
      method: z.enum(['GET', 'POST']).optional(),
      _: z.string(),
    }).optional(),
  }),
});

export type TwilioTwimlResponse = z.infer<typeof TwilioTwimlResponseSchema>;

// ============================================================================
// TWILIO SMS SCHEMAS
// ============================================================================

export const TwilioSmsRequestSchema = z.object({
  MessageSid: z.string(),
  From: z.string().regex(/^\+[1-9]\d{1,14}$/, 'Must be E.164 format'),
  To: z.string().regex(/^\+[1-9]\d{1,14}$/, 'Must be E.164 format'),
  Body: z.string(),
  NumMedia: z.string(),
  AccountSid: z.string(),
  ApiVersion: z.string(),
  SmsSid: z.string(),
  SmsStatus: z.enum(['received', 'sent', 'delivered', 'failed']),
  SmsMessageSid: z.string(),
});

export type TwilioSmsRequest = z.infer<typeof TwilioSmsRequestSchema>;

// ============================================================================
// TWILIO STATUS CALLBACK SCHEMAS
// ============================================================================

export const TwilioStatusCallbackSchema = z.object({
  CallSid: z.string(),
  CallStatus: z.enum(['ringing', 'in-progress', 'completed', 'busy', 'failed', 'no-answer']),
  CallDuration: z.string().optional(),
  RecordingUrl: z.string().url().optional(),
  RecordingSid: z.string().optional(),
  RecordingDuration: z.string().optional(),
  TranscriptionText: z.string().optional(),
  TranscriptionSid: z.string().optional(),
  TranscriptionStatus: z.string().optional(),
  TranscriptionUrl: z.string().url().optional(),
  From: z.string().regex(/^\+[1-9]\d{1,14}$/, 'Must be E.164 format'),
  To: z.string().regex(/^\+[1-9]\d{1,14}$/, 'Must be E.164 format'),
  Direction: z.enum(['inbound', 'outbound']),
  AccountSid: z.string(),
  ApiVersion: z.string(),
});

export type TwilioStatusCallback = z.infer<typeof TwilioStatusCallbackSchema>;

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

export function validateTwilioWebhookRequest(data: unknown): TwilioWebhookRequest {
  return TwilioWebhookRequestSchema.parse(data);
}

export function validateTwilioMediaStreamEvent(data: unknown): TwilioMediaStreamEvent {
  return TwilioMediaStreamEventSchema.parse(data);
}

export function validateTwilioSmsRequest(data: unknown): TwilioSmsRequest {
  return TwilioSmsRequestSchema.parse(data);
}

export function validateTwilioStatusCallback(data: unknown): TwilioStatusCallback {
  return TwilioStatusCallbackSchema.parse(data);
}

// ============================================================================
// TWILIO UTILITY FUNCTIONS
// ============================================================================

export function extractPhoneNumber(data: TwilioWebhookRequest | TwilioSmsRequest): string {
  return data.From;
}

export function extractCallSid(data: TwilioWebhookRequest | TwilioStatusCallback): string {
  return data.CallSid;
}

export function extractMessageSid(data: TwilioSmsRequest): string {
  return data.MessageSid;
}

export function isInboundCall(data: TwilioWebhookRequest): boolean {
  return data.Direction === 'inbound';
}

export function isOutboundCall(data: TwilioWebhookRequest): boolean {
  return data.Direction === 'outbound';
}

export function isCallCompleted(data: TwilioWebhookRequest | TwilioStatusCallback): boolean {
  return data.CallStatus === 'completed';
}

export function isCallFailed(data: TwilioWebhookRequest | TwilioStatusCallback): boolean {
  return data.CallStatus === 'failed';
}

export function hasRecording(data: TwilioWebhookRequest | TwilioStatusCallback): boolean {
  return Boolean(data.RecordingUrl && data.RecordingSid);
}

export function hasTranscription(data: TwilioWebhookRequest | TwilioStatusCallback): boolean {
  return Boolean(data.TranscriptionText && data.TranscriptionSid);
}

// ============================================================================
// TWIML GENERATION HELPERS
// ============================================================================

export function createSayTwiml(text: string, voice: string = 'Polly.Joanna', language: string = 'en-US'): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="${voice}" language="${language}">${text}</Say>
</Response>`;
}

export function createPlayTwiml(url: string, loop: number = 1): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Play loop="${loop}">${url}</Play>
</Response>`;
}

export function createGatherTwiml(
  text: string,
  action: string,
  timeout: number = 5,
  numDigits: number = 1,
  method: 'GET' | 'POST' = 'POST'
): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather input="dtmf" timeout="${timeout}" numDigits="${numDigits}" action="${action}" method="${method}">
    <Say voice="Polly.Joanna" language="en-US">${text}</Say>
  </Gather>
  <Say voice="Polly.Joanna" language="en-US">I didn't receive any input. Goodbye!</Say>
</Response>`;
}

export function createRecordTwiml(
  action: string,
  timeout: number = 30,
  maxLength: number = 60,
  method: 'GET' | 'POST' = 'POST'
): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna" language="en-US">Please leave a message after the beep.</Say>
  <Record timeout="${timeout}" maxLength="${maxLength}" action="${action}" method="${method}" />
  <Say voice="Polly.Joanna" language="en-US">I didn't receive any recording. Goodbye!</Say>
</Response>`;
}

export function createHangupTwiml(): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Hangup />
</Response>`;
}

export function createRedirectTwiml(url: string, method: 'GET' | 'POST' = 'POST'): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Redirect method="${method}">${url}</Redirect>
</Response>`;
}
