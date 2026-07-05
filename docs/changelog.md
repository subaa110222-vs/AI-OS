# Changelog - AI OS

All notable changes to the AI OS project will be documented in this file.

---

## [0.1.0] - 2026-07-04

### Added
- **Project Structure**: Initialized Next.js 14 App Router, TypeScript, and Vanilla CSS Modules.
- **Custom JSON Document Database**: Created atomic file-writing db engine (`lib/db/json-db.ts`) with serialized queue writing.
- **Data Repositories**: Implemented `UserRepository`, `ProfileRepository`, `ChatRepository`, and `MemoryRepository` mapping data collections.
- **Cryptographic Session Handler**: Created AES-256-GCM authenticated cookie session utilities and PBKDF2 password hashing.
- **Modular AI Client**: Designed pluggable `AIProvider` wrapper and integrated the Google Gemini 2.5 Flash SDK.
- **Memory Service**: Programmed background memory extraction prompting and context compiling.
- **AI Orchestrator**: Built the central brain (`lib/ai/orchestrator.ts`) managing the entire AI chat flow.
- **Documentation Suite**: Added startup documents under `docs/` (`vision.md`, `architecture.md`, `roadmap.md`, `product_principles.md`).
