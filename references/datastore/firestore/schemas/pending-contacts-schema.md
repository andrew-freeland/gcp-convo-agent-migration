# Firestore Schema: pending_contacts Collection

**Source**: Firestore Database  
**Date**: 2025-01-27  
**Status**: [HISTORICAL] - For migration reference only  
**Collection**: `pending_contacts`  
**Purpose**: Store registration data from SMS intake and other sources  

---

## 📋 Collection Overview

- **Collection Name**: `pending_contacts`
- **Document ID**: Phone number in E.164 format (e.g., `+14152728956`)
- **Purpose**: Store pending contact registration data
- **Source**: SMS intake agent and other registration sources

---

## 📊 Document Schema

### Document Structure
```json
{
  "businessType": "LLC",
  "callCount": 1,
  "company": "SMS Opt-in Contact",
  "companySize": "",
  "constructionType": "Not specified",
  "contactMethod": "text",
  "createdDate": "2025-09-15T20:59:01.523Z",
  "currentTools": "",
  "email": "sms-subscriber@example.com",
  "featureInterest": [],
  "isRepeat": false,
  "jobTitle": "",
  "languageUsed": "en",
  "lastContactDate": "2025-09-15T20:59:01.523Z",
  "licenseNumber": "N/A",
  "location": "Not provided",
  "name": "SMS Subscriber",
  "painPoints": "",
  "participateFeedback": false,
  "phone": "+14152728956",
  "status": "pending",
  "submittedAt": "2025-09-15T20:59:01.523Z",
  "submittedBy": "sms-intake",
  "updatedAt": "2025-09-15T20:59:01.523Z"
}
```

---

## 🔍 Field Definitions

### Business Information
| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `businessType` | string | Legal business structure | `"LLC"`, `"INC."`, `"Sole Proprietorship"` |
| `company` | string | Company/business name | `"SMS Opt-in Contact"` |
| `companySize` | string | Company size category | `""` (empty) |
| `constructionType` | string | Type of construction work | `"Not specified"` |
| `licenseNumber` | string | CSLB license number | `"N/A"` |

### Contact Information
| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `name` | string | Contact person name | `"SMS Subscriber"` |
| `email` | string | Contact email address | `"sms-subscriber@example.com"` |
| `phone` | string | Phone number in E.164 format | `"+14152728956"` |
| `contactMethod` | string | Preferred contact method | `"text"`, `"phone"`, `"email"` |
| `location` | string | Business location | `"Not provided"` |

### Professional Information
| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `jobTitle` | string | Contact's job title | `""` (empty) |
| `currentTools` | string | Current tools used | `""` (empty) |
| `painPoints` | string | Business pain points | `""` (empty) |

### Engagement Data
| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `featureInterest` | array | Features of interest | `[]` (empty array) |
| `participateFeedback` | boolean | Willing to participate in feedback | `false` |
| `callCount` | number | Number of calls made | `1` |
| `isRepeat` | boolean | Is this a repeat contact | `false` |

### System Information
| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `status` | string | Contact status | `"pending"` |
| `submittedBy` | string | Source of submission | `"sms-intake"` |
| `languageUsed` | string | Language used in interaction | `"en"` |

### Timestamps
| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `createdDate` | string | ISO timestamp of creation | `"2025-09-15T20:59:01.523Z"` |
| `lastContactDate` | string | ISO timestamp of last contact | `"2025-09-15T20:59:01.523Z"` |
| `submittedAt` | timestamp | Firestore timestamp of submission | `September 15, 2025 at 1:59:02 PM UTC-7` |
| `updatedAt` | timestamp | Firestore timestamp of last update | `September 15, 2025 at 1:59:02 PM UTC-7` |

---

## 🔄 Data Flow

### SMS Intake Flow
```
SMS Intake Agent → AppendCallerDirectory Tool → Cloud Run Service → Firestore pending_contacts
```

### Data Collection Process
1. **SMS Intake Agent** collects registration data
2. **AppendCallerDirectory Tool** formats and validates data
3. **Cloud Run Service** processes and stores data
4. **Firestore** stores in `pending_contacts` collection

---

## 🛡️ Data Validation Rules

### Required Fields
- `phone` - Must be E.164 format
- `name` - Contact name
- `email` - Must contain "@" and "."
- `businessType` - Must be one of: "LLC", "INC.", "Sole Proprietorship"
- `contactMethod` - Must be one of: "text", "phone", "email"

### Optional Fields
- `companySize` - Company size category
- `constructionType` - Type of construction work
- `licenseNumber` - CSLB license number
- `location` - Business location
- `jobTitle` - Contact's job title
- `currentTools` - Current tools used
- `painPoints` - Business pain points
- `featureInterest` - Array of features of interest
- `participateFeedback` - Boolean for feedback participation

### System Fields
- `status` - Always "pending" for new entries
- `submittedBy` - Source of submission (e.g., "sms-intake")
- `languageUsed` - Language code (e.g., "en")
- `callCount` - Number of calls made
- `isRepeat` - Boolean for repeat contacts
- `createdDate` - ISO timestamp of creation
- `lastContactDate` - ISO timestamp of last contact
- `submittedAt` - Firestore timestamp of submission
- `updatedAt` - Firestore timestamp of last update

---

## 🔄 Migration Notes

### Key Schema Elements:
1. **Document ID**: Phone number in E.164 format
2. **Business Information**: Company details, license, construction type
3. **Contact Information**: Name, email, phone, preferred contact method
4. **Professional Information**: Job title, tools, pain points
5. **Engagement Data**: Feature interests, feedback participation
6. **System Information**: Status, source, language, timestamps

### GCP Migration Considerations:
- **Firestore**: Preserve exact field names and types
- **Data Validation**: Implement server-side validation rules
- **Indexing**: Create appropriate indexes for query patterns
- **Security Rules**: Implement proper access control
- **Data Migration**: Ensure data integrity during migration

### Critical Dependencies:
- Phone number as document ID (E.164 format)
- Field name consistency across all systems
- Data validation rules for required fields
- Timestamp handling (ISO strings vs Firestore timestamps)
- Status field for workflow management

---

## 📊 Query Patterns

### Common Queries
```javascript
// Get contact by phone number
db.collection('pending_contacts').doc('+14152728956').get()

// Get all pending contacts
db.collection('pending_contacts').where('status', '==', 'pending').get()

// Get contacts by submission source
db.collection('pending_contacts').where('submittedBy', '==', 'sms-intake').get()

// Get contacts by business type
db.collection('pending_contacts').where('businessType', '==', 'LLC').get()

// Get contacts by contact method
db.collection('pending_contacts').where('contactMethod', '==', 'text').get()
```

### Index Requirements
- `status` (ascending)
- `submittedBy` (ascending)
- `businessType` (ascending)
- `contactMethod` (ascending)
- `createdDate` (descending)
- `updatedAt` (descending)

---

## 🎯 Business Requirements

### Data Collection:
1. **Registration Data**: Complete business and contact information
2. **Validation**: Ensure data quality and completeness
3. **Status Tracking**: Track pending vs. processed contacts
4. **Source Attribution**: Track how contacts were acquired

### Data Management:
1. **Deduplication**: Prevent duplicate entries by phone number
2. **Updates**: Allow updates to existing contact information
3. **Status Management**: Track contact processing status
4. **Audit Trail**: Maintain creation and update timestamps

### Integration:
1. **SMS Intake**: Primary source of new contacts
2. **Cloud Run Service**: Data processing and validation
3. **AppendCallerDirectory Tool**: Data formatting and submission
4. **Workflow Integration**: Status updates for downstream processes
