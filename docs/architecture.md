# AI OS - Architecture Documentation

This document describes the technical architecture of the AI OS (v0.1) Web Application.

## System Flow

```
User Browser
    │ (Next.js Page Client)
    ▼
Next.js Route Handler (API Endpoint)
    │ (Validates HTTP Session Cookie)
    ▼
AI Orchestrator (lib/ai/orchestrator.ts)
    │
    ├─► Reads User Profile from ProfileRepository
    ├─► Reads User Memories from MemoryRepository/MemoryService
    │
    ▼
Prompt Builder (lib/prompt/templates.ts)
    │ (Assembles Contextual System Prompt & History)
    ▼
AI Provider (Gemini 2.5 Flash Wrapper)
    │ (Streams chunks back to the user via SSE)
    ▼
Background Tasks
    │ (Asynchronous Memory Extraction Service)
    ▼
Database Writer (Atomic JSON DB writes)
```

## Key Modules

### 1. Database & Repository Layer (`lib/db/`, `lib/repositories/`)
To bypass native binary compilation errors on local systems (specifically Windows machines without full MSBuild tools), AI OS implements a light, asynchronous document store (`data/db.json`).
* **Atomic Writing**: Writes are performed by writing to a temporary file (`db.json.tmp`) and executing a rename. Writes are queued via a promise chain to prevent race conditions during concurrent requests.
* **Decoupled Architecture**: All database calls are abstracted through Repository classes (`UserRepository`, `ProfileRepository`, `ChatRepository`, `MemoryRepository`). In Version 0.2, migrating to Prisma or PostgreSQL will only require updating the Repository classes, leaving API routes and services untouched.

### 2. Session Management (`lib/session/`)
We use cookie-based custom sessions.
* **Authentication**: Password encryption uses Node's native `crypto.pbkdf2` hashing.
* **Tokens**: Session tokens are encrypted using AES-256-GCM symmetric encryption. Deriving keys from `JWT_SECRET` provides authenticated encryption, preventing client-side session forgery.
* **Session Lifetime**: Set to 7 days, managed via secure, HttpOnly, SameSite lax cookies.

### 3. AI Orchestrator (`lib/ai/`)
The `AIOrchestrator` coordinates prompt compilation, AI streaming, and message persistence.
* **Pluggable Providers**: Defines an `AIProvider` interface. The `GeminiProvider` implements this. Swapping to Claude, DeepSeek, or OpenAI is as simple as implementing the interface and updating the active provider singleton.
* **Prompt Assembly**: The Orchestrator queries repositories for active memories and profiles, then compiles them into a custom system instructions block, ensuring Gemini has a complete contextual understanding of the user.

### 4. Memory Extraction Loop (`lib/services/`)
* **Structured Facts**: The system extracts facts, goals, preferences, skills, achievements, and challenges.
* **Async Extraction**: Rather than blocking the user's chat stream, memory mining runs as a post-response asynchronous task, maintaining high UI responsiveness.
