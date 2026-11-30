# Learn German

A small PWA for practising German vocabulary with flashcards. Built with Next.js 16 and Tailwind v4, deployed on Vercel.

All cards live in [`words.md`](words.md). The file is read at build time and baked into the deploy, so to add words you edit the file and redeploy.

## Adding words and redeploying

### 1. Add the words to `words.md`

Each word is a `##` heading followed by a few `- key: value` lines:

```markdown
## verschieben
- sentence: Können wir unser Treffen auf nächsten Dienstag verschieben?
- translation: Can we postpone our meeting to next Tuesday?
- highlight: **auf** + Akk. (to a date) · **um** + Akk. (by an amount of time)
```

| Field         | Required | Notes |
|---------------|----------|-------|
| `## <word>`   | yes      | The word or phrase being learned. It is also the card's ID, so keep each one unique. |
| `sentence`    | yes      | An example sentence in German. |
| `translation` | yes      | The English translation of the sentence. |
| `highlight`   | no       | Grammar notes shown in amber on the card. Use `**bold**` for emphasis. Separate several notes with commas. |

Tips:
- A card without both `sentence` and `translation` is skipped without any warning.
- In practice mode, the word is blanked out of the sentence (`___`), but only if the heading text appears in the sentence exactly as written (case doesn't matter). For `## verpflichten` with the sentence "…dazu verpflichtet…", there is no exact match, so nothing gets blanked.
- Put the whole value on one line; a value can't continue onto the next line.

### 2. Check it locally (optional)

```bash
npm run dev
```

Open <http://localhost:3000/words> and check that the new cards show up.

### 3. Deploy to production

Use the `publish-words` shortcut:

```bash
npm run publish-words
```

It commits `words.md` with the message "add new words" and runs `vercel --prod`. Notes:
- It does **not** push to GitHub. Run `git push` afterwards if you want the repo to stay up to date.
- If `words.md` has no changes, the commit step fails and the deploy doesn't run.
- You need the Vercel CLI installed (`npm i -g vercel`), logged in (`vercel login`), and this folder linked to the project (the `.vercel/` folder, created by `vercel link`).

## Local development

```bash
npm install
npm run dev
```

## Project layout

- `words.md` — the card database
- `lib/parseWords.ts` — parses `words.md` into cards
- `app/page.tsx` — practice page
- `app/words/page.tsx` — read-only list of all words
- `app/api/cards` — serves the parsed cards
- `components/` — flashcard, voice input and service worker registration
- `public/manifest.json`, `public/sw.js` — PWA manifest and service worker
