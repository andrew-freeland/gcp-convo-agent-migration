import {
  CallerLookupRequest,
  CallerLookupResponse,
  ClientInitRequest,
  ClientInitResponse,
  PostCallEvent,
  PostCallResponse,
  IntakeForm,
  IntakeAck,
  ComplianceRequest,
  ComplianceResponse,
  ContactLookupRequest,
  ContactLookupResponse,
  MemoryCallerStatus,
  AppError,
} from '@gcp-convo-agent/contracts';

// ============================================================================
// ELEVENLABS ADAPTER INTERFACES
// ============================================================================

export interface ElevenLabsToolCall {
  name: string;
  args: Record<string, any>;
  id?: string;
}

export interface ElevenLabsToolResponse {
  tool_call_id?: string;
  content: any;
  is_error?: boolean;
}

export interface ElevenLabsDynamicVariables {
  [key: string]: any;
}

export interface ElevenLabsConversationConfig {
  agent?: {
    first_message?: string;
    language?: string;
  };
}

export interface ElevenLabsClientDataResponse {
  type: 'conversation_initiation_client_data';
  dynamic_variables: ElevenLabsDynamicVariables;
  conversation_config_override?: ElevenLabsConversationConfig;
}

// ============================================================================
// CALLER REGISTRY ADAPTERS
// ============================================================================

export class CallerRegistryAdapter {
  /**
   * Convert ElevenLabs tool call to internal caller lookup request
   */
  static fromElevenLabsToolCall(toolCall: ElevenLabsToolCall): CallerLookupRequest {
    const args = toolCall.args;
    
    return {
      system_caller_id: args.system_caller_id || args.caller_id || args.phone,
      agent_id: args.agent_id,
      called_number: args.called_number,
      call_sid: args.call_sid,
    };
  }

  /**
   * Convert internal caller lookup response to ElevenLabs tool response
   */
  static toElevenLabsToolResponse(
    response: CallerLookupResponse,
    toolCallId?: string
  ): ElevenLabsToolResponse {
    return {
      tool_call_id: toolCallId,
      content: response,
      is_error: response.error || false,
    };
  }

  /**
   * Convert internal caller lookup response to ElevenLabs client data format
   */
  static toElevenLabsClientData(
    response: CallerLookupResponse,
    phone: string
  ): ElevenLabsClientDataResponse {
    const dynamic_variables: ElevenLabsDynamicVariables = {};
    
    if (response.clientData) {
      const data = response.clientData;
      
      // Map to ElevenLabs variable naming convention
      dynamic_variables.memorycaller_status = {
        isRegistered: response.isRegistered,
        business: data.business,
        cslb: data.cslb,
        name: data.name,
        phone_e164: data.phone_e164,
        digits: data.phone_e164.replace(/^\+/, ''),
        lastChannel: data.lastChannel,
        source: data.source,
        notes: data.notes,
        tags: data.tags,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
        error: response.error || false,
      };
    } else {
      // Default values for unregistered callers
      dynamic_variables.memorycaller_status = {
        isRegistered: false,
        business: '',
        cslb: '',
        name: '',
        phone_e164: phone,
        digits: phone.replace(/^\+/, ''),
        lastChannel: '',
        source: '',
        notes: '',
        tags: [],
        createdAt: '',
        updatedAt: '',
        error: response.error || false,
      };
    }

    // Create conversation config override based on registration status
    const conversation_config_override: ElevenLabsConversationConfig = response.isRegistered
      ? {
          agent: {
            first_message: `Hi ${response.clientData?.name || 'there'} — welcome back. How can I help today?`,
            language: 'en',
          },
        }
      : {
          agent: {
            first_message: 'Hi! I can help you get started. Are you calling about a new project or an existing one?',
            language: 'en',
          },
        };

    return {
      type: 'conversation_initiation_client_data',
      dynamic_variables,
      conversation_config_override,
    };
  }
}

// ============================================================================
// CLIENT DATA ADAPTERS
// ============================================================================

