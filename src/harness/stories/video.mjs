#!/usr/bin/env node
// zen-story-video: records the stories a pull request adds or changes, played out in Chromium,
// on its head and, for a fix, on its base, and keeps one comment on the pull request with both.
// The story-video action (.github/actions/story-video, docs/story-video.md) runs it in two steps:
//
//   zen-story-video record --out DIR [options]   find the stories, serve each side's Storybook, film them
//   zen-story-video post --out DIR [options]     publish the previews and write the comment
//
// record:
//   --base SHA         the commit the change is measured from (the pull request's base)
//   --dir DIR          where the Storybook project is, from the repo's root (.)
//   --build CMD        builds the Storybook (npx storybook build -o storybook-static)
//   --static DIR       what --build writes, from --dir (storybook-static)
//   --serve CMD        serves the Storybook's dev server instead of building it; with --url
//   --url URL          where --serve answers (http://127.0.0.1:6006)
//   --install CMD      installs the project's packages on each side (npm ci); skipped on the head
//                      when its node_modules is already there
//   --stories LIST     stories to record as well as the changed ones: ids or id/title prefixes,
//                      split by commas or new lines. A pull request's `story:<prefix>` labels add more.
//   --no-detect        record only the named stories
//   --before WHEN      record the base too: auto (a fix: a bug label, a `fix` title or branch),
//                      always or never (auto)
//   --bug-labels LIST  the labels that make a pull request a fix (bug,fix,bugfix)
//   --max N            stories recorded at most (12); the rest are counted
//   --viewport WxH     (1280x800)   --pace MS  wait before each userEvent call (600)
//   --hold MS          film after the play ends (1500)   --timeout MS  per story (90000)
//   --playwright DIR   a folder whose node_modules has Playwright, before this project's
//
// post:
//   --artifact-url URL the uploaded artifact      --run-url URL  the workflow run
//   --branch NAME      the branch the previews are pushed to, so the comment can show them
//                      (story-videos; empty to keep them in the artifact only)
//   --no-comment       write the comment to the step summary only
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { serveBuilt } from './browser.mjs';
import { changedStories, namedStories, parseDiff } from './changed.mjs';
import { commentBody, MARKER } from './comment.mjs';
import { fileName, loadChromium, recordStories } from './record.mjs';

const [command, ...rest] = process.argv.slice(2);
const { values } = parseArgs({
  args: rest,
  options: {
    out: { type: 'string' },
    base: { type: 'string' },
    dir: { type: 'string', default: '.' },
    build: { type: 'string', default: 'npx storybook build --disable-telemetry -o storybook-static' },
    static: { type: 'string', default: 'storybook-static' },
    serve: { type: 'string', default: '' },
    url: { type: 'string', default: 'http://127.0.0.1:6006' },
    install: { type: 'string', default: 'npm ci' },
    stories: { type: 'string', default: '' },
    'no-detect': { type: 'boolean' },
    before: { type: 'string', default: 'auto' },
    'bug-labels': { type: 'string', default: 'bug,fix,bugfix' },
    max: { type: 'string', default: '12' },
    viewport: { type: 'string', default: '1280x800' },
    pace: { type: 'string', default: '600' },
    hold: { type: 'string', default: '1500' },
    timeout: { type: 'string', default: '90000' },
    playwright: { type: 'string', default: '' },
    'artifact-url': { type: 'string', default: '' },
    'run-url': { type: 'string', default: '' },
    branch: { type: 'string', default: 'story-videos' },
    'no-comment': { type: 'boolean' },
  },
});
if (!['record', 'post'].includes(command) || !values.out) {
  console.error('usage: zen-story-video record|post --out DIR [options]  (docs/story-video.md)');
  process.exit(2);
}
const out = path.resolve(values.out);
const git = (args, cwd = root()) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 256 << 20 }).trim();
function root() { return execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim(); }
const event = process.env.GITHUB_EVENT_PATH && fs.existsSync(process.env.GITHUB_EVENT_PATH) ? JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')) : {};
const pr = event.pull_request ?? null;
const say = (text) => console.log(text);

