'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { WordCard } from '@/lib/types'
import { getCards, saveCard, deleteCard, hasWord } from '@/lib/storage'

export default function WordsPage() {
  const [cards, setCards] = useState<WordCard[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setCards(getCards())
  }, [])

  async function addWord() {
    const word = input.trim()
    if (!word) return
    if (hasWord(word)) {
      setError(`„${word}" ist bereits in deiner Liste.`)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/generate-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Generation failed')
      }

      const { germanSentence, englishTranslation, gapSentence } = await res.json()
      const card: WordCard = {
        id: crypto.randomUUID(),
        word,
        germanSentence,
        englishTranslation,
        gapSentence,
        createdAt: Date.now(),
      }
      saveCard(card)
      setCards(getCards())
      setInput('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  function remove(id: string) {
    deleteCard(id)
    setCards(getCards())
  }

  function handleKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') addWord()
  }

  return (
    <main className="flex flex-col min-h-dvh px-4 py-6 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-800">Meine Wörter</h1>
        {cards.length > 0 && (
          <Link
            href="/"
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Üben →
          </Link>
        )}
      </div>

      {/* Add word input */}
      <div className="flex gap-2 mb-2">
        <input
          type="text"
          value={input}
          onChange={(e) => { setInput(e.target.value); setError(null) }}
          onKeyDown={handleKey}
          placeholder="Deutsches Wort eingeben…"
          disabled={loading}
          autoComplete="off"
          autoCapitalize="none"
          className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        />
        <button
          onClick={addWord}
          disabled={loading || !input.trim()}
          className="px-4 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            '+'
          )}
        </button>
      </div>

      {error && (
        <p className="text-red-500 text-sm mb-3">{error}</p>
      )}

      {loading && (
        <p className="text-gray-400 text-sm mb-4 text-center">
          Karte wird generiert…
        </p>
      )}

      {/* Word list */}
      {cards.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center text-gray-400">
          <div className="text-4xl">📚</div>
          <p>Noch keine Wörter.</p>
          <p className="text-sm">Gib ein deutsches Wort ein und drücke +</p>
        </div>
      ) : (
        <ul className="space-y-3 mt-2">
          {cards.map((card) => (
            <li
              key={card.id}
              className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800">{card.word}</p>
                  <p className="text-sm text-gray-600 mt-1">{card.germanSentence}</p>
                  <p className="text-sm text-gray-400 italic mt-0.5">
                    {card.englishTranslation}
                  </p>
                </div>
                <button
                  onClick={() => remove(card.id)}
                  aria-label={`Remove ${card.word}`}
                  className="text-gray-300 hover:text-red-400 transition-colors shrink-0 text-lg"
                >
                  ×
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
