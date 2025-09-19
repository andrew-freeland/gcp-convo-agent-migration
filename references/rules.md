# Reference Handling Rule Sheet

## 🚨 CRITICAL POLICY: NON-AUTHORITATIVE USAGE ONLY

**This `references/` folder contains historical materials from the legacy ElevenLabs system. These files are for analysis and context only - they are NOT executable truth and must NEVER be imported or executed in production code.**

---

## 📋 Authority Rules

### ✅ Production Truth Sources
- **`/src/`** - Source code for the new GCP-native system
- **`/infra/`** - Infrastructure as code (Terraform, deployment configs)
- **Approved configuration files** - Environment variables, service configs
- **Active documentation** - README files, API specs in `/src/`

### ❌ Non-Authoritative Sources
- **`references/`** - Historical context only, never imported
- **Legacy prompts** - Past system prompts for analysis
- **Old configurations** - Historical configs for understanding patterns
- **Deprecated schemas** - Old data structures for reference

---

## 🔍 Usage Guidelines

### How to Use References
1. **Analysis Only**: Study legacy patterns to understand business logic
2. **Inspiration**: Use concepts to inspire fresh GCP-native implementations
3. **Validation**: Cross-reference requirements against historical behavior
4. **Documentation**: Understand what the old system did and why

### How NOT to Use References
1. **Never Import**: Do not `import` or `require` anything from `references/`
2. **Never Execute**: Do not run or execute any code from `references/`
3. **Never Copy-Paste**: Do not copy code directly into production
4. **Never Assume**: Do not assume historical behavior is current truth

---

## 🔄 Validation Requirements

### Re-Specification Process
When porting concepts from `references/`:

1. **Re-Specify**: Write new specifications based on current requirements
2. **Re-Validate**: Validate against current business rules and constraints
3. **Re-Implement**: Build fresh implementations using GCP-native services
4. **Re-Test**: Test thoroughly with current data and scenarios

### Traceability Requirements
- **Link References**: When porting, link to specific reference files
- **Document Deviations**: Explain any changes from historical behavior
- **Justify Changes**: Document why new approach differs from old
- **Version Control**: Track what was referenced and what was changed

---

## 🔒 Security & Redaction

### Secret Management
- **Remove Secrets**: Redact API keys, tokens, passwords from all references
- **Mark Redacted**: Use `[REDACTED]` for removed sensitive data
- **Document Gaps**: Note what was redacted and why
- **Secure Storage**: Never commit unredacted secrets to version control

### Data Privacy
- **PII Protection**: Remove or anonymize personal information
- **Business Data**: Redact sensitive business information
- **Compliance**: Ensure references comply with data protection regulations

---

## 📝 Documentation Standards

### Reference File Naming
- **Descriptive Names**: Use clear, descriptive filenames
- **Version Dating**: Include dates or versions when relevant
- **Status Indicators**: Mark files as `[HISTORICAL]` or `[DEPRECATED]`
- **Source Attribution**: Note original source and date

### Change Documentation
When creating new implementations based on references:

```markdown
## Implementation Notes

**Referenced From**: `references/elevenlabs/system-prompts/contract-specialist.md`
**Date Referenced**: 2025-01-27
**Changes Made**: 
- Updated variable names from legacy format to GCP-native format
- Added error handling for missing data scenarios
- Implemented using Vertex AI instead of ElevenLabs

**Deviations**:
- Removed dependency on `memorycaller_status` object structure
- Added support for streaming responses
- Enhanced logging and monitoring
```

---

## 🚫 Prohibited Actions

### Code Integration
- ❌ Importing functions from reference files
- ❌ Copying configuration directly
- ❌ Using reference schemas as-is
- ❌ Executing reference code in production

### Documentation
- ❌ Treating references as current documentation
- ❌ Using references as API specifications
- ❌ Assuming reference behavior is current behavior
- ❌ Copying reference examples without modification

---

## ✅ Best Practices

### Analysis Workflow
1. **Study**: Read and understand historical patterns
2. **Extract**: Identify core business logic and requirements
3. **Modernize**: Adapt concepts to GCP-native services
4. **Implement**: Build fresh, tested implementations
5. **Document**: Link back to references and explain changes

### Quality Assurance
- **Code Review**: Ensure no reference code is copied directly
- **Testing**: Test new implementations independently
- **Documentation**: Maintain clear separation between historical and current
- **Monitoring**: Track that new system behaves as expected

---

## 🔄 Migration Process

### Phase 1: Analysis
- Study references to understand legacy system
- Identify core business logic and data flows
- Document current requirements and constraints

### Phase 2: Design
- Design new GCP-native architecture
- Specify new interfaces and data structures
- Plan migration strategy and rollback procedures

### Phase 3: Implementation
- Build new system using GCP services
- Implement fresh code based on new specifications
- Test thoroughly with current data and scenarios

### Phase 4: Validation
- Compare new system behavior with historical patterns
- Validate business logic is preserved
- Ensure performance and reliability requirements are met

---

## 📞 Support & Escalation

### Questions About References
- **Clarification**: Ask for clarification on historical behavior
- **Context**: Request additional context about business requirements
- **Validation**: Verify understanding of legacy system patterns

### Issues with Implementation
- **Technical Issues**: Escalate technical implementation problems
- **Business Logic**: Clarify business requirements and constraints
- **Performance**: Address performance or reliability concerns

---

**Remember: References are for learning and inspiration, not for direct use. Always build fresh, tested implementations based on current requirements and GCP-native services.**