if (command === 'record') await record();
else await post();

async function record() {
  const top = root();
  const head = git(['rev-parse', 'HEAD']);
  let base = values.base || pr?.base?.sha;
  if (base) base = git(['rev-parse', '--verify', `${base}^{commit}`]);
  const labels = (pr?.labels ?? []).map((l) => l.name);
  const named = [...values.stories.split(/[,\n]/), ...labels.filter((l) => l.startsWith('story:')).map((l) => l.slice(6))].map((s) => s.trim()).filter(Boolean);
  const bugLabels = values['bug-labels'].split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  const isFix = labels.some((l) => bugLabels.includes(l.toLowerCase())) || /^fix\b/i.test(pr?.title ?? '') || /^(bug)?fix(es)?[/-]/i.test(pr?.head?.ref ?? '');
  const wantBefore = values.before === 'always' || (values.before === 'auto' && isFix);
  const [width, height] = values.viewport.split('x').map(Number);
  const options = { viewport: { width, height }, pace: Number(values.pace), hold: Number(values.hold), timeout: Number(values.timeout) };
  const max = Number(values.max) || 12;
  const chromium = await loadChromium([values.playwright].filter(Boolean));
  if (!chromium) throw new Error('Playwright is not installed: npm install --save-dev playwright (or pass --playwright DIR)');
  // Only what an earlier run wrote: --out may be a folder that holds other things.
  for (const name of ['before', 'after', 'result.json', 'comment.md']) fs.rmSync(path.join(out, name), { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const result = { base: base ?? null, head, before: false, stories: [], more: 0, errors: [] };

  // The diff from where the branch left the base. A pull request's merge commit has the base as
  // its first parent, and the merge base of the two is then the base itself.
  let diffText = '';
  if (base && !values['no-detect']) {
    let from = base;
    try { from = git(['merge-base', base, head]); } catch {}
    diffText = git(['-c', 'core.quotePath=false', 'diff', '-U0', '--no-color', '--no-renames', '--no-ext-diff', from, head]);
  }
  const diff = parseDiff(diffText);
  say(`${diff.size} files changed since ${base ? base.slice(0, 7) : '(no base)'}${named.length ? `; named: ${named.join(', ')}` : ''}; before: ${wantBefore ? 'yes' : 'no'}`);

  const dir = path.resolve(top, values.dir);
  const dirRel = path.relative(top, dir).split(path.sep).join('/');
  let selected = [];
  await withStorybook(dir, { install: !fs.existsSync(path.join(dir, 'node_modules')) }, async (url, entries) => {
    const touched = values['no-detect'] ? [] : changedStories({
      entries: entries.map((e) => ({ ...e, importPath: path.posix.join(dirRel || '.', e.importPath) })),
      diff,
      read: (f) => { try { return fs.readFileSync(path.join(top, f), 'utf8'); } catch { return null; } },
      exists: (f) => { try { return fs.statSync(path.join(top, f)).isFile(); } catch { return false; } },
    });
    const byId = new Map(touched.map((e) => [e.id, e]));
    const asked = new Set();
    for (const e of namedStories(entries, named)) {
      asked.add(e.id);
      if (!byId.has(e.id)) byId.set(e.id, { ...e, why: 'named' });
    }
    // Named stories first, whatever else touched them: a reader asked for them.
    const all = [...byId.values()].sort((a, b) => (asked.has(a.id) ? 0 : 1) - (asked.has(b.id) ? 0 : 1));
    selected = all.slice(0, max);
    result.more = all.length - selected.length;
    say(`${all.length} stories to record${result.more ? `, the first ${max}` : ''}:`);
    for (const s of selected) say(`  ${s.id}  (${s.why}${s.via ? `: ${s.via}` : ''})`);
    if (!selected.length) return;
    const recorded = await recordStories({ chromium, base: url, stories: selected, out: path.join(out, 'after'), warm: Boolean(values.serve), ...options, log: report('after') });
    for (const s of selected) result.stories.push({ id: s.id, title: s.title, name: s.name, why: s.why, via: s.via ?? null, after: side(recorded.find((r) => r.id === s.id)), before: null });
  });

  if (wantBefore && base && selected.length) {
    const tree = fs.mkdtempSync(path.join(os.tmpdir(), 'story-video-base-'));
    try {
      git(['worktree', 'add', '--detach', tree, base]);
      await withStorybook(path.join(tree, dirRel), { install: true }, async (url, entries) => {
        result.before = true;
        const there = new Set(entries.map((e) => e.id));
        const stories = selected.filter((s) => there.has(s.id));
        say(`${stories.length} of them are on the base`);
        const recorded = await recordStories({ chromium, base: url, stories, out: path.join(out, 'before'), warm: Boolean(values.serve), ...options, log: report('before') });
        for (const s of result.stories) s.before = there.has(s.id) ? side(recorded.find((r) => r.id === s.id)) : null;
        // The stories whose play the change turned from failing to passing, or back, first: for
        // a fix they are the fix.
        const flipped = (s) => (s.before && s.after && s.before.ok !== s.after.ok ? 0 : 1);
        result.stories.sort((a, b) => flipped(a) - flipped(b));
      });
    } catch (e) {
      result.errors.push(`The base could not be recorded: ${e.message.split('\n')[0]}`);
      console.error(e);
    } finally {
      try { git(['worktree', 'remove', '--force', tree]); } catch {}
    }
  }

  // Each video as an MP4 from the moment the story starts to draw, and a GIF preview for the
  // comment. Without ffmpeg the WebM is all there is.
  const ffmpeg = which('ffmpeg');
  if (!ffmpeg) result.errors.push('ffmpeg is not installed here: the videos are WebM only, with no previews in this comment.');
  for (const s of result.stories) for (const key of ['before', 'after']) {
    const v = s[key];
    if (!v?.webm || !ffmpeg) continue;
    const abs = path.join(out, v.webm);
    const stem = abs.replace(/\.webm$/, '');
    const start = (v.startMs / 1000).toFixed(2);
    // Both sides cropped alike, to where either drew, so they compare frame for frame.
    const box = crop([s.before?.box, s.after?.box], options.viewport);
    const cut = box ? `crop=${box.width}:${box.height}:${box.x}:${box.y},` : '';
    try {
      execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-ss', start, '-i', abs, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-vf', `${cut}scale=trunc(iw/2)*2:trunc(ih/2)*2`, `${stem}.mp4`]);
      execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-ss', start, '-i', abs, '-vf', `${cut}fps=10,scale='min(800,iw)':-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:diff_mode=rectangle`, `${stem}.gif`]);
      v.mp4 = path.relative(out, `${stem}.mp4`);
      v.gif = path.relative(out, `${stem}.gif`);
    } catch (e) {
      result.errors.push(`ffmpeg could not convert ${v.webm}: ${String(e.stderr ?? e.message).split('\n')[0]}`);
    }
  }
  fs.writeFileSync(path.join(out, 'result.json'), JSON.stringify(result, null, 2) + '\n');
  say(`wrote ${path.join(out, 'result.json')}`);

  function side(r) {
    if (!r) return null;
    return { ok: r.ok, problems: r.problems, webm: r.video ? path.relative(out, r.video) : null, startMs: r.startMs, box: r.box };
  }
}

