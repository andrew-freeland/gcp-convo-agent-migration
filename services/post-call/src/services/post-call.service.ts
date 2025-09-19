import { Firestore, FieldValue } from '@google-cloud/firestore';
import pino from 'pino';
import { ConfigService } from './config.service';
import { 
  PostCallEvent, 
  PostCallResponse,
  createServerError,
  createFirestoreError
} from '@gcp-convo-agent/contracts';

export class PostCallService {
  private db: Firestore;
  private config: ConfigService;
  private logger: pino.Logger;

  constructor(config: ConfigService) {
    this.config = config;
    this.db = new Firestore();
    this.logger = pino({ name: 'PostCallService' });
  }

  async initialize(): Promise<void> {
    try {
      this.logger.info('Initializing post-call service');
      
      // Test Firestore connection
      await this.healthCheck();
      
      this.logger.info('Post-call service initialized successfully');
    } catch (error) {
      this.logger.error({ error }, 'Failed to initialize post-call service');
      throw error;
    }
  }

  async healthCheck(): Promise<void> {
    try {
      const config = this.config.getConfig();
      
      // Test Firestore connection by attempting to read from the call events collection
      const testQuery = this.db.collection('call_events').limit(1);
      await testQuery.get();
      
      this.logger.debug('Firestore health check passed');
    } catch (error) {
      this.logger.error({ error }, 'Firestore health check failed');
      throw createFirestoreError('Health check failed', error instanceof Error ? error.message : 'Unknown error');
    }
  }

  async processPostCallEvent(event: PostCallEvent, requestId: string): Promise<PostCallResponse> {
    try {
      this.logger.info({ 
        requestId, 
        callSid: event.call_sid,
        status: event.status 
      }, 'Processing post-call event');

      // Store call event in Firestore
      const eventId = await this.storeCallEvent(event, requestId);

      // Process transcript if available
      if (event.transcript) {
        await this.processTranscript(event, requestId);
      }

      // Update contact records if needed
      await this.updateContactRecords(event, requestId);

      this.logger.info({ 
        requestId, 
        callSid: event.call_sid,
        eventId 
      }, 'Post-call event processed successfully');

      return {
        ok: true,
        id: eventId,
      };

    } catch (error) {
      this.logger.error({ requestId, error }, 'Failed to process post-call event');
      
      if (error instanceof Error && error.message.includes('Firestore')) {
        throw createFirestoreError('Failed to process post-call event', error.message, requestId);
      }
      
      throw createServerError(
        'Failed to process post-call event', 
        error instanceof Error ? error.message : 'Unknown error', 
        requestId
      );
    }
  }

  private async storeCallEvent(event: PostCallEvent, requestId: string): Promise<string> {
    try {
      const config = this.config.getConfig();
      
      // Create call event document
      const callEventData = {
        call_sid: event.call_sid,
        status: event.status,
        duration: event.duration,
        transcript: event.transcript,
        metadata: event.metadata,
        processed_at: FieldValue.serverTimestamp(),
        request_id: requestId,
      };

      // Store in call_events collection
      const docRef = await this.db.collection('call_events').add(callEventData);
      
      this.logger.debug({ 
        requestId, 
        callSid: event.call_sid,
        eventId: docRef.id 
      }, 'Call event stored');

      return docRef.id;
    } catch (error) {
      this.logger.error({ requestId, error }, 'Failed to store call event');
      throw error;
    }
  }

  private async processTranscript(event: PostCallEvent, requestId: string): Promise<void> {
    try {
      if (!event.transcript) {
        return;
      }

      // TODO: Implement transcript processing logic
      // This could include:
      // 1. Sentiment analysis
      // 2. Key phrase extraction
      // 3. Intent classification
      // 4. Summary generation
      
      this.logger.info({ 
        requestId, 
        callSid: event.call_sid,
        transcriptLength: event.transcript.length 
      }, 'Transcript processing completed');

    } catch (error) {
      this.logger.error({ requestId, error }, 'Failed to process transcript');
      // Don't throw - transcript processing is not critical
    }
  }

  private async updateContactRecords(event: PostCallEvent, requestId: string): Promise<void> {
    try {
      const config = this.config.getConfig();
      
      // Extract phone number from metadata
      const phone = event.metadata?.from;
      if (!phone) {
        this.logger.warn({ requestId }, 'No phone number in call metadata');
        return;
      }

      // Update contact record with call information
      const contactRef = this.db.collection(config.contactsCollection).doc(phone);
      const contactDoc = await contactRef.get();

      if (contactDoc.exists) {
        const updateData = {
          lastChannel: 'voice',
          lastCallDate: FieldValue.serverTimestamp(),
          callCount: FieldValue.increment(1),
          updatedAt: FieldValue.serverTimestamp(),
        };

        await contactRef.update(updateData);
        
        this.logger.info({ 
          requestId, 
          phone,
          callSid: event.call_sid 
        }, 'Contact record updated');
      } else {
        this.logger.info({ 
          requestId, 
          phone 
        }, 'Contact not found, skipping update');
      }

    } catch (error) {
      this.logger.error({ requestId, error }, 'Failed to update contact records');
      // Don't throw - contact updates are not critical
    }
  }
}
