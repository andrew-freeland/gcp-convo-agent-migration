import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pino from 'pino';
import pinoHttp from 'pino-http';
import { v4 as uuidv4 } from 'uuid';

import { PostCallService } from './services/post-call.service';
import { AuthService } from './services/auth.service';
import { ConfigService } from './services/config.service';
import { 
  validatePostCallEvent,
  createValidationErrorResponse,
  createAuthErrorResponse,
  createServerErrorResponse,
  createNotFoundErrorResponse,
} from '@gcp-convo-agent/contracts';

// ============================================================================
// CONFIGURATION
// ============================================================================

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  formatters: {
    level: (label) => ({ level: label }),
  },
});

const app = express();
const port = process.env.PORT || 8080;

// ============================================================================
// MIDDLEWARE
// ============================================================================

// Security middleware
app.use(helmet());
app.use(cors());

// Request logging
app.use(pinoHttp({
  logger,
  genReqId: () => uuidv4(),
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ============================================================================
// SERVICES
// ============================================================================

const configService = new ConfigService();
const authService = new AuthService(configService);
const postCallService = new PostCallService(configService);

// ============================================================================
// HEALTH CHECK ENDPOINTS
// ============================================================================

app.get('/healthz', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'post-call',
    version: '1.0.0',
  });
});

app.get('/readyz', async (req, res) => {
  try {
    // Check dependencies
    await postCallService.healthCheck();
    
    res.status(200).json({
      status: 'ready',
      timestamp: new Date().toISOString(),
      service: 'post-call',
      version: '1.0.0',
    });
  } catch (error) {
    logger.error({ error }, 'Readiness check failed');
    res.status(503).json({
      status: 'not ready',
      timestamp: new Date().toISOString(),
      service: 'post-call',
      version: '1.0.0',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

app.get('/version', (req, res) => {
  res.status(200).json({
    service: 'post-call',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// ============================================================================
// POST-CALL ENDPOINTS
// ============================================================================

app.post('/post-call/event', async (req, res) => {
  const requestId = req.id as string;
  
  try {
    // Validate request
    const validatedRequest = validatePostCallEvent(req.body);
    
    // Check authentication
    const authResult = await authService.authenticateRequest(req);
    if (!authResult.success) {
      logger.warn({ requestId, error: authResult.error }, 'Authentication failed');
      const errorResponse = createAuthErrorResponse(requestId);
      return res.status(errorResponse.statusCode).json(errorResponse.body);
    }
    
    // Process post-call event
    const result = await postCallService.processPostCallEvent(validatedRequest, requestId);
    
    logger.info({ 
      requestId, 
      callSid: validatedRequest.call_sid,
      status: validatedRequest.status
    }, 'Post-call event processed');
    
    res.status(200).json(result);
    
  } catch (error) {
    logger.error({ requestId, error }, 'Post-call event processing failed');
    
    if (error instanceof Error && error.name === 'ZodError') {
      const errorResponse = createValidationErrorResponse(
        'Invalid request payload',
        { validationErrors: error.message },
        requestId
      );
      return res.status(errorResponse.statusCode).json(errorResponse.body);
    }
    
    const errorResponse = createServerErrorResponse(
      'Internal server error',
      error instanceof Error ? error.message : 'Unknown error',
      requestId
    );
    res.status(errorResponse.statusCode).json(errorResponse.body);
  }
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

// 404 handler
app.use('*', (req, res) => {
  const requestId = req.id as string;
  logger.warn({ requestId, path: req.originalUrl }, 'Route not found');
  
  const errorResponse = createNotFoundErrorResponse('Route', requestId);
  res.status(errorResponse.statusCode).json(errorResponse.body);
});

// Global error handler
app.use((error: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  const requestId = req.id as string;
  logger.error({ requestId, error }, 'Unhandled error');
  
  const errorResponse = createServerErrorResponse(
    'Internal server error',
    error.message,
    requestId
  );
  res.status(errorResponse.statusCode).json(errorResponse.body);
});

// ============================================================================
// SERVER STARTUP
// ============================================================================

async function startServer() {
  try {
    // Initialize services
    await configService.initialize();
    await authService.initialize();
    await postCallService.initialize();
    
    // Start server
    app.listen(port, () => {
      logger.info({ port }, 'Post-Call Service started');
    });
  } catch (error) {
    logger.error({ error }, 'Failed to start server');
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Start the server
startServer().catch((error) => {
  logger.error({ error }, 'Failed to start server');
  process.exit(1);
});
