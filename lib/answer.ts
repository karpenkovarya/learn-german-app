// Headwords in words.md can carry a meaning in parentheses, such as
// "sich vorstellen (to introduce oneself)". The answer is the part outside them.
export function answerOf(word: string): string {
  return word.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim()
}

// Case and punctuation don't count: dictation often answers "Verschieben." for "verschieben".
function normalize(text: string): string {
  return answerOf(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** The words that fill the blanks, in order: "eingerichtet", or "nehmen wahr" for two blanks. */
export function gapAnswer(gaps: string[]): string {
  return gaps.join(' ')
}

// Accepts the words that fill the blank (the form the sentence needs, such as
// "eingerichtet") or the headword without its meaning (such as "einrichten").
export function isCorrectAnswer(answer: string, card: { word: string; gaps?: string[] }): boolean {
  const given = normalize(answer)
  if (!given) return false
  const accepted = [card.word, ...(card.gaps?.length ? [gapAnswer(card.gaps)] : [])]
  return accepted.some((a) => normalize(a) === given)
}
