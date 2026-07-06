# Coursework — Credit & Transfer Planner

A single-page React app for college students to track credit hours, plan upcoming semesters, and manage a college-transfer shortlist (credit comparisons, deadlines, fee waivers, recommenders, an AI-drafted transfer essay, and a document vault).

This started as a Claude.ai artifact built interactively in conversation, then was packaged here as a standalone Vite + React project.

## Features

- **Onboarding**: name, university, major, and any courses already completed.
- **Dashboard**: cumulative GPA, credit-category progress (completed vs. planned, shown separately), an estimated graduation term, and a visual semester timeline.
- **Semester Plan**: for four researched schools (Florida Institute of Technology, USC, Cornell, Columbia — Computer Science), auto-generates a real, correctly-ordered 8-semester course sequence from each school's actual published curriculum. Falls back to a generic degree-requirement–based generator for other schools/majors, or fully manual entry otherwise. Courses are editable in place; checking a course off asks for a grade and moves it into your completed courses.
- **Transfer tab**: a shortlist of target schools, each with credit-category comparison, real published application deadlines (where available), a cost-of-attendance comparison (tuition + room & board), a fee-waiver tracker, recommender tracking, an application-status pill, a checklist, and an AI-assisted essay draft (via the Anthropic API).
- **Documents**: upload, categorize, and re-download files (transcripts, essays, letters, forms), stored locally.

## Getting started

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (typically `http://localhost:5173`).

To build a production bundle:

```bash
npm run build
npm run preview
```

## Important: things that behave differently outside Claude.ai

This app was originally built to run inside a Claude.ai artifact, which provides a couple of things automatically that a normal deployed web app doesn't:

1. **Persistent storage.** The app calls `window.storage.get/set/delete/list(...)`. Outside Claude.ai, `window.storage` doesn't exist, so this repo includes `src/storageShim.js`, which recreates the same API using the browser's `localStorage`. This means data is **per-browser, per-device only** — there's no server-side or cross-device sync. If you want real shared/multi-device storage, replace the shim with calls to your own backend (or a service like Supabase/Firebase).

2. **The AI essay-draft feature.** The Transfer tab's "Generate draft" button calls `https://api.anthropic.com/v1/messages` directly from the browser with no API key — that works inside Claude.ai's sandboxed artifact environment specifically, but it **will not work as-is once deployed elsewhere**: the Anthropic API requires an API key, and calling it directly from client-side JavaScript would expose that key to anyone using the app. To make this feature work in a real deployment, add a small backend endpoint (Node/Express, a serverless function, etc.) that holds your API key server-side, forwards the request to Anthropic, and have the frontend call your endpoint instead of `api.anthropic.com` directly. Until that's wired up, that one button will just show a "couldn't generate a draft" error — everything else in the app works normally.

## Data accuracy notes

- Degree requirements and course sequences are real, researched data for **Florida Institute of Technology, USC, Cornell, and Columbia (Computer Science only, so far)** — sourced from each school's own admissions/CS-department pages. Everything else (other schools, other majors, the two fictional demo schools "Northbridge State University" and "Coastal University") uses a generic, typical-curriculum generator, clearly flagged as such in the UI.
- Application deadlines, tuition, and room & board figures are real published numbers as of when they were researched, but schools update these yearly — the app surfaces them as editable defaults, not guarantees.
- None of this is a substitute for an official degree audit or your school's academic advisor.

## Tech stack

- React 18 + Vite
- Tailwind CSS (utility classes only, no custom config beyond the default theme)
- [lucide-react](https://lucide.dev/) for icons

## License

MIT — do whatever you'd like with this.
