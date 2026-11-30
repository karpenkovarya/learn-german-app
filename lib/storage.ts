import { WordCard } from './types'

const STORAGE_KEY = 'german_cards'

export function getCards(): WordCard[] {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function saveCard(card: WordCard): void {
  const cards = getCards()
  cards.push(card)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards))
}

export function deleteCard(id: string): void {
  const cards = getCards().filter((c) => c.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards))
}

export function hasWord(word: string): boolean {
  return getCards().some(
    (c) => c.word.toLowerCase() === word.trim().toLowerCase()
  )
}
