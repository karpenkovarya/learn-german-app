'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { WordCard } from '@/lib/types'
import FlashCard from '@/components/FlashCard'
import VoiceInput from '@/components/VoiceInput'

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

type Phase = 'question' | 'revealed' | 'done'

export default function PracticePage() {
  const [cards, setCards] = useState<WordCard[]>([])
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('question')
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null)
  const [shake, setShake] = useState(false)
  const [input, setInput] = useState('')
  const [correct, setCorrect] = useState(0)
  const [hintVisible, setHintVisible] = useState(false)

  useEffect(() => {
    fetch('/api/cards')
      .then((r) => r.json())
      .then((data) => setCards(shuffle(data)))
  }, [])

  const currentCard = cards[index]

  const checkAnswer = useCallback(
    (answer: string) => {
      if (phase !== 'question' || !currentCard) return
      const normalized = answer.trim().toLowerCase()
      const target = currentCard.word.trim().toLowerCase()
      const ok = normalized === target
      setIsCorrect(ok)
      setPhase('revealed')
      if (ok) {
        setCorrect((n) => n + 1)
      } else {
        setShake(true)
        setTimeout(() => setShake(false), 600)
      }
    },
    [phase, currentCard]
  )

  function next() {
    if (index + 1 >= cards.length) {
      setPhase('done')
    } else {
      setIndex((i) => i + 1)
      setPhase('question')
      setIsCorrect(null)
      setInput('')
      setHintVisible(false)
    }
  }

  function restart() {
    fetch('/api/cards')
      .then((r) => r.json())
      .then((data) => setCards(shuffle(data)))
    setIndex(0)
    setPhase('question')
    setIsCorrect(null)
    setInput('')
    setCorrect(0)
    setHintVisible(false)
  }

  if (cards.length === 0 && phase !== 'done') {
    return (
      <main className="flex flex-col items-center justify-center min-h-dvh gap-6 px-6 text-center">
        <div className="text-5xl">🇩🇪</div>
        <h1 className="text-2xl font-bold text-gray-800">Keine Karten vorhanden</h1>
        <p className="text-gray-500">Add some German words to start practising.</p>
        <Link
          href="/words"
          className="px-6 py-3 bg-blue-600 text-white rounded-xl text-lg font-medium hover:bg-blue-700 transition-colors"
        >
          Wörter hinzufügen
        </Link>
      </main>
    )
  }

  if (phase === 'done') {
    const total = cards.length
    const pct = Math.round((correct / total) * 100)
    return (
      <main className="flex flex-col items-center justify-center min-h-dvh gap-6 px-6 text-center">
        <div className="text-6xl">{pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '💪'}</div>
        <h1 className="text-2xl font-bold text-gray-800">Fertig!</h1>
        <p className="text-4xl font-bold text-blue-600">
          {correct} / {total}
        </p>
        <p className="text-gray-500">{pct}% richtig</p>
        <div className="flex gap-3">
          <button
            onClick={restart}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl text-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Nochmal
          </button>
          <Link
            href="/words"
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl text-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Wörter
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="flex flex-col min-h-dvh px-4 py-6 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-4">
        <Link href="/words" className="text-gray-400 hover:text-gray-600 text-sm">
          Wörter
        </Link>
        <span className="text-sm text-gray-500 font-medium">
          {index + 1} / {cards.length}
        </span>
        <div className="w-12" />
      </div>

      <div className="w-full h-1.5 bg-gray-200 rounded-full mb-8 overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-300"
          style={{ width: `${((index + (phase === 'revealed' ? 1 : 0)) / cards.length) * 100}%` }}
        />
      </div>

      <div className="flex-1 flex flex-col justify-between gap-6">
        <FlashCard
          card={currentCard}
          revealed={phase === 'revealed'}
          isCorrect={isCorrect}
          shake={shake}
        />

        <div className="flex flex-col items-center gap-4">
          {phase === 'question' ? (
            <>
              {hintVisible && (
                <div className="text-center">
                  <span className="text-lg font-semibold text-blue-600 bg-blue-50 px-4 py-2 rounded-xl">
                    {currentCard.word}
                  </span>
                </div>
              )}
              <VoiceInput
                value={input}
                onChange={setInput}
                onSubmit={checkAnswer}
              />
              <div className="flex gap-4 text-sm">
                <button
                  onClick={() => setHintVisible((v) => !v)}
                  className="text-gray-400 hover:text-blue-500 underline"
                >
                  {hintVisible ? 'Hide word' : 'Show word'}
                </button>
                <button
                  onClick={next}
                  className="text-gray-400 hover:text-gray-600 underline"
                >
                  Überspringen
                </button>
              </div>
            </>
          ) : (
            <button
              onClick={next}
              className="w-full max-w-sm py-4 bg-blue-600 text-white rounded-xl text-lg font-semibold hover:bg-blue-700 active:scale-95 transition-all"
            >
              {index + 1 >= cards.length ? 'Ergebnis ansehen' : 'Weiter →'}
            </button>
          )}
        </div>
      </div>
    </main>
  )
}
