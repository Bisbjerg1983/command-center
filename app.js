import { buildSubject, buildMailto } from './lib/mail.js';
import { formatHKT, isNightMatch, isStale } from './lib/time.js';
import { parseBriefing, safeUrl } from './lib/briefing.js';
import * as store from './lib/store.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Small DOM helper: el('p', {class: 'x'}, 'text', childEl). Text is always set as text, never HTML. */
function el(tag, attrs = {}, ...children) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null) n.append(c);
  return n;
}

const svgIcon = (paths) => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = paths; // static, authored here
  return s;
};

/* ---------------- Tabs ---------------- */
const TABS = ['capture', 'bim', 'football', 'think'];
function showTab(name) {
  if (!TABS.includes(name)) name = 'capture';
  for (const v of $$('.view')) v.hidden = v.dataset.view !== name;
  for (const b of $$('.tabs button')) {
    if (b.dataset.tab === name) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  }
  if (location.hash.slice(1) !== name) history.replaceState(null, '', '#' + name);
  window.scrollTo(0, 0);
}
$$('.tabs button').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
window.addEventListener('hashchange', () => showTab(location.hash.slice(1)));

/* ---------------- Capture ---------------- */
const note = $('#note');
const msg = $('#capture-msg');
const preview = $('#subject-preview');

function setMsg(text, ok = false) {
  msg.textContent = text;
  msg.classList.toggle('ok', ok);
}

function updatePreview() {
  try {
    preview.textContent = 'Subject: ' + buildSubject('TODO', note.value);
  } catch {
    preview.textContent = '';
  }
}
note.addEventListener('input', () => { updatePreview(); setMsg(''); });

function send(kind) {
  const text = note.value;
  try {
    buildSubject(kind, text);
  } catch {
    setMsg('Write or say something first.');
    note.focus();
    return;
  }
  const to = store.getEmail();
  if (!to) {
    setMsg('Add your work email first.');
    openSettings();
    return;
  }
  store.addRecent({ text: text.trim(), kind, at: new Date().toISOString() });
  const a = el('a', { href: buildMailto(to, kind, text) });
  document.body.append(a);
  a.click();
  a.remove();
  note.value = '';
  updatePreview();
  renderRecent();
  setMsg(kind === 'TODO' ? 'Opened in mail — tap Send there.' : 'Idea opened in mail — tap Send there.', true);
}
$('#send-todo').addEventListener('click', () => send('TODO'));
$('#send-idea').addEventListener('click', () => send('IDEA'));

function renderRecent() {
  const list = $('#recent');
  const items = store.getRecent();
  list.replaceChildren(
    ...(items.length
      ? items.map((r) =>
          el('li', {},
            el('button', {
              title: 'Load back into the note box',
              onclick: () => { note.value = r.text; updatePreview(); note.focus(); },
            },
              el('span', { class: 'txt' }, r.text),
              el('span', { class: 'tag ' + (r.kind === 'IDEA' ? 'violet' : 'ok') }, r.kind === 'IDEA' ? 'Idea' : 'Task'))))
      : [el('li', { class: 'empty' }, 'Nothing captured yet. Tap a recent item to reuse it.')])
  );
}

/* Settings */
const dlg = $('#settings');
const emailInput = $('#email');
function openSettings() {
  emailInput.value = store.getEmail();
  if (typeof dlg.showModal === 'function') dlg.showModal();
  emailInput.focus();
}
$('#open-settings').addEventListener('click', openSettings);
dlg.addEventListener('close', () => {
  if (dlg.returnValue === 'save' && emailInput.checkValidity()) {
    store.setEmail(emailInput.value);
    setMsg(store.getEmail() ? 'Saved. Tasks go to ' + store.getEmail() : '', true);
  }
});

/* Dictation */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
let listening = false;
let baseText = '';

function setLangButtons() {
  const lang = store.getLang();
  $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
}

function stopListening() {
  listening = false;
  $('#mic').setAttribute('aria-pressed', 'false');
  $('#mic-label').textContent = 'Tap to speak';
}

if (SR) {
  $('#mic-wrap').hidden = false;
  setLangButtons();
  $$('[data-lang]').forEach((b) =>
    b.addEventListener('click', () => {
      store.setLang(b.dataset.lang);
      setLangButtons();
      if (listening) rec.stop();
    }));

  $('#mic').addEventListener('click', () => {
    if (listening) { rec.stop(); return; }
    rec = new SR();
    rec.lang = store.getLang();
    rec.continuous = true;
    rec.interimResults = true;
    baseText = note.value ? note.value.replace(/\s*$/, ' ') : '';
    rec.onresult = (e) => {
      let finalText = '';
      let interim = '';
      for (let i = 0; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t; else interim += t;
      }
      note.value = baseText + finalText + interim;
      updatePreview();
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') setMsg('Microphone blocked. Allow it in Chrome site settings, or use the keyboard mic.');
      else if (e.error !== 'aborted' && e.error !== 'no-speech') setMsg('Dictation stopped (' + e.error + ').');
    };
    rec.onend = stopListening;
    try {
      rec.start();
      listening = true;
      setMsg('');
      $('#mic').setAttribute('aria-pressed', 'true');
      $('#mic-label').textContent = 'Listening… tap to stop';
    } catch {
      stopListening();
    }
  });
}

/* ---------------- Briefing ---------------- */
let briefing = null;
let bimFilter = 'All';
let team = 'liverpool';

const catClass = (c) => ({ 'AI in BIM': 'violet', Standards: 'ok', Industry: 'warn' }[c] || '');
const newsTagClass = (t) => ({ Injury: 'warn', Transfer: '', Result: 'ok', Preview: 'violet' }[t] ?? '');

