# Command Center

Personal phone app: capture ideas/tasks → Microsoft To Do (via email + Power Automate), plus a daily BIM & AI, football and "Think" briefing.

- App: static PWA served by GitHub Pages (`index.html`, `app.js`, `lib/`).
- Briefing data: `data/briefing.json`, refreshed daily by a scheduled Claude task — see `BRIEFING_TASK.md`.
- To Do routing: see `POWER_AUTOMATE.md`.
- Your work email is stored only on your phone (Settings ⚙), never in this repo.

## Develop
```
npm test                 # unit tests
npm run validate         # check data/briefing.json
python3 -m http.server   # then open http://localhost:8000
```
