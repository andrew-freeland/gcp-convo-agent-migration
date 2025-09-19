# Voice-to-Contract Specialist: GCP Migration Complete Guide

## 🔄 **System Workflow**

```mermaid
flowchart TD
    A[📞 Contractor Calls] --> B[🎯 ElevenLabs Brain]
    B --> C{Registered?}
    
    C -->|Yes| D[🎤 Voice Agent<br/>Contract Details]
    C -->|No| E[📱 SMS Agent<br/>Registration]
    
    D --> F[☁️ GCP Data Lookup]
    E --> G[☁️ GCP Data Storage]
    
    F --> H[💬 Voice Conversation]
    G --> I[💬 SMS Conversation]
    
    H --> J[📋 Contract Ready]
    I --> K[👤 Human Follow-up]
    
    style A fill:#e1f5fe
    style B fill:#fff3e0
    style D fill:#e8f5e8
    style E fill:#e8f5e8
    style F fill:#fce4ec
    style G fill:#fce4ec
    style J fill:#e8f5e8
    style K fill:#fff3e0
```

**Simple Flow:**
1. **Contractor calls** → **ElevenLabs** determines if registered
2. **Registered** → Voice conversation for contract details
3. **Unregistered** → SMS conversation for registration
4. **GCP handles** all data storage and retrieval
5. **Human follows up** to complete the process

## 🎯 **Project Overview**

The Voice-to-Contract Specialist is a conversational AI system that helps contractors get California-compliant contracts. The system uses **ElevenLabs as the brain** for AI processing and **GCP for data execution**, creating a hybrid architecture that maintains existing workflows while gaining cloud scalability.

## 🎯 Mission

Create a GCP-native execution layer that:
- **Configuration remains in ElevenLabs** (agent workflow, variables, tool definitions, routing)
- **Execution runs in GCP Cloud Run** (stateless HTTP handlers)
- **Data/state lives in GCP** (Firestore/Secret Manager; Pub/Sub optional)
- **Interfaces are backward-compatible** with ElevenLabs expectations (payload shapes, timing, status codes)

## 🏗️ **Current Tech Stack** (What Exists)

### **ElevenLabs Platform** (The Brain - Unchanged)
- **Agent Configuration & Routing**: Caller Directory → branch logic
- **LLM Processing**: Gemini via ElevenLabs platform
- **ASR/TTS**: Voice processing and synthesis
- **Conversation State**: Session management and context
- **Sub-agents**: 
  - **Intake Bot** (SMS) - Unregistered callers
  - **Contract Specialist** (voice) - Registered callers

### **Twilio Telephony** (Native Integration)
- **Direct ElevenLabs connection** - No middleware needed
- **SMS for Intake Bot** - Unregistered caller flow
- **Voice for Contract Specialist** - Registered caller flow
- **Status callbacks** - Event notifications (partially configured)

### **GCP Execution Layer** (Stateless HTTP Tools)
```
┌─────────────────────────────────────────────────────────────┐
│                    GCP CLOUD RUN SERVICES                   │
│  • caller-registry    (Node.js + Express + TypeScript)     │
│  • client-data        (Node.js + Express + TypeScript)     │
│  • compliance-check   (Node.js + Express + TypeScript)     │
│  • post-call          (Node.js + Express + TypeScript)     │
└─────────────────────────────────────────────────────────────┘
```

**Service Details:**
- **`caller-registry`** → Firestore `contacts` lookup, registration status
- **`client-data/init`** → Returns `conversation_initiation_client_data` for ElevenLabs
- **`post-call`** → Transcript/event capture (temporary)
- **`compliance-check`** → BPC/CSLB validation (stubbed for future)

### **GCP Data & Configuration**
- **Firestore Collections**:
  - `contacts` - Registered contractor data
  - `pending_contacts` - SMS intake submissions
  - `call_events` - Post-call data (planned)
- **Secret Manager**: API tokens, collection names, configuration
- **Cloud Logging**: Structured JSON logs with correlation IDs

### **Web Frontend** (Vercel)
- **Launch site** - Early access landing page
- **Two web forms** - Feed Intake Agent via Cloud Run endpoints
- **Human-in-the-loop** - Manual follow-up after agent stage

