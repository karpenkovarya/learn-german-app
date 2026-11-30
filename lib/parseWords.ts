import fs from 'fs'
import path from 'path'
import { WordCard } from './types'

function makeGapSentence(sentence: string, word: string): string {
  const escaped = word.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return sentence.replace(new RegExp(escaped, 'i'), '___')
}

export function parseWords(): WordCard[] {
  const filePath = path.join(process.cwd(), 'words.md')
  const content = fs.readFileSync(filePath, 'utf-8')

  const cards: WordCard[] = []
  const sections = content.split(/^## /m).filter(Boolean)

  for (const section of sections) {
    const lines = section.trim().split('\n')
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
      else if (key === 'highlight') highlights = value.split(',').map((s) => s.trim()).filter(Boolean)
    }

    if (!sentence || !translation) continue

    cards.push({
      id: word,
      word,
      germanSentence: sentence,
      englishTranslation: translation,
      gapSentence: makeGapSentence(sentence, word),
      highlights,
      createdAt: 0,
    })
  }

  return cards
}
