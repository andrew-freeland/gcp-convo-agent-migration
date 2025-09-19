# checklist.md — GCP Conversational Agent Migration (for Cursor)

**Target:** duplicate existing repo that builds `11labs-container`, add a parallel Cloud Run service `convo-agent`.
**Rule:** Do NOT modify or break `11labs-container` paths.

---

## 0) Inputs (confirm or ask)

* [ ] `PROJECT_ID = ________`
* [ ] `REGION = us-central1` (or \_\_\_\_\_\_\_\_)
* [ ] `SERVICE_NAME = convo-agent`
* [ ] Access to required roles (Run Admin, SA Admin, Secret Manager Admin, Vertex AI User, Firestore User, Logging/Monitoring Writer).

---

## 1) Enable APIs (one-time)

```bash
gcloud services enable \
  run.googleapis.com aiplatform.googleapis.com texttospeech.googleapis.com \
  speech.googleapis.com secretmanager.googleapis.com firestore.googleapis.com \
  monitoring.googleapis.com logging.googleapis.com pubsub.googleapis.com
```

* [ ] APIs enabled (paste output in PR note).

---

## 2) Repo Strategy

* [ ] Duplicate repo (branch or new directory) to add `convo-agent` alongside `11labs-container`.
* [ ] Do not remove/rename anything for `11labs-container`.

---

## 3) Create Directory Layout

```
/src/{adapters/{asr,tts,llm,nlu},tools,server,state,logging}
/infra/{main.tf,variables.tf,outputs.tf,iam.tf,secrets.tf,run.tf}
/clients/{http-chat.js,websocket-audio.js}
Dockerfile, docker-compose.yml, .env.example, README.md
```

* [ ] Scaffolding committed.

---

## 4) Adapters (TypeScript interfaces + mocks)

* [ ] `AsrProvider.ts` + `MockAsr.ts`
* [ ] `TtsProvider.ts` + `MockTts.ts`
* [ ] `LlmProvider.ts` + `MockLlm.ts`
* [ ] `VertexLlm.ts` (Gemini minimal)
* [ ] `GoogleTts.ts` (Cloud TTS minimal)
* [ ] `GoogleAsr.ts` (stub now; implement later if needed for PoC)

---

## 5) Server Endpoints (Fastify)

* [ ] `GET /healthz` → `{ ok: true }`
* [ ] `POST /chat` → Gemini respond (JSON)
* [ ] `POST /speak` → returns `audio/mpeg`
* [ ] `WS /realtime` → accepts PCM 16kHz; emits partial/final transcripts + TTS

---

## 6) Env & Config

Create `.env.example`:

```
PROJECT_ID=YOUR_PROJECT
REGION=us-central1
SERVICE_NAME=convo-agent
ASR_PROVIDER=mock
TTS_PROVIDER=google
LLM_PROVIDER=vertex
SESSION_STORE=memory
VERTEX_LOCATION=us-central1
VERTEX_MODEL=gemini-1.5-pro
LANGUAGE_CODE=en-US
```

* [ ] No real secrets committed.

---

## 7) Secret Manager

* [ ] Create (as needed): `convo-agent-elevenlabs-api` (only if hybrid), any tool creds.
* [ ] Bind Cloud Run SA to `Secret Manager Secret Accessor`.

---

## 8) IAM + SA

* [ ] Create SA: `sa-convo-agent@${PROJECT_ID}.iam.gserviceaccount.com`
* [ ] Grant roles: `aiplatform.user`, `secretmanager.secretAccessor`, `firestore.user`, `logging.logWriter`, `monitoring.metricWriter`
* [ ] Configure Cloud Run to run as this SA.

---

## 9) Terraform (idempotent)

* [ ] `variables.tf` with `project_id`, `region`, `service_name`
* [ ] `google_service_account` + `google_cloud_run_v2_service`
* [ ] Outputs include service URL.
* [ ] CI: `terraform validate`

---

## 10) Dockerfile (multi-stage; distroless final)

* [ ] Build stage (`npm ci && npm run build`)
* [ ] Final stage with `USER 1001`, `CMD ["dist/index.js"]`

---

## 11) Build & Deploy

```bash
gcloud builds submit --tag gcr.io/$PROJECT_ID/convo-agent
gcloud run deploy convo-agent \
  --image gcr.io/$PROJECT_ID/convo-agent \
  --region $REGION \
  --service-account sa-convo-agent@$PROJECT_ID.iam.gserviceaccount.com \
  --allow-unauthenticated
```

* [ ] Paste service URL in PR note.

---

## 12) Smoke Tests

* [ ] `GET $URL/healthz` → 200 `{ ok: true }`
* [ ] `POST $URL/chat` with `"Say hello in 3 words."` → JSON reply
* [ ] `POST $URL/speak` with `{"text":"Testing one two"}` → playable `out.mp3`
* [ ] `WS /realtime` basic echo loop (mock ASR okay for PoC)

---

## 13) Observability (min)

* [ ] Structured logs with `requestId` & `sessionId`
* [ ] `/metrics` (Prometheus text) with: `http_requests_total`, `ws_messages_total`, `asr_latency_ms`, `tts_latency_ms`, `llm_latency_ms`

---

## 14) Migration Checkpoints

* [ ] Mocks round-trip OK
* [ ] Google TTS OK
* [ ] Vertex LLM OK
* [ ] (Optional) STT v2 streaming partial+final
* [ ] Firestore session store (if toggled on)
* [ ] Min instances tuned (if low-latency voice needed)

---

## 15) Rollback

* [ ] `11labs-container` untouched
* [ ] `convo-agent` separate image/service
* [ ] If issues: cut traffic, destroy only new resources

---

## 16) PR Hygiene & Guardrails

* [ ] Small PRs, descriptive titles (`feat(tts): google adapter`)
* [ ] Re-run tests after each PR; paste logs
* [ ] Ask questions when inputs missing or ambiguous
* [ ] No secrets in code or `.env` committed

---
