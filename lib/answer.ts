// Headwords in words.md can carry a meaning in parentheses, such as
// "sich vorstellen (to introduce oneself)". The answer is the part outside them.
export function answerOf(word: string): string {
  return word.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim()
}

function normalize(text: string): string {
  return answerOf(text).toLowerCase()
}

export function isCorrectAnswer(answer: string, word: string): boolean {
  return normalize(answer) === normalize(word)
}
