<div align="center">

<img src="public/images/lumi-avatar.jpg" alt="Lumi — AI Emotional Companion inside EchoSoul" width="128" style="border-radius: 50%;" />

# EchoSoul – AI Emotional Companion

### **Powered by Lumi – Your Personal Inner Voice.**

*Your Inner Voice. Your Safe Space. Your Emotional Companion.*

<p>
  <a href="https://echosoul-brown.vercel.app">
    <img src="https://img.shields.io/badge/Live_Demo-Vercel-B9A7F5?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo on Vercel" />
  </a>
  <img src="https://img.shields.io/badge/Next.js-15.3-9B7EDE?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-19-D495C6?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-8E74E6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5.8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-C8A2E8?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Supabase-Auth_%26_PostgreSQL-E6A4B4?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/AI-Gemini_%7C_OpenAI_%7C_Anthropic-A685E2?style=for-the-badge&logo=sparkles&logoColor=white" alt="Multi-Provider AI" />
</p>

<p>
  EchoSoul is an AI-powered emotional companion, personal diary, mood tracker, and self-discovery sanctuary designed to help people express feelings freely, understand their inner patterns, and reflect without judgment.
</p>

<img src="public/images/echosoul-hero.jpg" alt="EchoSoul pastel sanctuary illustration" width="680" />

<p>
  <a href="#-about-echosoul">About</a> •
  <a href="#-key-features">Features</a> •
  <a href="#-how-echosoul-works">How It Works</a> •
  <a href="#-what-makes-echosoul-unique">Why EchoSoul</a> •
  <a href="#-technology-stack">Tech Stack</a> •
  <a href="#-system-architecture">Architecture</a> •
  <a href="#-installation-and-setup">Setup</a> •
  <a href="#-developer-information">Developer</a>
</p>

</div>

---

## 📑 Table of Contents

