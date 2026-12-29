---
name: anti-ai-slop-design
description: Enforce intentional, engineering-grade, anti-AI-slop UI and web design for landing pages, interactive demos, dashboards, LMS, AI/RAG interfaces, and IoT monitoring web apps. Use whenever designing, styling, refactoring, or generating frontend code (HTML, CSS, Tailwind, React, Next.js).
---

# Anti-AI-Slop Frontend & UI Design Skill

## Core Philosophy
Design interfaces that look built by a senior product designer and frontend engineer—never like an auto-generated AI template. Prioritize visual restraint, clear information hierarchy, tactile micro-interactions, and realistic data density over decorative noise.

## 1. Visual Slop Blacklist (Strictly Forbidden)
Never generate the following clichés unless explicitly requested by the user:
- **Color Slop:** Purple/indigo-to-cyan neon gradients, glowing radial mesh orbs in hero backgrounds, rainbow text gradients, or dark backgrounds cluttered with glowing neon borders.
- **Card Slop:** Identical 3-column feature grids where every card has a centered colored circle containing a generic icon, a vague 3-word title, and a 2-line filler paragraph.
- **Effect Slop:** Gratuitous glassmorphism (`backdrop-blur`) over busy backgrounds, heavy blurry drop shadows (`shadow-2xl`), floating/bouncing idle animations, or unnecessary parallax scroll effects.
- **Illustration Slop:** Generic 3D cartoon characters holding laptops, rocket icons, or sparkly AI stars (`✨`) pasted next to every heading.
- **Copywriting Slop:** Empty marketing buzzwords in English or Indonesian—banned phrases include *"Elevate your..."*, *"Unlock the power of..."*, *"Next-gen AI..."*, *"Solusi Digital Terbaik Masa Kini"*, *"Transformasi Bisnis Anda"*, *"Inovatif & Terpercaya"*. Write concrete, specific, domain-accurate copy.

## 2. Color & Surface Discipline
- **90-8-2 Ratio:** 90% neutral surface, 8% subtle structural contrast (borders, secondary surfaces, muted text), 2% intentional accent.
- **Approved Surface Palettes:**
  - *Light Editorial / Clean SaaS:* Off-white canvas (`#FAFAFA` or `#F8FAFC`), pure white cards (`#FFFFFF`), crisp charcoal ink (`#111113`), muted slate secondary text (`#52525B`), and 1px hairline borders (`#E2E8F0` / `#E4E4E7`).
  - *Matte Dark Engineering:* Deep neutral zinc (`#09090B`), elevated surface (`#111113` or `#18181B`), crisp white/zinc-100 text, and subtle 1px borders (`#27272A`)—no colored glow.
- **Accent Discipline:** Choose ONE strong functional primary accent (e.g., royal blue `#2563EB`, vermilion, emerald, or deep navy). Reserve semantic colors (green, amber, red) strictly for real data states (Online/Offline, Lunas/Pending, Warning thresholds).
- **Borders over Shadows:** Define elevation primarily with crisp `1px` borders and subtle tonal shifts rather than heavy box shadows.

## 3. Typography & Hierarchy
- **Font Pairing:** Combine one clean geometric/grotesque sans-serif (`Plus Jakarta Sans`, `Geist`, `Instrument Sans`, or `Inter`) with a **monospace font** (`JetBrains Mono`, `Geist Mono`, or `IBM Plex Mono`) for technical metadata, badges, timestamps, sensor telemetry, section indices (`01 / 04`), and numerical values.
- **Tabular Numbers:** Always apply `font-variant-numeric: tabular-nums` (Tailwind: `tabular-nums`) on KPI counters, timers, tables, quiz scores, and live IoT readouts so numbers do not jitter when updating.
- **Tight Display Headings:** Use negative letter-spacing (`tracking-tight` or `-0.025em`) and tight line-height (`leading-[1.1]`) on hero and section headings. Keep body copy legible at `14px–16px` with comfortable line-height (`1.5–1.6`) and max width around `60ch–68ch`.

## 4. Layout & Domain-Specific Structure
- **Break Monotony:** Use asymmetric Bento grids, split-screen workspaces, or structured 2-to-3 column layouts instead of endlessly stacked centered sections.
- **Web App / Demo Authenticity:**
  - *Dashboards & Sistem Informasi:* Use compact thin sidebars, crisp filterable data tables, muted pastel status pills (`bg-emerald-50 text-emerald-700 border-emerald-200`), and concise KPI cards without decorative icons.
  - *AI / RAG Workspaces:* Use a clean 2-or-3 pane layout (Sources/Documents | Chat Stream with inline citation chips `[1]` | Retrieved Context/Analytics Inspector). Keep bubbles minimal or document-like (Linear/Perplexity/Notion style).
  - *IoT Monitoring:* High-legibility telemetry cards, hairline real-time charts with clear threshold indicators, crisp toggle switches, and a monospace event log.
  - *LMS / Interactive Learning:* Distraction-free learning canvas, clear progress bar, split-screen material + interactive simulation/quiz, and understated gamification (clean XP bars and minimal badges—never childish).

## 5. Micro-Interactions & Craft
- Keep transitions fast and functional (`150ms–200ms`, `ease-out`).
- Every interactive control must have clear `:hover`, `:focus-visible`, and `:active` states.
- Use realistic, domain-specific Indonesian or English dummy data—never `"Lorem ipsum"`, `"John Doe"`, or `"Test 123"`.

## 6. Pre-Output Self-Audit
Before finalizing any UI code, verify:
1. Are there zero purple/neon gradients, sparkle emojis, or generic SaaS buzzwords?
2. Is elevation handled cleanly with hairline borders and contrast rather than heavy shadows?
3. Do numbers, tables, and metadata use `tabular-nums` and monospace accents where appropriate?
4. Does the layout feel tailored to the specific domain rather than a generic landing page template?
5. Are spacing, alignment, and mobile responsiveness clean without clutter?