export class ClientDataAdapter {
  /**
   * Convert ElevenLabs webhook request to internal client init request
   */
  static fromElevenLabsWebhook(webhookData: any): ClientInitRequest {
    return {
      telephony: webhookData.telephony,
      twilio: webhookData.twilio,
      from: webhookData.from,
    };
  }

  /**
   * Convert internal client init response to ElevenLabs format
   */
  static toElevenLabsResponse(response: ClientInitResponse): ElevenLabsClientDataResponse {
    return {
      type: response.type,
      dynamic_variables: response.dynamic_variables,
    };
  }

  /**
   * Extract phone number from various ElevenLabs request formats
   */
  static extractPhoneNumber(request: ClientInitRequest): string | null {
    return request.telephony?.from || request.twilio?.From || request.from || null;
  }

  /**
   * Create error response for ElevenLabs
   */
  static createErrorResponse(phone: string, error: AppError): ElevenLabsClientDataResponse {
    return {
      type: 'conversation_initiation_client_data',
      dynamic_variables: {
        memorycaller_status: {
          isRegistered: false,
          business: '',
          cslb: '',
          name: '',
          phone_e164: phone,
          digits: phone.replace(/^\+/, ''),
          lastChannel: '',
          source: '',
          notes: '',
          tags: [],
          createdAt: '',
          updatedAt: '',
          error: true,
        },
      },
    };
  }
}

// ============================================================================
// INTAKE ADAPTERS
// ============================================================================

export class IntakeAdapter {
  /**
   * Convert ElevenLabs tool call to internal intake form
   */
  static fromElevenLabsToolCall(toolCall: ElevenLabsToolCall): IntakeForm {
    const args = toolCall.args;
    
    return {
      phone: args.phone || args.phone_number,
      company: args.company || args.business_name,
      name: args.name || args.contact_name,
      email: args.email || args.contact_email,
      location: args.location || args.business_address,
      constructionType: args.constructionType || args.trade_type,
      jobTitle: args.jobTitle || '',
      companySize: args.companySize || '',
      painPoints: args.painPoints || '',
      currentTools: args.currentTools || '',
      featureInterest: Array.isArray(args.featureInterest) ? args.featureInterest : [],
      participateFeedback: Boolean(args.participateFeedback),
      contactMethod: args.contactMethod || 'text',
      isRepeat: Boolean(args.isRepeat),
      lastContactDate: args.lastContactDate || new Date().toISOString(),
      createdDate: args.createdDate || new Date().toISOString(),
      callCount: Number(args.callCount) || 0,
      licenseNumber: args.licenseNumber || '',
      businessType: args.businessType || 'LLC',
      languageUsed: args.languageUsed || 'en',
    };
  }

  /**
   * Convert internal intake ack to ElevenLabs tool response
   */
  static toElevenLabsToolResponse(
    response: IntakeAck,
    toolCallId?: string
  ): ElevenLabsToolResponse {
    return {
      tool_call_id: toolCallId,
      content: response,
      is_error: !response.ok,
    };
  }
}

// ============================================================================
// POST-CALL ADAPTERS
// ============================================================================

export class PostCallAdapter {
  /**
   * Convert ElevenLabs webhook to internal post-call event
   */
  static fromElevenLabsWebhook(webhookData: any): PostCallEvent {
    return {
      call_sid: webhookData.call_sid || webhookData.CallSid,
      transcript: webhookData.transcript || webhookData.TranscriptionText,
      duration: webhookData.duration || webhookData.CallDuration,
      status: webhookData.status || webhookData.CallStatus,
      metadata: {
        from: webhookData.from || webhookData.From,
        to: webhookData.to || webhookData.To,
        direction: webhookData.direction || webhookData.Direction,
        account_sid: webhookData.account_sid || webhookData.AccountSid,
        recording_url: webhookData.recording_url || webhookData.RecordingUrl,
        recording_sid: webhookData.recording_sid || webhookData.RecordingSid,
      },
    };
  }

  /**
   * Convert internal post-call response to ElevenLabs format
   */
  static toElevenLabsResponse(response: PostCallResponse): any {
    return {
      ok: response.ok,
      id: response.id,
      error: response.error,
    };
  }
}

