import { SecretManagerServiceClient } from '@google-cloud/secret-manager';
import pino from 'pino';

export interface ServiceConfig {
  projectId: string;
  region: string;
  serviceName: string;
  contactsCollection: string;
  pendingContactsCollection: string;
  readSecret: string;
  intakeSecret: string;
  callerRegistryToken: string;
  logLevel: string;
}

export class ConfigService {
  private client: SecretManagerServiceClient;
  private config: ServiceConfig | null = null;
  private logger: pino.Logger;

  constructor() {
    this.client = new SecretManagerServiceClient();
    this.logger = pino({ name: 'ConfigService' });
  }

  async initialize(): Promise<void> {
    try {
      this.logger.info('Initializing configuration service');
      
      // Load configuration from environment and Secret Manager
      this.config = await this.loadConfiguration();
      
      this.logger.info('Configuration service initialized successfully');
    } catch (error) {
      this.logger.error({ error }, 'Failed to initialize configuration service');
      throw error;
    }
  }

  getConfig(): ServiceConfig {
    if (!this.config) {
      throw new Error('Configuration service not initialized');
    }
    return this.config;
  }

  private async loadConfiguration(): Promise<ServiceConfig> {
    const projectId = process.env.PROJECT_ID;
    if (!projectId) {
      throw new Error('PROJECT_ID environment variable is required');
    }

    const region = process.env.REGION || 'us-central1';
    const serviceName = process.env.SERVICE_NAME || 'caller-registry';
    const logLevel = process.env.LOG_LEVEL || 'info';

    // Load secrets from Secret Manager
    const [
      contactsCollection,
      pendingContactsCollection,
      readSecret,
      intakeSecret,
      callerRegistryToken,
    ] = await Promise.all([
      this.getSecret('contacts-collection', 'contacts'),
      this.getSecret('pending-contacts-collection', 'pending_contacts'),
      this.getSecret('elevenlabs-read-token'),
      this.getSecret('elevenlabs-intake-token'),
      this.getSecret('elevenlabs-caller-registry-token'),
    ]);

    return {
      projectId,
      region,
      serviceName,
      contactsCollection,
      pendingContactsCollection,
      readSecret,
      intakeSecret,
      callerRegistryToken,
      logLevel,
    };
  }

  private async getSecret(secretName: string, defaultValue?: string): Promise<string> {
    try {
      const projectId = process.env.PROJECT_ID;
      if (!projectId) {
        throw new Error('PROJECT_ID environment variable is required');
      }

      const [version] = await this.client.accessSecretVersion({
        name: `projects/${projectId}/secrets/${secretName}/versions/latest`,
      });

      const secretValue = version.payload?.data?.toString();
      if (!secretValue) {
        throw new Error(`Secret ${secretName} is empty`);
      }

      this.logger.debug({ secretName }, 'Successfully loaded secret from Secret Manager');
      return secretValue;
    } catch (error) {
      this.logger.warn({ secretName, error }, 'Failed to load secret from Secret Manager');
      
      if (defaultValue) {
        this.logger.info({ secretName, defaultValue }, 'Using default value for secret');
        return defaultValue;
      }
      
      throw new Error(`Failed to load required secret: ${secretName}`);
    }
  }
}