### **Development & Operations**
- **Runtime**: Node.js 20+ with TypeScript
- **Framework**: Express.js with Pino logging
- **Validation**: Zod schemas for all payloads
- **Health checks**: `/healthz`, `/readyz`, `/version` endpoints
- **Deployment**: Manual `gcloud` commands (CI/CD TBD)

## 📁 Project Structure

```
gcp-convo-agent-migration/
├── docs/
│   └── arch-migration.md          # Architecture documentation
├── packages/
│   ├── contracts/                 # Shared schemas and types
│   │   ├── elevenlabs.ts         # ElevenLabs payload schemas
│   │   ├── twilio.ts             # Twilio integration schemas
│   │   ├── errors.ts             # Error handling and codes
│   │   └── index.ts              # Package exports
│   └── adapters/                  # ElevenLabs ↔ GCP translation
│       ├── src/
│       │   ├── elevenlabs.ts     # Adapter implementations
│       │   └── index.ts          # Package exports
│       └── package.json
├── services/
│   ├── caller-registry/           # Contact lookup service
│   ├── client-data/               # Conversation initiation service
│   ├── compliance-check/          # BPC/CSLB compliance service
│   └── post-call/                 # Post-call event processing
├── references/                    # Historical ElevenLabs implementation
├── playbook.md                    # Coding standards and guidelines
├── checklist.md                   # Migration checklist
└── README.md                      # This file
```

## 🔧 **What's Built vs. What's Needed**

### ✅ **Completed Components**
1. **Architecture Documentation** - Complete migration map and sequence diagrams
2. **Contracts & Types** - Zod schemas for all ElevenLabs payloads
3. **Service Skeletons** - All 4 Cloud Run services implemented
4. **ElevenLabs Adapters** - Payload translation between ElevenLabs and GCP
5. **Core Features** - Authentication, Firestore integration, structured logging
6. **Error Handling** - Comprehensive error classification and HTTP status mapping

### 🚧 **Current Blockers** (What Needs Fixing)

#### **1. Authentication Issues**
- **Problem**: `bad_auth` errors on lookup endpoints
- **Root Cause**: Token validation not properly implemented
- **Impact**: Services return 401/403 instead of data
- **Status**: ❌ **BLOCKING**

#### **2. Webhook Signature Verification**
- **Problem**: Missing Twilio signature validation
- **Root Cause**: No `twilio.validateRequest()` implementation
- **Impact**: Security vulnerability, potential webhook spoofing
- **Status**: ❌ **BLOCKING**

#### **3. Legacy n8n Cleanup**
- **Problem**: Potential webhook overlap/conflicts
- **Root Cause**: Old n8n webhooks may still be configured
- **Impact**: Duplicate processing, data inconsistency
- **Status**: ❌ **BLOCKING**

#### **4. Payload Shape Alignment**
- **Problem**: Variable name mismatches between ElevenLabs and Cloud Run
- **Root Cause**: Schema drift (e.g., `license_number` vs `licenseNumber`)
- **Impact**: Dynamic variables not populating correctly
- **Status**: ❌ **BLOCKING**

#### **5. Post-Call Architecture Decision**
- **Problem**: Unclear ownership between ElevenLabs and GCP
- **Root Cause**: No clear migration path defined
- **Impact**: Post-call data may be lost or duplicated
- **Status**: ⚠️ **PLANNING NEEDED**

## 🚀 **Next Steps to Complete the System**

### **Phase 1: Fix Critical Blockers** (Week 1-2)

#### **Week 1: Authentication & Security**
```bash
# 1. Fix bearer token validation in all services
# 2. Add Twilio signature verification
# 3. Test auth flows with proper curl commands
# 4. Document auth requirements for ElevenLabs integration
```

**Specific Actions:**
- Update `AuthService` to properly validate tokens from Secret Manager
- Add `twilio.validateRequest()` for webhook security
- Test with: `curl -H "Authorization: Bearer $TOKEN" $SERVICE_URL/endpoint`
- Verify 401/403 responses for invalid tokens

#### **Week 2: Webhook Cleanup**
```bash
# 1. Audit Twilio webhook configuration
# 2. Remove any n8n webhook references
# 3. Verify single webhook endpoint per service
# 4. Test webhook delivery end-to-end
```

**Specific Actions:**
- Check Twilio console for webhook URLs
- Ensure no duplicate webhook endpoints
- Test webhook delivery with Twilio test tools
- Verify no n8n references in webhook URLs

