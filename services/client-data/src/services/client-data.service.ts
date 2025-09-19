import { Firestore, FieldValue } from '@google-cloud/firestore';
import pino from 'pino';
import { ConfigService } from './config.service';
import { 
  ClientInitRequest, 
  ClientInitResponse,
  IntakeForm,
  IntakeAck,
  createServerError,
  createFirestoreError
} from '@gcp-convo-agent/contracts';

export class ClientDataService {
  private db: Firestore;
  private config: ConfigService;
  private logger: pino.Logger;

  constructor(config: ConfigService) {
    this.config = config;
    this.db = new Firestore();
    this.logger = pino({ name: 'ClientDataService' });
  }

  async initialize(): Promise<void> {
    try {
      this.logger.info('Initializing client data service');
      
      // Test Firestore connection
      await this.healthCheck();
      
      this.logger.info('Client data service initialized successfully');
    } catch (error) {
      this.logger.error({ error }, 'Failed to initialize client data service');
      throw error;
    }
  }

  async healthCheck(): Promise<void> {
    try {
      const config = this.config.getConfig();
      
      // Test Firestore connection by attempting to read from the contacts collection
      const testQuery = this.db.collection(config.contactsCollection).limit(1);
      await testQuery.get();
      
      this.logger.debug('Firestore health check passed');
    } catch (error) {
      this.logger.error({ error }, 'Firestore health check failed');
      throw createFirestoreError('Health check failed', error instanceof Error ? error.message : 'Unknown error');
    }
  }

  async getClientData(request: ClientInitRequest, requestId: string): Promise<ClientInitResponse> {
    try {
      const config = this.config.getConfig();
      
      // Extract phone number from request
      const phone = request.telephony?.from || request.twilio?.From || request.from;
      if (!phone) {
        throw new Error('No phone number provided in request');
      }

      this.logger.info({ requestId, phone }, 'Getting client data');

      // Look up contact in Firestore
      const contactDoc = await this.db
        .collection(config.contactsCollection)
        .doc(phone)
        .get();

      const contactData = contactDoc.exists ? contactDoc.data() : null;

      // Convert Firestore Timestamp to ISO string
      const timestampToString = (timestamp: any): string => {
        if (timestamp && typeof timestamp.toDate === 'function') {
          return timestamp.toDate().toISOString();
        }
        return timestamp || '';
      };

      // Create memorycaller_status object
      const memorycaller_status = {
        isRegistered: !!contactData?.isRegistered,
        business: contactData?.business || '',
        cslb: contactData?.cslb || '',
        name: contactData?.name || '',
        phone_e164: phone,
        digits: phone.replace(/^\+/, ''),
        lastChannel: contactData?.lastChannel || '',
        source: contactData?.source || '',
        notes: contactData?.notes || '',
        tags: Array.isArray(contactData?.tags) ? contactData.tags : [],
        createdAt: timestampToString(contactData?.createdAt),
        updatedAt: timestampToString(contactData?.updatedAt),
        error: false,
      };

      this.logger.info({ 
        requestId, 
        phone, 
        isRegistered: memorycaller_status.isRegistered,
        hasBusiness: !!memorycaller_status.business,
        hasLicense: !!memorycaller_status.cslb
      }, 'Client data retrieved');

      return {
        type: 'conversation_initiation_client_data',
        dynamic_variables: {
          memorycaller_status,
        },
      };

    } catch (error) {
      this.logger.error({ requestId, error }, 'Failed to get client data');
      
      if (error instanceof Error && error.message.includes('Firestore')) {
        throw createFirestoreError('Failed to get client data', error.message, requestId);
      }
      
      throw createServerError('Failed to get client data', error instanceof Error ? error.message : 'Unknown error', requestId);
    }
  }

  async processIntake(request: IntakeForm, requestId: string): Promise<IntakeAck> {
    try {
      const config = this.config.getConfig();
      const phone = request.phone;

      this.logger.info({ requestId, phone }, 'Processing intake');

      // Check if document already exists
      const docRef = this.db.collection(config.pendingContactsCollection).doc(phone);
      const existingDoc = await docRef.get();
      const isUpdate = existingDoc.exists;

      // Prepare payload
      const payload = {
        // ElevenLabs Primary Fields (camelCase)
        phone: phone,
        company: request.company,
        name: request.name,
        email: request.email,
        location: request.location,
        constructionType: request.constructionType,
        jobTitle: request.jobTitle,
        companySize: request.companySize,
        painPoints: request.painPoints,
        currentTools: request.currentTools,
        featureInterest: request.featureInterest,
        participateFeedback: request.participateFeedback,
        
        // System Fields (camelCase)
        contactMethod: request.contactMethod,
        isRepeat: request.isRepeat,
        lastContactDate: request.lastContactDate,
        createdDate: request.createdDate,
        callCount: request.callCount,
        licenseNumber: request.licenseNumber,
        businessType: request.businessType,
        languageUsed: request.languageUsed,
        
        // System fields
        status: 'pending',
        submittedBy: 'sms-intake',
        submittedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      };

      if (isUpdate) {
        // Update existing document, preserving createdDate and incrementing callCount
        const existingData = existingDoc.data();
        payload.createdDate = existingData?.createdDate || request.createdDate;
        payload.callCount = (existingData?.callCount || 0) + 1;
        payload.isRepeat = true;
        payload.lastContactDate = new Date().toISOString();
      }

      // Write to Firestore
      await docRef.set(payload);

      this.logger.info({ 
        requestId, 
        phone, 
        isUpdate, 
        callCount: payload.callCount 
      }, 'Intake processed successfully');

      return {
        ok: true,
        id: phone,
        isUpdate,
        callCount: payload.callCount,
      };

    } catch (error) {
      this.logger.error({ requestId, error }, 'Failed to process intake');
      
      if (error instanceof Error && error.message.includes('Firestore')) {
        throw createFirestoreError('Failed to process intake', error.message, requestId);
      }
      
      throw createServerError('Failed to process intake', error instanceof Error ? error.message : 'Unknown error', requestId);
    }
  }
}
