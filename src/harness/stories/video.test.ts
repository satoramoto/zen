// The story-video action's pure parts: which stories a diff touches, and the comment it keeps.
import { describe, expect, it } from 'vitest';
import { changedStories, localImports, namedStories, parseDiff, storyRanges } from './changed.mjs';
import { commentBody, MARKER } from './comment.mjs';

const STORIES = `import type { Meta } from '@storybook/react-vite';
import { Button } from './Button';
import * as s from './Button.fixtures';

const meta = { title: 'Core/Components/Button' } satisfies Meta;
export default meta;

export const One = {
  args: { label: 'one' },
};

/** The second. */
export const Two = {
  args: { label: 'two' },
};
`;

const entries = [
  { type: 'story', id: 'core-components-button--one', title: 'Core/Components/Button', name: 'One', exportName: 'One', importPath: './src/Button/Button.stories.tsx' },
  { type: 'story', id: 'core-components-button--two', title: 'Core/Components/Button', name: 'Two', exportName: 'Two', importPath: './src/Button/Button.stories.tsx' },
  { type: 'story', id: 'core-components-card--plain', title: 'Core/Components/Card', name: 'Plain', exportName: 'Plain', importPath: './src/Card/Card.stories.tsx' },
  { type: 'docs', id: 'core-components-card--docs', title: 'Core/Components/Card', name: 'Docs', importPath: './src/Card/Card.mdx' },
];

const files: Record<string, string> = {
  'src/Button/Button.stories.tsx': STORIES,
  'src/Button/Button.tsx': "import { model } from './Button.model.js';\nexport const Button = () => model();\n",
  'src/Button/Button.model.ts': "import { hue } from '../hue';\nexport const model = () => hue;\n",
  'src/Button/Button.fixtures.ts': 'export const x = 1;\n',
  'src/hue.ts': 'export const hue = 1;\n',
  'src/Card/Card.stories.tsx': "import { Card } from './Card';\nexport default { title: 'Core/Components/Card' };\nexport const Plain = {};\n",
  'src/Card/Card.tsx': "import '../Button/Button.css';\nexport const Card = () => null;\n",
  'src/Button/Button.css': '.button {}\n',
};
const read = (f: string) => files[f] ?? null;
const exists = (f: string) => f in files;
const diff = (text: string) => parseDiff(text);
const touched = (text: string) => changedStories({ entries, diff: diff(text), read, exists }).map((e) => [e.id, e.why, e.via ?? null]);

const edit = (file: string, hunk: string) => `diff --git a/${file} b/${file}\n--- a/${file}\n+++ b/${file}\n${hunk}\n`;