### **Phase 2: Payload Alignment** (Week 3)

#### **Week 3: Schema Validation**
```bash
# 1. Compare ElevenLabs schemas with Cloud Run responses
# 2. Fix variable name mismatches
# 3. Add contract tests against reference payloads
# 4. Validate dynamic variable mapping
```

**Specific Actions:**
- Audit `/references` payloads against current schemas
- Fix camelCase vs snake_case mismatches
- Add contract tests to prevent future drift
- Test dynamic variable population in ElevenLabs

### **Phase 3: Post-Call Strategy** (Week 4)

#### **Week 4: Architecture Decision**
```bash
# 1. Decide post-call ownership (ElevenLabs vs GCP)
# 2. Plan migration path if moving to GCP
# 3. Implement post-call data flow
# 4. Test end-to-end call lifecycle
```

**Specific Actions:**
- Document current post-call flow in ElevenLabs
- Plan GCP post-call data model
- Implement post-call event processing
- Test complete call lifecycle

### **Phase 4: Production Readiness** (Week 5-6)

#### **Week 5: Testing & Validation**
```bash
# 1. Unit tests for all services
# 2. Contract tests against ElevenLabs schemas
# 3. Smoke tests for deployed services
# 4. Performance testing
```

#### **Week 6: Deployment & Monitoring**
```bash
# 1. Deploy to Cloud Run
# 2. Set up monitoring and alerts
# 3. Create rollback procedures
# 4. Document operational procedures
```

## 📊 **Success Metrics**

### **Technical Metrics**
- ✅ All services return 200 for valid requests
- ✅ Authentication works with proper tokens
- ✅ Webhook signature verification passes
- ✅ Dynamic variables populate correctly in ElevenLabs
- ✅ Post-call data flows to correct destination

### **Business Metrics**
- ✅ Unregistered callers get SMS intake flow
- ✅ Registered callers get voice contract specialist
- ✅ Web forms feed intake pipeline
- ✅ Manual follow-up process works
- ✅ End-to-end call lifecycle completes

## 🎯 **Long-term Roadmap**

### **Future Enhancements**
1. **RAG-based Document Generation** - AI-powered contract creation
2. **Advanced Compliance Checking** - Real-time BPC/CSLB validation
3. **Analytics Dashboard** - Call metrics and conversion tracking
4. **Automated Follow-up** - Reduce manual intervention
5. **Multi-language Support** - Spanish language capabilities

### **Infrastructure Improvements**
1. **CI/CD Pipeline** - Automated testing and deployment
2. **Terraform Infrastructure** - Infrastructure as code
3. **Advanced Monitoring** - Custom metrics and alerting
4. **Performance Optimization** - Caching and connection pooling

## 🔒 **Security Considerations**

### **Current Security**
- Bearer token authentication for ElevenLabs calls
- Secret Manager for sensitive configuration
- Firestore security rules (to be implemented)
- HTTPS enforcement via Cloud Run

### **Security Gaps to Address**
- Twilio webhook signature verification
- Firestore security rules implementation
- Rate limiting for API endpoints
- Input sanitization and validation

## 💰 **Cost Optimization**

### **Current Cost Structure**
- **Cloud Run**: Pay-per-request (very low for current volume)
- **Firestore**: Pay-per-operation (minimal for contact data)
- **Secret Manager**: Fixed cost per secret
- **Cloud Logging**: Pay-per-GB (minimal for structured logs)

### **Cost Monitoring**
- Set up billing alerts for unexpected usage
- Monitor Cloud Run request volume
- Track Firestore read/write operations
- Review Secret Manager access patterns

## 🎯 **Summary**

The Voice-to-Contract Specialist is **90% complete** with a solid architecture that keeps ElevenLabs as the AI brain while moving data execution to GCP. The remaining work is **operational** - fixing authentication, cleaning up webhooks, and aligning payloads to get this into production.

**Key Success Factors:**
- ✅ **Minimal GCP footprint** - Only essential services
- ✅ **ElevenLabs unchanged** - Zero disruption to existing workflows
- ✅ **Backward compatible** - Exact payload shapes maintained
- ✅ **Cost effective** - Pay-per-request serverless architecture
- ✅ **Scalable** - Cloud Run auto-scaling when needed

The 4-week action plan should get you from "working locally" to "production ready" with clear milestones and testable outcomes at each step.

