# References Directory

## 🎯 Purpose

This `references/` directory contains **historical materials** from the legacy ElevenLabs-based conversational agent system. These files are provided for **analysis and context only** during the migration to a GCP-native stack.

## ⚠️ CRITICAL WARNING

**These files are NON-AUTHORITATIVE and must NEVER be imported, executed, or used directly in production code.**

- ❌ **Do NOT** import functions or configurations from these files
- ❌ **Do NOT** copy code directly into the new system
- ❌ **Do NOT** treat these as current documentation or specifications
- ✅ **DO** use these for understanding historical patterns and business logic
- ✅ **DO** reference these when designing new GCP-native implementations

## 📁 Directory Structure

```
references/
├── readme.md                    # This file - explains folder purpose
├── rules.md                     # Reference handling rules and policies
├── elevenlabs/                  # ElevenLabs-specific historical materials
│   ├── system-prompts/          # Historical agent prompts and instructions
│   ├── agent-configs/           # Agent configuration exports (JSON/YAML)
│   ├── dynamic-variables/       # Variable names and mapping rules
│   └── webhooks/                # Webhook payload examples and schemas
├── telephony/                   # Telephony integration materials
│   └── twilio/                  # Twilio configurations and TwiML
├── orchestration/               # Workflow orchestration materials
│   ├── n8n/                     # n8n workflow exports and configurations
│   └── cloud-run-bridge/        # Bridge service code and notes
├── datastore/                   # Data storage and schema materials
│   └── firestore/               # Firestore schemas, rules, and examples
│       ├── schemas/             # Document shapes and collection structures
│       └── rules/               # Security rules and access patterns
├── compliance/                  # Compliance and legal materials
│   └── cslb_bpc/                # CSLB/BPC legal text and compliance snippets
└── migration/                   # Migration planning and mapping materials
    ├── target-interfaces/       # Desired GCP adapter signatures
    └── mapping-notes.md         # Functional mapping from ElevenLabs to GCP
```

## 🔍 What's Here

### Current Contents
- **Legacy System Analysis**: Historical prompts, configurations, and schemas from the ElevenLabs system
- **Integration Patterns**: How the old system connected to Twilio, Firestore, and other services
- **Business Logic**: Historical business rules and conversation flows
- **Data Structures**: Legacy data schemas and variable mappings

### What's Missing
- **Complete Agent Configurations**: Full ElevenLabs agent export files
- **Twilio Media Stream Configs**: Detailed Twilio setup and media stream configurations
- **n8n Workflow Exports**: Complete workflow definitions and node configurations
- **Compliance Text**: Legal snippets and regulatory compliance materials

## 🚀 How to Use These References

### 1. Analysis Phase
- Study the historical system architecture and patterns
- Understand the business logic and conversation flows
- Identify key integration points and data dependencies

### 2. Design Phase
- Use historical patterns to inspire new GCP-native designs
- Map legacy concepts to modern GCP services
- Design new interfaces that preserve business logic

### 3. Implementation Phase
- Build fresh implementations using GCP services
- Reference historical behavior for validation
- Document deviations and improvements

### 4. Validation Phase
- Compare new system behavior with historical patterns
- Ensure business logic is preserved
- Validate that all requirements are met

## 📋 Usage Guidelines

### ✅ Recommended Actions
- **Study**: Read and understand historical patterns
- **Extract**: Identify core business logic and requirements
- **Modernize**: Adapt concepts to GCP-native services
- **Implement**: Build fresh, tested implementations
- **Document**: Link back to references and explain changes

### ❌ Prohibited Actions
- **Import**: Never import code or configurations from references
- **Execute**: Never run or execute reference code
- **Copy-Paste**: Never copy code directly into production
- **Assume**: Never assume historical behavior is current truth

## 🔒 Security & Privacy

### Data Handling
- **Secrets Redacted**: API keys and tokens have been removed or marked as `[REDACTED]`
- **PII Protected**: Personal information has been anonymized or removed
- **Business Data**: Sensitive business information has been redacted

### Compliance
- All reference materials comply with data protection regulations
- Historical data is used only for system analysis and migration planning
- No production data or secrets are stored in this directory

## 📞 Support

### Questions About References
- **Clarification**: Ask for clarification on historical behavior
- **Context**: Request additional context about business requirements
- **Validation**: Verify understanding of legacy system patterns

### Migration Support
- **Technical Issues**: Escalate technical implementation problems
- **Business Logic**: Clarify business requirements and constraints
- **Performance**: Address performance or reliability concerns

## 🔄 Migration Process

This references directory supports the following migration phases:

1. **Discovery**: Understanding the legacy system through historical materials
2. **Analysis**: Identifying patterns, dependencies, and business logic
3. **Design**: Creating new GCP-native architecture based on historical understanding
4. **Implementation**: Building fresh implementations using modern GCP services
5. **Validation**: Ensuring new system preserves business logic and meets requirements

## 📝 Change Log

| Date | Version | Changes | Author |
|------|---------|---------|--------|
| 2025-01-27 | 1.0.0 | Initial references directory structure | Migration Team |

---

**Remember: These references are for learning and inspiration, not for direct use. Always build fresh, tested implementations based on current requirements and GCP-native services.**