// The video's crop: the boxes' union with a margin, no smaller than 360x240 and inside the
// viewport, in even pixels for H.264. Null when nothing was drawn, or the story fills the page.
function crop(boxes, viewport) {
  const seen = boxes.filter(Boolean);
  if (!seen.length) return null;
  const pad = 32;
  let left = Math.min(...seen.map((b) => b.left)) - pad, top = Math.min(...seen.map((b) => b.top)) - pad;
  let right = Math.max(...seen.map((b) => b.right)) + pad, bottom = Math.max(...seen.map((b) => b.bottom)) + pad;
  const grow = (lo, hi, min, max) => {
    if (hi - lo < min) { const c = (lo + hi) / 2; lo = c - min / 2; hi = c + min / 2; }
    if (lo < 0) { hi -= lo; lo = 0; }
    if (hi > max) { lo -= hi - max; hi = max; }
    return [Math.max(0, lo), Math.min(max, hi)];
  };
  [left, right] = grow(left, right, 360, viewport.width);
  [top, bottom] = grow(top, bottom, 240, viewport.height);
  const even = (n) => Math.floor(n / 2) * 2;
  const box = { x: even(left), y: even(top), width: even(right - left), height: even(bottom - top) };
  return box.width >= viewport.width - 2 && box.height >= viewport.height - 2 ? null : box;
}

