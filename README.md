# Stephone 4.2

A personal life dashboard: day plan, money, health, work and gear, with a 90s outdoor look.
Runs free on GitHub Pages + Firebase's free plan. Personal data lives in Firestore, locked to one Google account; nothing personal is stored in this repository.

- `index.html`, `app.js` — screens and logic
- `live.js` — Google sign-in, Firestore, YouTube, Google Calendar, weather, Apple Health inbox
- `scripts/` + `.github/workflows/feeds.yml` — refreshes `feeds.json` from the news sites every morning
