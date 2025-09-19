import { Firestore } from '@google-cloud/firestore';
import pino from 'pino';
import { ConfigService } from './config.service';
import { 
  CallerLookupRequest, 
  CallerLookupResponse,
  createNotFoundError,
  createServerError,
  createFirestoreError
} from '@gcp-convo-agent/contracts';

export class CallerRegistryService {
  private db: Firestore;
  private config: ConfigService;
  private logger: pino.Logger;

  constructor(config: ConfigService) {
    this.config = config;
    this.db = new Firestore();
    this.logger = pino({ name: 'CallerRegistryService' });
  }

  async initialize(): Promise<void> {
    try {
      this.logger.info('Initializing caller registry service');
      
      // Test Firestore connection
      await this.healthCheck();
      
      this.logger.info('Caller registry service initialized successfully');
    } catch (error) {
      this.logger.error({ error }, 'Failed to initialize caller registry service');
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

  async lookupCaller(request: CallerLookupRequest, requestId: string): Promise<CallerLookupResponse> {
    try {
      const config = this.config.getConfig();
      const phone = request.system_caller_id;

      this.logger.info({ requestId, phone }, 'Looking up caller');

      // Look up contact in Firestore
      const contactDoc = await this.db
        .collection(config.contactsCollection)
        .doc(phone)
        .get();

      if (!contactDoc.exists) {
        this.logger.info({ requestId, phone }, 'Caller not found in registry');
        return {
          isRegistered: false,
          reason: 'Caller not found in registry',
        };
      }

      const contactData = contactDoc.data();
      if (!contactData) {
        this.logger.warn({ requestId, phone }, 'Contact document exists but has no data');
        return {
          isRegistered: false,
          reason: 'Contact data is empty',
        };
      }

      // Convert Firestore Timestamp to ISO string
      const timestampToString = (timestamp: any): string => {
        if (timestamp && typeof timestamp.toDate === 'function') {
          return timestamp.toDate().toISOString();
        }
        return timestamp || '';
      };

      const clientData = {
        name: contactData.name || '',
        business: contactData.business || '',
        cslb: contactData.cslb || '',
        phone_e164: contactData.phone_e164 || phone,
        source: contactData.source || '',
        lastChannel: contactData.lastChannel || '',
        notes: contactData.notes || '',
        tags: Array.isArray(contactData.tags) ? contactData.tags : [],
        createdAt: timestampToString(contactData.createdAt),
        updatedAt: timestampToString(contactData.updatedAt),
      };

      this.logger.info({ 
        requestId, 
        phone, 
        isRegistered: true,
        hasBusiness: !!clientData.business,
        hasLicense: !!clientData.cslb
      }, 'Caller found in registry');

      return {
        isRegistered: true,
        clientData,
      };

    } catch (error) {
      this.logger.error({ requestId, error }, 'Failed to lookup caller');
      
      if (error instanceof Error && error.message.includes('Firestore')) {
        throw createFirestoreError('Failed to lookup caller', error.message, requestId);
      }
      
      throw createServerError('Failed to lookup caller', error instanceof Error ? error.message : 'Unknown error', requestId);
    }
  }
}