function report(label) {
  return (r) => say(`${r.ok ? 'pass' : 'FAIL'} ${label} ${r.id} (${(r.ms / 1000).toFixed(1)} s)${r.problems.length ? `\n    ${r.problems.join('\n    ')}` : ''}`);
}

function which(name) {
  try { return execFileSync('sh', ['-c', `command -v ${name}`], { encoding: 'utf8' }).trim() || null; } catch { return null; }
}

function sh(cmd, cwd) {
  say(`$ ${cmd}  (in ${cwd})`);
  execFileSync('sh', ['-c', cmd], { cwd, stdio: 'inherit' });
}

// Serves the Storybook in `dir` (its dev server, or a build of it), hands its address and story
// index to `use`, and stops it again.
async function withStorybook(dir, { install }, use) {
  if (install && values.install) sh(values.install, dir);
  if (values.serve) {
    const child = spawn('sh', ['-c', values.serve], { cwd: dir, detached: true, stdio: ['ignore', 'inherit', 'inherit'] });
    try {
      const entries = await waitForIndex(values.url, 300_000, child);
      await use(values.url, entries);
    } finally {
      try { process.kill(-child.pid, 'SIGTERM'); } catch {}
      await new Promise((done) => setTimeout(done, 1000));
      try { process.kill(-child.pid, 'SIGKILL'); } catch {}
    }
  } else {
    if (values.build) sh(values.build, dir);
    const server = await serveBuilt(path.resolve(dir, values.static));
    try {
      await use(server.url, await waitForIndex(server.url, 10_000));
    } finally { await server.close(); }
  }
}

async function waitForIndex(url, ms, child) {
  const until = Date.now() + ms;
  let exited = false;
  child?.on('exit', () => { exited = true; });
  while (Date.now() < until && !exited) {
    try {
      const res = await fetch(`${url}/index.json`);
      if (res.ok) return Object.values((await res.json()).entries).filter((e) => e.type === 'story');
    } catch {}
    await new Promise((done) => setTimeout(done, 2000));
  }
  throw new Error(exited ? 'the Storybook server exited before it answered' : `no Storybook answered at ${url}/index.json`);
}

