// Which stories a change touches: read from a diff and the story index, with no module loaded.
//
// A story is touched when the lines of its own export changed (`story`), when its stories file
// changed outside any story, in the meta or the helpers every story shares (`file`), or when a
// file the stories file reaches through its relative imports changed (`import`). Nothing here
// runs git: the caller hands over the diff's text and a way to read a file.
import path from 'node:path';

/**
 * The files of a `git diff -U0` and, for each, the lines of the new side the change touched.
 * A deletion touches the line after which the lines were removed. A file only removed is left
 * out: it has no stories to play.
 */
export function parseDiff(text) {
  const files = new Map();
  let current = null;
  let fromNothing = false;
  for (const line of text.split('\n')) {
    if (line.startsWith('diff --git ')) { current = null; fromNothing = false; continue; }
    if (line.startsWith('--- ')) { fromNothing = line.slice(4).trim() === '/dev/null'; continue; }
    if (line.startsWith('+++ ')) {
      const name = line.slice(4).trim();
      current = name === '/dev/null' ? null : { file: name.replace(/^b\//, ''), lines: new Set(), added: fromNothing };
      if (current) files.set(current.file, current);
      continue;
    }
    const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (hunk && current) {
      const start = Number(hunk[1]);
      const count = hunk[2] === undefined ? 1 : Number(hunk[2]);
      if (count === 0) current.lines.add(Math.max(1, start));
      for (let k = 0; k < count; k++) current.lines.add(start + k);
    }
  }
  return files;
}

/**
 * The line range of each story a stories file exports (`export const Name`), with the comment
 * above it, up to the comment of the next top-level statement. Lines outside every range are the file's own.
 */
export function storyRanges(source) {
  const lines = source.split('\n');
  const tops = [];
  lines.forEach((text, k) => {
    // A top-level statement starts at column 0 with something other than a closing bracket.
    if (!/^[A-Za-z@]/.test(text)) return;
    // The comment just above a statement is its own (a story's doc comment is the story's).
    let first = k;
    while (first > 0 && /^\s*(\/\*|\*|\/\/)/.test(lines[first - 1])) first--;
    tops.push({ line: k + 1, first: first + 1, name: /^export\s+const\s+([A-Za-z_$][\w$]*)/.exec(text)?.[1] });
  });
  const ranges = [];
  tops.forEach((top, k) => {
    if (!top.name) return;
    const end = (tops[k + 1]?.first ?? lines.length + 1) - 1;
    ranges.push({ name: top.name, start: top.first, end });
  });
  return ranges;
}

/** The relative module specifiers a file imports or re-exports, statically or dynamically. */
export function localImports(source) {
  const out = new Set();
  const patterns = [
    /(?:^|[\s;}])(?:import|export)\s[^'"`;]*?\sfrom\s*['"](\.{1,2}\/[^'"]+)['"]/g,
    /(?:^|[\s;])import\s*['"](\.{1,2}\/[^'"]+)['"]/g,
    /import\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g,
    /import\.meta\.glob\(\s*['"](\.{1,2}\/[^'"]+)['"]/g,
  ];
  for (const re of patterns) for (const m of source.matchAll(re)) out.add(m[1].split('?')[0]);
  return [...out];
}

const EXTENSIONS = ['', '.ts', '.tsx', '.mts', '.js', '.jsx', '.mjs', '.svelte', '.vue', '/index.ts', '/index.tsx', '/index.js', '/index.mjs'];

/** The repo-relative file a relative specifier names from `from`, or null when none exists. */
export function resolveImport(from, specifier, exists) {
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(from), specifier));
  // TypeScript's ESM style names a `.ts` file by its `.js` output.
  const stems = /\.(m?js|jsx)$/.test(base) ? [base, base.replace(/\.(m?)js(x?)$/, '.$1ts$2')] : [base];
  for (const stem of stems) for (const ext of EXTENSIONS) if (exists(stem + ext)) return stem + ext;
  return null;
}

/**
 * The stories `entries` (Storybook's index entries: id, title, name, importPath, exportName)
 * a change touches. `diff` is `parseDiff`'s map; `read(file)` gives a repo file's text or null,
 * `exists(file)` whether it is there. Entries come back in the order a reader wants them: the
 * stories whose own lines changed, then the rest of their files, then those reached through an
 * import, nearest first; each with `why` and, for an import, `via` (the changed file).
 */
