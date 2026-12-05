// Records stories as videos: each story opened in its own page of Playwright's Chromium, its play
// function run as Storybook runs it, and the page filmed from the first frame it draws until a
// moment after the play ends. Used by the story-video action (docs/story-video.md).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

// Runs in the page before Storybook. Records the events that say how a story ended, with the
// time of each, and, when `pace` is set, waits that long before each `userEvent` call of a play,
// so a reader of the video sees each click and keystroke land. Storybook's instrumenter routes
// every `userEvent` call through its `intercept`; the page is opened with `instrument=true` so
// the instrumenter is there outside Storybook's manager too.
function observe({ pace, box = true }) {
  const run = (window.__STORY_VIDEO__ = { events: [] });
  const types = ['storyRenderPhaseChanged', 'storyFinished', 'storyRendered', 'storyThrewException', 'storyErrored', 'playFunctionThrewException', 'unhandledErrorsWhilePlaying', 'storyMissing'];
  const attached = new WeakSet();
  const clean = (v) => {
    if (v instanceof Error) return { name: v.name, message: v.message };
    if (Array.isArray(v)) return v.map(clean);
    if (v && typeof v === 'object') {
      const out = {};
      for (const [k, x] of Object.entries(v)) if (k !== 'reporters') out[k] = typeof x === 'object' ? clean(x) : x;
      return out;
    }
    return v;
  };
  const attach = (channel) => {
    if (!channel?.on || attached.has(channel)) return;
    attached.add(channel);
    for (const type of types) channel.on(type, (...args) => run.events.push({ type, at: Date.now(), args: clean(args) }));
  };
  let channel = window.__STORYBOOK_ADDONS_CHANNEL__;
  attach(channel);
  Object.defineProperty(window, '__STORYBOOK_ADDONS_CHANNEL__', { configurable: true, get: () => channel, set: (next) => { channel = next; attach(next); } });
  // The unfilmed warm pass asks for neither: it has no use for the marks or the box.
  if (!pace && !box) return;
  // A play's events are synthetic: no pointer moves and no key shows. A ring marks the element
  // each press lands on, and a badge names each key, outside the story's root and hidden from
  // assistive technology so no query of a play finds them.
  const mark = (style, text) => {
    const el = document.createElement('div');
    el.setAttribute('aria-hidden', 'true');
    el.setAttribute('data-story-video', '');
    el.textContent = text ?? '';
    el.style.cssText = `position:fixed;z-index:2147483647;pointer-events:none;transition:opacity .5s;${style}`;
    document.documentElement.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; }, pace);
    setTimeout(() => el.remove(), pace + 600);
  };
  if (pace) addEventListener('pointerdown', (e) => {
    const r = e.target?.getBoundingClientRect?.();
    if (!r) return;
    const x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
    mark(`left:${x - 18}px;top:${y - 18}px;width:36px;height:36px;border-radius:50%;border:3px solid #ff2d75;background:#ff2d7533`);
  }, true);
  // The part of the page the story draws on, over the whole play, so a small story is not lost
  // in an empty page: the box around its text (the text itself, not the block holding it), its
  // controls and pictures, and anything it paints a background, border or shadow on. A layout
  // that fills the page fills the box.
  run.box = null;
  const add = (r) => {
    if (r.width < 1 || r.height < 1 || r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) return;
    const b = run.box;
    run.box = b
      ? { left: Math.min(b.left, r.left), top: Math.min(b.top, r.top), right: Math.max(b.right, r.right), bottom: Math.max(b.bottom, r.bottom) }
      : { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  };
  const ours = (el) => el.closest?.('[data-story-video]');
  setInterval(() => {
    if (!document.body) return;
    const text = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = text.nextNode(); node; node = text.nextNode()) {
      const el = node.parentElement;
      if (!node.textContent.trim() || !el || ours(el) || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(el.tagName)) continue;
      if (getComputedStyle(el).visibility === 'hidden') continue;
      range.selectNodeContents(node);
      add(range.getBoundingClientRect());
    }
    for (const el of document.body.querySelectorAll('*')) {
      if (ours(el) || (el.closest('svg') && el.tagName.toLowerCase() !== 'svg')) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      const media = /^(svg|canvas|img|video|input|textarea|select|button|iframe)$/i.test(el.tagName);
      if (!media) {
        if (r.width * r.height > innerWidth * innerHeight * 0.6) continue;
        const s = getComputedStyle(el);
        const painted = (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent') || s.backgroundImage !== 'none' || s.boxShadow !== 'none'
          || ['Top', 'Right', 'Bottom', 'Left'].some((k) => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== 'none');
        if (!painted || s.visibility === 'hidden' || s.opacity === '0') continue;
      }
      add(r);
    }
  }, 300);
  if (!pace) return;
  addEventListener('keydown', (e) => {
    // Just under the element the key went to, so it stays in the part of the page filmed.
    const r = (e.target === document.body ? null : e.target?.getBoundingClientRect?.()) ?? { left: 16, bottom: 16 };
    mark(`left:${Math.max(4, r.left)}px;top:${Math.min(innerHeight - 30, r.bottom + 6)}px;padding:5px 8px;border-radius:6px;background:#111d;color:#fff;font:600 13px/1 system-ui,sans-serif`, e.key === ' ' ? 'Space' : e.key);
  }, true);
  let instrumenter = window.__STORYBOOK_ADDON_INTERACTIONS_INSTRUMENTER__;
  const slow = (inst) => {
    if (!inst || inst.__paced) return;
    inst.__paced = true;
    const intercept = inst.intercept;
    inst.intercept = function (fn, object, call, options) {
      if (call?.path?.[0] !== 'userEvent') return intercept.call(this, fn, object, call, options);
      return new Promise((done) => setTimeout(done, pace)).then(() => intercept.call(this, fn, object, call, options));
    };
  };
  slow(instrumenter);
  Object.defineProperty(window, '__STORYBOOK_ADDON_INTERACTIONS_INSTRUMENTER__', { configurable: true, get: () => instrumenter, set: (next) => { instrumenter = next; slow(next); } });
}

