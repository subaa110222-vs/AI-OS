# AI OS - Product Roadmap (Version 0.2 and 0.3)

This roadmap outlines the plan for expanding the AI OS MVP over the next 2-3 years.

---

## 🚀 Version 0.2: Scaling & Integrations (Mid-Term)

### 1. Database Upgrade
* **Migration**: Swap the JSON-based repository implementation with **Prisma ORM** connecting to a hosted **PostgreSQL** database.
* **Vector Embeddings**: Set up pgvector to support semantic vector-based memory searches, allowing the system to scale to thousands of memory snippets per user.

### 2. External Service Integrations (The Connected OS)
* **Google Calendar**: Read upcoming events; automatically warn users about deadlines or coordinate study sessions around their classes.
* **Google Mail (Gmail)**: Scan incoming emails for internship offers, university updates, or teacher notices, drafting replies automatically.
* **GitHub**: Sync coding repositories; track languages studied, analyze project structures, and auto-suggest changes to their README or code style.
* **LinkedIn**: Track job applications, automate outreach, and surface networking recommendations.

### 3. Memory Center UI
* **Transparency & Control**: Implement a dedicated dashboard section showing all saved memories.
* **CRUD Operations**: Allow users to manually add, edit, or delete memories, aligning with data privacy principles.

---

## 🌌 Version 0.3: Autonomous Actions & Orchestration (Long-Term)

### 1. Multi-Model AI Routing (AI Agent Mesh)
* **Intelligent Routing**: Orchestrate complex requests. For example, route quick chat to small models (Gemini 2.5 Flash), complex coding tasks to larger reasoning models (Gemini Pro / Claude 3.5 Sonnet), and memory indexing to specialized local embedders.
* **Cost & Speed Optimization**: Save tokens and minimize latency.

### 2. Proactive Actions
* **Morning Briefs**: Push notification morning briefing (combining emails, weather, calendar, and daily challenges) explaining *why* they should focus on specific goals today.
* **Offline Agents**: Let AI OS work in the background. For example, search for internship opportunities, filter relevant ones, write draft cover letters, and queue them for user review.
* **Task Automation**: Execute workflows (e.g. "Draft an update, push it to my GitHub repository, and update my LinkedIn summary").
