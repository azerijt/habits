# Habit Quest (Vite + React + Tailwind)

Polished, gamified habit tracker with:
- Name-based quick start
- Habit creation (Daily, Specific Days, Weekly)
- Satisfying check interaction + subtle confetti burst
- Current and longest streaks
- Leaderboard based on streak points

## Run

```bash
npm install
npm run dev
```

## Color Theme

Update these CSS variables in [`src/index.css`](./src/index.css):

```css
--color-slate-bg
--color-slate-card
--color-slate-line
--color-slate-text
--color-coral
--color-aqua
```

## Current Data Layer

This version uses typed local mock data in [`src/services/mockDb.ts`](./src/services/mockDb.ts), with models in [`src/types/models.ts`](./src/types/models.ts).

When you swap to Supabase later, keep the same model shapes for:
- `profiles`
- `habits`
