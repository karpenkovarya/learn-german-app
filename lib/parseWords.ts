import fs from 'fs'
import path from 'path'
import { WordCard } from './types'
import { answerOf } from './answer'

const DEFAULT_DECK = 'Allgemein'

const BOLD = /\*\*(.+?)\*\*/g

// Words wrapped in **…** in words.md are the ones hidden on the card.
// Falls back to blanking the first occurrence of the headword if nothing is marked.
function parseSentence(raw: string, word: string) {
  const gaps = [...raw.matchAll(BOLD)].map((m) => m[1].trim())
  if (gaps.length) {
    return {
      sentence: raw.replace(BOLD, '$1'),
      gapSentence: raw.replace(BOLD, '___'),
      gaps,
    }
  }
  const answer = answerOf(word)
  const escaped = answer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return {
    sentence: raw,
    gapSentence: raw.replace(new RegExp(escaped, 'i'), '___'),
    gaps: [answer],
  }
}

export function parseWords(): WordCard[] {
  const filePath = path.join(process.cwd(), 'words.md')
  const content = fs.readFileSync(filePath, 'utf-8')

  // A "# Title" line starts a new deck; every "## word" card after it belongs to that deck.
  // Cards before the first deck heading go into DEFAULT_DECK.
  const sections: { deck: string; text: string }[] = []
  let deck = DEFAULT_DECK
  for (const block of content.split(/^(?=#{1,2} )/m)) {
    const heading = block.match(/^# (.+)/)
    if (heading) deck = heading[1].trim()
    else if (block.startsWith('## ')) sections.push({ deck, text: block.slice(3) })
  }

  const cards: WordCard[] = []

  for (const { deck, text } of sections) {
    const lines = text.trim().split('\n')
    const word = lines[0].trim()
    if (!word) continue

    let sentence = ''
    let translation = ''
    let highlights: string[] = []

    for (const line of lines.slice(1)) {
      const m = line.match(/^-\s+(\w+):\s*(.+)/)
      if (!m) continue
      const [, key, value] = m
      if (key === 'sentence') sentence = value.trim()
      else if (key === 'translation') translation = value.trim()
      else if (key === 'highlight') highlights = value.split('·').map((s) => s.trim()).filter(Boolean)
    }

    if (!sentence || !translation) continue

    const parsed = parseSentence(sentence, word)

    cards.push({
      id: word,
      word,
      deck,
      germanSentence: parsed.sentence,
      englishTranslation: translation,
      gapSentence: parsed.gapSentence,
      gaps: parsed.gaps,
      highlights,
      createdAt: 0,
    })
  }

  return cards
}