const FAILING = new Set(['storyThrewException', 'storyErrored', 'playFunctionThrewException', 'unhandledErrorsWhilePlaying', 'storyMissing']);

/** Playwright's `chromium`, from `from` (a folder with `node_modules`), the working folder, or zen. */
export async function loadChromium(from = []) {
  const places = [...from, process.cwd(), path.dirname(new URL(import.meta.url).pathname)];
  for (const place of places) {
    const require = createRequire(path.join(path.resolve(place), 'noop.js'));
    for (const name of ['playwright', '@playwright/test']) {
      try {
        const mod = await import(pathToFileURL(require.resolve(name)).href);
        const chromium = mod.chromium ?? mod.default?.chromium;
        if (chromium) return chromium;
      } catch {}
    }
  }
  return null;
}

/** A file-safe name for a story id. */
export const fileName = (id) => id.replace(/[^\w.-]+/g, '_');

/**
 * Records each of `stories` (index entries) from the Storybook at `base` into `out`/<id>.webm.
 * `warm` opens each story once, unfilmed, first: a dev server prepares a story's modules the
 * first time it is asked for, and the video would otherwise open on a blank page.
 * Resolves to one result per story: { id, ok, problems, video, startMs, box, ms }, where
 * `startMs` is how far into the video the story starts to draw and `box` ({ left, top, right,
 * bottom }, in the page's pixels, which are the video's) is where it drew.
 */
export async function recordStories({ chromium, base, stories, out, viewport = { width: 1280, height: 800 }, pace = 600, hold = 1500, timeout = 90000, warm = false, globals = {}, log = () => {} }) {
  fs.mkdirSync(out, { recursive: true });
  const withGlobals = Object.keys(globals).length ? `&globals=${Object.entries(globals).map(([k, v]) => `${encodeURIComponent(k)}:${encodeURIComponent(v)}`).join(';')}` : '';
  const browser = await chromium.launch({ headless: true });
  const results = [];
  try {
    for (const story of stories) {
      const url = `${base}/iframe.html?id=${encodeURIComponent(story.id)}&viewMode=story&instrument=true${withGlobals}`;
      if (warm) {
        const context = await browser.newContext({ viewport });
        const page = await context.newPage();
        await page.addInitScript(observe, { pace: 0, box: false });
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout }).catch(() => {});
        await page.waitForFunction(finished, story.id, { timeout, polling: 200 }).catch(() => {});
        await context.close();
      }
      const context = await browser.newContext({ viewport, recordVideo: { dir: out, size: viewport } });
      const opened = Date.now();
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.addInitScript(observe, { pace });
      const problems = [];
      let events = [];
      try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout });
        await page.waitForFunction(finished, story.id, { timeout, polling: 100 });
        await page.waitForTimeout(hold);
      } catch (e) {
        problems.push(`no result within ${timeout} ms: ${e.message.split('\n')[0]}`);
      }
      const seen = await page.evaluate(() => ({ events: window.__STORY_VIDEO__?.events ?? [], box: window.__STORY_VIDEO__?.box ?? null })).catch(() => ({ events: [], box: null }));
      events = seen.events;
      for (const e of events) {
        if (FAILING.has(e.type)) problems.push(`${e.type}: ${describe(e.args)}`);
        if (e.type === 'storyFinished' && e.args[0]?.status !== 'success') problems.push(`storyFinished ${e.args[0]?.status}`);
      }
      // A story that throws on every frame says the same thing thousands of times: each once, the first few.
      const distinct = [...new Set(errors.map((m) => m.replace(/\s+/g, ' ').slice(0, 400)))];
      problems.push(...distinct.slice(0, 20).map((m) => `page error: ${m}`));
      if (distinct.length > 20) problems.push(`page error: +${distinct.length - 20} more distinct errors`);
      const video = page.video();
      await context.close();
      const file = path.join(out, `${fileName(story.id)}.webm`);
      if (video) { await video.saveAs(file); await video.delete().catch(() => {}); }
      // The story starts to draw when Storybook's render phase reaches `rendering`.
      const rendering = events.find((e) => e.type === 'storyRenderPhaseChanged' && e.args[0]?.newPhase === 'rendering');
      const startMs = rendering ? Math.max(0, rendering.at - opened - 150) : 0;
      const result = { id: story.id, title: story.title, name: story.name, ok: problems.length === 0, problems, video: video ? file : null, startMs, box: seen.box, ms: Date.now() - opened };
      log(result);
      results.push(result);
    }
  } finally {
    await browser.close();
  }
  return results;
}

// What a failure event says, in a line: its error's first paragraph, or the event's arguments.
function describe(args) {
  const error = [args].flat(3).find((a) => a && typeof a === 'object' && typeof a.message === 'string');
  const text = error ? `${error.name ? `${error.name}: ` : ''}${error.message.split('\n\n')[0]}` : JSON.stringify(args);
  return text.replace(/\s+/g, ' ').slice(0, 400);
}

// In the page: has the story's play ended, one way or another?
function finished(id) {
  const ev = window.__STORY_VIDEO__?.events ?? [];
  return ev.some((e) => e.type === 'storyFinished' && e.args[0]?.storyId === id)
    || ev.some((e) => ['storyThrewException', 'storyErrored', 'playFunctionThrewException', 'storyMissing'].includes(e.type));
}
