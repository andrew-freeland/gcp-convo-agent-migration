# CSLB Contract Rules (AI-Ready)

**Source**: CSLB Legal Reference Text  
**Date**: 2025-01-27  
**Status**: [HISTORICAL] - For migration reference only  
**Purpose**: Legal criteria for contract types and required fields for California contractor compliance  

---

## 0) Classifier: What type of contract is this?

**If ALL are true:**

* Work is on **residential property** (a dwelling or adjacent structures/land).
* Scope fits **"home improvement"**: repairing, remodeling, altering, converting, modernizing, or adding to residential property, including **driveways, swimming pools/spas, patios, awnings, storm windows, solar energy systems, landscaping, fences, porches, garages, basements, etc.**  
  → **Classify as: Residential (Home Improvement) Contract.**

**Else if** the work is **service & repair** **≤ $750** AND the contract meets the "four specified requirements" in law (if not, it defaults to a Home Improvement contract):  
→ **Classify as: Service & Repair Contract.**

**Else** (non-residential private work) → **Classify as: Commercial Contract (Private Work).**
**Note (Public Works):** mechanics lien is **not** available on public works; remedy is **stop notice** only.  

**Edge tags to set for the classifier (affects required notices):**

* `includes_swimming_pool` if scope includes swimming pool/spa/hot tub.  
* `residential_solar` if residential solar energy system.  
* `disaster_reconstruction` if reconstruction/restoration of residential property after a declared disaster.  
* `senior_buyer` if buyer is **65+** (affects cancellation window).  

---

## 1) Residential (Home Improvement) Contracts — Required Elements

**Always include (structure/content & payment):**

* **Written** contract; all **changes in writing**; must be **legible**; buyer gets a **signed, dated copy before work starts**.  
* **Font size:** printed text ≥ **10-point**; headings ≥ **10-point bold** (unless law specifies larger).  
* **Down payment cap:** **≤ $1,000 or 10% of contract price (whichever is less)**; no other payments before work is completed or materials delivered.  
* If a salesperson's commission is in the price, pay it **pro-rata** per the payment schedule. Include **salesperson name & HIS registration number**. Include **contractor name, business address, license number**.  
* Include full, specific descriptions of: **work**, **materials/equipment**, **price**, **payment schedule**, **start/completion timing**, **permits/tests**, **permissible delays**, **extra work/change order process**, **mechanics lien release statements**, and **owner's right to cancel**.  

**Required notices/disclosures (insert full statutory texts where required):**

* **Extra Work & Change Orders**
* **Commercial General Liability Insurance** (disclose whether you carry CGL; if yes, provide insurer name & phone)  
* **Workers' Compensation Insurance**
* **Performance of Extra or Change-Order Work** notice
* **Mechanics Lien Warning**
* **Contractors Board Information**
* **Right to Cancel** + **Notice of Cancellation** instructions
  ("Full text" notices must appear in the contract or as attachments.)  

**Swimming pools:** Home improvement + **swimming pool contracts** must carry the **same required notices/disclosures** noted above.  

**Special situations to flag:**

* **Senior buyer (65+):** right to cancel is **5 business days** (not 3).  
* **Residential solar energy systems** count as home improvement → apply residential rules.  
* **Declared-disaster reconstruction** counts as home improvement → apply residential rules.  

**Home Improvement Salesperson (HIS):**

* Anyone who solicits/sells/negotiates **outside the contractor's normal place of business** must be **registered with CSLB as HIS**; contractors must notify CSLB re: HIS employment.  
* Show **HIS registration number** in the contract when a salesperson is used.  

**Joint control (optional):**

* Allowed only via a registrar-approved agreement **covering full performance/payment**; **contractor cannot have any financial/other interest** in the joint control company; consult an attorney.  

**Common pitfalls to avoid (validation checks for agent):**

* Missing notices/disclosures; **excessive down payment**; vague materials/equipment; unclear start/completion; no change-order process; missing license/HIS numbers; missing permit info; **no payment schedule**.  

---

## 2) Service & Repair Contracts — Classification & Rules

**Use this type only if:**

* **Total price ≤ $750** **and** the contract **meets all four statutory requirements** for service & repair contracts. If those requirements are **not** met, the contract is **subject to home improvement requirements** regardless of price.  

**Disclosures:** Various **specific disclosures** apply to service & repair; ensure inclusion. (If missing, treat as Home Improvement.)  

**Senior buyer (65+):** right to cancel **5 business days**.  

---

## 3) Commercial Contracts (Private Work) — What the text provides

The text **does not prescribe a special "commercial form"** like §7159 does for home improvement. Apply **general contract best-practices** and **mechanics lien** rules for private work.

**General contracting best-practices to enforce:**

* **Put it in writing**; keep scope well-defined; **document changes** with signed change orders; **communicate** with frequent punch lists and progress updates; **invoice regularly**.  

**Insurance signals:**

* **CGL** is **not universally required by licensing law** (except LLC minimums), but **commercial owners routinely require** it; home improvement contractors must **disclose in writing** whether they carry CGL and, if yes, provide insurer contact.  
* **LLC minimum liability**: $1M aggregate (plus $100k per additional personnel of record, max $5M).  
* **Workers' compensation** required when there's **≥1 employee**; coverage via policy, self-insurance, or recognized ADR program.  

**Mechanics lien & stop-notice (private work):**

* Understand and follow the **preliminary 20-day notice**, **claim of lien**, and **foreclosure** timelines; observe shortened periods when **Notices of Completion/Cessation** are recorded.  
* **Key definitions/process** (claim of lien, lis pendens, stop notice, bonded stop notice) are provided; comply strictly.  

