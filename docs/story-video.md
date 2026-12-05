# Story videos on pull requests

The story-video action records every Storybook story a pull request adds or changes, played out
in Chromium, and keeps one comment on the pull request with the videos. For a fix it records the
same stories on the base too, and the comment shows before beside after. Each run rewrites the
same comment, so the pull request always shows its latest commit.

It is zen's, in `.github/actions/story-video/`, with its code beside the story runner in
`src/harness/stories/` (`video.mjs`, `changed.mjs`, `record.mjs`, `comment.mjs`), and any repo
with a Storybook can use it. zen uses it on its own pull requests
(`.github/workflows/story-video.yml`).

## Using it in a repo

```yaml
name: story videos
on:
  pull_request:
    types: [opened, synchronize, reopened, labeled]
concurrency:
  group: story-video-${{ github.event.pull_request.number }}
  cancel-in-progress: true
permissions:
  contents: write        # the previews' branch
  pull-requests: write   # the comment
jobs:
  videos:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: satoramoto/zen/.github/actions/story-video@main
```

That builds the Storybook with `npx storybook build` on each side and plays the stories against
the build. To point it elsewhere:

- **Another build**: `build` (the command) and `static-dir` (what it writes), both run from
  `working-directory`. A repo whose Storybook is in `app/` gives `working-directory: app`.
- **The dev server**: `serve` (the command) and `url` (where it answers). Plays are written
  against the dev server, and a build runs React's production code, where `act` does not exist
  (`harness-stories.md`), so a repo whose plays fail on a build serves instead. zen does:

  ```yaml
  - uses: ./.github/actions/story-video
    with:
      serve: npx storybook dev --ci --no-open --disable-telemetry --host 127.0.0.1 --port 6006
      url: http://127.0.0.1:6006
  ```

The recorder brings its own Playwright and Chromium (`playwright-version`), so the repo needs
neither, and installs ffmpeg on the runner when it is missing.

## Which stories

From the pull request's diff, with no module loaded (`changed.mjs`):

| Why | When |
| --- | --- |
| new | its stories file is new in the pull request |
| its own lines changed | the lines of its export (`export const Name`, with the comment above it) changed |
| its stories file changed | the file changed outside every story: the meta, the imports, a helper the stories share |
| a file it imports changed | a file its stories file reaches through relative imports changed (components, models, fixtures, stylesheets) |
| named for this run | the `stories` input, or a `story:<prefix>` label on the pull request, named it |

The comment lists them in that order, nearest first, and records `max-stories` (12) of them; the
rest are counted. A change to something every story reaches (a theme, a shared stylesheet) can
touch hundreds: name the ones worth watching with labels, `story:core-components-button` or
`story:Core/Components/Button`, which match a story's id or an id or title prefix, and they come
first, whatever else touched them. Imports through a package name or an alias are not followed.

`detect: false` records only the named stories.

## Before and after

`before: auto` (the default) records the base too when the pull request is a fix: one of
`bug-labels` (`bug`, `fix`, `bugfix`) is on it, its title starts with `fix`, or its branch with
`fix/` or `bugfix/`. `always` and `never` decide it for every pull request. The base is checked
out beside the head (`git worktree`), installed with `install` (`npm ci`), and built or served the
same way; a story the base does not have yet says so in the comment. The stories whose play
passes on one side and fails on the other come first: for a fix, they are the fix.

Both sides of a story are cropped alike, to where either drew, so they compare frame for frame.

## What a video shows

Each story opens in its own page at `iframe.html?id=…`, as `zen-stories` plays it in the browser,
and is filmed from the moment it starts to draw until `hold` (1500 ms) after its play ends.

- **The play.** A story's `play` function runs as Storybook runs it. Its `userEvent` calls wait
  `pace` (600 ms) each first, so each click and keystroke can be seen; a ring marks the element
  each press lands on and a badge names each key. Nothing else of the play is slowed.
- **The crop.** The video keeps the part of the page the story drew on over the whole play (its
  text, controls, pictures and painted boxes, with a margin), so a small part is not lost in an
  empty 1280x800 page (`viewport`). A layout that fills the page is filmed whole.
- **A failed play** is still recorded, to the moment it threw; the comment marks it and quotes
  what it threw.

## Where the videos go

- **The artifact** (`story-videos-<pr>-<attempt>`): every video, WebM as filmed and MP4 cropped,
  in `before/` and `after/`, with `result.json`. The comment links to it.
- **The previews' branch** (`preview-branch`, `story-videos`): a GIF and the MP4 of each video,
  under `pr-<number>/<commit>/`, so the comment can show them inline (an artifact can be
  downloaded, never embedded). The branch has no history in common with the repo's; delete old
  folders, or the whole branch, whenever you like. An empty `preview-branch` keeps everything in
  the artifact.
- **The step summary** gets the comment too.

A pull request from a fork has a read-only token: the branch and the comment are skipped with a
warning, and the videos stay in the artifact and the step summary.

## Running it locally

`zen-story-video` (`node src/harness/stories/video.mjs` in zen) runs the same two steps:

```sh
zen-story-video record --out /tmp/videos --base origin/main --before always
zen-story-video post --out /tmp/videos --no-comment --branch ''   # prints the comment
```

`record` takes the action's inputs as options (`--build`, `--static`, `--serve`, `--url`,
`--install`, `--stories`, `--no-detect`, `--before`, `--max`, `--viewport`, `--pace`, `--hold`);
the header of `video.mjs` lists them. It needs ffmpeg for the MP4s and GIFs, and uses the
project's own Playwright.

## Inputs

| Input | Default | |
| --- | --- | --- |
| `working-directory` | `.` | where `package.json` and `.storybook` are |
| `build` | `npx storybook build --disable-telemetry -o storybook-static` | builds the Storybook on each side |
| `static-dir` | `storybook-static` | what `build` writes |
| `serve`, `url` | none, `http://127.0.0.1:6006` | serve the dev server instead of building |
| `install` | `npm ci` | on the base, and on the head when `node_modules` is not there yet |
| `setup` | none | commands before anything else |
| `node-version` | `24` | |
| `stories` | none | stories to record as well, by id or id/title prefix |
| `detect` | `true` | find the changed stories from the diff |
| `before` | `auto` | `auto`, `always` or `never` |
| `bug-labels` | `bug,fix,bugfix` | the labels that make a pull request a fix |
| `max-stories` | `12` | |
| `viewport` | `1280x800` | |
| `pace`, `hold` | `600`, `1500` | milliseconds |
| `preview-branch` | `story-videos` | empty keeps the previews in the artifact |
| `comment` | `true` | `false` writes the step summary only |
| `token` | `github.token` | |
| `playwright-version` | `1.64.1` | the recorder's own Playwright |

Outputs: `artifact-url` and `stories` (how many were recorded).
