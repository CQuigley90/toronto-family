# The Toronto Family

A family-tree app for Raymond and Rose Marie Toronto: their ancestors (to the right), their descendants (to the left), Clara's autobiography and Rose Marie's memories, the ancestors who came to America, and the family lines.

## Keeping it in step with the research

- `lib/data/familySeed.ts` is an exact copy of `lib/familySeed.ts` in the collins-dashboard repo. When the research changes, update the dashboard first, then copy the file here unchanged.
- `lib/data/clara.json` is a copy of the dashboard's `lib/familyStories/clara.json`.
- Everything specific to this app lives in `lib/data.ts`: who is shown (Raymond and Rose Marie's ancestors and descendants), display names, Rose Marie's memories, and which research to-dos appear.

Living people are shown with their birth year only, and the site asks search engines not to index it.
