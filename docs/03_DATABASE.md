# 03. Database Design

# AuraNote AI - Database Design

---

# Overview

AuraNote AI follows an **offline-first database architecture** built on **SQLite** with **Drizzle ORM**. The database serves as the central source of truth for the application, enabling users to record, organize, search, and interact with their voice notes even without an internet connection.

The schema is designed to support:

- Voice note storage
- AI-generated metadata
- Task management
- Semantic search
- Offline synchronization
- Subscription management
- Future cloud synchronization

---

# Database Design Goals

The database has been designed with the following principles:

- Offline-first
- Fast local queries
- AI-ready
- Scalable schema
- Minimal redundancy
- Easy synchronization
- Type-safe with Drizzle ORM

---

# Database Architecture

```mermaid
flowchart TD

A[React Native App]

B[(SQLite Database)]

C[Drizzle ORM]

D[React Query]

E[Zustand]

A --> D

A --> E

D --> C

C --> B
```

---

# Entity Relationship Diagram

```mermaid
erDiagram

USERS {
    string id PK
    string clerk_id
    string email
    string name
    string avatar_url
    datetime created_at
    datetime updated_at
}

FOLDERS {
    string id PK
    string user_id FK
    string name
    string color
    string icon
    datetime created_at
}

NOTES {
    string id PK
    string user_id FK
    string folder_id FK
    string title
    text transcript
    text summary
    string audio_path
    int duration
    string language
    string category
    string mood
    string priority
    datetime created_at
    datetime updated_at
}

TASKS {
    string id PK
    string note_id FK
    string title
    text description
    datetime due_date
    string priority
    boolean completed
    datetime created_at
}

REMINDERS {
    string id PK
    string note_id FK
    string title
    datetime reminder_time
    boolean completed
}

TAGS {
    string id PK
    string name
    string color
}

NOTE_TAGS {
    string note_id FK
    string tag_id FK
}

EMBEDDINGS {
    string id PK
    string note_id FK
    string embedding_model
    string embedding_version
    string embedding_hash
    datetime created_at
}

SYNC_QUEUE {
    string id PK
    string entity_type
    string entity_id
    string operation
    string status
    int retries
    datetime created_at
}

SETTINGS {
    string user_id PK
    string theme
    string language
    boolean notifications_enabled
    boolean auto_sync
}

SUBSCRIPTIONS {
    string id PK
    string user_id FK
    string plan
    string status
    datetime expires_at
}

USERS ||--o{ NOTES : owns
USERS ||--o{ FOLDERS : creates
USERS ||--|| SETTINGS : has
USERS ||--|| SUBSCRIPTIONS : owns

FOLDERS ||--o{ NOTES : contains

NOTES ||--o{ TASKS : generates
NOTES ||--o{ REMINDERS : creates
NOTES ||--|| EMBEDDINGS : indexed_by
NOTES ||--o{ NOTE_TAGS : has

TAGS ||--o{ NOTE_TAGS : assigned_to
```

---

# Database Tables

## Users

Stores authenticated user information.

| Column | Type | Description |
|---------|------|-------------|
| id | TEXT | Primary Key |
| clerk_id | TEXT | Clerk User ID |
| email | TEXT | Email Address |
| name | TEXT | Full Name |
| avatar_url | TEXT | Profile Image |
| created_at | DATETIME | Created Timestamp |
| updated_at | DATETIME | Updated Timestamp |

---

## Notes

Stores every voice recording and its AI-generated metadata.

| Column | Type | Description |
|---------|------|-------------|
| id | TEXT | Primary Key |
| user_id | TEXT | Owner |
| folder_id | TEXT | Folder |
| title | TEXT | AI Generated Title |
| transcript | TEXT | Full Transcript |
| summary | TEXT | AI Summary |
| audio_path | TEXT | Local Audio Path |
| duration | INTEGER | Seconds |
| language | TEXT | Detected Language |
| category | TEXT | AI Category |
| mood | TEXT | Detected Mood |
| priority | TEXT | AI Priority |
| created_at | DATETIME | Created Time |
| updated_at | DATETIME | Updated Time |

---

## Folders

Groups notes into collections.

| Column | Type |
|---------|------|
| id | TEXT |
| user_id | TEXT |
| name | TEXT |
| color | TEXT |
| icon | TEXT |

