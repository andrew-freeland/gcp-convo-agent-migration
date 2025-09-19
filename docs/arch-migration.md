# GCP Conversational Agent Migration Architecture

**Date**: 2025-01-27  
**Status**: Migration Planning  
**Purpose**: Architecture documentation for migrating from ElevenLabs to GCP-native execution layer  

---

## 🎯 Migration Overview

This document outlines the migration from an ElevenLabs-based conversational agent system to a GCP-native execution layer while maintaining backward compatibility with existing ElevenLabs configurations.

### Core Principles
- **Configuration remains in ElevenLabs** (agent workflow, variables, tool definitions, routing)
- **Execution runs in GCP Cloud Run** (stateless HTTP handlers)
- **Data/state lives in GCP** (Firestore/Secret Manager; Pub/Sub optional)
- **Interfaces are backward-compatible** with ElevenLabs expectations (payload shapes, timing, status codes)

---

## 📊 Migration Map

| ElevenLabs Concept / Tool           | Purpose                       | GCP Service (new)           | HTTP Path                 | Method | Input Schema          | Output Schema          | Notes                              |
| ----------------------------------- | ----------------------------- | --------------------------- | ------------------------- | ------ | --------------------- | ---------------------- | ---------------------------------- |
| Caller Directory Lookup             | Determine registration status | `services/caller-registry`  | `/caller-registry/lookup` | POST   | `CallerLookupRequest` | `CallerLookupResponse` | Must return flat JSON, low latency |
| Conversation Initiation Client Data | Hydrate agent at call start   | `services/client-data`      | `/client-data/init`       | POST   | `ClientInitRequest`   | `ClientInitResponse`   | Read Firestore; no side effects    |
| Compliance Check (future)           | BPC/CSLB checks               | `services/compliance-check` | `/compliance/check`       | POST   | `ComplianceRequest`   | `ComplianceResponse`   | Stub now, real later               |
| Post-Call Webhook (temporary)       | Capture transcript/event      | `services/post-call`        | `/post-call/event`        | POST   | `PostCallEvent`       | `{ ok: true }`         | Feature-flagged; plan to retire    |
| Intake (via web form)               | Early-access lead intake      | (reuse `client-data`)       | `/client-data/intake`     | POST   | `IntakeForm`          | `IntakeAck`            | Validates + writes Firestore       |

---

## 🏗️ Architecture Components

### 1. Service Layer (Cloud Run)
```
services/
├── caller-registry/     # Contact lookup and registration status
├── client-data/         # Conversation initiation data hydration
├── compliance-check/    # BPC/CSLB compliance validation (future)
└── post-call/          # Post-call event capture (temporary)
```

### 2. Shared Packages
```
packages/
├── contracts/          # Zod schemas for all payloads
├── adapters/           # ElevenLabs ↔ GCP translation
└── security/           # Auth, validation, Secret Manager
```

### 3. Data Layer
```
datastore/
├── firestore/          # Contact data, pending contacts
├── secret-manager/     # API keys, tokens, config
└── pubsub/            # Event streaming (optional)
```

---

## 🔄 Data Flow Architecture

### Current ElevenLabs Flow
```mermaid
sequenceDiagram
    participant T as Twilio
    participant E as ElevenLabs
    participant W as Webhook
    participant F as Firestore
    
    T->>E: Incoming Call
    E->>W: Fetch Client Data
    W->>F: Query Contact
    F-->>W: Contact Data
    W-->>E: Dynamic Variables
    E->>E: Start Conversation
    E->>W: Tool Calls
    W->>F: Read/Write Data
    F-->>W: Response
    W-->>E: Tool Response
```

### New GCP Flow
```mermaid
sequenceDiagram
    participant T as Twilio
    participant E as ElevenLabs
    participant CR as Cloud Run
    participant F as Firestore
    participant SM as Secret Manager
    
    T->>E: Incoming Call
    E->>CR: POST /client-data/init
    CR->>SM: Get Auth Token
    SM-->>CR: Token
    CR->>F: Query Contact
    F-->>CR: Contact Data
    CR-->>E: Dynamic Variables
    E->>E: Start Conversation
    E->>CR: Tool Calls
    CR->>F: Read/Write Data
    F-->>CR: Response
    CR-->>E: Tool Response
```

---

## 📋 Service Specifications

### 1. Caller Registry Service
**Purpose**: Determine if a caller is registered and return their data

**Endpoint**: `POST /caller-registry/lookup`

**Input Schema**:
```typescript
interface CallerLookupRequest {
  system_caller_id: string;  // E.164 phone number
  agent_id?: string;         // ElevenLabs agent ID
  called_number?: string;    // Called number
  call_sid?: string;         // Twilio call SID
}
```

**Output Schema**:
```typescript
interface CallerLookupResponse {
  isRegistered: boolean;
  clientData?: {
    name: string;
    business: string;
    cslb: string;
    phone_e164: string;
    source: string;
    lastChannel: string;
    notes: string;
    tags: string[];
    createdAt: string;
    updatedAt: string;
  };
  reason?: string;
  error?: boolean;
}
```

### 2. Client Data Service
**Purpose**: Hydrate agent with caller context at conversation start

**Endpoint**: `POST /client-data/init`

**Input Schema**:
```typescript
interface ClientInitRequest {
  telephony?: { from: string };
  twilio?: { From: string };
  from?: string;
}
```

**Output Schema**:
```typescript
interface ClientInitResponse {
  type: "conversation_initiation_client_data";
  dynamic_variables: {
    memorycaller_status: {
      isRegistered: boolean;
      business: string;
      cslb: string;
      name: string;
      phone_e164: string;
      digits: string;
      lastChannel: string;
      source: string;
      notes: string;
      tags: string[];
      createdAt: string;
      updatedAt: string;
      error: boolean;
    };
  };
}
```

