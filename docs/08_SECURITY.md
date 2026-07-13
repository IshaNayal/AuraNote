# 08. Security Architecture

# AuraNote AI - Security Design Specification

**Version:** 1.0  
**Status:** Draft  
**Related Documents:**
- 02_SYSTEM_ARCHITECTURE.md
- 03_DATABASE.md
- 04_API.md
- 07_RAG.md

---

# Executive Summary

AuraNote AI processes highly sensitive personal information, including voice recordings, transcripts, reminders, tasks, and conversational interactions.

Security is therefore treated as a first-class architectural concern rather than an afterthought.

The application follows a **Defense-in-Depth** strategy by applying multiple layers of protection across authentication, authorization, local storage, network communication, AI processing, and monitoring.

Primary security objectives include:

- Protect user identity
- Protect personal knowledge
- Secure AI interactions
- Prevent data leakage
- Reduce attack surface
- Enable secure future cloud synchronization

---

# Security Principles

AuraNote follows these principles:

- Zero Trust
- Principle of Least Privilege
- Defense in Depth
- Secure by Default
- Privacy by Design
- Offline First
- Fail Securely
- Strong Input Validation

---

# Security Architecture

```mermaid
flowchart TD

User

↓

Authentication

↓

Authorization

↓

API Layer

↓

Input Validation

↓

AI Processing

↓

Database Encryption

↓

Monitoring

↓

Secure Storage
```

---

# Threat Model

AuraNote considers the following attack vectors.

| Threat | Mitigation |
|---------|------------|
| Stolen Device | Local authentication + encrypted storage |
| API Key Exposure | Server-side API routes |
| Prompt Injection | Context validation |
| SQL Injection | Drizzle ORM + parameterized queries |
| Replay Attacks | Token validation |
| Unauthorized Access | Clerk authentication |
| Data Tampering | Validation + checksums |
| MITM Attacks | HTTPS/TLS |
| AI Hallucinations | RAG grounding |

---

# Authentication

Provider

- Clerk

Supported methods

- Email
- Google
- Apple

Future

- Passkeys
- Biometric unlock

Authentication Flow

```mermaid
sequenceDiagram

participant User
participant App
participant Clerk
participant API

User->>App: Login

App->>Clerk: Authenticate

Clerk-->>App: JWT

App->>API: Protected Request

API->>Clerk: Verify JWT

Clerk-->>API: User

API-->>App: Response
```

---

# Authorization

Every protected API request must:

- Include a valid JWT
- Verify user identity
- Restrict access to owned resources

Authorization rules:

- Users may access only their own notes
- AI requests operate only on authenticated data
- Subscription endpoints require authenticated users

---

# Secure Local Storage

Sensitive information stored locally includes:

- Voice recordings
- Transcripts
- AI summaries
- Tasks
- Reminder metadata

Sensitive secrets are **never** stored in SQLite.

Instead:

- Authentication tokens → Secure storage
- API secrets → Environment variables
- Encryption keys → OS-managed secure storage

---

# Network Security

All communication uses:

- HTTPS
- TLS 1.2+
- Certificate validation

Future enhancements

- Certificate pinning
- Request signing
- Mutual TLS for enterprise deployments

---

# API Security

Every endpoint performs:

- Authentication
- Authorization
- Request validation
- File validation
- Rate limiting
- Response sanitization

---

# Input Validation

Validation occurs at multiple layers.

```mermaid
flowchart LR

User Input

↓

Schema Validation

↓

Business Validation

↓

AI Validation

↓

Database Validation

↓

Storage
```

Validation technologies:

- Zod
- TypeScript
- Drizzle ORM

---

# AI Security

AI introduces unique risks.

Potential threats include:

- Prompt injection
- Prompt leakage
- Hallucinations
- Unsafe outputs
- Context poisoning

Mitigation strategies:

- System prompts
- Structured outputs
- Context isolation
- Zod validation
- RAG grounding
- Limited prompt context

---

# Prompt Injection Protection

AuraNote never directly injects user input into privileged prompts.

Prompt structure:

```text
System Prompt

↓

Retrieved Context

↓

User Question
```

User input is always treated as untrusted.

---

# Data Privacy

AuraNote stores only data required for application functionality.

User retains ownership of:

- Audio
- Notes
- Tasks
- Embeddings
- Conversations

Future cloud synchronization will require explicit user consent.

---

# Database Security

SQLite protections:

- Parameterized queries
- Drizzle ORM
- Input validation
- Foreign key constraints

Future enhancements:

- SQLCipher encryption
- Encrypted backups

---

# Secrets Management

Secrets are never committed.

Examples:

```
OPENAI_API_KEY

ELEVENLABS_API_KEY

CLERK_SECRET_KEY

REVENUECAT_API_KEY
```

Production secrets are managed using secure environment variables.

---

# Rate Limiting

High-cost endpoints:

- Transcription
- AI Chat
- Summary Generation

Future deployments may use Redis-backed distributed rate limiting.

---

# Logging

Sensitive information is never logged.

Allowed logs:

- Request IDs
- Execution time
- Status codes
- Validation failures

Disallowed logs:

- Audio
- JWT tokens
- API keys
- Transcripts
- Embeddings

---

# Error Handling

Errors returned to users are intentionally generic.

Example

```json
{
    "success": false,
    "message": "Unable to process request."
}
```

Detailed errors remain server-side.

---

# Monitoring

Security events monitored:

- Authentication failures
- Repeated API failures
- Excessive retries
- Unexpected AI outputs
- Validation failures

Monitoring provider:

- Sentry

---

# Compliance Considerations

AuraNote's architecture is designed to facilitate future compliance efforts, including:

- GDPR principles
- CCPA considerations
- Data minimization
- Right to delete
- User data export

Compliance certification is outside the scope of v1 but the architecture avoids decisions that would block future adoption.

---

# Security Checklist

| Area | Status |
|------|--------|
| HTTPS | ✅ |
| Clerk Authentication | ✅ |
| JWT Verification | ✅ |
| Input Validation | ✅ |
| Zod Schemas | ✅ |
| ORM Protection | ✅ |
| AI Validation | ✅ |
| RAG Grounding | ✅ |
| Secure Secrets | ✅ |
| Monitoring | ✅ |

---

# Future Security Enhancements

Potential improvements include:

- End-to-end encrypted note synchronization
- SQLCipher integration
- Hardware-backed key storage
- Passkey authentication
- Biometric re-authentication
- Device trust management
- Security audit logging
- AI safety evaluation pipeline

---

# Design Decisions (ADR References)

- **ADR-001:** SQLite selected for offline-first storage.
- **ADR-002:** Clerk selected for managed authentication.
- **ADR-003:** AI responses validated using Zod schemas.
- **ADR-004:** Retrieval-Augmented Generation used to ground AI responses and reduce hallucinations.

---

# Summary

AuraNote adopts a layered security architecture that protects user identity, personal knowledge, AI interactions, and application infrastructure. By combining strong authentication, strict input validation, secure local storage, grounded AI responses, and continuous monitoring, the application establishes a security foundation suitable for production-grade AI-powered mobile applications while remaining extensible for future cloud and enterprise capabilities.