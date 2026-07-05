# AI OS - Product Principles & Design Values

These principles guide every feature, design decision, and technical implementation in AI OS.

---

## 🧠 1. AI Always Remembers the User
* **Core Philosophy**: A user should never have to repeat their context. The AI must remember their current major goals, active stack, target institutions, and style preferences.
* **Technical Translation**: Every conversation prompt must load the user profile and memories, injecting them into the system prompt *before* the model answers.

## 🔍 2. Every Recommendation Explains "Why"
* **Core Philosophy**: Raw advice is dry. Explaining the reasoning builds trust and provides educational value.
* **Technical Translation**: The chat system prompt dictates: *"Always explain why you recommend things. Do not just output steps; explain the underlying rationale."*

## ❓ 3. AI Asks Questions Before Advising
* **Core Philosophy**: A good advisor does not jump to conclusions on incomplete data.
* **Technical Translation**: Prompt instructions require the model to ask clarifying questions rather than making assumptions when user queries are vague.

## 🎛️ 4. Users Remain in Control
* **Core Philosophy**: AI is a co-pilot, not an autocrat. Critical decisions (like memory edits, project selections, or account deletions) must require explicit user approval.
* **Technical Translation**: Backend APIs only carry out actions requested explicitly by user interactions.

## 📉 5. Reduce Cognitive Load
* **Core Philosophy**: Modern productivity apps overwhelm users with fields, metrics, and alerts. AI OS must feel like a calm, distraction-free environment.
* **Technical Translation**: Minimal widgets on the dashboard. Bento Grid cards present information in flat hierarchies. Layouts use clear typography and generous spacing.

## 🎨 6. Premium Brutalist Aesthetics
* **Core Philosophy**: A startup interface must feel premium, alive, and modern. Modern Brutalism (dark mode first, high contrast, stark borders, heavy drop-shadows, uppercase labels) stands out and feels intentional.
* **Technical Translation**: Pure CSS Modules, no generic templates. Thick borders (`3px solid var(--accent-border)`), flat neon colors, smooth animations.

## 🛡️ 7. Privacy First
* **Core Philosophy**: Memory storage must be secure and transparent.
* **Technical Translation**: Custom AES-256-GCM session cookies. Memories are stored in structured tables, readable and editable, rather than hidden in vector indexes that users cannot audit.
