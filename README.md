# Noura (نورا) — Interactive Website Wireframe & Device Preview Studio

An interactive, European-inspired React & Next.js website wireframe for **نورا (Noura)** (`behlife.com`), bundled with a dedicated **Responsive Device & Interface State Presentation Studio**.

> **Checkpoint Notice:** This project is the interactive wireframe deliverable for review and approval prior to production website development.

## What's Inside

- **Interactive Presentation Studio (`/`)**:
  - **8 Real Device Presets**: Large Desktop (`1920×1080`), Windows Desktop (`1440×900`), Windows Laptop (`1280×760`), Tablet Landscape (`1024×768`), Tablet Portrait (`768×1024`), Android Pixel 7 (`412×915`), Android Galaxy A26 (`384×832` — Noura's actual QA device), and Small Mobile (`360×640`).
  - **True Responsive Isolation**: Uses a same-origin `<iframe>` pointing to `/site` sized to exact logical CSS pixels so Tailwind breakpoints and CSS `@media` queries execute genuinely (never a shrunk desktop screenshot).
  - **Portrait / Landscape Rotation** for tablets and mobile devices, plus **Auto-Fit vs 100%** zoom toggle.
  - **State Inspector**: Switch all 5 pages, toggle **Light (Cream & Deep Teal)** / **Dark (Obsidian Glass)**, switch **Crafted Wireframe** vs **Lo-Fi Structural Blueprint**, toggle **English UX Rationale Pins**, and force key UI states (Desktop Mega-Dropdown, Mobile RTL Drawer, Download Modal, AI Voice Listening, Photo Scan Result, Expanded Diet Plan).

- **Full Interactive 5-Page Noura Website (`/site`)**:
  1. **خانه (Home)**: Asymmetric hero with live 3-mode AI sandbox (Photo Scan + portion slider, Persian Voice/Text, Daily Rings), 6-dimension mixed-scale bento, 3-step interactive narrative, Persian Dish Explorer, real Mifflin–St Jeor Safe Calorie Planner, Privacy Matrix, and CTA finale.
  2. **امکانات (Features)**: Use-case tabs with live "چه بخورم؟" pantry demo, interactive Fasting 24h dial, Health Connect / Sleep / Cycle cards, and interactive Weekly League with anonymity toggle.
  3. **علم و تغذیه (Science & Nutrition)**: Peer-reviewed formulas, all 9 evidence-based diets (accordion explorer), and playable 2-minute micro-lessons with quiz feedback.
  4. **حریم خصوصی (Privacy & Security)**: 3-zone data map (On-Device Only vs Ephemeral AI vs Optional Sync) and FAQ accordion.
  5. **دریافت نورا (Download & Platforms)**: Honest comparison of Android Native (Flutter) vs Web App (PWA for iOS/Desktop) and points-earned Noura Pro.

## Running Locally

```bash
npm install
npm run dev
```

Or on Windows where Node is bundled or installed, double-click `start-wireframe.cmd` and open `http://localhost:3050`.
