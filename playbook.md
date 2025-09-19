# playbook.md — Detailed Execution Guide (for Cursor)

> Use this with **checklist.md**. Ask questions when inputs are missing. Never edit or break `11labs-container` flows.

## 1) Architecture

ASR: Cloud Speech-to-Text v2 • TTS: Cloud TTS • LLM: Vertex AI (Gemini) • Orchestration: Dialogflow CX (optional) • State: Firestore • Serving: Cloud Run • Security: Secret Manager • Observability: Cloud Logging/Monitoring/Trace • Eventing (optional): Pub/Sub.

## 2) Adapter Contracts

### ASR

```ts
export interface AsrStream {
  ingestPcmChunk: (buf: Buffer) => Promise<void>;
  end: () => Promise<void>;
  onPartial: (cb: (text: string) => void) => void;
  onFinal: (cb: (text: string) => void) => void;
}
export interface AsrProvider {
  startStream(opts?: { languageCode?: string }): Promise<AsrStream>;
}
```

### TTS

```ts
export interface TtsProvider {
  synthesize(input: { text?: string; ssml?: string; voice?: string; languageCode?: string; speakingRate?: number }): Promise<Buffer>;
}
```

### LLM

```ts
export interface ToolSchema { name: string; description?: string; schema: any; }
export interface LlmResponse { text: string; toolCalls?: Array<{ name: string; args: any }>; }
export interface LlmProvider {
  generate(prompt: string, tools?: ToolSchema[], context?: any, config?: { maxTokens?: number; temperature?: number }): Promise<LlmResponse>;
}
```

## 3) Minimal Implementations

### Vertex LLM (simplified)

```ts
import { LlmProvider, LlmResponse } from "./LlmProvider";
import { VertexAI } from "@google-cloud/vertexai";
export class VertexLlm implements LlmProvider {
  private client: any;
  constructor(private model = process.env.VERTEX_MODEL || "gemini-1.5-pro", private location = process.env.VERTEX_LOCATION || "us-central1", private project = process.env.PROJECT_ID) {
    const v = new VertexAI({ project: this.project, location: this.location });
    this.client = v.getGenerativeModel({ model: this.model });
  }
  async generate(prompt: string): Promise<LlmResponse> {
    const res = await this.client.generateContent({ contents: [{ role: "user", parts: [{ text: prompt }]}] });
    const text = res?.response?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    return { text };
  }
}
```

### Google TTS (simplified)

```ts
import textToSpeech from "@google-cloud/text-to-speech";
import { TtsProvider } from "./TtsProvider";
export class GoogleTts implements TtsProvider {
  private client = new textToSpeech.TextToSpeechClient();
  async synthesize({ text, ssml, voice = "en-US-Neural2-A", languageCode = "en-US", speakingRate = 1.0 }): Promise<Buffer> {
    const input = ssml ? { ssml } : { text: text || "" };
    const [response] = await this.client.synthesizeSpeech({
      input,
      voice: { languageCode, name: voice },
      audioConfig: { audioEncoding: "MP3", speakingRate },
    });
    return Buffer.from(response.audioContent as Uint8Array);
  }
}
```

## 4) Server

* `GET /healthz` — simple readiness probe.
* `POST /chat` — forwards to LLM provider.
* `POST /speak` — calls TTS and returns `audio/mpeg`.
* `WS /realtime` — accepts PCM 16-bit 16kHz + JSON control; emits partial/final ASR, LLM replies, TTS chunks.
* Backpressure + max frame guards.

## 5) Config & Env

Use `.env.example` only. Real secrets in Secret Manager. Key envs: `PROJECT_ID`, `REGION`, `SERVICE_NAME`, `ASR_PROVIDER`, `TTS_PROVIDER`, `LLM_PROVIDER`, `SESSION_STORE`, `VERTEX_LOCATION`, `VERTEX_MODEL`, `LANGUAGE_CODE`.

## 6) IAM & Secrets

Create SA `sa-convo-agent@...`; bind roles:

* `roles/aiplatform.user`
* `roles/secretmanager.secretAccessor`
* `roles/firestore.user`
* `roles/logging.logWriter`
* `roles/monitoring.metricWriter`
  Use Secret Manager for any vendor/API tokens.

## 7) Terraform (skeleton)

* Variables for `project_id`, `region`, `service_name`.
* `google_service_account` for the agent.
* `google_cloud_run_v2_service` for deployment.
* Optional: secrets resources and IAM bindings.
* Outputs: service URL.

## 8) Dockerfile (multi-stage, distroless)

* Build with Node 20; copy `dist` + `node_modules` to final distroless image.
* Expose 8080; `USER 1001`.

## 9) Build & Deploy

```bash
gcloud builds submit --tag gcr.io/$PROJECT_ID/convo-agent
gcloud run deploy convo-agent \
  --image gcr.io/$PROJECT_ID/convo-agent \
  --region $REGION \
  --service-account sa-convo-agent@$PROJECT_ID.iam.gserviceaccount.com \
  --allow-unauthenticated
```

## 10) Tests

* Health: `GET /healthz`
* Chat: `POST /chat` with `"Say hello in 3 words."` → JSON
* TTS: `POST /speak` → `out.mp3` playable
* WS: mock ASR round-trip ok for PoC

## 11) Observability

* Pino logger with `requestId/sessionId` fields.
* `/metrics` Prometheus endpoint with basic counters/histograms.
* Optional Monitoring dashboard JSON.

## 12) Migration Phases

1. **PoC**: Mock ASR + Google TTS + Vertex LLM
2. **Voice**: Implement Google ASR streaming
3. **State**: Firestore session store
4. **Grounding**: Vertex AI Search / Data Stores
5. **Hardening**: Min instances, retries, timeouts, alerts

## 13) Guardrails

* Small, descriptive commits and PRs.
* Re-run tests after each step; paste logs.
* Never assume credentials; ask when missing.
* Keep `11labs-container` unchanged.
* Prefer streaming APIs; implement backpressure.
* Least-privilege IAM; no secrets in code.

## 14) Rollback

* Separate image & Cloud Run service for `convo-agent`.
* If regressions appear: disable traffic to `convo-agent`, destroy only its Terraform resources.

---