// ============================================================================
// COMPLIANCE ADAPTERS
// ============================================================================

export class ComplianceAdapter {
  /**
   * Convert ElevenLabs tool call to internal compliance request
   */
  static fromElevenLabsToolCall(toolCall: ElevenLabsToolCall): ComplianceRequest {
    const args = toolCall.args;
    
    return {
      licenseNumber: args.licenseNumber || args.license_number || args.cslb,
      businessName: args.businessName || args.business_name || args.business,
      contactName: args.contactName || args.contact_name || args.name,
      phone: args.phone || args.phone_number,
    };
  }

  /**
   * Convert internal compliance response to ElevenLabs tool response
   */
  static toElevenLabsToolResponse(
    response: ComplianceResponse,
    toolCallId?: string
  ): ElevenLabsToolResponse {
    return {
      tool_call_id: toolCallId,
      content: response,
      is_error: !!response.error,
    };
  }
}

// ============================================================================
// CONTACT LOOKUP ADAPTERS
// ============================================================================

export class ContactLookupAdapter {
  /**
   * Convert ElevenLabs tool call to internal contact lookup request
   */
  static fromElevenLabsToolCall(toolCall: ElevenLabsToolCall): ContactLookupRequest {
    const args = toolCall.args;
    
    return {
      phone_e164: args.phone_e164,
      phone: args.phone,
    };
  }

  /**
   * Convert internal contact lookup response to ElevenLabs tool response
   */
  static toElevenLabsToolResponse(
    response: ContactLookupResponse,
    toolCallId?: string
  ): ElevenLabsToolResponse {
    return {
      tool_call_id: toolCallId,
      content: response,
      is_error: false,
    };
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

export class ElevenLabsAdapterUtils {
  /**
   * Normalize phone number to E.164 format
   */
  static normalizePhoneNumber(phone: string): string {
    if (!phone) return '';
    
    const cleaned = phone.replace(/\D/g, '');
    
    if (cleaned.length === 11 && cleaned.startsWith('1')) {
      return `+${cleaned}`;
    }
    
    if (cleaned.length === 10) {
      return `+1${cleaned}`;
    }
    
    return phone.startsWith('+') ? phone : `+${cleaned}`;
  }

  /**
   * Extract tool call ID from ElevenLabs request
   */
  static extractToolCallId(request: any): string | undefined {
    return request.tool_call_id || request.id || request.call_id;
  }

  /**
   * Create standardized error response for ElevenLabs
   */
  static createErrorResponse(
    error: AppError,
    toolCallId?: string
  ): ElevenLabsToolResponse {
    return {
      tool_call_id: toolCallId,
      content: {
        error: true,
        code: error.code,
        message: error.message,
        details: error.details,
      },
      is_error: true,
    };
  }

  /**
   * Validate ElevenLabs tool call structure
   */
  static validateToolCall(toolCall: any): boolean {
    return (
      toolCall &&
      typeof toolCall === 'object' &&
      typeof toolCall.name === 'string' &&
      typeof toolCall.args === 'object' &&
      toolCall.args !== null
    );
  }

  /**
   * Map Firestore document to memorycaller_status format
   */
  static mapFirestoreToMemoryCallerStatus(
    docData: any,
    phone: string
  ): MemoryCallerStatus {
    const timestampToString = (timestamp: any): string => {
      if (timestamp && typeof timestamp.toDate === 'function') {
        return timestamp.toDate().toISOString();
      }
      return timestamp || '';
    };

    return {
      isRegistered: !!docData?.isRegistered,
      business: docData?.business || '',
      cslb: docData?.cslb || '',
      name: docData?.name || '',
      phone_e164: phone,
      digits: phone.replace(/^\+/, ''),
      lastChannel: docData?.lastChannel || '',
      source: docData?.source || '',
      notes: docData?.notes || '',
      tags: Array.isArray(docData?.tags) ? docData.tags : [],
      createdAt: timestampToString(docData?.createdAt),
      updatedAt: timestampToString(docData?.updatedAt),
      error: false,
    };
  }
}
