# GCP Cloud Run Service Configuration: caller-registry

**Source**: GCP Cloud Run Console (YAML Export)  
**Date**: 2025-01-27  
**Status**: [HISTORICAL] - For migration reference only  
**Service Name**: `caller-registry`  
**Project ID**: `1085614446627`  
**Purpose**: Cloud Run service for managing caller registry (pending contacts)  

---

## ⚙️ Service Metadata

- **Name**: `caller-registry`
- **Namespace (Project ID)**: `1085614446627`
- **SelfLink**: `/apis/serving.knative.dev/v1/namespaces/1085614446627/services/caller-registry`
- **UID**: `a6248406-348d-441f-9316-bb3b7504c22a`
- **Creation Timestamp**: `2025-09-08T22:45:57.884989Z`
- **Location**: `us-central1`
- **Creator/Last Modifier**: `andrewcunn23@gmail.com`
- **Ingress**: `all` (allows traffic from anywhere)
- **Invoker IAM Disabled**: `true` (implies public access, but authentication is handled by the application itself, e.g., bearer token)
- **URLs**:
    - `https://caller-registry-1085614446627.us-central1.run.app`
    - `https://caller-registry-7mtjkmsi7q-uc.a.run.app`

---

## 🚀 Service Template Specification

### Container Settings
- **Container Concurrency**: `80` (maximum concurrent requests per container instance)
- **Timeout Seconds**: `300` (maximum request processing time)
- **Service Account**: `1085614446627-compute@developer.gserviceaccount.com` (used for accessing other GCP services like Firestore)
- **Container Image**: `us-central1-docker.pkg.dev/contract-gen-prototype/cloud-run-source-deploy/caller-registry@sha256:33e208b070974c73ff00281a2c77bd6597dfb7b20d796945745442b79ba845ec`
- **Container Port**: `8080` (HTTP/1)
- **Environment Variables**:
    - `READ_SECRET`: `elevenlabs_read_token_2025` (likely for internal authentication/authorization)
    - `CALLER_INIT_TOKEN_V2`: `elevenlabs_client_data_token_2025` (likely for client data initiation webhook authentication)
    - `CONTACTS_COLLECTION`: `contacts` (Firestore collection name)
    - `PENDING_CONTACTS_COLLECTION`: `pending_contacts` (Firestore collection name)
- **Resources**:
    - **CPU**: `1000m` (1 vCPU)
    - **Memory**: `512Mi`
- **Startup Probe**:
    - **Timeout**: `240` seconds
    - **Period**: `240` seconds
    - **Failure Threshold**: `1`
    - **TCP Socket Port**: `8080`

### Autoscaling
- **Max Scale**: `20` (maximum number of container instances)
- **Min Scale**: `1` (minimum number of container instances)
- **Startup CPU Boost**: `true`

---

## 🚦 Traffic Management

- **Routing**: `100%` of traffic directed to the `latestRevision` (`caller-registry-00009-s7t`).

---

## ✅ Service Status

- **Ready**: `True`
- **ConfigurationsReady**: `True`
- **RoutesReady**: `True`
- **Latest Ready Revision**: `caller-registry-00009-s7t`
- **Latest Created Revision**: `caller-registry-00009-s7t`
- **Service URL**: `https://caller-registry-7mtjkmsi7q-uc.a.run.app`

---

## 🔗 Integration Points

### ElevenLabs Integration
- **Webhook Endpoint**: `https://caller-registry-1085614446627.us-central1.run.app/elevenlabs/client-data`
- **Authentication**: Bearer token (`CALLER_INIT_TOKEN_V2`)
- **Purpose**: Client data initiation webhook for caller context

### Firestore Integration
- **Collections**: `contacts` and `pending_contacts`
- **Service Account**: `1085614446627-compute@developer.gserviceaccount.com`
- **Access**: Read/write access to Firestore collections

### AppendCallerDirectory Tool
- **Endpoint**: `https://caller-registry-1085614446627.us-central1.run.app/pending-contacts/upsert`
- **Authentication**: Bearer token (`CALLER_INIT_TOKEN_V2`)
- **Purpose**: SMS intake data collection and storage

---

## 🛡️ Security & Authentication

### Environment Variables (Secrets)
- **READ_SECRET**: `elevenlabs_read_token_2025` (for read operations)
- **CALLER_INIT_TOKEN_V2**: `elevenlabs_client_data_token_2025` (for client data webhook)

### Access Control
- **Public Access**: Service is publicly accessible (IAM disabled)
- **Application-Level Auth**: Bearer token authentication handled by application
- **Service Account**: Uses default compute service account for GCP services

---

## 🔄 Migration Notes

### Key Infrastructure Elements:
1. **Cloud Run Service**: Already GCP-native and production-ready
2. **Container Image**: Built and deployed via Cloud Build
3. **Environment Variables**: Contains authentication tokens and configuration
4. **Service Account**: Default compute service account for GCP access
5. **Autoscaling**: Configured for production workloads

### GCP Migration Considerations:
- **Service Preservation**: This service is already GCP-native and should be preserved
- **Environment Variables**: Move secrets to Secret Manager
- **Service Account**: Consider using dedicated service account with minimal permissions
- **Container Image**: Already using Google Container Registry
- **Autoscaling**: Configuration is appropriate for production

### Critical Dependencies:
- Cloud Run service URL and configuration
- Environment variables for authentication
- Firestore collections (`contacts`, `pending_contacts`)
- Service account permissions for GCP services
- Container image and deployment pipeline

---

## 📊 Data Flow Architecture

```mermaid
flowchart LR
    A[ElevenLabs Platform] -->|Webhook| B[Cloud Run: caller-registry]
    B -->|Read/Write| C[(Firestore: contacts)]
    B -->|Write| D[(Firestore: pending_contacts)]
    
    E[SMS Intake Agent] -->|AppendCallerDirectory Tool| B
    F[Twilio Calls] -->|Client Data Webhook| B
    
    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style C fill:#e8f5e8
    style D fill:#fff3e0
    style E fill:#fce4ec
    style F fill:#f1f8e9
```

---

## 🎯 Business Requirements

### Service Availability:
1. **High Availability**: Min 1 instance, max 20 instances
2. **Performance**: 80 concurrent requests per instance
3. **Timeout**: 300 seconds maximum request processing
4. **Startup**: CPU boost enabled for faster cold starts

### Integration Requirements:
1. **ElevenLabs Webhook**: Client data initiation endpoint
2. **SMS Intake**: Pending contacts upsert endpoint
3. **Firestore Access**: Read/write access to collections
4. **Authentication**: Bearer token-based authentication

### Security Requirements:
1. **Public Access**: Service accessible from internet
2. **Application Auth**: Bearer token authentication
3. **GCP Access**: Service account for Firestore access
4. **Secret Management**: Environment variables for tokens

---

## 🚨 Security Considerations

### Environment Variables:
- **Secrets in Code**: Environment variables contain authentication tokens
- **Recommendation**: Move to GCP Secret Manager
- **Rotation**: Tokens should be rotated regularly

### Access Control:
- **Public Service**: Service is publicly accessible
- **Authentication**: Relies on application-level bearer token auth
- **Service Account**: Uses default compute service account

### Data Protection:
- **Firestore Access**: Service account has access to Firestore collections
- **Webhook Data**: Handles sensitive caller information
- **Token Security**: Authentication tokens in environment variables
