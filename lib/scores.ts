// The score of the last finished full-deck round, per deck, kept in this browser, with the cards
// still to practise: those missed in that round and not since answered right in a round of only them.

export interface DeckScore {
  correct: number
  total: number
  at: number
  missed: string[]
  // When any round of the deck (full or only missed cards) was last finished. Older scores have only at.
  practiced?: number
}

const STORAGE_KEY = 'german_deck_scores'

export function getDeckScores(): Record<string, DeckScore> {
  if (typeof window === 'undefined') return {}
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    const scores: Record<string, DeckScore> = data ? JSON.parse(data) : {}
    // Scores saved before missed cards were kept have none.
    for (const s of Object.values(scores)) s.missed ??= []
    return scores
  } catch {
    return {}
  }
}

function save(scores: Record<string, DeckScore>): Record<string, DeckScore> {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores))
  } catch {
    // Storage full or unavailable: keep the scores for this visit only.
  }
  return scores
}

export function saveDeckScore(deck: string, correct: number, total: number, missed: string[]): Record<string, DeckScore> {
  return save({ ...getDeckScores(), [deck]: { correct, total, at: Date.now(), practiced: Date.now(), missed } })
}

// After a round of only some of a deck's cards: drop those answered right from the deck's missed
// cards. The score stays that of the last full round.
export function updateDeckMissed(deck: string, played: string[], missed: Set<string>): Record<string, DeckScore> {
  const scores = getDeckScores()
  const score = scores[deck]
  if (!score) return scores
  const playedSet = new Set(played)
  const stillMissed = score.missed.filter((id) => !playedSet.has(id) || missed.has(id))
  return save({ ...scores, [deck]: { ...score, missed: stillMissed, practiced: Date.now() } })
}

// Whole calendar days since the deck was last practised, or undefined if never.
export function daysSincePractice(score?: DeckScore): number | undefined {
  if (!score) return undefined
  const then = new Date(score.practiced ?? score.at)
  const now = new Date()
  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  return Math.round((startOf(now) - startOf(then)) / 86_400_000)
}
