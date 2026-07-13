# 🎙️ AuraNote AI
## AI-Powered Voice Notes & Second Brain

---

# Project Overview

AuraNote AI is an AI-powered voice notes application built with React Native and Expo.

Instead of simply recording voice notes, AuraNote understands them using multiple AI agents that can:

- Transcribe speech
- Generate summaries
- Extract tasks
- Detect reminders
- Organize notes automatically
- Perform semantic search using RAG
- Chat with your notes
- Sync across devices

The project follows a production-ready architecture using modern AI engineering practices.

---

# Tech Stack

## Mobile

- React Native
- Expo SDK
- Expo Router
- TypeScript

## Authentication

- Clerk
    - Email
    - Google
    - Apple

## Database

- Expo SQLite
- Drizzle ORM

## State Management

- Zustand
- React Query

## AI

- ElevenLabs Scribe
- OpenAI GPT-4o-mini
- Vercel AI SDK
- Zod

## Search

- Vector Embeddings
- RAG

## Monitoring

- Sentry

## Payments

- RevenueCat

## Deployment

- EAS Hosting

---

# Project Roadmap

---

# Phase 1 — Project Setup

## Goal

Create the application skeleton.

### Tasks

- Initialize Expo project
- Configure Expo Router
- Configure TypeScript
- Install ESLint
- Install Prettier
- Configure absolute imports
- Configure environment variables
- Setup Drizzle ORM
- Setup SQLite
- Configure Zustand
- Configure React Query
- Configure Sentry
- Create project folders

### Deliverables

✅ Running application

---

# Phase 2 — Authentication

## Goal

User account management.

### Features

- Email Login
- Email Signup
- Google Login
- Apple Login
- Forgot Password
- Session Persistence
- Protected Routes

### Deliverables

✅ Authenticated application

---

# Phase 3 — Local Database

## Goal

Offline-first architecture.

### Database Tables

Users

Notes

Folders

Tasks

Tags

Embeddings

Settings

Sync Queue

### Features

- CRUD operations
- Local storage
- Database migrations

### Deliverables

✅ Offline database

---

# Phase 4 — Audio Recording

## Goal

Record voice notes.

### Features

- Start recording
- Pause
- Resume
- Stop
- Playback
- Delete
- Rename recording

### Deliverables

✅ Audio recording works

---

# Phase 5 — Speech-to-Text

## Goal

Convert recordings into text.

### Pipeline

Audio

↓

Upload

↓

Speech-to-Text

↓

Transcript

### Features

- ElevenLabs Scribe
- Retry mechanism
- Error handling
- Progress indicator

### Deliverables

✅ Accurate transcripts

---

# Phase 6 — AI Processing

## Goal

Analyze every transcript.

### AI Outputs

Title

Summary

Keywords

Category

Priority

Mood

Language

Sentiment

Estimated Reading Time

### Deliverables

✅ AI enriched notes

---

# Phase 7 — Task Extraction

## Goal

Automatically create todos.

### AI detects

Tasks

Meetings

Phone Numbers

Emails

Dates

Deadlines

Shopping Lists

Appointments

### Example

Input

Call Sarah tomorrow at 5 PM.

Output

Task:
Call Sarah

Reminder:
Tomorrow 5 PM

Priority:
Medium

### Deliverables

✅ Structured tasks

---

# Phase 8 — AI Agent Workflow

## Goal

Use specialized AI agents.

## Agent 1

Transcription Agent

Responsibilities

- Clean transcript
- Remove filler words

---

## Agent 2

Summary Agent

Responsibilities

- Summary
- Keywords
- Title

---

## Agent 3

Task Agent

Responsibilities

- Todos
- Meetings
- Deadlines

---

## Agent 4

Reminder Agent

Responsibilities

- Suggest reminders
- Suggest calendar events

---

## Agent 5

Knowledge Agent

Responsibilities

- Generate embeddings
- Store vectors

### Deliverables

✅ Multi-agent pipeline

---

# Phase 9 — Semantic Search

## Goal

Search by meaning instead of keywords.

### Features

Embedding Generation

Vector Search

Semantic Similarity

Related Notes

### Example

"What did I say about internship?"

Returns every related voice note.

### Deliverables

✅ AI Search

---

# Phase 10 — AI Chat

## Goal

Talk to your notes.

### Example Questions

Summarize all meetings.

What are my pending tasks?

Show startup ideas.

What promises did I make?

### Deliverables

✅ Personal AI assistant

---

# Phase 11 — Smart Dashboard

## Dashboard

Today's Tasks

Upcoming Meetings

Recent Notes

Ideas

Completed Tasks

Most Discussed Topics

Productivity Graph

Weekly Summary

### Deliverables

✅ Analytics dashboard

---

# Phase 12 — Cloud Sync

## Goal

Sync data across devices.

### Features

Background Sync

Conflict Resolution

Offline Queue

Automatic Upload

### Deliverables

✅ Multi-device sync

---

# Phase 13 — Premium Features

RevenueCat

### Free

20 Notes

Basic AI

### Premium

Unlimited Notes

Unlimited AI

Semantic Search

AI Chat

Meeting Mode

Priority Support

---

# Phase 14 — Production

### Monitoring

Sentry

Crash Reports

Performance Monitoring

Logs

Tracing

### CI/CD

GitHub Actions

Expo Build

EAS Deploy

### Deliverables

✅ Production-ready app

---

# Future Features

- AI Voice Commands
- AI Daily Journal
- AI Memory Timeline
- AI Habit Detection
- AI Weekly Reports
- AI Calendar Integration
- WhatsApp Voice Import
- Meeting Recording Mode
- Voice Translation
- Multi-language Support