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
There are no environment variables or server-side services to configure.

[placeholder/](placeholder/) is the static "coming soon" page that was
served on the domain before launch. It is no longer deployed, but it is kept
around in case the site ever needs to be parked again (see its README).

## Layout

- `src/lib/engine.ts` — pure game reducer: timer, scoring, skip/second-look queue, stages
- `src/lib/daily.ts` — ET date, puzzle numbering, seeded generator
- `src/lib/search.ts` — fuzzy school autocomplete
- `src/lib/grading.ts` — letter grades and GPA
- `src/lib/pixelart.ts` — procedural stage backgrounds
- `src/lib/modes.ts` — Classic and sport modes, fame buckets
- `src/data/schools.ts`, `src/data/athletes.ts` — datasets
- `data/`, `scripts/` — curation CSV, Wikidata import, candidate matcher, pool builder
- `src/components/` — Home, Game, Results, modals
- `placeholder/` — static coming-soon page served before launch (not deployed)
