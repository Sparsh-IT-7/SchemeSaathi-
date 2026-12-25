# SchemeSaathi — Indian Government Schemes Discovery, Eligibility & Verification Portal

SchemeSaathi is a full-stack web application designed to help Indian citizens discover Central and State welfare schemes, evaluate eligibility transparently rule-by-rule, track required documents, follow application guidance, and navigate directly to verified official government websites and application portals.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Features](#2-features)
3. [Technology Stack](#3-technology-stack)
4. [Project Architecture](#4-project-architecture)
5. [Complete Project Structure](#5-complete-project-structure)
6. [File-by-File Documentation](#6-file-by-file-documentation)
7. [Application Workflow](#7-application-workflow)
8. [Installation and Setup](#8-installation-and-setup)
9. [API Documentation](#9-api-documentation)
10. [Configuration](#10-configuration)
11. [Screenshots](#11-screenshots)
12. [Additional Documentation](#12-additional-documentation)

---

## 1. Project Overview

### Problem Statement
India hosts thousands of Central Ministry and State/Union Territory welfare schemes across education, agriculture, healthcare, housing, women and child welfare, disability support, and entrepreneurship. Citizens often face fragmented information across portals, unclear eligibility criteria written in legalistic prose, confusion between informational pages and actual online application links, and unverified third-party aggregator links.

### Proposed Solution
SchemeSaathi centralizes **4,692 deduplicated scheme records** (from 4,693 raw catalog entries) into an accessible, trilingual (**English, Hindi, Marathi**) citizen-services portal backed by **Supabase (PostgreSQL + Row Level Security + Auth)**, an **Express REST API**, a **deterministic eligibility rule engine**, **strict official vs. application URL verification**, **Gmail SMTP 6-digit OTP authentication**, and an optional **Gemini Interactions API AI Assistant**.

### Core Objectives
- **Accurate Scheme Discovery**: Fast full-text search and faceted filtering across Central and State schemes, ministries, categories, beneficiary groups, and verification status.
- **Transparent Eligibility Evaluation**: Deterministic rule-by-rule comparison (`Matched`, `Unmatched`, `Missing Information`) rather than opaque scoring.
- **Strict Link Separation & Safety**: Strictly separate `official_url` (official government information portal), `application_url` (direct online application portal), and `guideline_url` (official PDFs), blocking third-party aggregators (`myscheme.gov.in`, `mygov.com`, Google Forms, Tally forms).
- **Citizen Privacy & Zero-Barrier Access**: Citizens can search schemes, check eligibility, and track checklists locally without providing Aadhaar numbers or bank credentials, while authenticated users sync across devices.
- **Verifiable Administration**: Role-protected Admin Dashboard for curating schemes, auditing URL verification statuses, and bulk-importing CSV/JSON catalogs.

### Target Users
- **Indian Citizens & Households**: Students, farmers, women, senior citizens, unemployed youth, entrepreneurs, EWS/BPL families, and Persons with Disabilities (PwD).
- **Community Facilitators / CSC Operators**: Volunteers helping citizens check document readiness and locate official `.gov.in` / `.nic.in` portals.
- **Portal Administrators**: Verified maintainers auditing official/application URLs and managing scheme availability.

---

## 2. Features

### Implemented Features

| Category | Feature | Description |
| :--- | :--- | :--- |
| **Catalog & Search** | **4,692-Scheme Directory** | Paginated directory (`#/schemes`) with left filter sidebar, full-text search (`tsvector` + `pg_trgm` in Postgres, token scoring in local fallback), and filters for Government Level, State/UT, Category, Beneficiary Group, and Portal Verification Status. |
| **Ranking** | **Verified-First Ordering** | Prioritizes `Verified` schemes and curated `is_selected_200` checkpoint schemes at the top of listings and searches, with optional `A–Z` / `Z–A` sorting. |
| **Eligibility** | **4-Step Personalised Finder & Rule Engine** | Multi-step wizard (`#/finder`) feeding `/api/schemes/match` and `evaluateEligibility()` to rank schemes (`Eligible` → `Potentially Eligible` → `Not Eligible`) and render a line-by-line rule breakdown (`#/eligibility/:id`). |
| **Documents** | **Interactive Document Checklist** | Per-scheme document checklist (`#/documents/:id`) displaying mandatory/optional certificates and acquisition instructions, tracking readiness percentages locally or synced to Supabase (`document_progress`). |
| **Guidance** | **Application Guidance** | Step-by-step application workflow (`#/guidance/:id`) combining scheme-specific instructions with a 5-step citizen portal safety checklist. |
| **Link Hygiene** | **Independent URL Verification** | Enforces separate tracking for `official_url_status` and `application_url_status` (`VERIFIED`, `OFFLINE_ONLY`, `NOT_FOUND_AFTER_RESEARCH`, `NEEDS_MANUAL_REVIEW`, `PENDING_RESEARCH`), routing PDFs to `guideline_url` and hiding unverified links behind guidance fallbacks. |
| **AI Assistant** | **SchemeSaathi AI Guide** | Slide-out floating assistant (`AiAssistant.tsx`) calling `POST /api/assistant` (Gemini Interactions API) with 3 roles (`guide`, `eligibility`, `documents`), 3 speeds (`fast`, `balanced`, `detailed`), trilingual responses, multi-turn `previous_interaction_id` chaining, and context grounding from the catalog and eligibility rules. |
| **Authentication** | **Email OTP + Supabase Auth** | Split-screen portal (`#/auth`) supporting Sign Up, Citizen Login, Separate Admin Login, Password Reset, and Guest Mode. Both Sign Up and Login require a CSPRNG 6-digit OTP sent via Gmail SMTP (`nodemailer`) with a 5-minute TTL, 30s resend cooldown, max 3 resends, and max 5 verification attempts. |
| **Citizen Hub** | **Citizen Dashboard** | Account portal (`#/dashboard`) displaying profile completion %, KPI summary cards, locally/cloud-saved schemes (`saved_schemes`), eligibility check history (`eligibility_history`), and recent activity (`activity_logs`). Guests can still access locally saved bookmarks under `#/dashboard?tab=saved`. |
| **Admin Portal** | **Admin Dashboard** | Dedicated management console (`#/admin`) showing live Supabase connection health, catalog KPIs, category distribution, inline scheme creation, URL/verification editor (`PATCH /api/admin/schemes/:id`), active/verified toggles, downloadable CSV template, and CSV/JSON batch upload (`POST /api/admin/schemes/import-csv`). |
| **Accessibility & UI** | **Trilingual + Dark Mode** | Full UI localization in **English (`en`)**, **Hindi (`hi`)**, and **Marathi (`mr`)**, WCAG-friendly skip links, and Light/Dark theme persistence. |

### Planned / In-Progress Features

- **Completion of URL Research for Remaining Schemes**: In the `200` selected checkpoint schemes, `21` official URLs and `16` application portals are currently verified, `7` require manual review, and `178` remain `PENDING_RESEARCH` (with ~4,493 unselected catalog entries also awaiting link research).
- **Persistent Distributed OTP & AI Session Storage**: Currently, active OTP challenges (`server/services/otpStore.ts`) and Gemini interaction session IDs (`chatSessions` in `server.ts`) are stored in server memory (with non-blocking audit logs written to `public.otp_verifications`). Moving active challenges/sessions to Redis or Postgres is planned for multi-instance horizontal scaling.
- **Live Analytics Telemetry & Automated URL Health Checks**: Replacing the static `WEEKLY_DATA` activity chart in `AdminDashboardPage.tsx` with live aggregated Supabase metrics and adding scheduled HTTP link-rot verification for government portals.

---

## 3. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Language** | TypeScript (`~7.0.2`), SQL, HTML5, CSS3 | End-to-end type safety across React client, Express server, scripts, and PostgreSQL schema. |
| **Frontend Framework** | React (`19.0.1`), React DOM (`19.0.1`) | Component-based single-page interface with hooks and shared `AppContext` state management. |
| **Build & Bundler** | Vite (`8.3.0`), `@vitejs/plugin-react` | Fast ES module development middleware and production bundle generation (`dist/`). |
| **Styling & Icons** | Tailwind CSS (`4.3.3`), `@tailwindcss/vite`, `lucide-react` (`0.546.0`) | Utility-first responsive layout, semantic design tokens in `src/index.css`, light/dark theme variables, and accessible vector icons. |
| **Backend Runtime & API** | Node.js, Express (`4.21.2`), `tsx` (`4.21.0`) | Serves `/api/*` REST routes, enforces auth/admin middleware, and mounts Vite dev middleware or serves built `dist/` static assets. |
| **Database & Auth** | Supabase (`@supabase/supabase-js` `2.121.0`), PostgreSQL | Managed Postgres hosting (`schemes`, `profiles`, `saved_schemes`, `document_progress`, `eligibility_history`, `activity_logs`, `otp_verifications`), Row Level Security (RLS), and JWT authentication. |
| **AI Integration** | `@google/genai` (`2.4.0`) | Gemini Interactions API (`ai.interactions.create`) supporting `gemini-3.5-flash-lite` (fast) and `gemini-helium` (balanced/detailed) with stateful multi-turn context. |
| **Email & OTP** | `nodemailer` (`11.1.0`), Node `crypto` | Gmail SMTP transactional delivery of HTML-styled 6-digit OTP verification emails and CSPRNG/HMAC/AES-256-GCM challenge protection. |
| **Data Ingestion** | `csv-parse` (`7.0.3`), `multer` (`2.5.0`), `dotenv` (`17.2.3`) | Parsing Hugging Face/checkpoint CSV datasets, handling multipart CSV/JSON admin uploads (up to 5 MB), and loading `.env` / `.env.local`. |
| **Testing** | Node.js built-in test runner (`node:test`, `node:assert/strict`) | Unit tests for query normalization, link validation, record mappers, OTP lifecycle/crypto, and SMTP mailer validation. |

---

## 4. Project Architecture

SchemeSaathi follows a **3-tier modular architecture** with a **graceful local dataset fallback**:

1. **Client SPA (`src/`)**: React 19 application using hash-based routing (`window.location.hash`) managed by `AppContext`. Public catalog queries call Express endpoints (`/api/schemes`, `/api/schemes/meta`, `/api/schemes/match`). Citizen state (profile, bookmarks, document progress, eligibility history) persists in `localStorage` for guests and synchronizes with Postgres via `/api/profile*` when authenticated.
2. **Backend API & Security Proxy (`server.ts`, `server/`)**: Express server running on port `3000` (`0.0.0.0`). In development, it mounts Vite in middleware mode; in production, it serves static files from `dist/`. It holds all privileged keys (`SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `SMTP_APP_PASSWORD`, `OTP_SECRET`) strictly server-side, verifies bearer JWTs via `server/middleware/auth.ts`, enforces admin roles, handles OTP issuance/verification, and transparently falls back to `data/schemes.json` (`server/localDataset.ts`) if Supabase is unreachable or `public.schemes` is empty.
3. **Database & External Services**:
   - **Supabase PostgreSQL**: Stores scheme records (`tsvector` + `pg_trgm` indexes), user profiles (synced via `handle_new_user()` trigger on `auth.users`), citizen bookmarks/progress, and OTP audit logs. Protected by strict Row Level Security (`is_admin()` helper + role escalation prevention trigger).
   - **Supabase Auth**: Verifies email/password credentials and manages JWT sessions.
   - **Gmail SMTP**: Delivers HTML OTP verification emails via `nodemailer`.
   - **Google Gemini Interactions API**: Powers grounded scheme Q&A via server-side `POST /api/assistant`.

```mermaid
flowchart TB
    subgraph Client["Frontend SPA (React 19 + Tailwind CSS + Vite)"]
        UI["Pages: Home, AllSchemes, Finder, Recommendations, Details, Eligibility, Documents, Guidance, Dashboard, Admin, Auth"]
        CTX["AppContext (State, Hash Router, i18n, Theme, localStorage Sync)"]
        UI --> CTX
    end

    subgraph Server["Backend API Server (Express + server.ts :3000)"]
        AUTH_MW["Auth Middleware (Bearer JWT + Admin Role Check)"]
        R_SCHEMES["/api/schemes & /api/admin/schemes"]
        R_AUTH["/api/auth/* (OTP Signup/Login Flow)"]
        R_PROFILE["/api/profile/* (Saved, Docs, History)"]
        R_AI["/api/assistant (Gemini Grounded Proxy)"]
        OTP["otpStore (In-Memory CSPRNG, HMAC, AES-256-GCM)"]
        LOCAL["localDataset (data/schemes.json Fallback)"]

        R_AUTH --> OTP
        R_SCHEMES --> LOCAL
    end

    subgraph External["Database & External Services"]
        SUPA_DB[("Supabase PostgreSQL + RLS (7 Tables, Triggers, FTS)")]
        SUPA_AUTH["Supabase Auth (Users & JWTs)"]
        SMTP["Gmail SMTP (Nodemailer OTP Delivery)"]
        GEMINI["Google Gemini Interactions API"]
    end

    CTX -->|"REST /api/*"| R_SCHEMES
    CTX -->|"REST + Bearer Token"| R_PROFILE
    CTX -->|"REST /api/auth/*"| R_AUTH
    CTX -->|"REST /api/assistant"| R_AI

    R_SCHEMES --> AUTH_MW
    R_PROFILE --> AUTH_MW
    AUTH_MW --> SUPA_AUTH
    R_SCHEMES --> SUPA_DB
    R_PROFILE --> SUPA_DB
    R_AUTH --> SUPA_AUTH
    R_AUTH --> SUPA_DB
    R_AUTH --> SMTP
    R_AI -->|"Uses searchRelevantSchemes + evaluateEligibility"| LOCAL
    R_AI --> GEMINI
```

---

## 5. Complete Project Structure

> Excludes `node_modules/`, `dist/`, `.git/`, `.env.local`, and temporary workspace metadata.

```text
.
├── .env.example
├── .gitignore
├── bun.lock
├── index.html
├── metadata.json
├── package.json
├── server.ts
├── tsconfig.json
├── vite.config.ts
├── data/
│   ├── Schemes.csv
│   ├── schemes-meta.json
│   └── schemes.json
├── design/
│   ├── Admin_Dashboard.html
│   ├── Application_Guidance.html
│   ├── Citizen_Dashboard.html
│   ├── Document_Checklist.html
│   ├── Eligibility_Checker.html
│   ├── Homepage___AI_Assistant.html
│   ├── Personalised_Scheme_Finder.html
│   ├── Recommendation_Dashboard.html
│   ├── Scheme_Details.html
│   ├── User_Authentication.html
│   └── prompt.txt
├── public/
│   └── assets/
│       └── aistudio/
│           ├── AI_STUDIO_PROMPT_678159db.txt
│           ├── Claude_Master_Prompt_SchemeSaathi_f50f5fc8.txt
│           ├── SchemeSaathi_Combined_Preview_682a8007.html
│           ├── SchemeSaathi_Report_200_0342e5a8.txt
│           ├── SchemeSaathi_Selected_200_Checkpoint_a3112eda.csv
│           ├── SchemeSaathi_Updated_URL_Audit_4693_745c127e.csv
│           ├── Screenshot_2026-12-23_201804_968dd800.png
│           ├── Screenshot_2026-12-23_201859_c380a58a.png
│           ├── Screenshot_2026-12-23_201920_6a73315d.png
│           ├── Screenshot_2026-12-23_201953_d12258a5.png
│           ├── Screenshot_2026-12-23_202014_0b601750.png
│           └── image_0fa5c310.png
├── scripts/
│   ├── convert-hf-dataset.ts
│   ├── generate-supabase-seed-sql.ts
│   ├── import-myscheme.ts
│   ├── integrate-verified-200.ts
│   └── sync-to-supabase.ts
├── server/
│   ├── localDataset.ts
│   ├── mappers.test.ts
│   ├── mappers.ts
│   ├── supabase.ts
│   ├── middleware/
│   │   └── auth.ts
│   ├── routes/
│   │   ├── auth.ts
│   │   ├── profile.ts
│   │   └── schemes.ts
│   └── services/
│       ├── mailer.test.ts
│       ├── mailer.ts
│       ├── otpStore.test.ts
│       └── otpStore.ts
├── src/
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   ├── types.ts
│   ├── assets/
│   │   └── images/
│   │       └── hero_citizen_portal_1798014770463.jpg
│   ├── components/
│   │   ├── AiAssistant.tsx
│   │   ├── BrandLogo.tsx
│   │   ├── Footer.tsx
│   │   ├── Header.tsx
│   │   └── SchemeSearchPicker.tsx
│   ├── context/
│   │   └── AppContext.tsx
│   ├── data/
│   │   └── schemes.ts
│   ├── i18n/
│   │   └── translations.ts
│   ├── lib/
│   │   └── supabase.ts
│   ├── pages/
│   │   ├── AdminDashboardPage.tsx
│   │   ├── AllSchemesPage.tsx
│   │   ├── ApplicationGuidancePage.tsx
│   │   ├── AuthPage.tsx
│   │   ├── CitizenDashboardPage.tsx
│   │   ├── DocumentChecklistPage.tsx
│   │   ├── EligibilityCheckerPage.tsx
│   │   ├── HomePage.tsx
│   │   ├── RecommendationsPage.tsx
│   │   ├── SchemeDetailsPage.tsx
│   │   └── SchemeFinderPage.tsx
│   └── utils/
│       ├── directoryQuery.test.ts
│       ├── directoryQuery.ts
│       ├── eligibility.ts
│       ├── schemeLinks.test.ts
│       └── schemeLinks.ts
└── supabase/
    ├── sample_schemes.csv
    ├── schema.sql
    ├── seed.sql
    └── migrations/
        ├── 001_schemesaathi_integration.sql
        ├── 002_verify_rls_smoke_test.sql
        ├── 003_upsert_selected_200_checkpoint.sql
        └── 004_email_otp_auth.sql
```

---

## 6. File-by-File Documentation

### Root Configuration & Server Entry

| File Path | Primary Responsibility | Contents & Key Exports | Connections |
| :--- | :--- | :--- | :--- |
| `.env.example` | Environment variable template | Placeholder keys for Gemini, Supabase, Gmail SMTP, OTP cryptography, and optional MyScheme import. | Loaded via `dotenv` in `server.ts` and CLI scripts. |
| `.gitignore` | Git exclusion rules | Ignores `node_modules/`, `dist/`, `.env`, `.env.local`, `.env.*.local`, `*.log`, and `.DS_Store`. | Protects local secrets and build artifacts. |
| `bun.lock` | Lockfile | Bun dependency resolution lockfile for reproducible installs. | Pairs with `package.json`. |
| `index.html` | SPA HTML shell | Sets page `<title>`, SEO/OpenGraph `<meta>` tags, Google Fonts (`Plus Jakarta Sans`, `Inter`), inline `#root`, and dark-mode pre-hydration script. | Mounts `/src/main.tsx`. |
| `metadata.json` | App manifest metadata | Defines application `name`, `description`, `requestFramePermissions`, and `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`. | Consumed by AI Studio runtime metadata. |
| `package.json` | Package manifest & scripts | Declares runtime/dev dependencies and npm scripts (`dev`, `build`, `start`, `preview`, `clean`, `lint`, `import:schemes`, `sync:supabase`). | Executed by Node/npm/Bun; entry is `server.ts`. |
| `server.ts` | Backend Express & Vite server entry | Loads `.env`/`.env.local`, configures Express JSON parser, registers `/api/config/supabase`, `/api/health`, `/api/health/supabase`, `/api/assistant`, `/api/assistant/reset`, mounts `/api/auth`, `/api/profile`, `/api` routers, and serves Vite middleware (dev) or `dist/` (prod) on port `3000`. | Imports `server/routes/*`, `server/localDataset.ts`, `server/supabase.ts`, `src/utils/eligibility.ts`, `@google/genai`. |
| `tsconfig.json` | TypeScript compiler config | Targets ES2022, JSX `react-jsx`, `bundler` moduleResolution, `allowImportingTsExtensions`, `noEmit: true`, path alias `@/*`. | Checked by `npm run lint` (`tsc --noEmit`). |
| `vite.config.ts` | Vite build configuration | Enables `@vitejs/plugin-react` and `@tailwindcss/vite`, sets `server.hmr: false` and `@` alias. | Loaded by Vite during `server.ts` dev middleware and `npm run build`. |

### `data/` (Catalog Data & Facet Metadata)

| File Path | Primary Responsibility | Contents & Key Exports | Connections |
| :--- | :--- | :--- | :--- |
| `data/Schemes.csv` | Raw source CSV dataset | ~16 MB, 145,578-line Hugging Face *Indian Government Schemes 2025* dataset (`4,693` raw records). | Consumed by `scripts/convert-hf-dataset.ts` and `scripts/integrate-verified-200.ts`. |
| `data/schemes.json` | Normalized runtime JSON catalog | ~44 MB, 838,518-line normalized array of `4,692` deduplicated `Scheme` objects (with verified 200 checkpoint statuses merged). | Loaded by `server/localDataset.ts`, `scripts/sync-to-supabase.ts`, and `scripts/generate-supabase-seed-sql.ts`. |
| `data/schemes-meta.json` | Precomputed catalog metadata & facets | Contains `rawRowCount` (4,693), `importedCount` (4,692), counts by verification/URL status (`verifiedOfficialCount`: 21, `verifiedApplicationCount`: 16, `manualReviewCount`: 7, `pendingResearchCount`: 178), CC BY 4.0 attribution, and facet arrays (`states`, `ministries`, `categories`, `beneficiaryGroups`, `categoryCounts`, `groupCounts`). | Served via `GET /api/schemes/meta` (`server/localDataset.ts`) and consumed by `HomePage.tsx`, `AllSchemesPage.tsx`, `AdminDashboardPage.tsx`. |

### `design/` & `public/assets/aistudio/` (Design Templates, Audits & Media)

| File Path | Primary Responsibility | Contents & Details | Connections |
| :--- | :--- | :--- | :--- |
| `design/*.html` (10 files) & `design/prompt.txt` | Reference design mockups | Static HTML/CSS reference templates for Homepage, All/Finder, Recommendations, Scheme Details, Eligibility, Documents, Guidance, Citizen Dashboard, Admin Dashboard, and User Authentication, plus `prompt.txt`. | Used as visual design references during the SchemeSaathi redesign; not bundled in runtime React app. |
| `public/assets/aistudio/image_0fa5c310.png` | Hero portrait asset | Portrait graphic served at `/assets/aistudio/image_0fa5c310.png`. | Rendered inside `src/pages/HomePage.tsx` hero card. |
| `public/assets/aistudio/SchemeSaathi_Report_200_0342e5a8.txt` | Verification audit report | Summarizes verification metrics across 4,693 rows (200 selected, 21 verified info pages, 16 verified app portals, 7 manual review, 178 pending research). | Audited by `scripts/integrate-verified-200.ts`. |
| `public/assets/aistudio/SchemeSaathi_Selected_200_Checkpoint_a3112eda.csv` | Curated 200-scheme checkpoint CSV | Contains the 200 selected scheme IDs/slugs, verified `official_url`/`application_url` pairs, and verification statuses. | Consumed by `scripts/integrate-verified-200.ts` and `scripts/generate-supabase-seed-sql.ts`. |
| `public/assets/aistudio/SchemeSaathi_Updated_URL_Audit_4693_745c127e.csv` | Full 4,693-row URL audit CSV | Full URL classification audit across all catalog rows (~19 MB). | Reference audit file for dataset hygiene. |
| `public/assets/aistudio/*.txt`, `*.html`, `Screenshot_*.png` | Prompt & preview artifacts | Auth redesign preview HTML (`SchemeSaathi_Combined_Preview_682a8007.html`), prompt docs (`AI_STUDIO_PROMPT_678159db.txt`, `Claude_Master_Prompt_SchemeSaathi_f50f5fc8.txt`), and 5 historical UI screenshots. | Static documentation/reference files in `public/assets/aistudio/`. |

### `scripts/` (Data Processing & Supabase Sync CLI Tools)

| File Path | Primary Responsibility | Contents & Key Exports | Connections |
| :--- | :--- | :--- | :--- |
| `scripts/convert-hf-dataset.ts` | Converts raw CSV to normalized JSON | Parses `data/Schemes.csv`, extracts structured eligibility rules (age, income, gender, caste, rural/urban, disability, BPL), normalizes categories/states/ministries, removes 1 duplicate, and writes `data/schemes.json` & `data/schemes-meta.json`. | Reads `data/Schemes.csv`; uses `server/mappers.ts` helpers. |
| `scripts/integrate-verified-200.ts` | Merges 200-scheme checkpoint audit | Reads `SchemeSaathi_Selected_200_Checkpoint_*.csv` and `SchemeSaathi_Report_200_*.txt`, validates official vs. application URLs without fabricating links, updates `isSelected200`, `officialUrlStatus`, `applicationUrlStatus`, and regenerates `data/schemes.json` + `data/schemes-meta.json`. | Updates `data/schemes.json` and `data/schemes-meta.json`. |
| `scripts/generate-supabase-seed-sql.ts` | Generates SQL seed migrations | Outputs idempotent `INSERT ... ON CONFLICT (id) DO UPDATE` batched SQL into `supabase/migrations/003_upsert_selected_200_checkpoint.sql` and `supabase/seed.sql`. | Reads `data/schemes.json`; writes `supabase/seed.sql` & `supabase/migrations/003_upsert_selected_200_checkpoint.sql`. |
| `scripts/import-myscheme.ts` | Optional MyScheme API importer | Fetches schemes from external `MYSCHEME_API_URL` (`npm run import:schemes`) and upserts into Supabase `public.schemes`. | Uses `server/mappers.ts` and `server/supabase.ts`. |
| `scripts/sync-to-supabase.ts` | Bulk dataset sync CLI | Streams `data/schemes.json` in batches of 200 (`npm run sync:supabase`) into Supabase `public.schemes` using `SUPABASE_SERVICE_ROLE_KEY`. | Uses `server/mappers.ts` (`mapSchemeToDbRow`) and `server/supabase.ts`. |

### `server/` (Express Middleware, Routes, Mappers & Services)

| File Path | Primary Responsibility | Contents & Key Exports | Connections |
| :--- | :--- | :--- | :--- |
| `server/supabase.ts` | Supabase client factory & health probe | Exports `getSupabaseConfigStatus()`, `getSupabasePublicConfig()`, `getSupabasePublicClient()`, `getSupabaseAdminClient()`, `createSupabaseUserClient(token)`, `probeSupabaseHealth()`. Validates key formats and rejects secret keys from browser exposure. | Used across `server.ts`, `server/middleware/auth.ts`, `server/routes/*`, and `scripts/*`. |
| `server/mappers.ts` | Bidirectional data mapping & CSV/URL normalization | Exports `slugify()`, `normalizeCategory()`, `mapDbRowToScheme()`, `mapSchemeToDbRow()`, `mapCsvRowToScheme()`, `deduplicateSchemeRows()`, `sanitizeProfileUpdate()`, `mapDbProfileToCitizen()`. Enforces domain blocklists (`myscheme.gov.in`, `tally.so`, etc.) and PDF-to-`guidelineUrl` separation. | Used by `server/routes/*`, `server/localDataset.ts`, `scripts/*`; tested in `server/mappers.test.ts`. |
| `server/mappers.test.ts` | Mapper unit tests | Tests `mapSchemeToDbRow`/`mapDbRowToScheme` round-trips, blocked URL sanitization, CSV parsing, and deduplication using `node:test`. | Imports `server/mappers.ts`. |
| `server/localDataset.ts` | Local JSON dataset loader & query fallback | Lazy-loads `data/schemes.json` & `data/schemes-meta.json`; exports `loadLocalDataset()`, `getLocalDatasetMeta()`, `queryLocalSchemes()`, `getLocalSchemeById()`, `searchRelevantSchemesForPrompt()`, `upsertLocalScheme()`, `deleteLocalScheme()`. | Used by `server/routes/schemes.ts` and `server.ts` (`/api/assistant`, `/api/health`). |
| `server/middleware/auth.ts` | Authentication & RBAC middleware | Exports `AuthenticatedRequest`, `requireAuth` (verifies Bearer JWT via Supabase Auth and loads role from `public.profiles`), `optionalAuth`, and `requireAdmin`. | Applied to protected endpoints in `server/routes/auth.ts`, `profile.ts`, `schemes.ts`. |
| `server/routes/auth.ts` | Authentication & Email OTP REST router | Mounted at `/api/auth`. Implements `/register`, `/login`, `/verify-otp`, `/resend-otp`, `/forgot-password`, `/refresh`, `/logout`, `/me`. Persists non-blocking verification audit entries to `public.otp_verifications`. | Uses `server/supabase.ts`, `server/services/otpStore.ts`, `server/services/mailer.ts`, `server/middleware/auth.ts`. |
| `server/routes/profile.ts` | Citizen profile & persistence REST router | Mounted at `/api/profile` (all `requireAuth`). Implements `GET /`, `PUT /`, `POST /saved-schemes/:schemeId`, `PUT /documents/:docId`, `POST /eligibility-history`. | Queries `profiles`, `saved_schemes`, `document_progress`, `eligibility_history`, `activity_logs` in Supabase. |
| `server/routes/schemes.ts` | Schemes catalog, matching & admin CRUD router | Mounted at `/api`. Implements `/schemes/meta`, `/schemes/match`, `/schemes`, `/schemes/:id`, `/admin/schemes/csv-template`, `POST/PATCH/DELETE /admin/schemes`, `POST /admin/schemes/import-csv` (Multer 5 MB upload). | Uses `server/supabase.ts`, `server/localDataset.ts`, `server/mappers.ts`, `src/utils/eligibility.ts`, `src/utils/schemeLinks.ts`, `src/utils/directoryQuery.ts`. |
| `server/services/otpStore.ts` | Cryptographic OTP challenge manager | Implements `OtpChallengeManager` (`otpManager`): CSPRNG 6-digit OTPs, HMAC-SHA256 digests, AES-256-GCM encryption for staged signup passwords and login session tokens, 5-min TTL, 30s resend cooldown, max 3 resends, max 5 failed attempts, and 15-min email/IP rate limits. | Used by `server/routes/auth.ts`; tested in `server/services/otpStore.test.ts`. |
| `server/services/otpStore.test.ts` | OTP store unit tests | Verifies OTP generation, expiry, attempt lockouts, resend limits, rate limiting, and encryption via `node:test`. | Imports `server/services/otpStore.ts`. |
| `server/services/mailer.ts` | Gmail SMTP OTP email sender | Uses `nodemailer` (`smtp.gmail.com:465`) to send styled SchemeSaathi HTML/text OTP emails. Exports `isSmtpConfigured()`, `verifySmtpConnection()`, `sendOtpEmail()`. | Used by `server/routes/auth.ts`; tested in `server/services/mailer.test.ts`. |
| `server/services/mailer.test.ts` | Mailer unit tests | Verifies SMTP configuration checks and email payload construction with mocked transports via `node:test`. | Imports `server/services/mailer.ts`. |

### `src/` (Frontend React Application)

| File Path | Primary Responsibility | Contents & Key Exports | Connections |
| :--- | :--- | :--- | :--- |
| `src/main.tsx` | React DOM mount point | Renders `<AppProvider>` wrapping `<App />` into `#root`. | Imports `App.tsx`, `context/AppContext.tsx`, `index.css`. |
| `src/App.tsx` | Root router & layout shell | Parses hash routes (`#/`, `#/schemes`, `#/schemes/:id`, `#/finder`, `#/recommendations`, `#/eligibility/:id`, `#/documents/:id`, `#/guidance/:id`, `#/dashboard`, `#/admin`, `#/auth`), manages document title, skip-to-content link, conditional `Header`/`Footer`, and renders `<AiAssistant />`. | Imports all 11 pages in `src/pages/*` and components in `src/components/*`. |
| `src/index.css` | Global CSS & Tailwind v4 theme tokens | Defines `@import "tailwindcss";`, light/dark `@theme` color tokens (`#12365A` navy, `#0F766E` teal, `#F4A340` saffron), `.ss-tricolor-hairline`, `.ss-hero-surface`, `.ss-card-hover`, and font smoothing. | Imported by `src/main.tsx`. |
| `src/types.ts` | Shared frontend/shared TypeScript types | Defines `Language`, `ThemeMode`, `PageId`, `AllSchemesQuery`, `RouteState`, `Scheme`, `CitizenProfile`, `DocumentProgressMap`, `EligibilityAssessment`, `AuthSession`, `OtpChallengeResponse`, `DatasetMeta`, `ChatMessage`, etc. | Imported across `src/*`, `server/*`, and `scripts/*`. |
| `src/assets/images/hero_citizen_portal_1798014770463.jpg` | Static image asset | Citizen portal hero imagery stored under `src/assets/images/`. | Static asset directory. |
| `src/lib/supabase.ts` | Browser Supabase client loader | Fetches `/api/config/supabase` (or reads `VITE_SUPABASE_*`) and lazily creates a singleton browser `SupabaseClient` without exposing server keys. | Imported by `src/context/AppContext.tsx`. |
| `src/data/schemes.ts` | Static facets & reference constants | Exports `INDIAN_STATES`, `SCHEME_CATEGORIES`, `BENEFICIARY_GROUPS`, `OCCUPATION_OPTIONS`, `SOCIAL_CATEGORIES`, `DEFAULT_PROFILE`, `INITIAL_ELIGIBILITY_HISTORY`, `INITIAL_ACTIVITIES`, `INITIAL_NOTIFICATIONS`, and fallback `SCHEMES_DATA`. | Imported by `AppContext.tsx` and catalog/finder pages. |
| `src/i18n/translations.ts` | Trilingual UI dictionary (~3,060 lines) | Defines complete `TranslationBundle` (`en`, `hi`, `mr`), FAQ entries, official portal directory list, and `translateValue()` helper for enum values. | Consumed by `AppContext.tsx` and every UI page/component. |
| `src/context/AppContext.tsx` | Global state provider (~1,406 lines) | Manages route navigation, language, theme, catalog fetching (`GET /api/schemes`), Supabase health state, citizen profile & local/cloud sync, saved schemes, document readiness, OTP auth lifecycle (`loginWithPassword`, `registerCitizen`, `verifyOtpChallenge`, `resendOtpChallenge`), admin CRUD, notifications, and AI chat state. | Wraps entire app via `AppProvider` and `useApp()`. |
| `src/utils/directoryQuery.ts` | Search & filter normalization helpers | Normalizes filter parameters, maps beneficiary groups/age/income labels, handles sort modes (`verified` priority), and builds clean filter queries. | Used in `server/localDataset.ts` and `server/routes/schemes.ts`; tested in `directoryQuery.test.ts`. |
| `src/utils/directoryQuery.test.ts` | Directory query tests | Unit tests query sanitization and filter normalization via `node:test`. | Imports `directoryQuery.ts`. |
| `src/utils/eligibility.ts` | Deterministic eligibility rule engine | Exports `evaluateEligibility(scheme, profile, lang)` returning `Eligible` / `Potentially Eligible` / `Not Eligible` and row-by-row checks (age, state, rural/urban residence, gender, >=40% disability, occupation, income, category, EWS/BPL, unstructured prose flags, extra doc rules), plus `formatINR()`, `calculateProfileCompletion()`, `normalizeEligibilityStatus()`. | Used on frontend (`RecommendationsPage`, `SchemeDetailsPage`, `EligibilityCheckerPage`, `CitizenDashboardPage`, `AiAssistant`) and backend (`server/routes/schemes.ts`, `server.ts`). |
| `src/utils/schemeLinks.ts` | Official & application URL separation logic | Exports `getOfficialWebsiteInfo()`, `getVerifiedApplyInfo()`, `getGuidelineDocumentInfo()`, domain safety checks, and localized unavailability labels. Blocks `myscheme.gov.in`, `mygov.com`, Google/Tally forms, and PDF application URLs. | Used on frontend cards/details and backend `server/mappers.ts` & `routes/schemes.ts`; tested in `schemeLinks.test.ts`. |
| `src/utils/schemeLinks.test.ts` | Link separation unit tests | Tests official/application URL separation, PDF isolation, and aggregator blocklists via `node:test`. | Imports `schemeLinks.ts`. |

### `src/components/` & `src/pages/`

| File Path | Primary Responsibility | Contents & Key Exports | Connections |
| :--- | :--- | :--- | :--- |
| `src/components/BrandLogo.tsx` | Brand emblem SVG | Renders `BrandLogo` SVG mark (navy/teal/saffron Ashok-inspired shield icon). | Used in `Header.tsx`, `Footer.tsx`, `AdminDashboardPage.tsx`, `AuthPage.tsx`. |
| `src/components/Header.tsx` | Multi-tier portal header | Renders tricolor accent hairline, top utility bar (portal tagline, Help link, `EN/हिं/मर` language selector, Dark Mode toggle, Auth button), and primary sticky navigation bar (6 links, notifications popover, mobile menu drawer). | Consumes `useApp()` navigation, auth, theme, notifications. |
| `src/components/Footer.tsx` | Full & compact portal footers | Renders 4-column institutional footer (`full`) or streamlined workspace footer (`compact`), CC BY 4.0 SmartDuke attribution, official resource links, and Privacy/Terms/Disclaimer modal dialogs (`FooterInfoDialog`). | Consumes `useApp()` navigation & `datasetMeta`. |
| `src/components/AiAssistant.tsx` | Floating AI chat drawer | Renders collapsible Gemini assistant panel with role selector (`guide`/`eligibility`/`documents`), speed selector (`fast`/`balanced`/`detailed`), copy-to-clipboard, markdown-safe formatting (`SafeMessageText`), suggested prompts, and profile/scheme context injection. | Posts to `POST /api/assistant`; uses `evaluateEligibility()`. |
| `src/components/SchemeSearchPicker.tsx` | Live debounced scheme selector | Searchable dropdown querying `GET /api/schemes?search=...&limit=25` across all 4,692 schemes. | Embedded in `EligibilityCheckerPage.tsx`, `DocumentChecklistPage.tsx`, `ApplicationGuidancePage.tsx`. |
| `src/pages/HomePage.tsx` | Public landing page (`#/`) | Hero banner with search bar & portrait card, trust strip, 8 category cards, 6 featured verified schemes (via `/api/schemes?verificationStatus=Verified&limit=6`), State/UT quick jump, Eligibility Finder overview, 3-step workflow band, About & official portals grid, and FAQ accordion. | Navigates to `all-schemes`, `finder`, `scheme-details`, `eligibility`, `guidance`. |
| `src/pages/AllSchemesPage.tsx` | Paginated scheme directory (`#/schemes`) | Left filter sidebar (Level, State/UT, Category, Beneficiary Group, Portal Verification Status), mobile filter drawer, search bar, sort control, 2-column scheme card grid, and pagination (`24`/page). | Queries `GET /api/schemes` and syncs URL hash query params. |
| `src/pages/SchemeFinderPage.tsx` | 4-step guided citizen profiler (`#/finder`) | Multi-step validated form collecting Personal/Demographic, Occupation, Financial/EWS, and Education/Group Interests, updating `CitizenProfile` before routing to `#/recommendations`. | Calls `updateProfile()` and navigates to `recommendations`. |
| `src/pages/RecommendationsPage.tsx` | Personalised match dashboard (`#/recommendations`) | Posts citizen profile to `POST /api/schemes/match`, displays 4 KPI cards (`Total`, `Eligible`, `Potentially Eligible`, `Saved`), filter tabs, search/state/level/category filters, and paginated match cards with verified links and bookmark toggles. | Calls `POST /api/schemes/match`. |
| `src/pages/SchemeDetailsPage.tsx` | Full scheme dossier (`#/schemes/:id`) | Displays overview, objectives, ministry/department snapshot, benefit breakdown, eligibility rules & exclusions, document list, application steps, FAQs, and sticky right panel with independent Apply Now / Official Website / Guideline PDF actions. | Calls `fetchSchemeById()`, `evaluateEligibility()`, `getOfficialWebsiteInfo()`, `getVerifiedApplyInfo()`. |
| `src/pages/EligibilityCheckerPage.tsx` | Rule-by-rule eligibility audit (`#/eligibility/:id`) | Displays `SchemeSearchPicker`, 3 KPI counters (`Matched`, `Unmatched`, `Missing`), detailed 5-column comparison table, interactive documentary proof toggles (`extraRuleKey`), and verified portal link footer. | Calls `evaluateEligibility()` and `recordEligibilityCheck()`. |
| `src/pages/DocumentChecklistPage.tsx` | Document readiness tracker (`#/documents/:id`) | Interactive checklist marking documents `Ready` / `Pending`, live progress bar, instructions (`howToObtain`), save feedback banner, and 5-step application summary strip. | Calls `toggleDocReady()` syncing to `localStorage` or `PUT /api/profile/documents/:docId`. |
| `src/pages/ApplicationGuidancePage.tsx` | Step-by-step application guide (`#/guidance/:id`) | Combines dataset-specific steps with 5 general citizen application safety steps, direct verified Apply / Official Website / Guideline PDF links (fallback to `india.gov.in`), and anti-fraud advisory banner. | Uses `SchemeSearchPicker` and `schemeLinks.ts`. |
| `src/pages/CitizenDashboardPage.tsx` | Citizen personal workspace (`#/dashboard`) | Supports guest view of locally bookmarked schemes (`tab=saved`) and authenticated Overview/Saved/History tabs with profile completion meter, top matches, activity feed, and eligibility history table. | Syncs via `AppContext` (`/api/profile`). |
| `src/pages/AdminDashboardPage.tsx` | Admin registry & catalog console (`#/admin`) | Displays live Supabase health probe card, 5 catalog KPIs, category distribution & weekly activity bars, rules matrix, verify queue, inline add-scheme form, URL/verification editor (`PATCH`), active/verified toggles, CSV template download, and CSV/JSON import (`POST`). | Uses admin API routes via `AppContext` (`requireAdmin`). |
| `src/pages/AuthPage.tsx` | Split-screen OTP authentication (`#/auth`) | Split desktop layout (`CivicPortalIllustration` + form card), Login/Sign Up tabs, separate Admin Login view, Forgot Password reset, Guest continue button, password visibility toggles, and 6-digit OTP countdown/resend screen. | Calls `loginWithPassword`, `registerCitizen`, `verifyOtpChallenge`, `resendOtpChallenge`, `requestPasswordReset`. |

### `supabase/` (PostgreSQL Schema, Seeds & Migrations)

| File Path | Primary Responsibility | Contents & Key Exports | Connections |
| :--- | :--- | :--- | :--- |
| `supabase/schema.sql` | Core database DDL & RLS policies | Mirrors `001_schemesaathi_integration.sql` — creates `pg_trgm`, `pgcrypto`, 6 tables (`profiles`, `schemes`, `saved_schemes`, `document_progress`, `eligibility_history`, `activity_logs`), GIN/FTS indexes, triggers (`set_updated_at`, `prevent_role_self_escalation`, `handle_new_user`, `schemes_update_search_tsv`), `is_admin()`, and RLS policies. | Executed first in Supabase SQL Editor. |
| `supabase/migrations/001_schemesaathi_integration.sql` | Migration 001 (Initial Schema & RLS) | Canonical idempotent schema setup matching `schema.sql`. | Prerequisite for `002`, `003`, `004`. |
| `supabase/migrations/002_verify_rls_smoke_test.sql` | Verification smoke-test script | Non-destructive SQL checks confirming tables, columns, triggers, and RLS policy counts are configured properly. | Run manually in SQL Editor after `001`. |
| `supabase/migrations/003_upsert_selected_200_checkpoint.sql` | Migration 003 (200 Selected Schemes Upsert) | ~6,928-line idempotent SQL script (`ON CONFLICT (id) DO UPDATE`) loading the 200 selected checkpoint schemes in batches of 25 without touching unrelated records. | Generated by `scripts/generate-supabase-seed-sql.ts`. |
| `supabase/migrations/004_email_otp_auth.sql` | Migration 004 (OTP Verification Audit Table) | Creates `public.otp_verifications` with `email_purpose_created` / `expires_at` indexes, enables RLS, and revokes `anon`/`authenticated` access (`service_role` only). | Used by `server/routes/auth.ts`. |
| `supabase/seed.sql` | Full SQL seed file | SQL seed script generated by `scripts/generate-supabase-seed-sql.ts`. | Optional alternative to `npm run sync:supabase`. |
| `supabase/sample_schemes.csv` | Sample admin CSV template | Reference CSV matching the `/api/admin/schemes/import-csv` import schema. | Useful for testing Admin CSV import. |

---

## 7. Application Workflow

### 1. Startup & Data Resolution Flow
1. `server.ts` loads `.env` and `.env.local` (`.env.local` overrides `.env` when present), binds Express on `0.0.0.0:3000`, and serves the SPA via Vite middleware (development) or `dist/` (production).
2. On browser boot, `AppContext` requests `/api/config/supabase`, `/api/health/supabase`, `/api/schemes/meta`, and the initial verified-first page of `/api/schemes`.
3. `server/routes/schemes.ts` checks `getSupabasePublicClient()` / `getSupabaseAdminClient()`: if Supabase is reachable and `public.schemes` has rows, queries run against Postgres; otherwise, `server/localDataset.ts` serves `data/schemes.json` (`dataSource: 'local-fallback'`).

### 2. Citizen Discovery & Eligibility Journey
```mermaid
flowchart LR
    A[HomePage #/] -->|"Search / Category / State"| B[AllSchemesPage #/schemes]
    A -->|"Start Finder"| C[SchemeFinderPage #/finder]
    C -->|"Submit 4-Step Profile"| D[RecommendationsPage #/recommendations]
    D -->|"POST /api/schemes/match"| E["evaluateEligibility() Rule Engine"]
    B --> F[SchemeDetailsPage #/schemes/:id]
    D --> F
    F -->|"Line-by-Line Check"| G[EligibilityCheckerPage #/eligibility/:id]
    F -->|"Track Papers"| H[DocumentChecklistPage #/documents/:id]
    F -->|"Apply Instructions"| I[ApplicationGuidancePage #/guidance/:id]
```

### 3. Email OTP Registration & Login Workflow
```mermaid
sequenceDiagram
    actor User
    participant Auth as AuthPage (#/auth)
    participant API as Express /api/auth
    participant Store as otpManager (In-Memory)
    participant SMTP as Gmail SMTP
    participant Supa as Supabase Auth & DB

    alt New Citizen Sign Up
        User->>Auth: Submit Name, Email, Password
        Auth->>API: POST /api/auth/register
        API->>Supa: Check duplicate email (Admin API)
        API->>Store: Store AES-256-GCM encrypted password + HMAC OTP (5m TTL)
        API->>SMTP: Send 6-digit OTP email
        SMTP-->>User: Email delivered
        User->>Auth: Enter 6-digit OTP
        Auth->>API: POST /api/auth/verify-otp
        API->>Store: Verify HMAC OTP digest
        API->>Supa: Create verified user + insert otp_verifications audit
        API-->>Auth: Return accessToken + user profile
    else Existing Citizen / Admin Login
        User->>Auth: Submit Email + Password
        Auth->>API: POST /api/auth/login
        API->>Supa: signInWithPassword()
        Supa-->>API: Validated Supabase tokens
        API->>Store: Hold AES-256-GCM encrypted tokens + HMAC OTP (5m TTL)
        API->>SMTP: Send 6-digit OTP email
        User->>Auth: Enter 6-digit OTP
        Auth->>API: POST /api/auth/verify-otp
        API->>Store: Verify OTP & release tokens
        API-->>Auth: Return session -> Redirect #/dashboard or #/admin
    end
```

### 4. Grounded AI Assistant Flow
1. Citizen opens the assistant drawer (`AiAssistant.tsx`) and submits a prompt along with chosen language (`en`/`hi`/`mr`), role (`guide`/`eligibility`/`documents`), and mode (`fast`/`balanced`/`detailed`).
2. `POST /api/assistant` extracts relevant schemes from the catalog via `searchRelevantSchemesForPrompt()`, computes/forwards deterministic `evaluateEligibility()` rule breakdowns, and builds a system prompt forbidding fabricated URLs or hallucinated eligibility rules.
3. Calls `ai.interactions.create(...)` using `@google/genai`, chaining `previous_interaction_id` from the in-memory `chatSessions` map (6h TTL).

### 5. Admin Verification & Import Flow
1. Admin signs in via the dedicated Admin Login tab (`#/auth?tab=admin`), completes OTP verification, and accesses `#/admin`.
2. Admin actions (`POST /api/admin/schemes`, `PATCH /api/admin/schemes/:id`, `DELETE /api/admin/schemes/:id`, `POST /api/admin/schemes/import-csv`) pass through `requireAuth` + `requireAdmin`, validate URLs through `schemeLinks.ts`/`mappers.ts`, upsert into Supabase (and update in-memory local cache when active), and refresh catalog metrics.

---

## 8. Installation and Setup

### Prerequisites
- **Node.js `v22+`** (required if running `npm run start` with native TypeScript stripping on `server.ts`, or use `tsx` via `npm run dev`) or **Bun** (`bun.lock` included).
- **Supabase Project** (for persistent PostgreSQL database, RLS, and Auth).
- **Google Gemini API Key** (optional, required only for `/api/assistant`).
- **Gmail Account with App Password** (optional for browsing, **required** for delivering Email OTPs during Sign Up / Login).

### Step 1: Install Dependencies
```bash
npm install
# or using Bun:
bun install
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your credentials (never commit `.env.local`):
```bash
cp .env.example .env.local
```
See [Section 10 (Configuration)](#10-configuration) for all supported variables.

### Step 3: Set Up Supabase Database (SQL Editor)
Open your **Supabase Dashboard → SQL Editor** and execute the migrations in order:
1. Run `supabase/migrations/001_schemesaathi_integration.sql` (creates tables, RLS policies, FTS triggers, and `is_admin()`).
2. Run `supabase/migrations/004_email_otp_auth.sql` (creates `public.otp_verifications` audit table).
3. Run `supabase/migrations/003_upsert_selected_200_checkpoint.sql` (upserts the 200 selected checkpoint schemes without duplicating existing rows).
4. *(Optional)* Run `supabase/migrations/002_verify_rls_smoke_test.sql` to verify tables, triggers, and policies are active.

### Step 4: Sync Full 4,692-Scheme Catalog to Supabase (Optional)
To populate all 4,692 schemes into `public.schemes` (requires `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`):
```bash
npm run sync:supabase
```

### Step 5: Promote an Admin User (Optional)
After signing up and verifying an email via OTP, promote that account to `admin` in Supabase SQL Editor:
```sql
update public.profiles
set role = 'admin'
where id = '<YOUR_USER_UUID>';
```

### Step 6: Run the Application & Tests
```bash
# Start full-stack dev server (Express + Vite middleware on http://localhost:3000)
npm run dev

# Type-check TypeScript
npm run lint

# Run unit tests (node:test via tsx)
npx tsx --test src/utils/directoryQuery.test.ts src/utils/schemeLinks.test.ts server/mappers.test.ts server/services/otpStore.test.ts server/services/mailer.test.ts

# Build frontend production bundle (outputs to dist/)
npm run build

# Run production server (serves dist/ + /api/* on port 3000)
npm run start
```

---

## 9. API Documentation

All API endpoints are served by Express from `server.ts` and `server/routes/*`.

### Health & Public Configuration

| Method | Endpoint | Auth | Description | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/config/supabase` | Public | Returns safe browser Supabase configuration (`configured`, `url`, `publishableKey`, `projectRef`). Rejects secret keys. | `{ configured, url, publishableKey, projectRef }` |
| `GET` | `/api/health` | Public | Returns server status, Gemini key status, dataset count/source, Supabase env status, and SMTP availability. | `{ ok, geminiConfigured, datasetLoaded, datasetCount, ... }` |
| `GET` | `/api/health/supabase` | Public | Live probe checking Supabase Auth endpoint, `public.schemes` availability, and verified scheme count. | `{ configured, reachable, authReachable, tableExists, schemesCount, verifiedCount, ... }` |

### Schemes Catalog & Eligibility Matching

| Method | Endpoint | Auth | Parameters / Body | Description & Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/schemes/meta` | Public | — | Returns catalog totals, verification stats, CC BY 4.0 attribution, facets, and active `source` (`supabase` or `local-fallback`). |
| `GET` | `/api/schemes` | Optional | Query: `search`, `category`, `level`, `state`, `ministry`, `group`, `verificationStatus`, `bpl`, `disability`, `sort` (`verified`\|`name-asc`\|`name-desc`), `includeInactive` (admin only), `limit`, `offset`. | Returns paginated scheme records ranked verified-first by default: `{ schemes, total, limit, offset, source }`. |
| `GET` | `/api/schemes/:id` | Optional | Path param: `id` or `slug`. | Fetches single scheme dossier by ID or slug (`404` if missing or inactive for non-admins). |
| `POST` | `/api/schemes/match` | Public | Body: `{ profile, statusFilter?, state?, category?, level?, search?, language?, limit?, offset? }`. | Runs `evaluateEligibility()` across all active schemes, ranks `eligible` → `potential` → `not-eligible` (boosting matching state & verified links), and returns `{ items, totalFiltered, counts, source }`. |

### Admin Scheme Management (`requireAuth` + `requireAdmin`)

| Method | Endpoint | Auth | Body / Upload | Description & Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/schemes/csv-template` | Public | — | Downloads a sample CSV template (`schemesaathi_schemes_template.csv`). |
| `POST` | `/api/admin/schemes` | Admin | JSON scheme payload (`name`, `officialUrl`, `applicationUrl`, `guidelineUrl`, `category`, etc.). | Validates URL safety/separation and inserts into Supabase `public.schemes` (`201`). |
| `PATCH` | `/api/admin/schemes/:id` | Admin | JSON partial fields (`officialUrl`, `applicationUrl`, `guidelineUrl`, `verificationStatus`, `active`, etc.). | Updates scheme metadata and portal verification statuses independently. |
| `DELETE` | `/api/admin/schemes/:id` | Admin | Path param: `id`. | Deletes scheme record from Supabase / local cache (`{ ok: true, id }`). |
| `POST` | `/api/admin/schemes/import-csv` | Admin | `multipart/form-data` (`file`: `.csv` or `.json`, max 5 MB). | Parses, normalizes, deduplicates (`deduplicateSchemeRows`), and batch-upserts schemes in chunks of 200. |

### Authentication & Email OTP (`/api/auth`)

| Method | Endpoint | Auth | Body | Description & Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `{ name, email, password }` | Validates inputs, checks duplicates, issues 6-digit OTP via Gmail SMTP, and returns `{ otpRequired: true, challengeId, maskedEmail, expiresInSeconds, resendCooldownSeconds }`. |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | Authenticates credentials against Supabase Auth, stages encrypted tokens in `otpManager`, emails 6-digit OTP, and returns challenge metadata. |
| `POST` | `/api/auth/verify-otp` | Public | `{ challengeId, email, otp, purpose }` | Verifies 6-digit OTP (`5` min expiry, max `5` attempts), creates user (on signup) or releases session tokens (on login), and logs non-blocking audit to `otp_verifications`. |
| `POST` | `/api/auth/resend-otp` | Public | `{ challengeId, email, purpose }` | Issues a rotated OTP after enforcing a `30s` cooldown (max `3` resends per challenge). |
| `POST` | `/api/auth/forgot-password` | Public | `{ email }` | Triggers Supabase `resetPasswordForEmail()`. |
| `POST` | `/api/auth/refresh` | Public | `{ refreshToken }` | Refreshes Supabase session access/refresh tokens. |
| `POST` | `/api/auth/logout` | Bearer JWT | — | Signs out session and returns `{ ok: true }`. |
| `GET` | `/api/auth/me` | Bearer JWT | — | Returns authenticated `{ user, profile }`. |

### Citizen Profile & Sync (`/api/profile` — All `requireAuth`)

| Method | Endpoint | Description | Request / Response |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/profile` | Loads citizen profile, saved scheme IDs, document checklist map, eligibility history (last 10), and activity logs (last 10). | `{ profile, savedSchemeIds, docReadyMap, eligibilityHistory, activities }` |
| `PUT` | `/api/profile` | Sanitizes (`sanitizeProfileUpdate`) and updates `public.profiles`, recording an activity log entry. | `{ profile }` |
| `POST` | `/api/profile/saved-schemes/:schemeId` | Toggles bookmark in `public.saved_schemes` and records activity. | `{ saved: boolean, schemeId }` |
| `PUT` | `/api/profile/documents/:docId` | Upserts document readiness state in `public.document_progress`. | Body: `{ ready, docName? }` → `{ docId, ready }` |
| `POST` | `/api/profile/eligibility-history` | Saves scheme eligibility check snapshot into `public.eligibility_history`. | Body: `{ schemeId, schemeName, status, matchedCount, totalRules }` |

### AI Assistant (`/api/assistant`)

| Method | Endpoint | Auth | Body | Description & Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/assistant` | Public | `{ message, language?, role?, mode?, chatSessionId?, history?, profileSummary?, schemesContext?, eligibilityContext? }` | Grounds prompt in matching catalog schemes and sends multi-turn request to Gemini Interactions API (`gemini-3.5-flash-lite` or `gemini-helium`). |
| `POST` | `/api/assistant/reset` | Public | `{ chatSessionId }` | Clears in-memory Gemini interaction state for the given session ID. |

---

## 10. Configuration

### Environment Variables (`.env.example`)
Create `.env.local` for local development (never commit secrets):

| Variable | Required For | Description |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | AI Assistant | Server-side API key for `@google/genai` Interactions API. |
| `SUPABASE_URL` / `VITE_SUPABASE_URL` | Database & Auth | Supabase project base URL (`https://<project-ref>.supabase.co`). |
| `SUPABASE_PUBLISHABLE_KEY` / `VITE_SUPABASE_PUBLISHABLE_KEY` | Database & Auth | Supabase public publishable/anon key (safe for client config). |
| `SUPABASE_SERVICE_ROLE_KEY` | Admin Sync & OTP Auth | Server-only privileged key bypassing RLS for admin batch sync, duplicate signup checks, and `otp_verifications` audit logging. |
| `SMTP_USER` | Email OTP | Gmail sender address (falls back to `SMTP_EMAIL` / `EMAIL_USER`). |
| `SMTP_APP_PASSWORD` | Email OTP | 16-character Gmail App Password for `smtp.gmail.com:465`. |
| `SMTP_FROM_NAME` | Email OTP | Optional sender display name (default: `SchemeSaathi`). |
| `OTP_SECRET` | Email OTP Security | HMAC/AES-256-GCM server secret for OTP digests and staged payloads (falls back to an ephemeral key per server process if unset). |
| `MYSCHEME_API_URL` | Optional CLI Import | External endpoint used by `npm run import:schemes`. |
| `MYSCHEME_API_KEY` | Optional CLI Import | Bearer key for `npm run import:schemes`. |
| `APP_URL` | Optional OAuth/Redirects | Base URL for hosted deployments or password reset redirect URLs. |

### Key Project Config Files
- **`tsconfig.json`**: Enables `react-jsx`, `strict: false` (`skipLibCheck: true`), `noEmit: true`, and `@/*` path mapping.
- **`vite.config.ts`**: Configures React + Tailwind CSS v4 plugins and disables HMR (`server.hmr: false`) for reverse-proxied preview environments.
- **`package.json`**: Configures `"type": "module"`, runtime server script `"dev": "tsx server.ts"`, and `"start": "node server.ts"`.

---

## 11. Screenshots

> Reference UI previews captured during design/development are stored in `public/assets/aistudio/` (`Screenshot_*.png`). Add updated production captures in the placeholders below:

| View | Preview Placeholder |
| :--- | :--- |
| **Homepage & Search Hero** | `![Homepage Preview](docs/screenshots/homepage.png)` *(Placeholder)* |
| **All Schemes Directory (4,692 Schemes)** | `![All Schemes Directory](docs/screenshots/all-schemes.png)` *(Placeholder)* |
| **Rule-by-Rule Eligibility Checker** | `![Eligibility Checker](docs/screenshots/eligibility-checker.png)` *(Placeholder)* |
| **Split-Screen Login, Sign Up & Email OTP** | `![Auth & OTP Verification](docs/screenshots/auth-otp.png)` *(Placeholder)* |
| **Citizen & Admin Dashboards** | `![Citizen & Admin Dashboards](docs/screenshots/dashboards.png)` *(Placeholder)* |

---

## 12. Additional Documentation

### Error Handling & Resilience
- **Database Fallback**: If Supabase credentials are missing or `public.schemes` has not yet been seeded, catalog reads (`/api/schemes`, `/api/schemes/meta`, `/api/schemes/match`, `/api/schemes/:id`) automatically fall back to `data/schemes.json` with an explicit notice (`dataSource: 'local-fallback'`).
- **Non-Blocking Audit Logs**: OTP verification audit inserts into `public.otp_verifications` catch schema-cache errors cleanly so authentication succeeds even if migration `004` is pending.
- **UI Error States**: React pages render explicit loading skeletons, inline validation messages, and retry actions without `window.alert` or raw stack traces.

### Security Considerations
- **Row Level Security (RLS)**: Enabled on all 7 Postgres tables. Public users can only read active schemes (`active = true`); citizens can only read/write their own `profiles`, `saved_schemes`, `document_progress`, `eligibility_history`, and `activity_logs`; `otp_verifications` is restricted exclusively to `service_role`.
- **Privilege Escalation Guard**: `prevent_role_self_escalation()` database trigger prevents users from changing their own `profiles.role` to `'admin'`.
- **Secret Protection**: `server/supabase.ts` explicitly rejects `sb_secret_` or `service_role` keys from `/api/config/supabase`. All sensitive keys (`GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SMTP_APP_PASSWORD`, `OTP_SECRET`) remain server-side only.
- **OTP Cryptography**: 6-digit OTPs are generated via `crypto.randomInt`, hashed with HMAC-SHA256, and timing-safe compared (`crypto.timingSafeEqual`). Pending passwords and session tokens are encrypted in memory via AES-256-GCM.
- **Safe External Link Hygiene**: Rejects non-HTTP(S) links, blocks aggregator domains (`myscheme.gov.in`, `mygov.com`, `tally.so`, `docs.google.com`), and prevents PDF files from being assigned as `application_url`.

### Known Limitations
- **In-Memory OTP & AI Sessions**: Active OTP challenges and Gemini `chatSessions` are cleared if the Node process restarts. Configure an external store (e.g., Redis) for multi-replica deployments.
- **Partial Link Verification**: Out of `4,692` total schemes (`200` selected checkpoint), `21` official portals and `16` application portals are verified so far; the remaining schemes safely display pending verification notices until audited.
- **Node Version for `npm run start`**: `npm run start` executes `node server.ts` directly, requiring Node.js `v22.6+` (with TypeScript type-stripping support) or running via `tsx server.ts`.
- **Static Admin Weekly Chart**: In `AdminDashboardPage.tsx`, the weekly activity bar chart uses fixed sample data (`WEEKLY_DATA`), while catalog totals, category counts, and verification counters reflect live dataset/Supabase metrics.

### Future Improvements
- Complete official portal and application portal verification across the remaining 178 checkpoint schemes and full 4,692-scheme catalog.
- Move active OTP challenges and AI chat session state from process memory to Redis/PostgreSQL.
- Wire Admin Dashboard weekly activity metrics to aggregated queries on `public.activity_logs` and `public.eligibility_history`.
- Add automated periodic link-health checks to detect dead or redirected `.gov.in` / `.nic.in` endpoints.

### Contributors & License
- **Repository License**: No root `LICENSE` file is currently included in this repository.
- **Dataset Attribution**: Primary scheme catalog (`4,692` normalized records from `4,693` raw entries; snapshot date `05 Jul 2026`) sourced from **SmartDuke Technologies** (*Indian Government Schemes 2025* on Hugging Face) under **Creative Commons Attribution 4.0 (CC BY 4.0)**.
- **Portal Disclaimer**: SchemeSaathi is an independent citizen informational platform and is not affiliated with the Government of India or any State Government.
