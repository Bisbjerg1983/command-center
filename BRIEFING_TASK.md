# Daily briefing task (runs ~06:40 Hong Kong time)

You are refreshing `data/briefing.json` for Troels's Command Center app. He is a BIM manager at a construction contractor in Asia, follows Liverpool FC and AGF (Aarhus). Today's date is in your environment.

## Steps
1. Web-search news from the last ~48 hours (up to 7 days if quiet):
   - **BIM (5–8 items):** AI in BIM tools/agents; Autodesk (ACC, Revit, Navisworks), Bentley, Trimble, Graphisoft, Nemetschek releases; standards (ISO 19650, IFC/buildingSMART); Hong Kong/Asia construction digitalisation where relevant.
     `category` ∈ `AI in BIM` | `Software` | `Standards` | `Industry`.
   - **Liverpool & AGF:** last result, next fixture (exact kick-off converted to UTC), 2–4 news items each (`tag` ∈ `Result` | `Preview` | `Injury` | `Transfer` | other short word). Danish sources fine for AGF; write summaries in English.
   - **Think (exactly 3):** quotes for *sharper thinking at work* — decisions, pressure, leadership, systems, uncertainty. Draw from Stoics, Kierkegaard, Eastern thinkers, and others. Only quotes with a solid, checkable attribution (no internet misattributions). Don't repeat a quote used in the last 14 days (check `git log -p data/briefing.json`). `apply` = one concrete sentence tied to a BIM manager's day.
2. Write `data/briefing.json` in exactly this shape:
```json
{
  "generated_at": "<now, ISO UTC>",
  "bim": [{ "category": "", "title": "", "summary": "2-3 sentences, why it matters to a contractor BIM team", "source": "", "url": "https://...", "date": "YYYY-MM-DD" }],
  "football": {
    "liverpool": {
      "last": { "opponent": "Name (H|A)", "score": "3–0 W", "competition": "", "date": "YYYY-MM-DD" },
      "next": { "opponent": "", "kickoff_utc": "YYYY-MM-DDTHH:MM:SSZ", "competition": "", "venue": "Home|Away" },
      "news": [{ "tag": "", "title": "", "summary": "", "source": "", "url": "https://...", "date": "YYYY-MM-DD" }]
    },
    "agf": { "same shape": "as liverpool" }
  },
  "think": [{ "quote": "", "author": "", "source_work": "", "apply": "" }]
}
```
   `last`/`next` may be `null` if unknown. Only `https://` URLs. Never invent news, scores or fixtures: if unsure, leave it out or mark `(unconfirmed)`.
3. Run `node scripts/validate-briefing.mjs data/briefing.json`. Fix until it prints `OK`.
4. Commit only `data/briefing.json` with message `briefing: YYYY-MM-DD` and push to `main`.
