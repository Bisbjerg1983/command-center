# Command Center Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Installable phone web app (GitHub Pages) for capture-to-To-Do plus a daily BIM/football/think briefing.

**Architecture:** Static PWA, no build step, ES modules. Pure logic in `lib/` (unit-tested with `node --test`), DOM wiring in `app.js`. Daily scheduled Claude task writes `data/briefing.json`, validated by `scripts/validate-briefing.mjs`, then commits.

**Tech Stack:** HTML/CSS/vanilla JS modules, Web Speech API, `mailto:`, Service Worker, Node 22 test runner.

**Spec:** `/home/user/command-center-design.md`

## Global Constraints
- Work email never appears in repo files; stored only in localStorage key `cc.email`.
- Subjects: `[TODO] <text>` / `[IDEA] <text>`, text = first non-empty line, whitespace collapsed, max 80 chars incl. trailing `…`.
- Times shown in Asia/Hong_Kong. Night match = kick-off 00:00–05:59 HKT.
- Briefing stale if `generated_at` older than 36 h.
- Only `https://` URLs from data become links.
- Dictation languages: EN = `en-GB`, DA = `da-DK`.

## Review Focus
1. Send with empty/whitespace note → no mail opens, inline message.
2. Send with no email set → Settings opens, note kept.
3. Danish characters / `&` / `#` / newlines in note → survive mailto encoding.
4. `briefing.json` missing or malformed → each tab shows "Briefing not available yet", app still captures.
5. Browser without speech recognition → mic hidden, typing works.

---

### Task 1: Mail logic — `lib/mail.js`
- Produces: `buildSubject(kind: 'TODO'|'IDEA', text: string): string` (throws `Error('empty')` on blank); `buildMailto(to: string, kind, text, now: Date): string`.
- Tests `tests/mail.test.mjs`: subject truncation to 80 with `…`; first line only; empty throws; mailto round-trips `æøå & # \n` via `decodeURIComponent`; body ends with `Captured <HKT time>`.

### Task 2: Time/briefing logic — `lib/time.js`, `lib/briefing.js`
- Produces: `formatHKT(iso): string` (e.g. `Sat 6 Dec, 23:00`), `isNightMatch(iso): boolean`, `isStale(iso, now): boolean`, `safeUrl(u): string|null`, `parseBriefing(json): Briefing|null` (null on any shape error).
- Tests `tests/time.test.mjs`, `tests/briefing.test.mjs`: 15:00 UTC → 23:00 not night; 19:45 UTC → 03:45 night; stale at 36h+1m; `javascript:` url → null; malformed JSON → null.

### Task 3: Storage — `lib/store.js`
- Produces: `getEmail()`, `setEmail(v)`, `addRecent({text, kind, at})` (cap 20, newest first), `getRecent()`, `toggleFav(quote)`, `getFavs()`. All wrap localStorage in try/catch.
- Tests with a fake `localStorage` global: cap at 20; toggle twice removes.

### Task 4: UI shell — `index.html`, `styles.css`, `app.js`
- Four tabs: Capture, BIM & AI, Football, Think. Matches mockup https://claude.ai/artifact/5C7YnqT4wKZ1PNpFfnA2sY.
- Capture: textarea, mic (hidden without `SpeechRecognition`), EN/DA toggle, buttons "Send as task" / "Save as idea", recent list, settings dialog.
- Verify with Playwright at 390×844: tabs switch, empty-send message, mailto href built.

### Task 5: PWA + data + automation
- `manifest.webmanifest`, `sw.js` (cache shell, network-first for `data/briefing.json`), icons, `.nojekyll`.
- `scripts/validate-briefing.mjs` (exit 1 on invalid, uses `parseBriefing`), `BRIEFING_TASK.md` (instructions for scheduled task), `POWER_AUTOMATE.md` (flow setup guide), first real `data/briefing.json`.
- Scheduled task: daily 06:40 Asia/Hong_Kong.