export function changedStories({ entries, diff, read, exists }) {
  const stories = entries.filter((e) => e.type === undefined || e.type === 'story');
  const rel = (p) => path.posix.normalize(p.replace(/^\.\//, ''));
  // How far each file is from a changed one, through its imports: 0 for a changed file. Found
  // by a breadth-first walk from the changed files over the imports turned around, so a file's
  // distance never depends on the order the files are visited, import cycles included.
  const distance = new Map();
  const changedVia = new Map();
  const reach = (file) => distance.get(file) ?? Infinity;
  const settle = (files) => {
    const edges = new Map();
    const pending = [...files];
    while (pending.length) {
      const file = pending.pop();
      if (edges.has(file)) continue;
      const targets = [];
      edges.set(file, targets);
      const source = read(file);
      if (source == null) continue;
      for (const spec of localImports(source)) {
        const target = resolveImport(file, spec, exists);
        if (target) { targets.push(target); pending.push(target); }
      }
    }
    const importers = new Map();
    for (const [file, targets] of edges) for (const target of targets) {
      if (!importers.has(target)) importers.set(target, []);
      importers.get(target).push(file);
    }
    let level = [...edges.keys()].filter((file) => diff.has(file)).sort();
    for (const file of level) { distance.set(file, 0); changedVia.set(file, file); }
    while (level.length) {
      const next = [];
      for (const file of level) for (const from of importers.get(file) ?? []) {
        if (distance.has(from)) continue;
        distance.set(from, distance.get(file) + 1);
        changedVia.set(from, changedVia.get(file));
        next.push(from);
      }
      level = next;
    }
  };

  const out = [];
  const byFile = new Map();
  for (const e of stories) {
    const file = rel(e.importPath);
    if (!byFile.has(file)) byFile.set(file, []);
    byFile.get(file).push(e);
  }
  settle(byFile.keys());
  for (const [file, list] of byFile) {
    const own = diff.get(file);
    if (own) {
      const source = read(file) ?? '';
      const ranges = storyRanges(source);
      const touched = new Set();
      let shared = own.added;
      const exported = new Set(list.map((e) => e.exportName));
      for (const line of own.lines) {
        const range = ranges.find((r) => line >= r.start && line <= r.end);
        // An export that is no story (a fixture, a helper) is shared by the stories, like the meta.
        if (range && exported.has(range.name)) touched.add(range.name); else shared = true;
      }
      for (const e of list) {
        // A story whose export the ranges do not name (built some other way) counts as the file's.
        const named = ranges.some((r) => r.name === e.exportName);
        if (touched.has(e.exportName)) out.push({ ...e, why: own.added ? 'new' : 'story', rank: 0 });
        else if (shared || !named) out.push({ ...e, why: own.added ? 'new' : 'file', rank: 1 });
      }
      // The stories file's own lines may not touch every story, but an import of it may.
      const untouched = list.filter((e) => !out.some((o) => o.id === e.id));
      if (untouched.length) {
        const d = importDistance(file);
        if (d < Infinity) for (const e of untouched) out.push({ ...e, why: 'import', via: changedVia.get(file), rank: 1 + d });
      }
    } else {
      const d = importDistance(file);
      if (d < Infinity) for (const e of list) out.push({ ...e, why: 'import', via: changedVia.get(file), rank: 1 + d });
    }
  }
  return out.sort((a, b) => a.rank - b.rank || a.id.localeCompare(b.id)).map(({ rank, ...e }) => e);

  // A stories file's distance through its imports only: the file itself changing is handled above.
  function importDistance(file) {
    let best = Infinity;
    const source = read(file);
    if (source == null) return best;
    for (const spec of localImports(source)) {
      const target = resolveImport(file, spec, exists);
      if (!target) continue;
      const d = reach(target);
      if (d < best) { best = d; changedVia.set(file, changedVia.get(target)); }
    }
    return best;
  }
}

/** The stories whose id or title starts with one of `names` (a story's id names just it). */
export function namedStories(entries, names) {
  const wanted = names.map((n) => n.trim()).filter(Boolean);
  return entries.filter((e) => (e.type === undefined || e.type === 'story') && wanted.some((n) => e.id === n || e.id.startsWith(n) || e.title.startsWith(n)));
}
