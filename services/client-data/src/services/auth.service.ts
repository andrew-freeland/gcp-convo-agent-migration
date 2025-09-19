import { Request } from 'express';
import pino from 'pino';
import { ConfigService } from './config.service';

export interface AuthResult {
  success: boolean;
  error?: string;
}

export class AuthService {
  private config: ConfigService;
  private logger: pino.Logger;

  constructor(config: ConfigService) {
    this.config = config;
    this.logger = pino({ name: 'AuthService' });
  }

  async initialize(): Promise<void> {
    this.logger.info('Initializing authentication service');
    // No async initialization needed for auth service
  }

  async authenticateRequest(req: Request): Promise<AuthResult> {
    try {
      const config = this.config.getConfig();
      
      // Extract token from various possible locations
      const token = this.extractToken(req);
      if (!token) {
        return {
          success: false,
          error: 'No authentication token provided',
        };
      }

      // Check against configured tokens
      const validTokens = [
        config.readSecret,
        config.intakeSecret,
        config.callerRegistryToken,
      ].filter(Boolean);

      if (!validTokens.includes(token)) {
        return {
          success: false,
          error: 'Invalid authentication token',
        };
      }

      return { success: true };
    } catch (error) {
      this.logger.error({ error }, 'Authentication error');
      return {
        success: false,
        error: 'Authentication service error',
      };
    }
  }

  private extractToken(req: Request): string | null {
    // Try Authorization header with Bearer token
    const authHeader = req.get('Authorization');
    if (authHeader?.startsWith('Bearer ')) {
      return authHeader.slice(7);
    }

    // Try Authorization header without Bearer prefix
    if (authHeader) {
      return authHeader;
    }

    // Try X-Auth-Token header
    const xAuthToken = req.get('X-Auth-Token');
    if (xAuthToken) {
      return xAuthToken;
    }

    return null;
  }
}
