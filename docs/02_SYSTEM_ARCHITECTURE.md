# 02. System Architecture

# AuraNote AI - System Architecture

---

# Overview

AuraNote AI is designed as a modular, AI-powered, offline-first mobile application that transforms voice recordings into structured, searchable knowledge.

The system follows a layered architecture that separates the user interface, business logic, AI processing pipeline, data persistence, and external services. This separation improves maintainability, scalability, and testability while allowing individual components to evolve independently.

The architecture emphasizes:

- Modular design
- Offline-first experience
- AI-first workflows
- Production-ready scalability
- Separation of concerns
- Type safety
- Observability

---

# Architecture Goals

The primary architectural goals are:

- Modular and maintainable codebase
- Offline-first functionality
- AI-powered knowledge management
- Fast local performance
- Production-ready scalability
- Clear separation between UI and AI logic
- Easy integration of future AI models
- Reliable synchronization
- Secure user authentication

---

# High-Level Architecture

```mermaid
flowchart TD

A[React Native App] --> B[Expo API Routes]

B --> C[Authentication]
B --> D[Speech-to-Text]
B --> E[AI Pipeline]

D --> F[ElevenLabs]

E --> G[OpenAI GPT-4o-mini]

G --> H[Summary Agent]
G --> I[Task Agent]
G --> J[Reminder Agent]
G --> K[Tag Agent]
G --> L[Embedding Agent]

L --> M[(SQLite Database)]

M --> N[Semantic Search]

N --> O[AI Chat]
```

---

# Complete System Architecture

```mermaid
flowchart TD

UI[React Native App<br/>Expo Router]

AUTH[Clerk Authentication]

STATE[Zustand + React Query]

DB[(SQLite + Drizzle ORM)]

API[Expo API Routes]

ELEVEN[ElevenLabs Scribe]

GPT[OpenAI GPT-4o-mini]

RC[RevenueCat]

ORCH[AI Orchestrator]

SUM[Summary Agent]

TASK[Task Agent]

REM[Reminder Agent]

TAG[Classification Agent]

EMBED[Embedding Agent]

VECTOR[(Embeddings)]

RAG[Semantic Search]

CHAT[AI Chat]

UI --> AUTH
UI --> STATE
UI --> DB

STATE --> API

API --> ELEVEN
API --> GPT
API --> RC

GPT --> ORCH

ORCH --> SUM
ORCH --> TASK
ORCH --> REM
ORCH --> TAG
ORCH --> EMBED

EMBED --> VECTOR

VECTOR --> RAG

RAG --> CHAT

CHAT --> UI
```

---

# Architectural Layers

The system is divided into six logical layers.

## 1. Presentation Layer

Responsible for user interaction.

Components:

- React Native
- Expo Router
- Reanimated
- UI Components

Responsibilities:

- Navigation
- Recording interface
- Note management
- Search interface
- AI Chat interface
- Settings

---

## 2. Application Layer

Responsible for application logic.

Components:

- Zustand
- React Query
- Services
- Hooks

Responsibilities:

- State management
- API communication
- Local caching
- Business logic

---

## 3. AI Processing Layer

Responsible for understanding user recordings.

Components:

- AI Orchestrator
- Summary Agent
- Task Agent
- Reminder Agent
- Classification Agent
- Embedding Agent

Responsibilities:

- Generate summaries
- Extract tasks
- Detect reminders
- Generate embeddings
- Classify notes

---

## 4. Data Layer

Responsible for persistence.

Components:

- SQLite
- Drizzle ORM

Responsibilities:

- Store notes
- Store transcripts
- Store embeddings
- Store reminders
- Offline storage

---

## 5. External Services

External APIs used by AuraNote.

Services include:

- Clerk
- ElevenLabs
- OpenAI
- RevenueCat
- Sentry

---

## 6. Intelligence Layer

Provides intelligent retrieval.

Components:

- Vector Embeddings
- Semantic Search
- AI Chat

Responsibilities:

- Similarity Search
- Context Retrieval
- Natural Language Question Answering

---

# Component Responsibilities

| Component | Responsibility |
|------------|----------------|
| React Native | User Interface |
| Expo Router | Navigation |
| Clerk | Authentication |
| SQLite | Local Storage |
| Drizzle ORM | Database ORM |
| React Query | Server State |
| Zustand | Global State |
| ElevenLabs | Speech-to-Text |
| OpenAI | AI Reasoning |
| RevenueCat | Subscription Management |
| Sentry | Monitoring |
| AI Orchestrator | Coordinate AI Agents |
| Embedding Agent | Generate Vector Embeddings |
| RAG Engine | Semantic Retrieval |

---

# AI Processing Flow

Every voice note follows the same AI pipeline.

```mermaid
flowchart LR

A[Voice Recording]

B[Speech-to-Text]

C[Transcript]

D[Summary]

E[Task Extraction]

F[Reminder Detection]

G[Classification]

H[Embedding Generation]

I[(SQLite)]

J[Semantic Search]

A --> B

B --> C

C --> D

D --> E

E --> F

F --> G

G --> H

H --> I

I --> J
```