### 3. Post-Call Service (Temporary)
**Purpose**: Capture post-call events and transcripts

**Endpoint**: `POST /post-call/event`

**Input Schema**:
```typescript
interface PostCallEvent {
  call_sid: string;
  transcript?: string;
  duration?: number;
  status: string;
  metadata?: Record<string, any>;
}
```

**Output Schema**:
```typescript
interface PostCallResponse {
  ok: boolean;
  id?: string;
  error?: string;
}
```

---

## 🔐 Security & Authentication

### Authentication Flow
1. **ElevenLabs → GCP**: Bearer token authentication
2. **Token Management**: Stored in Secret Manager
3. **Token Rotation**: Support for multiple token versions
4. **Request Validation**: All requests validated against schemas

### Secret Manager Integration
```typescript
// Environment variables from Secret Manager
const secrets = {
  READ_SECRET: "elevenlabs-read-token",
  INTAKE_SECRET: "elevenlabs-intake-token", 
  CALLER_REGISTRY_TOKEN: "elevenlabs-registry-token",
  CONTACTS_COLLECTION: "contacts",
  PENDING_CONTACTS_COLLECTION: "pending_contacts"
};
```

---

## 📊 Data Models

### Firestore Collections

#### `contacts` Collection
```typescript
interface ContactDocument {
  name: string;
  business: string;
  cslb: string;
  phone_e164: string;
  source: string;
  lastChannel: string;
  notes: string;
  tags: string[];
  isRegistered: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

#### `pending_contacts` Collection
```typescript
interface PendingContactDocument {
  phone: string;                    // E.164 format
  company: string;
  name: string;
  email: string;
  location: string;
  constructionType: string;
  jobTitle: string;
  companySize: string;
  painPoints: string;
  currentTools: string;
  featureInterest: string[];
  participateFeedback: boolean;
  contactMethod: "text" | "phone" | "email";
  isRepeat: boolean;
  lastContactDate: string;
  createdDate: string;
  callCount: number;
  licenseNumber: string;
  businessType: "LLC" | "INC." | "Sole Proprietorship";
  languageUsed: string;
  status: "pending";
  submittedBy: string;
  submittedAt: Timestamp;
  updatedAt: Timestamp;
}
```

---

## 🚀 Deployment Architecture

### Cloud Run Services
```yaml
# Example service configuration
apiVersion: serving.knative.dev/v1
kind: Service
metadata:
  name: caller-registry
spec:
  template:
    metadata:
      annotations:
        autoscaling.knative.dev/minScale: "1"
        autoscaling.knative.dev/maxScale: "10"
    spec:
      containerConcurrency: 100
      containers:
      - image: gcr.io/PROJECT_ID/caller-registry:latest
        ports:
        - containerPort: 8080
        env:
        - name: PROJECT_ID
          value: "your-project-id"
        - name: CONTACTS_COLLECTION
          value: "contacts"
```

### IAM Roles
```yaml
# Service Account Permissions
roles:
  - roles/firestore.user
  - roles/secretmanager.secretAccessor
  - roles/logging.logWriter
  - roles/monitoring.metricWriter
```

---

## 🔄 Migration Phases

### Phase 1: Foundation (Week 1)
- [ ] Create service skeletons
- [ ] Implement contracts and types
- [ ] Set up basic authentication
- [ ] Create caller registry service

### Phase 2: Core Services (Week 2)
- [ ] Implement client data service
- [ ] Add Firestore integration
- [ ] Implement Secret Manager
- [ ] Add structured logging

### Phase 3: Testing & Validation (Week 3)
- [ ] Unit tests for all services
- [ ] Contract tests against ElevenLabs schemas
- [ ] Smoke tests for deployed services
- [ ] Performance testing

### Phase 4: Deployment & Monitoring (Week 4)
- [ ] Deploy to Cloud Run
- [ ] Set up monitoring and alerts
- [ ] Create rollback procedures
- [ ] Document operational procedures

---

## 🛡️ Error Handling & Resilience

### Error Response Format
```typescript
interface AppError {
  code: string;
  message: string;
  cause?: string;
  details?: Record<string, any>;
}
```

### Retry Strategy
- **Exponential backoff** for transient failures
- **Circuit breaker** for downstream service failures
- **Timeout handling** for all external calls
- **Graceful degradation** for non-critical features

### Monitoring & Alerting
- **Structured logging** with correlation IDs
- **Metrics** for request latency, error rates, throughput
- **Health checks** for service dependencies
- **Alerting** for error rate thresholds

---

## 📈 Performance Requirements

### Latency Targets
- **Caller Registry**: < 200ms p95
- **Client Data**: < 300ms p95
- **Post-Call**: < 500ms p95

### Throughput Targets
- **Concurrent requests**: 100 per service
- **Peak load**: 1000 requests/minute
- **Availability**: 99.9% uptime

### Scaling Strategy
- **Auto-scaling**: 1-10 instances per service
- **Cold start**: < 2 seconds
- **Memory**: 512MB per instance
- **CPU**: 1 vCPU per instance

---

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

### Rollback Validation
- [ ] All endpoints return expected responses
- [ ] Error rates return to baseline
- [ ] Latency returns to target levels
- [ ] No data corruption or loss

---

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

---

**Note**: This architecture maintains backward compatibility with ElevenLabs while providing a scalable, maintainable GCP-native execution layer. All business logic and conversation flows remain in ElevenLabs; only the data access and tool execution moves to GCP.
