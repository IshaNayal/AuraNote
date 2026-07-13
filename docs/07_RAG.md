# 07. RAG

# 07. Personal Knowledge Retrieval (RAG)

# AuraNote AI - Retrieval-Augmented Generation

---

# Overview

AuraNote AI enables users to interact with their voice notes using natural language through a Retrieval-Augmented Generation (RAG) pipeline.

Rather than relying solely on the language model's internal knowledge, the system retrieves semantically relevant notes from the user's personal knowledge base and supplies them as context for answer generation.

This ensures responses remain:

- Personalized
- Context-aware
- Grounded in user data
- More accurate
- Less prone to hallucination

AuraNote treats every processed voice note as part of a continuously growing personal knowledge base.

---

# Objectives

The retrieval system is designed to:

- Search notes by meaning instead of keywords
- Answer questions using previous notes
- Minimize hallucinations
- Scale to thousands of notes
- Support future cloud synchronization
- Enable conversational knowledge retrieval

---

# High-Level Architecture

```mermaid
flowchart TD

UserQuestion[User Question]

Embedding[Generate Query Embedding]

Search[Semantic Similarity Search]

Retrieve[Retrieve Top-K Notes]

Builder[Context Builder]

Prompt[Prompt Construction]

LLM[OpenAI GPT-4o-mini]

Answer[Grounded Response]

UserQuestion --> Embedding
Embedding --> Search
Search --> Retrieve
Retrieve --> Builder
Builder --> Prompt
Prompt --> LLM
LLM --> Answer
```

---

# Knowledge Base

AuraNote's knowledge base consists of AI-enriched notes.

Each note contains:

- Transcript
- Summary
- Title
- Tasks
- Reminders
- Category
- Mood
- Priority
- Embedding metadata

These notes collectively form the user's searchable memory.

---

# Retrieval Pipeline

```mermaid
flowchart LR

Voice Note

↓

Transcript

↓

Summary

↓

Embedding Generation

↓

SQLite

↓

Semantic Index

↓

AI Chat
```

---

# Retrieval Workflow

When a user asks a question:

```
What ideas did I record about my startup?
```

AuraNote performs the following steps:

1. Generate an embedding for the question.
2. Search for semantically similar notes.
3. Rank the retrieved notes.
4. Build a contextual prompt.
5. Send the prompt to the language model.
6. Generate a grounded response.

---

# Query Lifecycle

```mermaid
sequenceDiagram

participant User

participant App

participant Retriever

participant Database

participant OpenAI

User->>App: Ask Question

App->>Retriever: Create Query Embedding

Retriever->>Database: Similarity Search

Database-->>Retriever: Top-K Notes

Retriever->>OpenAI: Context + Question

OpenAI-->>App: Response

App-->>User: Answer
```

---

# Semantic Search

Traditional search:

```
keyword == keyword
```

AuraNote search:

```
meaning ≈ meaning
```

Examples

| User Query | Matching Note |
|------------|---------------|
| startup ideas | business brainstorming |
| interview preparation | job preparation |
| exam schedule | study planning |
| grocery list | shopping reminder |

This enables flexible, natural-language retrieval.

---

# Similarity Search

The retrieval engine computes similarity between:

- Query embedding
- Stored note embeddings

Top-K most similar notes are selected for context generation.

Future retrieval strategies may include:

- Cosine similarity
- Approximate Nearest Neighbor (ANN)
- Hybrid keyword + vector search
- Metadata filtering

---

# Context Builder

The Context Builder prepares information for the language model.

It combines:

- Relevant summaries
- Important tasks
- Reminder information
- Categories
- Original transcript (when required)

Example

```text
Context

Meeting with startup mentor

Summary:
Discussed fundraising strategy.

Tasks:
• Update pitch deck
• Contact investors

Reminder:
Pitch practice on Friday
```

---

# Prompt Construction

The final prompt follows this structure.

```text
System Prompt

You are AuraNote AI.

Only answer using the provided context.

If the answer is unavailable,
respond that the information could not be found.

--------------------

Retrieved Context

...

--------------------

User Question

...
```

This reduces hallucinations and keeps answers grounded.

---

# Retrieval Flow

```mermaid
flowchart TD

Question

↓

Embedding

↓

Similarity Search

↓

Top-K Notes

↓

Context Builder

↓

Prompt

↓

GPT-4o-mini

↓

Answer
```

---

# Hallucination Prevention

AuraNote minimizes hallucinations by:

- Restricting answers to retrieved context
- Using structured prompts
- Returning "information not found" when appropriate
- Limiting irrelevant context
- Validating retrieved documents before prompting

---

# Ranking Strategy

Retrieved notes may be ranked using:

- Semantic similarity
- Creation date
- Last updated
- User interaction frequency
- AI confidence score

Future versions may combine multiple ranking signals.

---

# Performance Targets

| Stage | Target |
|--------|--------|
| Embedding Generation | < 2 seconds |
| Similarity Search | < 100 ms |
| Context Construction | < 100 ms |
| LLM Response | < 3 seconds |
| Total Query Time | < 5 seconds |

---

# Future Improvements

The retrieval system has been designed for future enhancements.

Potential additions include:

- Local embedding models
- Dedicated vector databases
- Multi-modal retrieval
- Image embeddings
- Audio embeddings
- Knowledge graph integration
- Personalized ranking
- Memory timeline
- Cross-device synchronization

---

# Design Decisions

## Why Retrieval-Augmented Generation?

The language model should answer questions using the user's own notes rather than relying on general knowledge.

---

## Why Semantic Search?

Keyword search fails when wording differs.

Semantic search retrieves notes based on meaning.

---

## Why Context Building?

Sending only relevant context reduces:

- Cost
- Latency
- Hallucinations

while improving answer quality.

---

# Summary

AuraNote AI implements a Personal Knowledge Retrieval system using Retrieval-Augmented Generation principles. By retrieving semantically relevant notes before invoking the language model, the application provides personalized, grounded, and context-aware responses while reducing hallucinations. This architecture transforms a collection of voice notes into an intelligent personal knowledge assistant capable of conversational search and reasoning.