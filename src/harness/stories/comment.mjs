// The pull request comment the story-video action keeps: one per pull request, found again by
// its marker and rewritten in place on every run. Pure: it is handed the run's results and the
// addresses of the files, and returns Markdown.

export const MARKER = '<!-- zen-story-video -->';

const WHY = {
  new: 'new',
  story: 'its own lines changed',
  file: 'its stories file changed',
  import: 'a file it imports changed',
  named: 'named for this run',
};

const LINES = 20; // distinct lines a story's play may report here
const LIMIT = 60000; // characters: GitHub's comment limit is 65536

const short = (sha) => (sha ? sha.slice(0, 7) : '');

function cell(side, url) {
  if (!side) return '_not on the base branch_';
  const parts = [];
  if (side.gif && url(side.gif)) parts.push(`<img src="${url(side.gif)}" width="360" alt="">`);
  const links = [];
  if (side.mp4 && url(side.mp4)) links.push(`[video](${url(side.mp4)})`);
  if (!side.ok) links.push('⚠️ the play failed');
  if (links.length) parts.push(links.join(' · '));
  return parts.join('<br>') || '_in the artifact_';
}

/**
 * The comment's Markdown.
 *   result     the record step's result.json: { base, head, before, stories, more, errors }
 *   url(file)  where a recorded file (path relative to the run's output) can be seen, or null
 *   artifact   the uploaded artifact's address, or null
 *   run        the workflow run's address, or null
 */
export function commentBody({ result, url = () => null, artifact = null, run = null }) {
  const lines = [MARKER, '### Story videos', ''];
  const stories = result.stories ?? [];
  const sides = result.before ? `before (base \`${short(result.base)}\`) and after (\`${short(result.head)}\`)` : `at \`${short(result.head)}\``;
  if (!stories.length) {
    lines.push(`No story this pull request changes was found at \`${short(result.head)}\`. Name stories to record with a \`story:<id or title prefix>\` label.`);
  } else {
    lines.push(`${stories.length} ${stories.length === 1 ? 'story' : 'stories'} this pull request changes, recorded ${sides}, each played out in Chromium.`);
  }
  const links = [artifact && `[All videos (artifact)](${artifact})`, run && `[run](${run})`].filter(Boolean);
  if (links.length) lines.push('', links.join(' · '));
  if (result.more) lines.push('', `${result.more} more changed ${result.more === 1 ? 'story was' : 'stories were'} not recorded (the action's \`max-stories\`).`);
  for (const error of result.errors ?? []) lines.push('', `> ⚠️ ${error}`);
  for (const story of stories) {
    lines.push('', `#### ${story.title} › ${story.name}`, '');
    const why = WHY[story.why] ?? story.why;
    lines.push(`\`${story.id}\`: ${why}${story.via ? ` (\`${story.via}\`)` : ''}`, '');
    if (result.before) {
      lines.push('| Before | After |', '| --- | --- |', `| ${cell(story.before, url)} | ${cell(story.after, url)} |`);
    } else {
      lines.push('| After |', '| --- |', `| ${cell(story.after, url)} |`);
    }
    const problems = [...(story.before?.problems ?? []).map((p) => `before: ${p}`), ...(story.after?.problems ?? []).map((p) => `after: ${p}`)];
    if (problems.length) {
      const shown = [...new Set(problems)].slice(0, LINES).map((p) => p.replace(/```/g, "'''").slice(0, 400));
      if (problems.length > shown.length) shown.push(`+${problems.length - shown.length} more`);
      lines.push('', '<details><summary>What the play reported</summary>', '', '```', ...shown, '```', '</details>');
    }
  }
  // GitHub refuses a comment over 65536 characters: stop short of it, and say so.
  let body = lines.join('\n') + '\n';
  if (body.length > LIMIT) body = `${body.slice(0, LIMIT)}\n\n> ⚠️ This comment was cut short to fit GitHub's size limit: the rest is in the artifact.\n`;
  return body;
}