---

# Request Lifecycle

The following diagram illustrates how a user recording is processed.

```mermaid
sequenceDiagram

participant User

participant App

participant API

participant ElevenLabs

participant OpenAI

participant Database

User->>App: Record Voice

App->>Database: Save Audio

App->>API: Upload Audio

API->>ElevenLabs: Speech-to-Text

ElevenLabs-->>API: Transcript

API->>OpenAI: AI Processing

OpenAI-->>API: Structured Output

API->>Database: Save Note

Database-->>App: Update UI
```

---

# Multi-Agent Workflow

Instead of using one prompt, AuraNote distributes work across specialized agents.

```mermaid
flowchart TD

Transcript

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

Database
```

Each agent has one clearly defined responsibility.

This improves:

- Maintainability
- Prompt quality
- Reusability
- AI accuracy

---

# Semantic Search Architecture

```mermaid
flowchart TD

Question

↓

Embedding

↓

Similarity Search

↓

Top K Notes

↓

Context Builder

↓

OpenAI

↓

Answer
```

Semantic search allows users to retrieve notes using meaning rather than exact keywords.

---

# Data Flow

```text
Voice Recording

↓

Local Storage

↓

Speech-to-Text

↓

Transcript

↓

AI Processing

↓

Structured Metadata

↓

SQLite Database

↓

Embedding Generation

↓

Vector Index

↓

Semantic Search

↓

AI Chat
```

---

# Error Handling

AuraNote implements robust failure handling.

Examples include:

- Retry failed uploads
- Offline queue
- Background synchronization
- API timeout handling
- Structured AI validation using Zod
- Automatic error reporting through Sentry

---

# Scalability Considerations

The architecture is designed to evolve.

Future improvements may include:

- PostgreSQL backend
- Cloud synchronization
- Multi-device collaboration
- Local LLM inference
- MCP integration
- Distributed vector databases
- AI workflow scheduling

---

# Design Principles

AuraNote follows these software engineering principles:

- Separation of Concerns
- Single Responsibility Principle
- Feature-Based Architecture
- Offline-First Design
- AI-First Workflow
- Type Safety
- Modular Components
- Scalable Infrastructure

---

# Architectural Decisions

## Why SQLite?

Fast local storage with complete offline support.

---

## Why Drizzle ORM?

Type-safe SQL with lightweight performance.

---

## Why React Query?

Efficient caching and server synchronization.

---

## Why Zustand?

Minimal boilerplate for client state management.

---

## Why Multi-Agent AI?

Instead of relying on a single prompt, specialized AI agents improve output quality, maintainability, and extensibility.

---

## Why RAG?

Semantic retrieval enables users to interact with their knowledge base using natural language instead of keyword searches.

---

# Future Architecture

The current architecture has been designed with future expansion in mind.

Potential additions include:

- Team workspaces
- Shared knowledge bases
- Calendar integration
- Gmail integration
- Notion synchronization
- AI Meeting Assistant
- Local LLM support
- MCP-compatible external tools
- Real-time collaboration
- Cloud vector databases

---

# Summary

AuraNote AI adopts a modular, layered architecture that combines modern mobile development with production-grade AI engineering. By separating presentation, business logic, AI orchestration, and data persistence into independent layers, the system remains scalable, maintainable, and extensible. The use of specialized AI agents, Retrieval-Augmented Generation (RAG), offline-first storage, and structured AI outputs positions AuraNote as a robust foundation for intelligent personal knowledge management.                  
                   
                   
                   
                   
                   
                   
                    ┌──────────────────────────────┐
                    │      React Native App        │
                    │        (Expo Router)         │
                    └──────────────┬───────────────┘
                                   │
                 ┌─────────────────┼──────────────────┐
                 │                 │                  │
         Authentication      Local Database      State Management
             (Clerk)      (SQLite + Drizzle)   (Zustand + React Query)
                 │                 │                  │
                 └─────────────────┴──────────────────┘
                                   │
                          API Route Layer
                                   │
                ┌──────────────────┼──────────────────┐
                │                  │                  │
          ElevenLabs          OpenAI LLM         RevenueCat
          (Transcribe)      (Summaries, AI)    (Subscriptions)
                │                  │
                └──────────────────┴──────────────────┐
                                                       │
                                              AI Orchestrator
                                                       │
          ┌────────────┬─────────────┬────────────┬─────────────┐
          │            │             │            │             │
     Summary Agent  Task Agent  Reminder Agent  Tag Agent  Embedding Agent
          │            │             │            │             │
          └────────────┴─────────────┴────────────┴─────────────┘
                               │
                     SQLite + Embeddings
                               │
                               ▼
                      Semantic Search (RAG)
                               │
                               ▼
                           AI Chat