1. [About EchoSoul](#-about-echosoul)
2. [Problem Statement and Solution](#-problem-statement-and-solution)
3. [Key Features](#-key-features)
4. [How EchoSoul Works](#-how-echosoul-works)
5. [What Makes EchoSoul Unique?](#-what-makes-echosoul-unique)
6. [Technology Stack](#%EF%B8%8F-technology-stack)
7. [Application Screenshots](#-application-screenshots)
8. [System Architecture](#-system-architecture)
9. [Installation and Setup](#-installation-and-setup)
10. [Future Enhancements](#-future-enhancements)
11. [Developer Information](#-developer-information)

---

## 💜 About EchoSoul

**EchoSoul** is a warm, bright-pastel digital safe space built for everyday emotional reflection. Rather than functioning as another cold productivity dashboard or generic Q&A chatbot, EchoSoul brings together empathetic AI conversation, private journaling, structured mood tracking, visual emotional insights, and gentle self-care practices under one cohesive roof.

Inside EchoSoul lives **Lumi** — your AI emotional companion and personal inner voice. Lumi is designed to listen before advising, validate mixed or difficult emotions without toxic positivity, respect healthy real-world boundaries, and help users put thoughtful words to what they are experiencing.

### Why It Was Developed
Most people experience rich, complex emotions every day but rarely have a calm, judgment-free place to pause and unpack them. Traditional blank notebooks can feel isolating when you don't know where to start, while standard AI chatbots often jump straight to generic advice or lack long-term personal reflection tools.

### Vision & Purpose
EchoSoul exists to make room for **every** emotion — joyful, tender, peaceful, anxious, or uncertain — without pressuring users to stay cheerful or keep unbroken streaks.

> **Important Boundary:** Lumi is an AI emotional companion created for warm reflection and self-awareness. It is **not** a human, a licensed therapist, or a substitute for professional mental health or crisis care.

---

## 🧩 Problem Statement and Solution

| The Challenge | EchoSoul's Approach |
| :--- | :--- |
| People often bottle up feelings out of fear of judgment or feeling like a burden. | Offers a private, soft, judgment-free digital sanctuary available anytime. |
| Blank journaling pages can overwhelm users who struggle to name complex emotions. | Pairs **15 selectable emotion tags**, **10 diary prompts**, an **Emotion Discovery Wheel**, and **Lumi's guided modes**. |
| Generic AI chatbots rush into cliché advice and lack emotional memory controls. | Enforces empathy-first system prompts, **6 selectable support modes**, **4 communication styles**, explicit memory toggles, and crisis safety guardrails. |
| Personal wellness data is sensitive and frequently lacks transparent consent controls. | Provides **Supabase Row-Level Security (RLS)**, opt-in AI journal analysis (`403` blocked without consent), full data export, and permanent deletion — plus a zero-cloud **Local Sanctuary Mode**. |

---

## ✨ Key Features

### 💬 AI Emotional Companion – Lumi
Meet **Lumi**, a dedicated full-screen conversational companion (`/lumi`) with a warm, thoughtful personality.
- **6 Switchable Support Modes:** *Listening*, *Comfort*, *Reflection*, *Motivation*, *Self-Discovery*, and *Let It Out*.
- **4 Communication Styles:** *Soft and gentle*, *Friendly and casual*, *Thoughtful and reflective*, and *Encouraging and motivational*.
- **10 Conversation Starters** for moments when finding the first sentence feels hard.
- **Full Chat Management:** Searchable conversation history, create new chats, delete individual threads, or wipe entire chat history.
- **Benefit:** Users feel genuinely heard in the tone and pace they need most at that moment.

### 🧠 AI-Powered Conversations
Built on a secure, server-side multi-provider AI route (`/api/lumi`) with strict Zod schema validation and sliding-window rate limiting (`30 req/min` per IP).
- **Multi-Provider Support:** Automatically selects **Gemini** (`gemini-2.5-flash`), **OpenAI** (`gpt-4o-mini`), or **Anthropic** (`claude-3-5-haiku-latest`) based on server-only environment variables (`AI_PROVIDER`, `AI_MODEL`).
- **Context & Memory Control:** Users can toggle whether Lumi references conversation history and recent mood summaries directly from the chat header or profile settings.
- **Explicit Demo Mode:** When no API key is configured, Lumi transparently runs an empathetic, non-repetitive local demo engine labeled clearly in the UI.
- **Compassionate Safety Guardrails:** Detects self-harm or crisis language and immediately surfaces real-world support resources (988 US/Canada, Tele-MANAS `14416` India, Samaritans `116 123` UK, and Find A Helpline) with a dedicated **Support** modal.
- **Benefit:** Safe, honest, API-key-protected AI conversations with zero vendor lock-in.

### 💗 Emotion Tagging & Mood Check-Ins
Designed to make checking in with yourself effortless and nuance-friendly — directly from the Home Dashboard (`/home`) and the Mood Tracker (`/mood`).
- **15 Expressive Emotions** with multi-select support (*Happy, Sad, Loved, Anxious, Angry, Peaceful, Lonely, Exhausted, Overwhelmed, Numb, Hopeful, Motivated, Grateful, Confused, Excited*).
- **Rich Wellbeing Dimensions:** Tracks mood intensity (`1–10`), energy level, sleep quality, stress level, social connection, reasons, and personal notes.
- **Emotional Weather Translation:** Automatically translates recorded emotions into gentle sky metaphors (*Sunny Skies, Peaceful Skies, Rainbow Weather, Soft Clouds, Gentle Rain, Passing Storm*).
- **Benefit:** Honors mixed feelings instead of forcing users into a single simplistic rating.

### 🎙️ Voice-Based Emotional Expression
Sometimes speaking feels easier than typing.
- Integrated **Web Speech API** microphone button right inside Lumi's chat composer.
- Captures speech-to-text transcripts directly into the message box with pulsing live state feedback and a graceful notice in unsupported browsers.
- **Benefit:** Enables hands-free, spontaneous emotional expression on supported browsers.

### 📖 Personal Emotional Diary & Letters to Myself
A calm, distraction-free journaling studio (`/diary`) with thoughtful extras.
- **Rich Text Editor:** Supports bold, italic, underline, headings, bullet lists, blockquotes, and HTML sanitization before rendering.
- **Drafts, Photos & Privacy:** Automatic draft autosave, optional photo attachments (up to 2.5 MB), multi-emotion tagging, privacy toggle, and full-screen distraction-free **Writing Mode**.
- **Discovery Tools:** **10 rotating journal prompts**, plus keyword search, emotion filter, and date filter.
- **Letters to Myself:** Write *Letter to Future Me* (with scheduled unlock date), *Letter to Past Me*, *Unsent Letter*, *Letter of Forgiveness*, *Letter of Gratitude*, or *Celebrating Growth*.
- **Benefit:** Turns journaling into a comforting ritual for both present clarity and future reflection.

### 📊 Mood Tracking and Visualization
Powered by **Recharts**, turning real stored check-ins into clean, color-coded visual storytelling (`/mood`).
- **Interactive Views:** Toggle seamlessly between **Weekly**, **Monthly**, and **Yearly** timeframes.
- **Visual Charts:** Intensity, Energy & Stress **Area Chart**, Emotional Tone **Distribution Donut Chart**, and **Emotion Frequency Bar Chart**.
- **Interactive Mood Calendar:** Color-coded monthly grid — click any past date to inspect recorded moods, weather metaphors, notes, and journal entries written that day.
- **Benefit:** Helps users spot meaningful emotional rhythms from their own real history.

### ✨ Emotional Insights and Analytics
A gentle reflection dashboard (`/insights`) backed by real stored data and an opt-in server endpoint (`/api/insights`, rate-limited to `15 req/min`).
- **Pattern Summaries:** Most frequent emotions, reflection habits, bright moments saved, recurring stressors, and keyword-extracted common topics.
- **Consent-Gated Weekly Reflection Report:** Strictly returns HTTP `403` unless the user explicitly opts into AI journal analysis. Non-diagnostic by design — never presents correlations as proven causes.
- **Benefit:** Transforms raw entries into kind, actionable self-awareness.

### 🌱 Personalized Self-Care Suggestions
An interactive wellness space (`/self-care`) tailored to how your heart feels right now.
- **"What Does Your Heart Need Right Now?"** — Choose *Comfort me*, *Make me smile*, *Help me relax*, *Motivate me*, *Just listen*, or *Help me understand myself* to unlock tailored activities and direct shortcuts.
- **Animated 1-Minute Breathing Lotus:** Guided `4-4-4-4` box breathing circle powered by Framer Motion.
- **5-4-3-2-1 Grounding Exercise:** Interactive step-by-step sensory anchor.
- **Gratitude Practice, Affirmation Card Deck & Mindful Breaks:** Each completed pause quietly earns bloom points for your Growth Garden.
- **Benefit:** Offers immediate, calming tools for stressful or tender moments.

### 🔐 User Authentication and Privacy
Privacy is treated as a first-class architectural requirement (`/auth`, `/profile`, `/api/account/delete`).
- **Dual-Mode Persistence:**
  - **Local Sanctuary Mode** (zero setup): Stores accounts per user in the browser with **PBKDF2 SHA-256** password hashing (100,000 iterations) — clearly labeled in the UI.
  - **Supabase Cloud Mode**: Full email signup, login, password recovery, session cookies via `@supabase/ssr`, and **13 PostgreSQL tables** protected with strict **Row-Level Security (`auth.uid() = user_id`)** plus a private `echosoul-media` storage bucket.
- **User Data Sovereignty:** Opt-in AI journal analysis, Lumi memory toggle, private-by-default journals, **JSON & Markdown export**, one-click conversation deletion, and permanent account deletion.
- **Benefit:** Deeply personal thoughts remain strictly under the user's control.

### 🌸 Unique EchoSoul Features
Additional thoughtful experiences housed across the **Growth Garden & Safe Space** (`/garden`), **Onboarding** (`/onboarding`), and **App Shell**:
- **🌷 My Growth Garden:** An animated SVG virtual garden that blooms *Sunlit Daisies, Peach Tulips, Lavender Sprigs, Mint Ferns, Butterflies, Blossom Trees, Sunflowers,* and a *Soft Rainbow Arc* as you reflect — **never punishing missed days**.
- **🌻 Little Joy Collection:** Save happy memories, compliments, gratitude notes, achievements, and photos.
- **💌 The Unsent Box:** A private vault for thoughts and messages you never plan to send.
- **🫧 My Safe Space:** Your personal shelf of daily anchors, favorite affirmations, reminders, and comforting photos.
- **🎨 Emotion Discovery Wheel:** Drill down from 6 core emotional families into 36 nuanced feeling words.
- **☁️ Rainy Day Mode:** Softens the entire interface with gentle lavender-blue hues, ambient animated raindrops, and quick links to grounding and Lumi.
- **🎨 4 Pastel Sanctuary Themes:** Switch between *Warm Peach*, *Soft Lavender*, *Mint Breeze*, and *Sunset Rose*.
- **👋 Gentle 5-Step Onboarding:** Skippable first-time personalization capturing your name, intentions, Lumi's communication style, reminder preferences, and AI consent.

---

## 🔄 How EchoSoul Works

```text
  1. Express  ──►  2. Understand  ──►  3. Connect  ──►  4. Reflect  ──►  5. Discover  ──►  6. Grow
```

| Stage | What Happens Inside EchoSoul |
| :--- | :--- |
| **1. Express** | Check in with how your heart feels, speak via voice input, write in your diary, or drop a note in *The Unsent Box*. |
| **2. Understand** | Tag multiple emotions, rate intensity/energy/sleep/stress, explore the **Emotion Discovery Wheel**, and view your **Emotional Weather**. |
| **3. Connect** | Talk to **Lumi** in the support mode and communication style that matches your moment — with crisis safety guardrails when needed. |
| **4. Reflect** | Revisit past dates on the interactive mood calendar, read your diary archive, or seal **Letters to Myself**. |
| **5. Discover** | Review Recharts trends, recurring topics, bright moments, stressors, and opt-in Weekly Reflection Reports. |
| **6. Grow** | Practice animated breathing, grounding, and gratitude as your **Growth Garden** blooms gently at your own pace. |

---

## 🌟 What Makes EchoSoul Unique?

| Capability | Traditional Journaling | Generic AI Chatbots | **EchoSoul (with Lumi)** |
| :--- | :---: | :---: | :---: |
| Private, distraction-free writing | ✅ | ❌ | ✅ Rich text + Focus Mode + Drafts |
| Empathetic, mode-aware conversations | ❌ | ⚠️ Generic tone | ✅ **6 modes + 4 styles** tailored to Lumi |
| Structured multi-emotion tracking | ❌ | ❌ | ✅ **15 emotions** + intensity, energy, sleep, stress |
| Real-data mood charts & calendar | ❌ | ❌ | ✅ Recharts + interactive date lookup |
| Voice-based emotional input | ❌ | ⚠️ Sometimes | ✅ Built-in Web Speech input |
| Consent-gated AI insights | ❌ | ❌ | ✅ Explicit opt-in (`403` blocked otherwise) |
| Crisis detection & helpline support | ❌ | ⚠️ Varies | ✅ Dedicated safety guard & Support modal |
| Non-punitive virtual Growth Garden | ❌ | ❌ | ✅ Blooms with care, never wilts on missed days |
| Letters to Future Self & Unsent Box | ⚠️ Manual | ❌ | ✅ Built-in with scheduled unlock dates |
| Zero-setup Local Sanctuary Mode | ✅ Offline | ❌ | ✅ Works locally OR with Supabase cloud sync |

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js `15.3` (App Router) & React `19.1` | Server/client rendering, routing, and API route handlers |
| **Language** | TypeScript `5.8` | End-to-end static type safety |
| **Styling & Design** | Tailwind CSS `v4` (`@tailwindcss/postcss`) | Bright pastel design system, responsive grids, Rainy Day Mode |
| **Animations** | Framer Motion `12.9` | Gentle page transitions, modals, drawers, and Breathing Lotus |
| **Icons** | Lucide React `0.503` | Clean, modern UI iconography |
| **Data Visualization** | Recharts `2.15` | Area, Bar, and Donut mood charts driven by real stored data |
| **Date Utilities** | date-fns `4.1` | Calendar math, timeframe filtering, friendly timestamps |
| **Validation** | Zod `3.24` | Strict server-side request payload validation |
| **Voice Input** | Web Speech API (Browser) | Optional voice-to-text input inside Lumi chat |
| **Backend & Database** | Supabase (`@supabase/supabase-js`, `@supabase/ssr`) & PostgreSQL | Email auth, session cookies, 13 RLS-protected tables, private media bucket |
| **Local Fallback** | Web Crypto API (PBKDF2 SHA-256) + `localStorage` | Private, zero-setup Local Sanctuary Mode |
| **AI Providers (Server-Only)** | Google Gemini / OpenAI / Anthropic REST APIs | Context-aware Lumi replies & opt-in Weekly Reflections (+ explicit Demo Engine) |
| **Deployment** | Vercel | Production hosting & serverless API execution |

### Supabase Database Schema (`supabase/migrations/001_initial_schema.sql`)
`profiles` · `user_preferences` · `emotion_tags` · `journal_entries` · `mood_checkins` · `conversations` · `messages` · `affirmations` · `selfcare_activities` · `personal_memories` · `future_letters` · `garden_progress` · `notification_preferences`

---

## 📸 Application Screenshots

### Brand Artwork (Included in Repository)

<div align="center">

| EchoSoul Sanctuary Artwork | Lumi – AI Emotional Companion Avatar |
| :---: | :---: |
| <img src="public/images/echosoul-hero.jpg" alt="EchoSoul hero sanctuary illustration" width="380" /> | <img src="public/images/lumi-avatar.jpg" alt="Lumi pastel avatar illustration" width="180" /> |

</div>

### UI Screenshot Gallery *(Placeholders — add captured PNGs under `docs/screenshots/`)*

| Screen | Preview Path | Description |
| :--- | :--- | :--- |
| **Home Dashboard** | `docs/screenshots/home-dashboard.png` | Personalized greeting, Emotional Weather badge, multi-emotion check-in, Lumi card, Daily Affirmation, and 7-day trend chart. |
| **Lumi AI Chat** | `docs/screenshots/lumi-ai-chat.png` | Full-screen pastel chat with 6 support modes, history sidebar, voice input, memory toggle, and Support modal. |
| **Emotional Diary** | `docs/screenshots/emotional-diary.png` | Rich text editor, distraction-free Writing Mode, prompts, photo attachments, and Letters to Myself. |
| **Mood Analysis** | `docs/screenshots/mood-analysis.png` | Recharts intensity/energy/stress trends, mood distribution donut, emotion frequency bars, and interactive calendar. |
| **Profile and Settings** | `docs/screenshots/profile-settings.png` | Avatar customization, Lumi style, pastel theme accents, reminder schedules, AI privacy toggles, and export/delete controls. |

> *Note: To keep this README honest and free of fabricated visuals, UI screenshot files will appear here once captured and committed to `docs/screenshots/`.*

---

## 🏗 System Architecture

```mermaid
flowchart TB
    subgraph Client["Client Layer (Next.js App Router + React 19)"]
        UI["Pages: Landing, Auth, Onboarding, Home, Lumi, Diary, Mood, Insights, Self-Care, Garden, Profile"]
        Shell["AppShell (Desktop Sidebar + Mobile Bottom Bar + Rainy Day Mode)"]
        Provider["EchoSoulProvider (Unified State & CRUD Layer)"]
        Voice["Web Speech API (Voice Input)"]
        Charts["Recharts + Framer Motion"]
    end

    subgraph API["Server-Side API Routes (Next.js)"]
        LumiAPI["POST/GET /api/lumi (Zod + Rate Limit 30/min)"]
        InsightsAPI["POST /api/insights (Zod + Consent 403 Guard + Rate Limit 15/min)"]
        DeleteAPI["POST /api/account/delete (Auth Check + Admin/RLS Wipe)"]
        Safety["Crisis Safety Guard (Keyword Detection + Helpline Resources)"]
        Engine["lumi-ai.ts (Provider Auto-Resolution + Prompt Builder)"]
    end

    subgraph AI["External AI Providers (Optional, Server-Only Keys)"]
        Gemini["Google Gemini API"]
        OpenAI["OpenAI API"]
        Anthropic["Anthropic API"]
        Demo["Explicitly-Labeled Local Demo Engine"]
    end

    subgraph Data["Dual-Mode Persistence"]
        Local["Local Sanctuary Mode (localStorage + PBKDF2 SHA-256)"]
        SupaAuth["Supabase Auth (SSR Session Cookies)"]
        SupaDB["PostgreSQL (13 Tables + Row-Level Security)"]
        SupaStore["Supabase Private Bucket (echosoul-media)"]
    end

    UI --> Shell
    UI --> Voice
    UI --> Charts
    UI --> Provider
    Provider -->|"When configured"| SupaAuth
    Provider -->|"When configured"| SupaDB
    Provider -->|"When configured"| SupaStore
    Provider -->|"Default zero-setup"| Local

    UI --> LumiAPI
    UI --> InsightsAPI
    Provider --> DeleteAPI

    LumiAPI --> Safety
    Safety -->|"Safe turn"| Engine
    Safety -->|"Crisis detected"| UI
    InsightsAPI --> Engine

    Engine --> Gemini
    Engine --> OpenAI
    Engine --> Anthropic
    Engine -->|"No API key"| Demo

    DeleteAPI --> SupaAuth
    DeleteAPI --> SupaDB
```

---

## 💻 Installation and Setup

### Prerequisites
- **Node.js** `18.18+` (tested on Node.js `24.13`)
- **npm** `9+`
- *(Optional)* A **Supabase** project for cloud auth, database sync, and media storage
- *(Optional)* An API key from **Google Gemini**, **OpenAI**, or **Anthropic** for live Lumi AI responses

### 1. Clone the Repository
```bash
git clone https://github.com/dharshininb/EchoSoul.git
cd EchoSoul
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy the included template to create your local environment file:

```bash
# macOS / Linux
cp .env.example .env.local

# Windows PowerShell
Copy-Item .env.example .env.local
```

> **Zero-Setup Option:** Leave `.env.local` blank to immediately run EchoSoul in **Local Sanctuary Mode** with Lumi's explicitly-labeled **Demo Mode**.

To enable cloud persistence and live AI, populate `.env.local` (never commit this file):

```env
# Supabase (Optional — Database + Auth + Storage)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
# Server-only: used for permanent account deletion via Supabase Admin API
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Lumi AI Provider (Server-Side Only — NEVER exposed to the browser)
AI_PROVIDER=auto            # auto | gemini | openai | anthropic
AI_MODEL=                   # Optional model override

GEMINI_API_KEY=             # Add one or more provider keys
OPENAI_API_KEY=
ANTHROPIC_API_KEY=

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

*(Optional)* If using Supabase, run the SQL migration in your Supabase SQL Editor:
```text
supabase/migrations/001_initial_schema.sql
```

### 4. Run the Application (Frontend & Server APIs)
Next.js serves both the frontend UI and backend API routes (`/api/lumi`, `/api/insights`, `/api/account/delete`) together:

```bash
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser. Click **Explore Demo Sanctuary (Local)** to preview populated sample data right away, or create your own account.

### 5. Verification & Production Commands
```bash
npm run typecheck   # TypeScript check (tsc --noEmit)
npm run lint        # ESLint check
npm run build       # Production build
npm run start       # Start production server
```

---

## 🔮 Future Enhancements

The following improvements are planned separately from currently implemented features:

- **Progressive Web App (PWA) & Web Push Notifications** for delivering scheduled mood, journaling, and future-letter reminders across mobile and desktop.
- **Distributed Rate Limiting (Redis / Upstash)** to replace the current in-memory limiter for multi-instance serverless scaling.
- **Cloud Photo Upload Wiring** connecting the rich text editor directly to signed URLs inside the pre-configured `echosoul-media` Supabase Storage bucket.
- **End-to-End Encrypted Journal Vault** with an optional user-held passphrase for zero-knowledge diary encryption.
- **Multilingual Lumi Conversations** and localized crisis helpline directories.
- **Automated E2E & Accessibility Testing Suite** (Playwright + axe-core) covering onboarding, diary autosave, mood charts, and Lumi safety flows.
- **Voice Output (Text-to-Speech)** so users can optionally hear Lumi's gentle responses aloud.

---

## 👩‍💻 Developer Information

**Developer:** Dharshini N B  
**Live Deployment:** [echosoul-brown.vercel.app](https://echosoul-brown.vercel.app)

---

<div align="center">

<img src="public/images/lumi-avatar.jpg" alt="Lumi" width="56" style="border-radius: 50%;" />

> *"Every emotion has a story. Every voice deserves to be heard. EchoSoul is here to make that connection possible."*

**EchoSoul – AI Emotional Companion**  
*Powered by Lumi – Your Personal Inner Voice.*

</div>
