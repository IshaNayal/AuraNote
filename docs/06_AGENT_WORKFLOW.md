# 06. Agent Workflow

# 06. AI Agent Workflow

# AuraNote AI - Multi-Agent Architecture

---

# Overview

AuraNote AI adopts a **multi-agent architecture** to process voice notes efficiently and reliably.

Instead of relying on a single LLM prompt to perform every task, AuraNote distributes responsibilities across multiple specialized AI agents. Each agent is responsible for a single task, producing structured outputs that are validated before being passed to the next stage.

This architecture improves:

- Accuracy
- Maintainability
- Scalability
- Prompt quality
- Cost optimization
- Fault isolation

---

# Why Multi-Agent?

Traditional AI systems often rely on one large prompt.

Example:

```
Transcript
↓

OpenAI

↓

Summary
Tasks
Category
Reminder
Title
Everything
```

Problems:

- Large prompts
- Difficult debugging
- Higher token usage
- Lower reliability
- Hard to extend

AuraNote instead uses specialized agents.

---

# High-Level Workflow

```mermaid
flowchart TD

Transcript

↓

Orchestrator

↓

SummaryAgent

↓

TaskAgent

↓

ReminderAgent

↓

ClassificationAgent

↓

EmbeddingAgent

↓

SQLite Database

↓

RAG

↓

AI Chat
```

---

# Agent Architecture

```mermaid
flowchart LR

Transcript

↓

AI Orchestrator

AI Orchestrator --> Summary

AI Orchestrator --> Tasks

AI Orchestrator --> Reminder

AI Orchestrator --> Classification

AI Orchestrator --> Embedding

Summary --> Validator

Tasks --> Validator

Reminder --> Validator

Classification --> Validator

Embedding --> Validator

Validator --> Database
```

---

# AI Orchestrator

The orchestrator is responsible for coordinating all AI agents.

Responsibilities:

- Execute agents
- Maintain execution order
- Retry failed agents
- Log execution metrics
- Validate outputs
- Merge final results

The orchestrator never performs AI reasoning itself.

---

# Agent Responsibilities

## Summary Agent

Purpose

Generate concise summaries.

Input

Transcript

Output

- Summary
- Key Points

Example

```
Discussed internship planning and upcoming interviews.
```

---

## Title Agent

Purpose

Generate meaningful note titles.

Example

```
Internship Planning Meeting
```

---

## Task Agent

Purpose

Extract actionable tasks.

Output

```json
{
  "tasks": [
    {
      "title":"Prepare Resume",
      "priority":"High"
    }
  ]
}
```

---

## Reminder Agent

Purpose

Detect:

- Meetings
- Deadlines
- Dates
- Events

Example

```json
{
  "reminders":[]
}
```

---

## Classification Agent

Purpose

Automatically assign:

- Category
- Priority
- Mood
- Language

Example

```json
{
 "category":"Work",
 "priority":"High"
}
```

---

## Embedding Agent

Purpose

Generate semantic embeddings for:

- Semantic Search
- RAG
- AI Chat

---

# Agent Communication

```mermaid
sequenceDiagram

participant Orchestrator

participant Summary

participant Tasks

participant Reminder

participant Classification

participant Embedding

Orchestrator->>Summary: Transcript

Summary-->>Orchestrator: Summary

Orchestrator->>Tasks: Transcript

Tasks-->>Orchestrator: Tasks

Orchestrator->>Reminder: Transcript

Reminder-->>Orchestrator: Reminders

Orchestrator->>Classification: Transcript

Classification-->>Orchestrator: Metadata

Orchestrator->>Embedding: Transcript

Embedding-->>Orchestrator: Embedding
```

---

# Execution Strategy

Some agents can run in parallel.

```mermaid
flowchart TD

Transcript

↓

Summary

Transcript

↓

Tasks

Transcript

↓

Reminder

Transcript

↓

Classification

Summary --> Merge

Tasks --> Merge

Reminder --> Merge

Classification --> Merge

Merge --> Embedding

Embedding --> Database
```

Parallel execution reduces overall latency.

---

# Validation Layer

Every agent returns structured JSON.

Validation includes:

- Required fields
- Correct data types
- Enum validation
- Empty response detection
- Maximum length validation

Validation is performed using Zod.

---

# Failure Handling

```mermaid
flowchart LR

Agent

↓

Success

Agent

↓

Failure

Failure --> Retry

Retry --> Success

Retry --> Failure

Failure --> Log

Log --> Notify
```

Retry Policy

- Maximum 3 retries
- Exponential backoff
- Sentry logging

---

# Agent Output Schema

Each agent produces deterministic JSON.

Example

Summary Agent

```json
{
  "summary":"..."
}
```

Task Agent

```json
{
 "tasks":[]
}
```

Reminder Agent

```json
{
 "reminders":[]
}
```

Classification Agent

```json
{
 "category":"Work",
 "priority":"High",
 "mood":"Positive"
}
```

Embedding Agent

```json
{
 "embeddingId":"..."
}
```

---

# Prompt Engineering

Every agent has:

- Dedicated system prompt
- Structured output
- Temperature settings
- Token limits
- Response schema

Smaller prompts improve consistency and reduce costs.

---

# Monitoring

Metrics collected:

- Processing time
- Success rate
- Retry count
- Validation failures
- Token usage
- Cost per request

---

# Future Agents

Future versions may introduce:

- Translation Agent
- OCR Agent
- Meeting Minutes Agent
- Calendar Agent
- Email Draft Agent
- Habit Detection Agent
- Knowledge Graph Agent
- Sentiment Agent
- Speaker Identification Agent

---

# Benefits of Multi-Agent Design

Compared with a single LLM prompt, AuraNote's architecture provides:

| Single Prompt | Multi-Agent |
|---------------|------------|
| Large prompts | Small focused prompts |
| Difficult debugging | Easy debugging |
| Higher token usage | Lower token usage |
| Lower reliability | Higher reliability |
| Hard to extend | Easy to extend |
| Monolithic | Modular |

---

# Summary

AuraNote AI employs a modular multi-agent architecture coordinated by a central AI Orchestrator. Each agent focuses on a single responsibility, enabling structured outputs, easier maintenance, better scalability, and improved AI reliability. This design forms the foundation for advanced capabilities such as semantic search, Retrieval-Augmented Generation (RAG), and conversational interaction with personal knowledge.