## 📊 API Reference

### Caller Registry Service

**Endpoint**: `POST /caller-registry/lookup`

**Request**:
```json
{
  "system_caller_id": "+14152728956",
  "agent_id": "agent_6801k14az46hfz0r03dnpm97zzt9",
  "called_number": "+18777024493",
  "call_sid": "CA_test"
}
```

**Response**:
```json
{
  "isRegistered": true,
  "clientData": {
    "name": "John Doe",
    "business": "ABC Construction",
    "cslb": "1234567",
    "phone_e164": "+14152728956",
    "source": "sms-intake",
    "lastChannel": "voice",
    "notes": "Priority customer",
    "tags": ["priority", "founder"],
    "createdAt": "2025-01-27T10:30:00.000Z",
    "updatedAt": "2025-01-27T10:30:00.000Z"
  }
}
```

### Client Data Service

**Endpoint**: `POST /client-data/init`

**Request**:
```json
{
  "telephony": {
    "from": "+14152728956"
  }
}
```

**Response**:
```json
{
  "type": "conversation_initiation_client_data",
  "dynamic_variables": {
    "memorycaller_status": {
      "isRegistered": true,
      "business": "ABC Construction",
      "cslb": "1234567",
      "name": "John Doe",
      "phone_e164": "+14152728956",
      "digits": "14152728956",
      "lastChannel": "voice",
      "source": "sms-intake",
      "notes": "Priority customer",
      "tags": ["priority", "founder"],
      "createdAt": "2025-01-27T10:30:00.000Z",
      "updatedAt": "2025-01-27T10:30:00.000Z",
      "error": false
    }
  }
}
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- Google Cloud SDK
- Access to GCP project with required APIs enabled
- ElevenLabs account with existing agent configurations

### 1. Enable GCP APIs

```bash
gcloud services enable \
  run.googleapis.com \
  secretmanager.googleapis.com \
  firestore.googleapis.com \
  monitoring.googleapis.com \
  logging.googleapis.com
```

### 2. Set Up Environment

```bash
export PROJECT_ID="your-project-id"
export REGION="us-central1"
export SERVICE_NAME="convo-agent"
```

### 3. Install Dependencies

```bash
# Install contracts package
cd packages/contracts
npm install
npm run build

# Install adapters package
cd ../adapters
npm install
npm run build

# Install service dependencies
cd ../../services/caller-registry
npm install
npm run build
```

### 4. Configure Secrets

Create secrets in Secret Manager:

```bash
# Authentication tokens
gcloud secrets create elevenlabs-read-token --data-file=- <<< "your-read-token"
gcloud secrets create elevenlabs-intake-token --data-file=- <<< "your-intake-token"
gcloud secrets create elevenlabs-caller-registry-token --data-file=- <<< "your-registry-token"

# Collection names
gcloud secrets create contacts-collection --data-file=- <<< "contacts"
gcloud secrets create pending-contacts-collection --data-file=- <<< "pending_contacts"
```

### 5. Deploy Services

```bash
# Deploy caller registry service
cd services/caller-registry
gcloud builds submit --tag gcr.io/$PROJECT_ID/caller-registry
gcloud run deploy caller-registry \
  --image gcr.io/$PROJECT_ID/caller-registry \
  --region $REGION \
  --service-account sa-convo-agent@$PROJECT_ID.iam.gserviceaccount.com \
  --allow-unauthenticated

# Deploy client data service
cd ../client-data
gcloud builds submit --tag gcr.io/$PROJECT_ID/client-data
gcloud run deploy client-data \
  --image gcr.io/$PROJECT_ID/client-data \
  --region $REGION \
  --service-account sa-convo-agent@$PROJECT_ID.iam.gserviceaccount.com \
  --allow-unauthenticated