async function post() {
  const result = JSON.parse(fs.readFileSync(path.join(out, 'result.json'), 'utf8'));
  const repo = process.env.GITHUB_REPOSITORY;
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  const server = process.env.GITHUB_SERVER_URL || 'https://github.com';
  const api = process.env.GITHUB_API_URL || 'https://api.github.com';
  let url = () => null;

  // The previews are pushed to a branch of their own, so the comment can show them inline: an
  // artifact can be downloaded, never embedded.
  const files = result.stories.flatMap((s) => [s.before, s.after]).filter(Boolean).flatMap((v) => [v.gif, v.mp4]).filter(Boolean);
  if (values.branch && files.length && repo && pr) {
    const folder = `pr-${pr.number}/${result.head.slice(0, 7)}`;
    try {
      publish(values.branch, folder, files, { token, server });
      url = (file) => `${server}/${repo}/blob/${values.branch}/${folder}/${file}?raw=true`;
    } catch (e) {
      const why = String(e.stderr || e.message).split('\n').map((l) => l.trim()).find(Boolean) ?? 'unknown error';
      result.errors.push(`The previews could not be pushed to \`${values.branch}\` (${redact(why, token)}; a fork's pull request has no write access): they are in the artifact.`);
      console.error(redact(String(e.stderr ?? e.message), token));
    }
  }
  const body = commentBody({ result, url, artifact: values['artifact-url'] || null, run: values['run-url'] || null });
  fs.writeFileSync(path.join(out, 'comment.md'), body);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, body);
  if (values['no-comment'] || !pr || !repo || !token) { say(body); return; }

  const headers = { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' };
  let existing = null;
  for (let page = 1; !existing; page++) {
    const res = await fetch(`${api}/repos/${repo}/issues/${pr.number}/comments?per_page=100&page=${page}`, { headers });
    if (!res.ok) break;
    const list = await res.json();
    existing = list.find((c) => c.body?.startsWith(MARKER)) ?? null;
    if (list.length < 100) break;
  }
  // Nothing recorded and nothing said before: no comment.
  if (!existing && !result.stories.length) { say('no stories changed, and no comment to update'); return; }
  const res = existing
    ? await fetch(`${api}/repos/${repo}/issues/comments/${existing.id}`, { method: 'PATCH', headers, body: JSON.stringify({ body }) })
    : await fetch(`${api}/repos/${repo}/issues/${pr.number}/comments`, { method: 'POST', headers, body: JSON.stringify({ body }) });
  if (!res.ok) {
    const said = await res.text().then((t) => { try { return JSON.parse(t).message ?? t; } catch { return t; } }).catch(() => '');
    console.log(`::warning::The comment could not be written (${res.status}${said ? `: ${String(said).slice(0, 200).replace(/\s+/g, ' ')}` : ''}; a fork's pull request has no write access). It is in the step summary.`);
    return;
  }
  say(`${existing ? 'updated' : 'wrote'} ${(await res.json()).html_url}`);
}

// `text` with the token, and its base64 form, masked.
function redact(text, token) {
  if (!token) return text;
  return text.split(token).join('***').split(Buffer.from(`x-access-token:${token}`).toString('base64')).join('***');
}

// Commits `files` (relative to the run's output) under `folder` on `branch`, which is made with
// no history when it does not exist yet. A push another run beat is tried again on its tip.
function publish(branch, folder, files, { token = '', server = 'https://github.com' } = {}) {
  const top = root();
  const tree = fs.mkdtempSync(path.join(os.tmpdir(), 'story-video-publish-'));
  const who = ['-c', 'user.name=github-actions[bot]', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com'];
  // The `token` input signs the fetch and the push, whatever actions/checkout left behind: its
  // own header for the server is cleared first, so only this one is sent.
  const auth = token ? ['-c', `http.${server}/.extraheader=`, '-c', `http.${server}/.extraheader=AUTHORIZATION: basic ${Buffer.from(`x-access-token:${token}`).toString('base64')}`] : [];
  git(['worktree', 'add', '--detach', tree, 'HEAD'], top);
  try {
    for (let attempt = 1; ; attempt++) {
      let exists = true;
      try { git([...auth, 'fetch', '--no-tags', '--depth=1', 'origin', `+refs/heads/${branch}:refs/remotes/origin/${branch}`], tree); } catch { exists = false; }
      if (exists) git(['checkout', '--force', '--detach', `origin/${branch}`], tree);
      else {
        git(['checkout', '--force', '--orphan', `story-video-${Date.now()}`], tree);
        git(['rm', '-rfq', '--ignore-unmatch', '.'], tree);
        fs.writeFileSync(path.join(tree, 'README.md'), '# Story videos\n\nPreviews the story-video action (satoramoto/zen, `docs/story-video.md`) recorded for pull requests, one folder per pull request and commit. Nothing here is code; delete old folders, or the branch, whenever you like.\n');
      }
      for (const file of files) {
        const to = path.join(tree, folder, file);
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.copyFileSync(path.join(out, file), to);
      }
      git(['add', '-A'], tree);
      git([...who, 'commit', '-qm', `Story videos for ${folder}`, '--allow-empty'], tree);
      try { git([...auth, 'push', 'origin', `HEAD:refs/heads/${branch}`], tree); return; } catch (e) {
        if (attempt >= 3) throw e;
      }
    }
  } finally {
    try { git(['worktree', 'remove', '--force', tree], top); } catch {}
  }
}
