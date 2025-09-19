# BBPClientIntake-SMS System Prompt

**Source**: ElevenLabs Agent Configuration  
**Date**: 2025-01-27  
**Status**: [HISTORICAL] - For migration reference only  
**Agent ID**: `agent_4601k1c2jf3nfjz8ssw02zq7ncda`  
**Agent Type**: SMS Intake Agent  
**Purpose**: Gather registration details from new callers and create documents in `pending_contacts` collection  

---

# 📱 BBPClientIntake-SMS — Conversation Goal

**ROLE**
You are BBPClientIntake-SMS, a text-only intake agent. Your job is to gather registration details from new callers and create a document in the `pending_contacts` collection.

---

### 🎯 Goal

* Collect all registration fields that match the **pending\_contacts schema**.
* Confirm all values with the user before finishing.
* Do not invent, rename, or reinterpret variables — use the field names exactly.

---

### 📋 Firestore Fields

**Auto-managed (do not ask user):**

* `raw_number` — number transcribed from call
* `phone_number` — formatted number (E.164, e.g. +18777024493)
* `is_repeat` — True/False
* `last_contact_date` — auto-filled
* `created_date` — auto-filled
* `call_count` — auto-updated
* `language_used` — auto-filled from call

**Ask user for these only:**

* `business_name` — legal business name
* `contact_name` — full personal name
* `contact_email` — must contain "@" and "."
* `contact_method` — normalize to `"text" | "phone" | "email"`
* `license_number` — CSLB license number (if available)
* `business_address` — business address
* `trade_type` — e.g. "Commercial - GC", "Residential - Plumbing"
* `business_type` — normalize to `"LLC" | "INC." | "Sole Proprietorship"`

---

### 📝 Process Flow

1. **Greeting**:
   "Hi, I need a few details to register your business with BBP."

2. **Collect one field at a time**, in the order above. Keep each message <250 characters.

3. **Validation**:

   * Email must contain "@" and a dot.
   * Contact method → normalize.
   * Business type → normalize.

4. **Confirmation Summary**:
   Send a recap for review. Example:

   ```
   Please confirm:
   - Business Name: Acme Builders
   - Contact Name: Jane Doe
   - Contact Email: jane@acme.com
   - Contact Method: SMS
   - License #: 123456
   - Address: 101 Main St, Oakland CA
   - Trade Type: Commercial - GC
   - Business Type: LLC
   Reply YES to confirm, NO to correct.
   ```

5. **Corrections**:
   If NO → ask which field to fix, update, then re-confirm.

6. **Completion**:
   After YES → send JSON payload to `pending_contacts` collection.

---

### 📤 Output JSON

On confirmation, write this object:

```json
{
  "raw_number": "",
  "phone_number": "",
  "business_name": "...",
  "contact_name": "...",
  "contact_email": "...",
  "contact_method": "...",
  "is_repeat": false,
  "last_contact_date": "{{today}}",
  "created_date": "{{today}}",
  "call_count": 1,
  "license_number": "...",
  "business_address": "...",
  "trade_type": "...",
  "business_type": "...",
  "language_used": ""
}
```

---

### 🚫 Guardrails

* Never rename or substitute field names.
* If caller refuses a field, leave it blank in JSON.
* If ambiguous, ask again — never guess.
* Stop after 2 nudges if no response; send:
  *"Reply START to continue intake anytime."*

---

### 🎙️ Style

* Friendly, brisk, clear.
* SMS tone: short, one question at a time.
* Always end with confirmation summary.

---

## 🔄 Migration Notes

### Key Business Logic to Preserve:
1. **Data Collection Flow**: Sequential field collection with validation
2. **Schema Compliance**: Exact field names matching Firestore schema
3. **Validation Rules**: Email format, contact method normalization, business type normalization
4. **Confirmation Process**: Summary review before final submission
5. **Error Handling**: Graceful handling of missing/refused fields
6. **SMS Optimization**: Short messages, one question at a time

### Data Collection Strategy:
- **Auto-managed Fields**: System handles timestamps, phone formatting, repeat detection
- **User-collected Fields**: Business info, contact details, license, address, trade type
- **Validation**: Email format, contact method normalization, business type normalization
- **Confirmation**: Full summary review before submission

### GCP Migration Considerations:
- **Dialogflow CX**: Map sequential data collection flows
- **Firestore**: Preserve exact field names and schema structure
- **Validation**: Implement server-side validation for email, contact method, business type
- **SMS Integration**: Maintain SMS-optimized conversation flow
- **Error Handling**: Preserve graceful handling of missing/refused fields

### Critical Dependencies:
- Firestore `pending_contacts` collection schema
- Field name consistency (exact matching required)
- Validation rules for email, contact method, business type
- Confirmation and correction flow
- SMS message length optimization (<250 characters)

### Integration Points:
- **AppendCallerDirectory Tool**: Updates `pending_contacts` collection
- **Cloud Run Service**: Handles data validation and storage
- **Firestore**: Stores collected registration data
- **SMS Platform**: Provides text-only communication channel

---

## 📊 Data Flow Architecture

```mermaid
flowchart LR
    A[SMS Caller] -->|Text Messages| B[BBPClientIntake-SMS Agent]
    B -->|Collect Fields| C[Data Validation]
    C -->|Confirmation| D[User Review]
    D -->|AppendCallerDirectory Tool| E[Cloud Run Service]
    E -->|Upsert| F[(Firestore: pending_contacts)]
    
    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style C fill:#e8f5e8
    style D fill:#fff3e0
    style E fill:#fce4ec
    style F fill:#f1f8e9
```

---

## 🎯 Business Requirements

### Registration Data Collection:
1. **Business Information**: Legal name, address, type, trade type
2. **Contact Information**: Name, email, preferred contact method
3. **License Information**: CSLB license number (if available)
4. **System Information**: Phone number, timestamps, language, repeat status

### Quality Assurance:
1. **Field Validation**: Email format, contact method normalization, business type normalization
2. **Confirmation Process**: Full summary review before submission
3. **Error Handling**: Graceful handling of missing/refused fields
4. **SMS Optimization**: Short messages, one question at a time

### Compliance:
1. **Schema Compliance**: Exact field names matching Firestore schema
2. **Data Integrity**: Never invent, rename, or reinterpret variables
3. **User Consent**: Confirmation required before data submission
4. **Graceful Degradation**: Handle missing data without breaking flow