describe('which stories a diff touches', () => {
  it('reads the new side of each hunk, and a deletion as the line it follows', () => {
    const d = diff(`${edit('a.ts', '@@ -3,2 +3,3 @@\n-x\n+y')}${edit('b.ts', '@@ -9,2 +8,0 @@\n-gone')}diff --git a/c.ts b/c.ts\nnew file mode 100644\n--- /dev/null\n+++ b/c.ts\n@@ -0,0 +1,2 @@\n+a\n+b\n`);
    expect([...d.get('a.ts')!.lines]).toEqual([3, 4, 5]);
    expect([...d.get('b.ts')!.lines]).toEqual([8]);
    expect(d.get('c.ts')!.added).toBe(true);
    expect(d.get('a.ts')!.added).toBe(false);
  });

  it('gives each exported story its lines, up to the next top-level statement', () => {
    expect(storyRanges(STORIES)).toEqual([
      { name: 'One', start: 8, end: 11 },
      { name: 'Two', start: 12, end: 16 },
    ]);
  });

  it('finds relative imports of every kind', () => {
    expect(localImports("import a from './a';\nimport './b.css';\nexport * from '../c.js';\nconst d = import('./d');\nimport x from 'react';")).toEqual(['./a', '../c.js', './b.css', './d']);
  });

  it('a story whose own lines changed, and only it', () => {
    expect(touched(edit('src/Button/Button.stories.tsx', '@@ -15 +15 @@\n-x\n+y'))).toEqual([['core-components-button--two', 'story', null]]);
  });

  it('every story of a file whose meta changed', () => {
    expect(touched(edit('src/Button/Button.stories.tsx', '@@ -5 +5 @@\n-x\n+y')).map((t) => t[1])).toEqual(['file', 'file']);
  });

  it('every story of a new file, as new', () => {
    const text = `diff --git a/src/Button/Button.stories.tsx b/src/Button/Button.stories.tsx\nnew file mode 100644\n--- /dev/null\n+++ b/src/Button/Button.stories.tsx\n@@ -0,0 +1,16 @@\n+x\n`;
    expect(touched(text).map((t) => t[1])).toEqual(['new', 'new']);
  });

  it('stories reached through imports, nearest first, naming the changed file', () => {
    expect(touched(edit('src/Button/Button.model.ts', '@@ -2 +2 @@\n-x\n+y'))).toEqual([
      ['core-components-button--one', 'import', 'src/Button/Button.model.ts'],
      ['core-components-button--two', 'import', 'src/Button/Button.model.ts'],
    ]);
    // `.js` names the `.ts` file; a stylesheet counts as an import too.
    expect(touched(edit('src/hue.ts', '@@ -1 +1 @@\n-x\n+y')).map((t) => t[0])).toEqual(['core-components-button--one', 'core-components-button--two']);
    expect(touched(edit('src/Button/Button.css', '@@ -1 +1 @@\n-x\n+y')).map((t) => t[0])).toEqual(['core-components-card--plain']);
  });

  it('a story touched by its own lines comes before the rest of its file reached by an import', () => {
    const text = edit('src/Button/Button.stories.tsx', '@@ -9 +9 @@\n-x\n+y') + edit('src/Button/Button.fixtures.ts', '@@ -1 +1 @@\n-x\n+y');
    expect(touched(text)).toEqual([
      ['core-components-button--one', 'story', null],
      ['core-components-button--two', 'import', 'src/Button/Button.fixtures.ts'],
    ]);
  });

  it('nothing for a change no story reaches', () => {
    expect(touched(edit('README.md', '@@ -1 +1 @@\n-x\n+y'))).toEqual([]);
  });

  it('names stories by id, or by an id or title prefix', () => {
    expect(namedStories(entries, ['core-components-card--plain']).map((e) => e.id)).toEqual(['core-components-card--plain']);
    expect(namedStories(entries, ['Core/Components/Button']).length).toBe(2);
    expect(namedStories(entries, [' ', 'nothing'])).toEqual([]);
  });
});

describe('the comment', () => {
  const story = { id: 'core-components-button--two', title: 'Core/Components/Button', name: 'Two', why: 'import', via: 'src/Button/Button.model.ts' };
  const side = (ok: boolean, dir: string) => ({ ok, problems: ok ? [] : ['playFunctionThrewException: boom'], gif: `${dir}/x.gif`, mp4: `${dir}/x.mp4` });

  it('starts with its marker and shows before beside after', () => {
    const body = commentBody({
      result: { base: 'aaaaaaaaaa', head: 'bbbbbbbbbb', before: true, more: 2, errors: [], stories: [{ ...story, before: side(false, 'before'), after: side(true, 'after') }] },
      url: (f: string) => `https://x/${f}`,
      artifact: 'https://artifact',
    });
    expect(body.startsWith(MARKER)).toBe(true);
    expect(body).toContain('| Before | After |');
    expect(body).toContain('<img src="https://x/before/x.gif"');
    expect(body).toContain('[video](https://x/after/x.mp4)');
    expect(body).toContain('⚠️ the play failed');
    expect(body).toContain('before: playFunctionThrewException: boom');
    expect(body).toContain('[All videos (artifact)](https://artifact)');
    expect(body).toContain('2 more changed stories were not recorded');
    expect(body).toContain('`aaaaaaa`');
  });

  it('says when a story is not on the base, and keeps to the artifact with no addresses', () => {
    const body = commentBody({ result: { base: 'a', head: 'b', before: true, stories: [{ ...story, before: null, after: side(true, 'after') }] } });
    expect(body).toContain('_not on the base branch_');
    expect(body).toContain('_in the artifact_');
  });

  it('only after, when the base was not recorded; and says when nothing changed', () => {
    expect(commentBody({ result: { base: 'a', head: 'b', before: false, stories: [{ ...story, after: side(true, 'after') }] } })).toContain('| After |');
    expect(commentBody({ result: { base: 'a', head: 'b', before: false, stories: [] } })).toContain('No story this pull request changes');
  });
});