function metaRow(source, date, url) {
  const safe = safeUrl(url);
  return el('div', { class: 'meta' },
    el('span', {}, [source, date].filter(Boolean).join(' · ')),
    safe ? el('a', { href: safe, target: '_blank', rel: 'noopener noreferrer' }, 'Read article') : null);
}

function unavailable(where) {
  where.replaceChildren(el('div', { class: 'card' },
    el('p', { class: 'empty' }, 'Briefing not available yet. It refreshes every morning at 07:00 Hong Kong time.')));
}

function renderUpdated() {
  for (const chip of $$('[data-updated]')) {
    if (!briefing) { chip.textContent = ''; continue; }
    const stale = isStale(briefing.generated_at);
    chip.textContent = (stale ? 'Out of date · last updated ' : 'Updated ') + formatHKT(briefing.generated_at) + ' HKT';
    chip.className = 'chip ' + (stale ? 'stale' : 'info');
  }
}

function renderBim() {
  const list = $('#bim-list');
  const filters = $('#bim-filters');
  if (!briefing) { filters.replaceChildren(); unavailable(list); return; }
  const cats = ['All', ...new Set(briefing.bim.map((i) => i.category))];
  if (!cats.includes(bimFilter)) bimFilter = 'All';
  filters.replaceChildren(...cats.map((c) =>
    el('button', { 'aria-pressed': String(c === bimFilter), onclick: () => { bimFilter = c; renderBim(); } }, c)));
  const items = briefing.bim.filter((i) => bimFilter === 'All' || i.category === bimFilter);
  list.replaceChildren(...items.map((i) =>
    el('article', { class: 'card' },
      el('span', { class: 'tag ' + catClass(i.category) }, i.category),
      el('h3', {}, i.title),
      el('p', {}, i.summary),
      metaRow(i.source, i.date, i.url))));
}

function renderFootball() {
  const body = $('#football-body');
  $$('[data-team]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.team === team)));
  if (!briefing) { unavailable(body); return; }
  const t = briefing.football[team];
  const last = t.last
    ? el('div', { class: 'match card' },
        el('span', { class: 'k' }, 'Last result'),
        el('span', { class: 'big' }, t.last.score),
        el('span', { class: 's' }, 'vs ' + t.last.opponent),
        el('span', { class: 's' }, t.last.competition))
    : el('div', { class: 'match card' }, el('span', { class: 'k' }, 'Last result'), el('span', { class: 's' }, 'No recent match'));
  const next = t.next
    ? el('div', { class: 'match next' },
        el('span', { class: 'k' }, 'Next match'),
        el('span', { class: 'big' }, 'vs ' + t.next.opponent),
        el('span', { class: 's' }, formatHKT(t.next.kickoff_utc) + ' HKT'),
        el('span', { class: 's' }, [t.next.competition, t.next.venue].filter(Boolean).join(' · ')),
        isNightMatch(t.next.kickoff_utc) ? el('span', { class: 'night' }, 'Night match — record it') : null)
    : el('div', { class: 'match next' }, el('span', { class: 'k' }, 'Next match'), el('span', { class: 's' }, 'Not scheduled yet'));
  body.replaceChildren(
    el('div', { class: 'match-grid' }, last, next),
    el('h2', { class: 'label' }, 'Latest news'),
    ...(t.news.length
      ? t.news.map((n) =>
          el('article', { class: 'card' },
            el('span', { class: 'tag ' + newsTagClass(n.tag) }, n.tag),
            el('h3', {}, n.title),
            el('p', {}, n.summary),
            metaRow(n.source, n.date, n.url)))
      : [el('p', { class: 'empty' }, 'No news today.')]));
}
$$('[data-team]').forEach((b) => b.addEventListener('click', () => { team = b.dataset.team; renderFootball(); }));

const STAR = '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>';

function starButton(q, onChange) {
  const on = store.isFav(q);
  return el('button', {
    class: 'star', 'aria-pressed': String(on), 'aria-label': on ? 'Remove from saved' : 'Save quote',
    onclick: () => { store.toggleFav(q); onChange(); },
  }, svgIcon(STAR), on ? 'Saved' : 'Save');
}

function renderThink() {
  const list = $('#think-list');
  if (!briefing) unavailable(list);
  else list.replaceChildren(...briefing.think.map((q) =>
    el('article', { class: 'card quote' },
      el('blockquote', {}, '“' + q.quote + '”'),
      el('span', { class: 'who' }, '— ' + q.author + (q.source_work ? ', ' + q.source_work : '')),
      el('p', { class: 'apply' }, el('strong', {}, 'Apply today: '), q.apply),
      starButton(q, renderThink))));
  const favs = store.getFavs();
  $('#favs').replaceChildren(...(favs.length
    ? favs.map((f) => el('li', {}, el('button', { onclick: () => { store.toggleFav(f); renderThink(); } },
        el('span', { class: 'txt' }, '“' + f.quote + '” — ' + f.author),
        el('span', { class: 'tag warn' }, 'Remove'))))
    : [el('li', { class: 'empty' }, 'Tap Save on a quote to keep it here.')]));
}

function renderAll() {
  renderUpdated();
  renderBim();
  renderFootball();
  renderThink();
}

async function loadBriefing() {
  try {
    const res = await fetch('data/briefing.json?t=' + Date.now(), { cache: 'no-store' });
    briefing = res.ok ? parseBriefing(await res.text()) : null;
  } catch {
    briefing = null;
  }
  renderAll();
}

/* ---------------- Boot ---------------- */
showTab(location.hash.slice(1) || 'capture');
updatePreview();
renderRecent();
renderAll();
loadBriefing();
document.addEventListener('visibilitychange', () => { if (!document.hidden) loadBriefing(); });

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
