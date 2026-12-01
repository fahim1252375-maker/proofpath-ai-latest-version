# ProofPath AI — Data Lifecycle & Engineering

**Current implementation snapshot:** source review of the `fix/proofpath-safety-and-monitoring` branch, December 2026.

## 1. Data sources

- Student-submitted opportunity URLs and announcement text.
- Student-submitted profile, application, checklist, and preference records.
- Opportunity records created by authorized administrators/moderators and placed into an unpublished review queue.
- Public web pages only when a user submits a URL for bounded reachability/snippet inspection, or when a separately configured monitoring service checks saved opportunity pages.
- No curated, live global scholarship dataset is bundled with this source snapshot.

## 2. Acquisition and processing

- Express endpoints validate request shape and length with Zod.
- URL review permits HTTP/HTTPS only, resolves DNS, rejects restricted/private address ranges, pins the request to a validated IP, re-checks redirects, and limits fetched text and request duration.
- Text review analyses submitted text for basic risk cues; it does not compare claims with independent authoritative sources.
- File upload validation checks an allowed MIME type and file magic bytes with a 10 MB limit. PDF/DOCX text extraction and OCR are not implemented; file contents are not analysed by the current no-cost flow.
- Opportunity page monitoring stores a snapshot/hash and flags that content changed. A change event is a human-review signal, not proof that a deadline or term changed.

## 3. Storage

SQLite is the application's primary database in the current source. It uses WAL mode, foreign-key enforcement, and additive schema migrations. Tables include users, sessions, student profiles, opportunities, verification reports, evidence records, applications, application documents, notifications, conversations, messages, saved opportunities, watchlist preferences, page snapshots, change events, moderation records, AI usage, and admin audit logs.

SQLite durability depends on the host filesystem. An absolute path does not itself prove that storage is persistent. The public free demo must be treated as disposable and must not store real student records.

## 4. Rules, analytics, and AI

- Eligibility uses explicit stored criteria: nationality, education level, normalized GPA, age, language requirement, deadline, and funding preference.
- Missing data is marked missing/unknown and is not silently treated as a pass.
- Readiness metrics use transparent formulas and report unavailable/partial confidence where inputs are missing. They are not admission or funding probabilities.
- Guided Advisor Mode is deterministic application logic.
- Optional Ollama and OpenJarvis adapters are restricted to loopback providers on the same host as the backend.
- Optional Gemini inference is disabled by default and requires operator gates, user consent, and quotas. It receives only the current redacted/truncated message, not the student's private profile or previous conversation history.

## 5. Outputs and integrations

- Same-origin Express JSON API consumed by the React frontend.
- In-app application tracking, saved-opportunity watchlists, deadline preferences, change alerts, and notification records.
- PDF export of verification report/CV data is generated client-side.
- The current release does not send outbound email or push notifications.
- No public MCP server, external vector database, RAG index, or webhook distribution layer is implemented in this source snapshot.

## 6. Quality, privacy, and governance

- Password hashing uses Node.js scrypt.
- Sessions use HTTP-only cookies; state-changing authenticated API requests use CSRF tokens.
- Admin/moderator APIs enforce server-side role checks and write audit records for sensitive actions.
- SSRF protections restrict outbound URL requests and pin validated DNS targets.
- Uploads are size/type/magic-byte validated; they are not treated as extracted evidence.
- Optional external AI is separately consented and quota-gated; the Gemini provider remains off by default.
- CI runs dependency installation, npm audit, TypeScript checking, tests, and a production Vite build.

## 7. Explicit gaps (do not claim as implemented)

- Automated ingestion from a curated set of official scholarship/fellowship APIs.
- Independent source retrieval and claim-level corroboration for new reports.
- PDF/DOCX parsing, OCR, and document comparison.
- Embeddings, vector databases, hybrid search, Graph RAG, or rerankers.
- A first-party MCP server or MCP transport.
- Outbound email, push, or calendar write integrations.
- Durable production database hosting and a verified off-host backup/restore procedure.
