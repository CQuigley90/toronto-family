# The Toronto Family

A family-tree app for Raymond and Rose Marie Toronto: their ancestors (to the right), their descendants (to the left), Clara's autobiography and Rose Marie's memories, the ancestors who came to America, and the family lines.

## Keeping it in step with the research

- `lib/data/familySeed.ts` is an exact copy of `lib/familySeed.ts` in the collins-dashboard repo. When the research changes, update the dashboard first, then copy the file here unchanged.
- `lib/data/clara.json` is a copy of the dashboard's `lib/familyStories/clara.json`.
- Everything specific to this app lives in `lib/data.ts`: who is shown (Raymond and Rose Marie's ancestors and descendants), display names, Rose Marie's memories, and which research to-dos appear.

Living people are shown with their birth year only, and the site asks search engines not to index it.

## The family and shared memories

- Raymond and Rose Marie's descendants (and stepchildren) are listed in `KIN` in `lib/data.ts`.
- Relatives pick who they are on `/me` (remembered in the browser), and share memories on `/share`:
  recordings (with a live transcript where the browser supports speech recognition), writing, photos or papers.
- Submissions are stored privately in the Vercel Blob store `toronto-family-memories` and appear only after
  approval on `/review` (password in the `ADMIN_PASSWORD` environment variable). Approved memories show on the
  pages of the people they're about and on `/memories`.
- To try sharing locally without the cloud store, run with `TF_LOCAL_STORE=/some/folder`.

## What visitors can do

- Tree: drag, pinch or zoom; "Find someone"; "Find me" and "you" highlighting once they've picked themselves;
  each person's newest photo on their tile.
- Every person's page: how they're related to the visitor ("your 2nd great-grandfather"), parents, spouse and
  children as tiles, photos, what we know, memories and details from the family, records.
- Add a photo (`/photo`), add details (`/add`), share a memory (`/share`); photos are shrunk on the phone before upload.
- Timeline, Coming to America (with a map drawn from `world-atlas` coastlines), Stories (with "Read it to me"),
  Family lines, Still looking, About.
