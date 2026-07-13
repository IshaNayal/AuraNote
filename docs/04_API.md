# 05. AI Processing Pipeline

# AuraNote AI - AI Processing Pipeline

---

# Overview

AuraNote AI transforms raw voice recordings into structured, searchable, and actionable knowledge through a multi-stage AI processing pipeline.

Rather than relying on a single LLM prompt, the application breaks AI processing into independent stages. Each stage has a well-defined responsibility, receives structured input, validates its output, and passes enriched data to the next stage.

This architecture improves:

- Maintainability
- Reliability
- AI output quality
- Error isolation
- Scalability
- Cost optimization

---

# Pipeline Goals

The AI pipeline is designed to:

- Produce accurate speech transcripts.
- Generate concise summaries.
- Create meaningful note titles.
- Extract actionable tasks.
- Detect reminders and deadlines.
- Classify notes automatically.
- Generate semantic embeddings.
- Support Retrieval-Augmented Generation (RAG).
- Minimize API failures.
- Validate every AI response.

---

# High-Level AI Pipeline

```mermaid
flowchart TD

A[Voice Recording]

B[Speech-to-Text]

C[Transcript Validation]

D[Transcript Cleaning]

E[Summary Generation]

F[Title Generation]

G[Task Extraction]

H[Reminder Detection]

I[Classification]

J[Embedding Generation]

K[(SQLite)]

L[Semantic Search]

M[AI Chat]

A --> B
B --> C
C --> D
D --> E
E --> F
F --> G
G --> H
H --> I
I --> J
J --> K
K --> L
L --> M
```

---

# Pipeline Stages

## Stage 1 — Audio Recording

Input:

- User speech

Output:

- Audio file

Responsibilities:

- Capture microphone input
- Store locally
- Queue for processing

---

## Stage 2 — Speech-to-Text

Provider:

- ElevenLabs Scribe

Input:

- Audio file

Output:

- Transcript

Example

```text
Tomorrow call John regarding internship.
```

---

## Stage 3 — Transcript Validation

Purpose:

Validate transcription quality before AI processing.

Checks include:

- Empty transcript
- Unsupported language
- Extremely short transcript
- Corrupted output

If validation fails:

- Retry transcription
- Notify user
- Log failure

---

## Stage 4 — Transcript Cleaning

Purpose:

Normalize transcript before LLM processing.

Operations include:

- Remove filler words
- Normalize whitespace
- Correct punctuation
- Fix capitalization
- Expand abbreviations (where appropriate)

Example

Before

```text
uh tomorrow call john okay
```

After

```text
Tomorrow, call John.
```

---

## Stage 5 — Summary Generation

Provider:

- OpenAI GPT-4o-mini

Input

Transcript

Output

- Summary
- Key points

Example

```text
Discussed internship preparation and scheduled a call with John.
```

---

## Stage 6 — Title Generation

Generate a concise note title.

Example

```
Internship Discussion
```

---

## Stage 7 — Task Extraction

Extract actionable items.

Example Output

```json
{
  "tasks": [
    {
      "title": "Call John",
      "priority": "High"
    }
  ]
}
```

---

## Stage 8 — Reminder Detection

Extract:

- Dates
- Meetings
- Deadlines
- Appointments

Example

```json
{
  "reminders": [
    {
      "title": "Interview",
      "date": "2026-08-15"
    }
  ]
}
```

---

## Stage 9 — Note Classification

Automatically classify notes.

Categories

- Work
- Personal
- Study
- Health
- Finance
- Ideas
- Meetings

Additional metadata

- Mood
- Priority
- Language

---

## Stage 10 — Embedding Generation

Purpose

Convert note meaning into vector representations for semantic retrieval.

Embedding provider:

- OpenAI Embeddings (or future local model)

Output

Embedding metadata linked to the note.

---

## Stage 11 — Storage

Persist processed data.

Stored information:

- Transcript
- Summary
- Title
- Tasks
- Reminders
- Categories
- Embedding metadata

---

## Stage 12 — Semantic Search

When a user searches:

```text
Show my startup ideas.
```

The system retrieves semantically similar notes instead of relying on exact keywords.

---

## Stage 13 — AI Chat

The retrieved notes are used as context for conversational question answering.

Example

User:

```
What deadlines do I have this week?
```

AI retrieves:

- Relevant notes
- Related tasks
- Reminder information

Then generates the response.

---

# Complete Processing Flow

```mermaid
sequenceDiagram

participant User
participant App
participant STT
participant OpenAI
participant Database

User->>App: Record Audio

App->>STT: Upload Audio

STT-->>App: Transcript

App->>OpenAI: Generate Summary

OpenAI-->>App: Summary

App->>OpenAI: Extract Tasks

OpenAI-->>App: Tasks

App->>OpenAI: Detect Reminders

OpenAI-->>App: Reminders

App->>OpenAI: Classify Note

OpenAI-->>App: Metadata

App->>OpenAI: Generate Embedding

OpenAI-->>App: Embedding Metadata

App->>Database: Save Everything
```

---

# Data Produced

Every note ultimately contains:

- Audio
- Transcript
- Summary
- AI Title
- Tasks
- Reminders
- Category
- Mood
- Priority
- Language
- Embedding Metadata

---

# AI Validation

Every AI response is validated using Zod schemas.

Validation checks include:

- Required fields
- Correct data types
- Enum validation
- Empty outputs
- Length limits

Invalid outputs are rejected and retried.

---

# Retry Strategy

If any stage fails:

```mermaid
flowchart LR

Failure --> Retry

Retry --> Success

Retry --> Failure

Failure --> Log Error

Log Error --> Notify User
```

Retry policy:

- Maximum 3 retries
- Exponential backoff
- Error logging with Sentry

---

# Cost Optimization

AuraNote minimizes AI costs through:

- Processing only new notes
- Avoiding duplicate requests
- Caching results
- Structured prompts
- Small model usage for lightweight tasks
- Optional batch processing

---

# Performance Considerations

Target metrics:

| Stage | Target |
|--------|--------|
| Speech-to-Text | < 10 seconds |
| Summary | < 3 seconds |
| Task Extraction | < 2 seconds |
| Classification | < 2 seconds |
| Embedding Generation | < 2 seconds |
| Total Processing | < 20 seconds |

---

# Failure Handling

Possible failures:

- Audio upload failure
- STT failure
- OpenAI timeout
- Invalid AI response
- Database write failure
- Network interruption

Recovery mechanisms:

- Retry failed requests
- Local queue
- Background synchronization
- Partial result persistence
- Error reporting with Sentry

---

# Future Enhancements

Future versions of the pipeline may include:

- Speaker diarization
- Emotion detection
- Topic modeling
- OCR for attached images
- Meeting action item detection
- Calendar integration
- Email drafting
- Local LLM inference
- Multi-language translation
- AI memory graph

---

# Summary

AuraNote AI uses a modular, multi-stage processing pipeline to transform voice recordings into structured knowledge. Each stage performs a single responsibility, validates its output, and contributes to a progressively richer representation of the user's note. This design improves reliability, maintainability, and scalability while laying the foundation for advanced features such as semantic search, conversational AI, and intelligent personal knowledge management.


Voice Recording
        │
        ▼
Pipeline Executor
        │
 ┌──────┼─────────┐
 ▼      ▼         ▼
Summary  Tasks  Classification
        │
        ▼
Validation Layer
        │
        ▼
     Database
