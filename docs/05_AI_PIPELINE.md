# 05. AI Pipeline

## Stages
1. Ingest: normalize text/audio
2. Chunk: fixed + recursive splitter
3. Embed: OpenAI `text-embedding-3-small`
4. Store: pgvector with HNSW index
5. Retrieve: hybrid BM25 + vector search
6. Rerank: cross-encoder top-k
7. Generate: GPT-4o-mini with citations

## Prompting
- Personas in `/ai/prompts`
- JSON schema outputs via `strict: true`
- Streaming responses where supported

## Guardrails
- Max output tokens capped
- PII redaction before storage
- Factuality citations required

## Evaluation
- RAGAS metrics (faithfulness, relevancy)
- LLM-as-judge on summaries
