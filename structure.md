AuraNote/
│
├── .github/
│   └── workflows/
│       ├── lint.yml
│       ├── test.yml
│       ├── build.yml
│       └── deploy.yml
│
├── app/                           # Expo Router
│   ├── (auth)/
│   ├── (tabs)/
│   ├── note/
│   ├── onboarding/
│   ├── paywall/
│   ├── modal/
│   ├── api/                       # Server API Routes
│   ├── +not-found.tsx
│   └── _layout.tsx
│
├── assets/
│   ├── fonts/
│   ├── icons/
│   ├── illustrations/
│   ├── animations/
│   ├── sounds/
│   └── images/
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── audio/
│   ├── notes/
│   ├── tasks/
│   ├── search/
│   ├── chat/
│   └── common/
│
├── features/
│   ├── auth/
│   ├── notes/
│   ├── audio/
│   ├── transcription/
│   ├── ai/
│   ├── rag/
│   ├── chat/
│   ├── tasks/
│   ├── reminders/
│   ├── analytics/
│   ├── sync/
│   └── subscriptions/
│
├── agents/                        # AI Agent implementations
│   ├── transcription.agent.ts
│   ├── summary.agent.ts
│   ├── task.agent.ts
│   ├── reminder.agent.ts
│   ├── embedding.agent.ts
│   ├── classification.agent.ts
│   └── orchestrator.ts
│
├── ai/
│   ├── prompts/
│   ├── schemas/
│   ├── models/
│   ├── evaluation/
│   ├── embeddings/
│   └── pipelines/
│
├── lib/
│   ├── clerk/
│   ├── drizzle/
│   ├── sentry/
│   ├── revenuecat/
│   ├── elevenlabs/
│   ├── openai/
│   ├── react-query/
│   └── utils/
│
├── database/
│   ├── schema/
│   ├── migrations/
│   ├── seed/
│   └── queries/
│
├── services/
│   ├── audio.service.ts
│   ├── transcription.service.ts
│   ├── ai.service.ts
│   ├── rag.service.ts
│   ├── embedding.service.ts
│   ├── sync.service.ts
│   ├── notification.service.ts
│   ├── analytics.service.ts
│   └── subscription.service.ts
│
├── hooks/
│
├── store/
│
├── types/
│
├── constants/
│
├── config/
│
├── styles/
│
├── utils/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   └── ai/
│
├── scripts/
│
├── docs/
│   ├── 01_PROJECT_OVERVIEW.md
│   ├── 02_SYSTEM_ARCHITECTURE.md
│   ├── 03_DATABASE.md
│   ├── 04_API.md
│   ├── 05_AI_PIPELINE.md
│   ├── 06_AGENT_WORKFLOW.md
│   ├── 07_RAG.md
│   ├── 08_SECURITY.md
│   ├── 09_DEPLOYMENT.md
│   ├── 10_TESTING.md
│   ├── 11_MONITORING.md
│   ├── 12_COST_ANALYSIS.md
│   ├── 13_ROADMAP.md
│   │
│   ├── diagrams/
│   │   ├── architecture.png
│   │   ├── er-diagram.png
│   │   ├── sequence.png
│   │   ├── rag.png
│   │   └── deployment.png
│   │
│   └── adr/
│       ├── ADR-001-Database.md
│       ├── ADR-002-LLM.md
│       ├── ADR-003-RAG.md
│       └── ADR-004-State.md
│
├── .env.example
├── app.json
├── drizzle.config.ts
├── package.json
├── tsconfig.json
├── README.md
├── LICENSE
├── CONTRIBUTING.md
├── CHANGELOG.md
└── PROJECT_ROADMAP.md