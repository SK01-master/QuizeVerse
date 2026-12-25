# QuizVerse — Interactive 3D Liquid-Glass Quiz Platform

QuizVerse is a React 18 + TypeScript + Three.js (`@react-three/fiber` & `@react-three/drei`) quiz experience featuring a liquid-glass bento design system inspired by clean modern wellness/learning dashboards (`Albert Sans`, electric cobalt `#4882FF`, obsidian frame `#050505`, crisp `#FFFFFF` cards, and atmospheric aurora backdrops).

## Features

- **Interactive 3D Hero & Category Moods**: Persistent R3F `<Canvas>` with a liquid-glass knowledge orb, orbiting rings, floating category sculptures (warm soft *Relational*, neon-cyber *Technical*, crystalline grid *Mathematical*), mouse/scroll parallax, particle burst reactions, and automatic mobile/reduced-motion quality scaling.
- **30 Curated Questions (10 per Category)**:
  - **Relational** — Communication, empathy, trust, conflict resolution, family, friendship, EQ, boundaries, teamwork, work-life balance.
  - **Technical** — Data structures, OS, networking, databases, AI/ML, electronics, microcontrollers, robotics, and IoT.
  - **Mathematical** — Arithmetic, calculus (limits, derivatives, integrals, optimization), and geometry rendered cleanly with **KaTeX**.
- **Smart Quiz Engine**: Shuffled questions and options on every attempt (preserving `correctIndex`), optional configurable countdown timer ring (default `30s`), locked answers with instant glow + explanation reveal, keyboard shortcuts (`A–D` / `1–4`, `Enter`, `←` / `→`), and Web Audio sound effects toggle.
- **Animated Result Reveal & LocalStorage History**: Count-up score, performance tier (`Beginner` / `Intermediate` / `Expert`), confetti celebration, answer breakdown, best score per category, `recharts` trend chart, and clear-history confirmation.
- **Liquid-Glass Feedback Modal**: Opens automatically after quiz completion and sends ratings + comments to **xlearner001@gmail.com** via **EmailJS** (with honeypot spam guard and cooldown). Includes an optional Express + Nodemailer backend alternative inside `server/`.
- **Theme & Accessibility**: Light/dark theme toggle, `prefers-reduced-motion` support, semantic ARIA labels, focus-visible outlines, and graceful fallback when `backdrop-filter` or WebGL is unavailable.

---

## Project Structure

```text
quizverse/
├── index.html
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
├── .env.example
├── server/                     # Optional Node/Express + Nodemailer alternative
│   ├── index.js
│   ├── package.json
│   └── .env.example
└── src/
    ├── components/             # GlassCard, BottomNav, CountdownRing, MathText, FeedbackModal
    ├── data/                   # categories.ts & questions.ts (30 typed questions)
    ├── hooks/                  # useReducedMotion, useTilt, useCountdown
    ├── pages/                  # HomePage, CategoriesPage, QuizPage, ResultPage, HistoryPage
    ├── store/                  # Zustand store (useQuizStore.ts)
    ├── three/                  # SceneCanvas, KnowledgeOrb, CategoryObjects, ParticleField
    ├── types/                  # Strict TypeScript interfaces
    └── utils/                  # shuffle, sound, storage adapter, EmailJS sender
```

---

## Getting Started

> **Prerequisite**: Install Node.js 18+ (for example via Homebrew on macOS: `brew install node`).

```bash
cd quizverse
npm install
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`).

### Build & Lint Commands

```bash
npm run build     # Type-checks with tsc --noEmit and builds dist/
npm run preview   # Previews the production build locally
npm run lint      # Runs ESLint (strict zero-warning check)
npm run format    # Formats src/ with Prettier
```

---

## EmailJS Setup (Send Feedback to `xlearner001@gmail.com`)

1. Create a free account at [https://www.emailjs.com/](https://www.emailjs.com/).
2. Go to **Email Services → Add New Service → Gmail**, connect your Gmail account, and copy the **Service ID**.
3. Go to **Email Templates → Create New Template** and configure:
   - **To Email**: `xlearner001@gmail.com`
   - **Subject**: `QuizVerse Feedback [{{category}}] — {{rating_stars}}`
   - **Body**:
     ```text
     New QuizVerse Feedback

     Rating:    {{rating_stars}} ({{rating_number}}/5)
     Category:  {{category}}
     Score:     {{score}}
     Name:      {{from_name}}
     Email:     {{from_email}}
     Timestamp: {{timestamp}}

     Comments:
     {{comments}}
     ```
   - Save and copy the **Template ID**.
4. Go to **Account → General** and copy your **Public Key**.
5. Copy `.env.example` to `.env` and fill in your credentials:
   ```env
   VITE_EMAILJS_SERVICE_ID=service_xxxxxxx
   VITE_EMAILJS_TEMPLATE_ID=template_xxxxxxx
   VITE_EMAILJS_PUBLIC_KEY=your_public_key
   ```
6. Restart `npm run dev` (or rebuild) so Vite picks up the environment variables.

> **Note**: If `.env` keys are omitted, the feedback form runs in **Demo mode** so you can still test validation, star animations, spam guards, and success states safely without sending emails.

### Optional: Node/Express + Nodemailer Backend

If you prefer sending emails via a server instead of EmailJS:

```bash
cd server
npm install
cp .env.example .env   # Fill in GMAIL_USER and a Gmail App Password
npm start
```

Then set `VITE_FEEDBACK_API_URL=http://localhost:4000/api/feedback` in the root `.env` file.

---

## Deployment (Vercel / Netlify)

### Vercel
1. Push the `quizverse/` folder to GitHub.
2. Import the repository at [https://vercel.com/new](https://vercel.com/new).
3. Framework Preset: **Vite** (`npm run build`, output directory `dist`).
4. Add `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, and `VITE_EMAILJS_PUBLIC_KEY` under **Settings → Environment Variables**.
5. Click **Deploy**.

### Netlify
1. Connect your repository at [https://app.netlify.com/](https://app.netlify.com/).
2. Build command: `npm run build` | Publish directory: `dist`.
3. Add the `VITE_EMAILJS_*` environment variables under **Site settings → Environment variables**.
4. Add a `_redirects` file in `public/` containing `/* /index.html 200` if using deep-link refreshes on routes like `/history` or `/categories`.

---

## Adding or Editing Questions

Open `src/data/questions.ts` and append or edit objects matching the `Question` interface:

```ts
{
  id: 'tech-11',
  category: 'technical', // 'relational' | 'technical' | 'mathematical'
  topic: 'Networking',
  difficulty: 'Medium',  // Optional: 'Easy' | 'Medium' | 'Hard'
  question: 'Your question text here (supports $LaTeX$ math)?',
  options: ['Option A', 'Option B', 'Option C', 'Option D'],
  correctIndex: 0,       // Zero-based index (0–3) of the single right option
  explanation: 'Clear explanation shown after locking the answer.',
}
```

Questions and options are automatically shuffled on every quiz attempt while keeping `correctIndex` accurate. Update `questionCount` in `src/data/categories.ts` if you change the total per category.

---

## Swapping LocalStorage for a Database

All persistence lives behind the `ResultsRepository` interface in `src/utils/storage.ts`. To connect Supabase, Firebase, or a REST API later, implement `getAll`, `save`, `clear`, and `getBestByCategory` against your backend and swap the export used by `src/store/useQuizStore.ts`.
