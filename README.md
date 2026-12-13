# collegian.io

A daily, Kahoot-style speed trivia game. An athlete appears, you type the
college they played for. 15 athletes a day, 3 per tier, and the tiers get more
niche as you go. Your points carry you from **Orientation** to
**Valedictorian**, you get a grade for the day, and your GPA tracks your run.

See [docs/PLAN.md](docs/PLAN.md) for the full design and roadmap and
[data/README.md](data/README.md) for the athlete data pipeline.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # engine, grading, search, daily generator
npm run typecheck
npm run build
```

## Deploying

The site is hosted on Vercel. The root `vercel.json` pins the Next.js
framework preset, so every push to the production branch runs `next build`
and deploys the game; pushes to other branches get preview deployments.
There are no environment variables to configure.

## Analytics and sharing

- **Analytics:** [Vercel Web Analytics](https://vercel.com/docs/analytics)
  (`<Analytics />` in `src/app/layout.tsx`). Cookieless, no personal data,
  so no consent banner. It must be switched on once in the Vercel project
  (Analytics tab, Enable). Page views and visitors work on every plan. The
  custom events in `src/lib/analytics.ts` (`game_start`, `game_finish`,
  `share_text`, `share_card`) are only recorded on plans with custom events.
- **Link preview:** `src/app/opengraph-image.tsx` draws the 1200x630 image
  that iMessage, X, Slack and Discord show for collegian.io links.
- **Story card:** `GET /card?...` (`src/app/card/route.tsx`) draws a 1080x1920
  results card for Instagram and Snapchat stories. The Results screen's
  STORY CARD button sends it to the phone's share sheet, or saves the PNG on
  desktop. `src/lib/card.ts` encodes and strictly validates the parameters.
- Pixel fonts in `src/assets/fonts/` are Press Start 2P and VT323 from Google
  Fonts (SIL Open Font License).

[placeholder/](placeholder/) is the static "coming soon" page that was
served on the domain before launch. It is no longer deployed, but it is kept
around in case the site ever needs to be parked again (see its README).

## Layout

- `src/lib/engine.ts` — pure game reducer: timer, scoring, skip/second-look queue, stages
- `src/lib/daily.ts` — ET date, puzzle numbering, seeded generator
- `src/lib/search.ts` — fuzzy school autocomplete
- `src/lib/grading.ts` — letter grades and GPA
- `src/lib/card.ts`, `src/lib/og.tsx` — story card params and shared image drawing
- `src/lib/analytics.ts` — Vercel Web Analytics custom events
- `src/lib/pixelart.ts` — procedural stage backgrounds
- `src/lib/modes.ts` — Classic and sport modes, fame buckets
- `src/data/schools.ts`, `src/data/athletes.ts` — datasets
- `data/`, `scripts/` — curation CSV, Wikidata import, candidate matcher, pool builder
- `src/components/` — Home, Game, Results, modals
- `placeholder/` — static coming-soon page served before launch (not deployed)
