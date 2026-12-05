export const MARKER: string;
export type RecordedSide = { ok: boolean; problems?: string[]; gif?: string; mp4?: string; webm?: string | null; startMs?: number };
export type RecordedStory = { id: string; title: string; name: string; why: string; via?: string | null; after?: RecordedSide | null; before?: RecordedSide | null };
export type RecordResult = { base: string | null; head: string; before: boolean; stories: RecordedStory[]; more?: number; errors?: string[] };
export function commentBody(options: { result: RecordResult; url?: (file: string) => string | null; artifact?: string | null; run?: string | null }): string;