---

## Tasks

AI-generated tasks extracted from notes.

| Column | Type |
|---------|------|
| id | TEXT |
| note_id | TEXT |
| title | TEXT |
| description | TEXT |
| due_date | DATETIME |
| priority | TEXT |
| completed | BOOLEAN |

---

## Reminders

Stores reminder suggestions extracted by AI.

| Column | Type |
|---------|------|
| id | TEXT |
| note_id | TEXT |
| title | TEXT |
| reminder_time | DATETIME |
| completed | BOOLEAN |

---

## Tags

Stores reusable tags.

| Column | Type |
|---------|------|
| id | TEXT |
| name | TEXT |
| color | TEXT |

---

## Note_Tags

Many-to-many relationship.

| Column | Type |
|---------|------|
| note_id | TEXT |
| tag_id | TEXT |

---

## Embeddings

Stores metadata related to vector embeddings used for semantic search.

> **Note:** This table intentionally stores metadata rather than the full embedding vector. Full vectors may be stored locally in a future version or generated on demand, depending on the chosen retrieval strategy.

| Column | Type |
|---------|------|
| id | TEXT |
| note_id | TEXT |
| embedding_model | TEXT |
| embedding_version | TEXT |
| embedding_hash | TEXT |
| created_at | DATETIME |

---

## Sync Queue

Tracks local operations waiting to synchronize.

| Column | Type |
|---------|------|
| id | TEXT |
| entity_type | TEXT |
| entity_id | TEXT |
| operation | TEXT |
| status | TEXT |
| retries | INTEGER |

---

## Settings

Stores application preferences.

| Column | Type |
|---------|------|
| user_id | TEXT |
| theme | TEXT |
| language | TEXT |
| notifications_enabled | BOOLEAN |
| auto_sync | BOOLEAN |

---

## Subscriptions

Stores premium subscription status.

| Column | Type |
|---------|------|
| id | TEXT |
| user_id | TEXT |
| plan | TEXT |
| status | TEXT |
| expires_at | DATETIME |

---

# Database Relationships

```mermaid
flowchart TD

User

User --> Notes

User --> Folders

User --> Settings

User --> Subscription

Notes --> Tasks

Notes --> Reminders

Notes --> Embeddings

Notes --> Tags
```

---

# Data Lifecycle

```mermaid
flowchart LR

A[Record Audio]

B[Create Note]

C[Speech-to-Text]

D[Generate Summary]

E[Extract Tasks]

F[Generate Embedding Metadata]

G[(SQLite)]

H[Semantic Search]

A --> B

B --> C

C --> D

D --> E

E --> F

F --> G

G --> H
```

---

# Indexing Strategy

To improve query performance, the following indexes will be created:

| Table | Indexed Columns |
|---------|----------------|
| notes | user_id |
| notes | created_at |
| notes | category |
| notes | folder_id |
| tasks | note_id |
| tasks | completed |
| reminders | reminder_time |
| sync_queue | status |

---

# Database Migration Strategy

AuraNote uses **Drizzle ORM** migrations.

Migration rules:

- Never modify existing migrations.
- Create incremental migrations.
- Keep schema definitions in version control.
- Test every migration on fresh and existing databases.

---

# Future Expansion

The schema has been designed to support future features without requiring major redesigns.

Future tables may include:

- Team Workspaces
- Shared Notes
- Calendar Events
- AI Conversations
- Version History
- Audit Logs
- Cloud Sync Metadata
- Knowledge Graph
- AI Memory Timeline

---

# Design Decisions

### Why SQLite?

- Lightweight
- Offline-first
- Excellent mobile performance
- Zero configuration

---

### Why Drizzle ORM?

- Type-safe
- Modern TypeScript support
- Lightweight
- Easy migrations

---

### Why Normalize the Database?

Normalization reduces duplication while keeping the schema easy to extend for future AI features.

---

# Summary

AuraNote AI uses a modular, offline-first relational database built on SQLite and Drizzle ORM. The schema is optimized for storing voice notes, AI-generated insights, task extraction, semantic search metadata, and user preferences while remaining scalable for future cloud synchronization and collaborative features. This design provides a solid foundation for production-grade mobile AI applications.