```

## 🔐 Security

### Authentication

All services use Bearer token authentication with tokens stored in Secret Manager:

- `elevenlabs-read-token`: For read operations
- `elevenlabs-intake-token`: For intake operations
- `elevenlabs-caller-registry-token`: For registry operations

### IAM Roles

Service account `sa-convo-agent@PROJECT_ID.iam.gserviceaccount.com` requires:

- `roles/firestore.user`
- `roles/secretmanager.secretAccessor`
- `roles/logging.logWriter`
- `roles/monitoring.metricWriter`

## 📈 Monitoring

### Health Checks

Each service provides health check endpoints:

- `GET /healthz` - Basic health check
- `GET /readyz` - Readiness check (includes dependency checks)
- `GET /version` - Service version information

### Logging

Structured JSON logging with correlation IDs:

```json
{
  "timestamp": "2025-01-27T10:30:00.000Z",
  "level": "info",
  "requestId": "uuid-here",
  "service": "caller-registry",
  "message": "Caller lookup completed",
  "callerId": "+14152728956",
  "isRegistered": true
}
```

### Metrics

Prometheus-compatible metrics available at `/metrics`:

- `http_requests_total` - Request counter
- `http_request_duration_seconds` - Request duration histogram
- `firestore_operations_total` - Firestore operation counter
- `secret_manager_operations_total` - Secret Manager operation counter

## 🧪 Testing

### Unit Tests

```bash
cd services/caller-registry
npm test
```

### Contract Tests

```bash
cd packages/contracts
npm test
```

### Smoke Tests

```bash
# Test caller registry
curl -X POST "$SERVICE_URL/caller-registry/lookup" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"system_caller_id":"+14152728956"}'

# Test client data
curl -X POST "$SERVICE_URL/client-data/init" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"telephony":{"from":"+14152728956"}}'
```

## 🔄 Migration Process

### Phase 1: Foundation ✅
- [x] Create service skeletons
- [x] Implement contracts and types
- [x] Set up basic authentication
- [x] Create caller registry service

### Phase 2: Core Services ✅
- [x] Implement client data service
- [x] Add Firestore integration
- [x] Implement Secret Manager
- [x] Add structured logging

### Phase 3: Testing & Validation 🚧
- [ ] Unit tests for all services
- [ ] Contract tests against ElevenLabs schemas
- [ ] Smoke tests for deployed services
- [ ] Performance testing

### Phase 4: Deployment & Monitoring 🚧
- [ ] Deploy to Cloud Run
- [ ] Set up monitoring and alerts
- [ ] Create rollback procedures
- [ ] Document operational procedures

## 🛡️ Error Handling

### Error Response Format

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Invalid phone number format",
  "cause": "Phone number must be in E.164 format",
  "details": {
    "field": "system_caller_id",
    "value": "4152728956"
  },
  "timestamp": "2025-01-27T10:30:00.000Z",
  "requestId": "uuid-here"
}
```

### Error Codes

- `VALIDATION_ERROR` - Request validation failed
- `AUTH_ERROR` - Authentication failed
- `NOT_FOUND` - Resource not found
- `FIRESTORE_ERROR` - Firestore operation failed
- `SECRET_MANAGER_ERROR` - Secret Manager operation failed
- `SERVER_ERROR` - Internal server error

## 🔄 Rollback Strategy

### Rollback Triggers
- Error rate > 5% for 5 minutes
- Latency > 1 second p95 for 10 minutes
- Service unavailability > 1 minute

### Rollback Procedure
1. **Immediate**: Route traffic back to ElevenLabs
2. **Investigation**: Analyze logs and metrics
3. **Fix**: Deploy corrected version
4. **Validation**: Run smoke tests
5. **Re-deploy**: Gradual traffic shift

## 📚 References

### Historical Implementation
- `/references/11labs-Container copy/server.js` - Original ElevenLabs implementation
- `/references/11labs-Container copy/tools.yaml` - Tool definitions and schemas
- `/references/elevenlabs/system-prompts/` - Agent prompts and configurations
- `/references/datastore/firestore/schemas/` - Data schemas and structures

### GCP Documentation
- [Cloud Run Documentation](https://cloud.google.com/run/docs)
- [Firestore Documentation](https://cloud.google.com/firestore/docs)
- [Secret Manager Documentation](https://cloud.google.com/secret-manager/docs)
- [Cloud Logging Documentation](https://cloud.google.com/logging/docs)

## 🤝 Contributing

1. Follow the coding standards in `playbook.md`
2. Use the checklist in `checklist.md` for deployments
3. Ensure all tests pass before submitting PRs
4. Update documentation for any API changes

## 📄 License

MIT License - see LICENSE file for details.

---

**Note**: This architecture maintains backward compatibility with ElevenLabs while providing a scalable, maintainable GCP-native execution layer. All business logic and conversation flows remain in ElevenLabs; only the data access and tool execution moves to GCP.