**Public works exception (not "commercial private"):** no mechanics lien; use **stop notice**.  

---

## 4) Cross-cutting: Arbitration & dispute options

* **Private arbitration clause** must use the **notice in B&P §7191** if you want disputes resolved privately; if parties agree to private arbitration, they **lose access** to CSLB's arbitration program (unless both later waive that clause).  
* CSLB runs **free arbitration**: mandatory under **$25k**, voluntary **$25k–$50k**, with eligibility criteria.  

---

## 5) Agent Output Templates (by type)

**Residential (Home Improvement) — Must output:**

* Header block: contractor name/address/license; HIS name & registration (if used).  
* Body: scope, materials/equipment (specific), price, payment schedule, start/finish, permits/tests, delays, extras/change-order procedure, mechanics-lien release statements, right-to-cancel text (5 business days if senior).  
* Down payment line with auto-check **≤ $1,000 or 10% (whichever less)**; warn if over.  
* Attach/insert required notices/disclosures list (include full statutory texts). **If `includes_swimming_pool` true, treat identically** (same notices).  
* CGL disclosure block (carry/not carry + insurer contact if applicable).  
* Font/heading compliance check (≥10-point / 10-point bold).  

**Service & Repair (≤$750) — Must output:**

* Confirm price **≤ $750** and all **four statutory requirements** are satisfied; if not, **fallback to Residential (Home Improvement)** rules.  
* Insert **required service & repair disclosures**; include senior (65+) 5-day cancellation if applicable.  

**Commercial (Private Work) — Must output:**

* Written contract with defined scope, change-order procedure, progress communication and invoicing statements.  
* Insurance section: **CGL (as required by owner)**, **LLC minimums** if LLC, and **workers' comp** if ≥1 employee.  
* Mechanics lien compliance plan: preliminary notice, recording deadlines, and foreclosure timing; plus stop-notice option.  
* If project is **public works**: highlight **no mechanics lien; stop notice only**.  

---

## 6) Validation/Compliance Checks (apply where relevant)

* **Contract copy provided to buyer before work begins.**  
* **Type size** compliance.  
* **Down payment** within cap (residential).  
* **All required notices** present; if missing, flag error (residential & pool).  
* **HIS registration** shown when applicable and contractor has notified CSLB of HIS employment.  
* **CGL disclosure** (residential); **WC coverage** if employees.  
* **Right to cancel** window correct (5 business days for 65+).  
* **Mechanics lien workflow** and **deadlines** correct for private work; adjust if Notice of Completion/Cessation recorded.  

---

## 7) Notes for the Agent

* When in doubt between **Service & Repair** vs **Home Improvement**, default to **Home Improvement** if **any** of the required S&R conditions are not satisfied.  
* Tag **pool/solar/disaster** to ensure appropriate **home improvement** treatment and notices.  
* For **Public Works**, set `is_public_works=true` and switch lien logic to **stop notice only**.  

---

*(All rules above are derived from the CSLB reference text you provided.)*

---

## 🔄 Migration Notes

### Key Business Logic to Preserve:
1. **Contract Classification**: Residential vs. Service & Repair vs. Commercial
2. **Required Elements**: Specific requirements for each contract type
3. **Compliance Validation**: Down payment caps, font sizes, required notices
4. **Special Situations**: Senior buyers, swimming pools, solar, disaster reconstruction
5. **Insurance Requirements**: CGL, workers' compensation, LLC minimums
6. **Legal Notices**: Required statutory texts and disclosures

### GCP Migration Considerations:
- **Vertex AI**: Implement contract classification logic
- **Document AI**: Process and validate contract requirements
- **Cloud Functions**: Handle compliance validation
- **Firestore**: Store contract templates and validation rules
- **Error Handling**: Flag compliance issues and missing requirements

### Critical Dependencies:
- Contract classification logic is business-critical
- Required notices and disclosures must be preserved
- Compliance validation rules are legally required
- Special situation handling affects legal requirements
- Insurance and lien requirements are mandatory

---

## 📊 Contract Classification Flow

```mermaid
flowchart TD
    A[Contract Request] --> B{Residential Property?}
    B -->|Yes| C{Home Improvement Scope?}
    C -->|Yes| D[Residential Home Improvement Contract]
    C -->|No| E{Service & Repair ≤ $750?}
    E -->|Yes| F{Meets 4 Requirements?}
    F -->|Yes| G[Service & Repair Contract]
    F -->|No| D
    E -->|No| D
    B -->|No| H[Commercial Contract Private Work]
    
    D --> I[Apply Residential Rules]
    G --> J[Apply Service & Repair Rules]
    H --> K[Apply Commercial Rules]
    
    style D fill:#e1f5fe
    style G fill:#f3e5f5
    style H fill:#e8f5e8
```

---

## 🎯 Business Requirements

### Contract Generation:
1. **Classification**: Automatically classify contract type
2. **Validation**: Ensure all required elements are present
3. **Compliance**: Check down payment caps, font sizes, required notices
4. **Special Handling**: Handle senior buyers, pools, solar, disaster reconstruction
5. **Insurance**: Include appropriate insurance disclosures

### Legal Compliance:
1. **Required Notices**: Include all statutory texts and disclosures
2. **Validation Checks**: Ensure compliance with CSLB requirements
3. **Error Handling**: Flag missing or incorrect elements
4. **Documentation**: Provide signed, dated copies before work starts
5. **Updates**: Handle changes in writing with proper documentation
