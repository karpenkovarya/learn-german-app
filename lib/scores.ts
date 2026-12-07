// The score of the last finished full-deck round, per deck, kept in this browser.

export interface DeckScore {
  correct: number
  total: number
  at: number
}

const STORAGE_KEY = 'german_deck_scores'

export function getDeckScores(): Record<string, DeckScore> {
  if (typeof window === 'undefined') return {}
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : {}
  } catch {
    return {}
  }
}

export function saveDeckScore(deck: string, correct: number, total: number): Record<string, DeckScore> {
  const scores = { ...getDeckScores(), [deck]: { correct, total, at: Date.now() } }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores))
  } catch {
    // Storage full or unavailable: keep the score for this visit only.
  }
  return scores
}
