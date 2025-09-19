# ElevenLabs Dynamic Variables Configuration

**Source**: ElevenLabs Agent Configuration  
**Date**: 2025-01-27  
**Status**: [HISTORICAL] - For migration reference only  
**Purpose**: Dynamic variable mapping and test values for ElevenLabs agents  

---

## 🔄 Dynamic Variables Overview

Variables like `{{user_name}}` in your prompts and first message will be replaced with actual values when the conversation starts. These variables can also be updated by agent tools.

### Key Features:
- **Variable Replacement**: Variables are replaced with actual values when conversation starts
- **Tool Updates**: Variables can be updated by agent tools during conversation
- **Client Requirements**: Client must send all dynamic variables when starting conversation
- **Test Values**: Development testing uses placeholder values (not used in production)

---

## 📋 Dynamic Variables Configuration

### Test Variables (Development Only)

| Variable Name | Test Value | Description |
|---------------|------------|-------------|
| `memorycaller_statusname` | `Andrew Cunningham` | Contact name from caller status |
| `memorycaller_statusbusiness` | `Builder's Business Partner` | Business name from caller status |
| `memorycaller_statuscslb` | `1234567` | License number from caller status |
| `memorycaller_statusphone_e164` | `+14152728956` | Phone number in E.164 format |
| `memorycaller_statussource` | `sms-intake` | Data source (how contact was acquired) |
| `memorycaller_statuslastChannel` | `voice` | Last communication channel |
| `memorycaller_statustagsincludespriority` | `true` | Priority tag status |

### Variable Structure Analysis

The dynamic variables follow a nested object structure pattern:
- **Root Object**: `memorycaller_status`
- **Nested Properties**: `name`, `business`, `cslb`, `phone_e164`, `source`, `lastChannel`
- **Array Operations**: `tags.includes("priority")` → `tagsincludespriority`

---

## 🌐 Webhook Integration

### Fetch Initiation Client Data from Webhook
**Status**: ON (Enabled)

When enabled, the conversation initiation client data will be fetched from the webhook defined in the settings when receiving Twilio or SIP trunk calls.

### Webhook Configuration
- **Trigger**: Twilio or SIP trunk calls
- **Purpose**: Fetch initiation client data
- **Integration**: ElevenLabs → Webhook → Dynamic Variables

---

## 🔗 Variable Mapping

### ElevenLabs Variable Format
```
{{memorycaller_statusname}}
{{memorycaller_statusbusiness}}
{{memorycaller_statuscslb}}
{{memorycaller_statusphone_e164}}
{{memorycaller_statussource}}
{{memorycaller_statuslastChannel}}
{{memorycaller_statustagsincludespriority}}
```

### Corresponding Object Structure
```javascript
{
  "memorycaller_status": {
    "name": "Andrew Cunningham",
    "business": "Builder's Business Partner",
    "cslb": "1234567",
    "phone_e164": "+14152728956",
    "source": "sms-intake",
    "lastChannel": "voice",
    "tags": ["priority", "founder"],
    "isRegistered": true,
    "notes": "Contact notes",
    "createdAt": "2025-01-27T10:30:00.000Z",
    "updatedAt": "2025-01-27T10:30:00.000Z",
    "error": false
  }
}
```

---

## 🧪 Test Environment

### Development Testing
- **Test Values**: Placeholder values for development testing
- **Production**: Client must send all dynamic variables
- **Failure Mode**: Conversation fails if required variables are missing

### Test Data Examples
```json
{
  "memorycaller_statusname": "Andrew Cunningham",
  "memorycaller_statusbusiness": "Builder's Business Partner",
  "memorycaller_statuscslb": "1234567",
  "memorycaller_statusphone_e164": "+14152728956",
  "memorycaller_statussource": "sms-intake",
  "memorycaller_statuslastChannel": "voice",
  "memorycaller_statustagsincludespriority": "true"
}
```

---

## 🔄 Variable Updates

### Tool-Based Updates
Variables can be updated by agent tools during conversation:
- **AppendCallerDirectory Tool**: Updates contact information
- **Dynamic Variable Assignments**: Tools can modify variable values
- **Real-time Updates**: Variables updated as conversation progresses

### Update Mechanisms
1. **Tool Responses**: Tools can return updated variable values
2. **Variable Assignments**: Configure which variables can be updated
3. **JSON Path Mapping**: Map tool responses to variable updates

---

## 🛡️ Security & Validation

### Variable Validation
- **Required Variables**: All dynamic variables must be provided
- **Type Validation**: Variables must match expected data types
- **Format Validation**: Phone numbers, emails, etc. must be properly formatted

### Error Handling
- **Missing Variables**: Conversation fails if required variables are missing
- **Invalid Format**: Variables must match expected format
- **Type Mismatch**: Variables must match expected data types

---

## 🔄 Migration Notes

### Key Integration Points:
1. **Webhook Integration**: ElevenLabs fetches client data from webhook
2. **Variable Mapping**: Nested object structure to flat variable names
3. **Tool Updates**: Variables can be updated by agent tools
4. **Test Environment**: Development testing with placeholder values
5. **Production Requirements**: Client must send all required variables

### GCP Migration Considerations:
- **Vertex AI**: Implement similar variable replacement mechanism
- **Dialogflow CX**: Map dynamic variables to session parameters
- **Cloud Functions**: Handle variable updates and validation
- **Firestore**: Store and retrieve dynamic variable values
- **Webhook Integration**: Preserve webhook-based data fetching

### Critical Dependencies:
- Webhook endpoint for client data fetching
- Variable naming convention and structure
- Tool-based variable update mechanism
- Test environment configuration
- Production variable validation

---

## 📊 Data Flow Architecture

```mermaid
flowchart LR
    A[Twilio/SIP Call] -->|Trigger| B[ElevenLabs Platform]
    B -->|Fetch Data| C[Webhook Endpoint]
    C -->|Return Data| D[Dynamic Variables]
    D -->|Replace Variables| E[Agent Prompts]
    E -->|Tool Updates| F[Variable Updates]
    F -->|Updated Variables| E
    
    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style C fill:#e8f5e8
    style D fill:#fff3e0
    style E fill:#fce4ec
    style F fill:#f1f8e9
```

---

## 🎯 Business Requirements

### Variable Management:
1. **Dynamic Replacement**: Variables replaced with actual values
2. **Tool Updates**: Variables can be updated during conversation
3. **Validation**: All required variables must be provided
4. **Test Environment**: Development testing with placeholder values

### Integration Requirements:
1. **Webhook Integration**: Fetch client data from webhook
2. **Variable Mapping**: Map nested objects to flat variable names
3. **Error Handling**: Handle missing or invalid variables
4. **Production Validation**: Ensure all required variables are provided

### Security Requirements:
1. **Variable Validation**: Validate variable types and formats
2. **Error Handling**: Handle missing or invalid variables gracefully
3. **Test Isolation**: Separate test and production variable values
4. **Client Requirements**: Enforce client variable provision
