/** A story as Storybook's index lists it, as far as the change finder reads it. */
export type IndexEntry = { type?: string; id: string; title: string; name: string; importPath: string; exportName?: string; tags?: string[] };
export type FileChange = { file: string; lines: Set<number>; added: boolean };
export type TouchedStory = IndexEntry & { why: 'new' | 'story' | 'file' | 'import'; via?: string };
export function parseDiff(text: string): Map<string, FileChange>;
export function storyRanges(source: string): { name: string; start: number; end: number }[];
export function localImports(source: string): string[];
export function resolveImport(from: string, specifier: string, exists: (file: string) => boolean): string | null;
export function changedStories(options: { entries: IndexEntry[]; diff: Map<string, FileChange>; read: (file: string) => string | null; exists: (file: string) => boolean }): TouchedStory[];
export function namedStories<E extends IndexEntry>(entries: E[], names: string[]): E[];
