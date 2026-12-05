# Learn German

A small PWA for practising German vocabulary with fill-in-the-gap flashcards. Built with Next.js 16 and Tailwind v4, deployed on Vercel.

All cards live in [`words.md`](words.md). The file is read on the server and served by `/api/cards`, so to add words you edit the file and redeploy. Nothing is stored on the device, and progress is not saved between sessions.

## Using the app

### Choosing a deck

The start page lists every deck in `words.md`, in file order, with its word count. Tap one to start practising it. When there is more than one deck, **Alle Wörter** practises all cards together.

### Practising

Each round shows the deck's cards one at a time, in random order.

- The card shows a German sentence with the target word blanked out (`___`). Words from the card's grammar notes are highlighted.
- Each blank in the sentence is a field you type into directly, one field per blank. Type the missing words and press Enter or **Antwort prüfen**. In browsers that support speech recognition (such as Chrome and Safari), the microphone button next to **Antwort prüfen** lets you say the answer in German instead. The spoken words fill the fields in order.
- Two answers are accepted, and case doesn't matter:
  - the exact words that fill the blank, such as `eingerichtet`, or `nehmen wahr` when there are two blanks
  - the headword without its meaning, such as `einrichten`
- After you answer, the card turns green or red. It then shows the full sentence, its English translation and the grammar notes. On a wrong answer it also shows the expected answer.
- **Weiter** goes to the next card. **Nochmal versuchen** shows the same card again so you can retry it.
- While answering, **Show word** reveals the headword as a hint, and **Überspringen** skips the card.
- The arrow in the top left returns to the deck list. The progress bar shows how far through the round you are.

### End of a round

The results screen shows how many cards you got right on the first try. Answers after **Nochmal versuchen** don't count toward the score.

It also counts the cards to repeat: those you answered wrong (even if a retry was right), skipped, or needed the hint for. You can then choose:

- **Nur Fehler wiederholen (N)** starts a new round with only those cards. This option only appears if you missed something. Each round counts misses afresh, so you can keep repeating until there are none left.
- **Ganzes Deck wiederholen** starts the whole deck again.
- **Anderes Deck** goes back to the deck list.

### Word list

`/words` (the **Wörter** button on the deck list) is a read-only list of every card, grouped by deck, with sentences, translations and grammar notes.

### Installing as an app

The app has a web manifest and a service worker, so you can add it to your phone's home screen ("Add to Home Screen" in Safari, "Install app" in Chrome). It then opens full-screen in portrait.

## Adding words

### 1. Edit `words.md`

A `#` heading starts a deck. Every card after it belongs to that deck until the next `#` heading. Cards before the first `#` heading go into a deck called **Allgemein**.

Each card is a `##` heading followed by `- key: value` lines:

```markdown
# Deck 1

## verschieben (to postpone)
- sentence: Können wir unser Treffen auf nächsten Dienstag **verschieben**?
- translation: Can we postpone our meeting to next Tuesday?
- highlight: **auf** + Akk. (to a date) · **um** + Akk. (by an amount of time)

## wahrnehmen (to perceive, to notice)
- sentence: Viele Menschen **nehmen** den Lärm in der Stadt gar nicht mehr **wahr**.
- translation: Many people no longer even notice the noise in the city.
```

| Field | Required | Notes |
|---|---|---|
| `# <deck>` | no | Starts a new deck with this name. |
| `## <word>` | yes | The word or phrase being learned. An optional meaning in parentheses, such as `(to postpone)`, is shown in the word list but isn't part of the answer. The whole heading is the card's ID, so it must be unique. The same word can appear twice if each copy has a different meaning. |
| `sentence` | yes | An example sentence in German. Wrap the words to blank out in `**…**`. You can mark several parts, as in the `wahrnehmen` example. |
| `translation` | yes | The English translation of the sentence. |
| `highlight` | no | Grammar notes shown on the card after answering. Separate several notes with `·`. Parts in `**bold**` are highlighted in the note, and also wherever they appear in the sentence. |

Tips:
- A card missing either `sentence` or `translation` is skipped without any warning.
- If nothing in the sentence is marked with `**…**`, the first occurrence of the headword (without its meaning) is blanked instead. This only works if the headword appears in the sentence exactly as written (case doesn't matter), so marking the gap is safer for inflected forms.
- Put the whole value on one line. A value can't continue onto the next line.

### 2. Check it locally (optional)

```bash
npm run dev
```

Open <http://localhost:3000/words> and check that the new cards show up in the right deck.

### 3. Deploy to production

```bash
npm run publish-words
```

This commits `words.md` with the message "add new words" and runs `vercel --prod`. Notes:
- It does **not** push to GitHub. Run `git push` afterwards to keep the repo up to date.
- If `words.md` has no changes, the commit fails and the deploy doesn't run.
- You need the Vercel CLI installed (`npm i -g vercel`) and logged in (`vercel login`). This folder must also be linked to the project with `vercel link`, which creates the `.vercel/` folder.

## Local development

```bash
npm install
npm run dev
```

## Project layout

- `words.md`: the cards, grouped into decks
- `lib/parseWords.ts`: parses `words.md` into cards (decks, gaps, grammar notes)
- `lib/answer.ts`: decides which answers count as correct
- `app/page.tsx`: deck picker, practice round and results screen
- `app/words/page.tsx`: read-only list of all words
- `app/api/cards/route.ts`: serves the parsed cards as JSON
- `components/FlashCard.tsx`: the card, with the answer fields in the sentence before answering
- `components/lime/ui/gap-input.tsx`: the inline field that fills a blank
- `components/VoiceButton.tsx`: microphone button for spoken answers
- `components/highlight.tsx`: highlighting of gaps and grammar keywords
- `components/lime/`: UI components and design tokens
- `public/manifest.json`, `public/sw.js`: PWA manifest and service worker
