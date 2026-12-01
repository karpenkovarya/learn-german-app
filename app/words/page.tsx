'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { WordCard } from '@/lib/types'
import { renderPattern } from '@/components/highlight'

export default function WordsPage() {
  const [cards, setCards] = useState<WordCard[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/cards')
      .then((r) => r.json())
      .then(setCards)
      .finally(() => setLoading(false))
  }, [])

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

      <p className="text-sm text-gray-400 mb-4">
        Add words by editing <code className="bg-gray-100 px-1 rounded">words.md</code> and pushing to git.
      </p>

      {loading ? (
        <div className="flex-1 flex items-center justify-center text-gray-400">Loading…</div>
      ) : cards.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center text-gray-400">
          <div className="text-4xl">📚</div>
          <p>No cards yet.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {cards.map((card) => (
            <li key={card.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <p className="font-semibold text-gray-800">{card.word}</p>
              <p className="text-sm text-gray-600 mt-1">{card.germanSentence}</p>
              <p className="text-sm text-gray-400 italic mt-0.5">{card.englishTranslation}</p>
              {card.highlights.length > 0 && (
                <ul className="text-xs text-gray-600 mt-1 space-y-0.5">
                  {card.highlights.map((p, i) => (
                    <li key={i}>{renderPattern(p)}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
