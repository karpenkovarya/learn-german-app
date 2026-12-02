'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { WordCard } from '@/lib/types'
import { isCorrectAnswer } from '@/lib/answer'
import FlashCard from '@/components/FlashCard'
import VoiceInput from '@/components/VoiceInput'
import { Button } from '@/components/lime/ui/button'
import { Progress } from '@/components/lime/ui/progress'
import { Skeleton } from '@/components/lime/ui/skeleton'
import { Empty, EmptyIcon, EmptyTitle, EmptyDescription, EmptyActions } from '@/components/lime/ui/empty'
import { Icon, ArrowRight, Book, Renew } from '@/components/lime/icon'

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

type Phase = 'question' | 'revealed' | 'done'

export default function PracticePage() {
  const [cards, setCards] = useState<WordCard[]>([])
  const [loading, setLoading] = useState(true)
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('question')
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null)
  const [shake, setShake] = useState(false)
  const [input, setInput] = useState('')
  const [correct, setCorrect] = useState(0)
  const [hintVisible, setHintVisible] = useState(false)
  const [retried, setRetried] = useState(false)

  function loadCards() {
    setLoading(true)
    fetch('/api/cards')
      .then((r) => r.json())
      .then((data) => setCards(shuffle(data)))
      .finally(() => setLoading(false))
  }

  useEffect(loadCards, [])

  const currentCard = cards[index]

  const checkAnswer = useCallback(
    (answer: string) => {
      if (phase !== 'question' || !currentCard) return
      const ok = isCorrectAnswer(answer, currentCard)
      setIsCorrect(ok)
      setPhase('revealed')
      // Only the first attempt at a card counts toward the score.
      if (ok && !retried) setCorrect((n) => n + 1)
      if (!ok) {
        setShake(true)
        setTimeout(() => setShake(false), 600)
      }
    },
    [phase, currentCard, retried]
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
      setRetried(false)
    }
  }

  // Show the same card again, unanswered.
  function retry() {
    setPhase('question')
    setIsCorrect(null)
    setInput('')
    setHintVisible(false)
    setRetried(true)
  }

  function restart() {
    loadCards()
    setIndex(0)
    setPhase('question')
    setIsCorrect(null)
    setInput('')
    setCorrect(0)
    setHintVisible(false)
  }

  if (loading && phase !== 'done') {
    return (
      <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 pt-4 pb-8 sm:px-6 sm:pt-8" aria-busy="true">
        <Skeleton className="h-2" />
        <Skeleton shape="block" className="h-56" />
        <Skeleton className="h-(--control-lg) rounded-field" />
      </main>
    )
  }

  if (cards.length === 0 && phase !== 'done') {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 sm:px-6">
        <Empty>
          <EmptyIcon>
            <Icon icon={Book} size={24} />
          </EmptyIcon>
          <EmptyTitle>Keine Karten vorhanden</EmptyTitle>
          <EmptyDescription>Add some German words to start practising.</EmptyDescription>
          <EmptyActions>
            <Button size="lg" nativeButton={false} render={<Link href="/words" />}>
              Wörter hinzufügen
            </Button>
          </EmptyActions>
        </Empty>
      </main>
    )
  }

  if (phase === 'done') {
    const total = cards.length
    const pct = Math.round((correct / total) * 100)
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-6 px-4 text-center sm:px-6">
        <Progress
          shape="ring"
          size="lg"
          value={correct}
          max={total}
          label="Richtige Antworten"
          valueText={`${correct} von ${total} richtig`}
        >
          {pct}%
        </Progress>
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl leading-tight font-semibold tracking-tight">Fertig</h1>
          <p className="text-base text-fg-2">
            {correct} von {total} richtig
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Button size="lg" onClick={restart} icon={<Icon icon={Renew} size={20} />}>
            Nochmal üben
          </Button>
          <Button size="lg" variant="outline" nativeButton={false} render={<Link href="/words" />}>
            Wörter ansehen
          </Button>
        </div>
      </main>
    )
  }

  const answered = index + (phase === 'revealed' ? 1 : 0)
  const isLast = index + 1 >= cards.length

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pt-4 pb-8 sm:px-6 sm:pt-8">
      <header className="flex h-14 items-center gap-3">
        <h1 className="sr-only">Üben</h1>
        <Progress
          value={answered}
          max={cards.length}
          label="Fortschritt"
          valueText={`Karte ${index + 1} von ${cards.length}`}
          className="flex-1"
        />
        <span className="text-sm text-fg-2 tabular-nums">
          {index + 1} / {cards.length}
        </span>
        <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/words" />}>
          Wörter
        </Button>
      </header>

      <div className="flex flex-1 flex-col gap-6 pt-4">
        <FlashCard
          card={currentCard}
          revealed={phase === 'revealed'}
          isCorrect={isCorrect}
          shake={shake}
        />

        {phase === 'question' && (
          <div className="flex flex-col gap-3">
            {hintVisible && (
              <p className="self-center rounded-field bg-surface-2 px-4 py-2 text-lg font-semibold">
                {currentCard.word}
              </p>
            )}
            <VoiceInput value={input} onChange={setInput} onSubmit={checkAnswer} />
            <Button size="lg" className="w-full" onClick={() => checkAnswer(input)} disabled={!input.trim()}>
              Antwort prüfen
            </Button>
            <div className="flex justify-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setHintVisible((v) => !v)}>
                {hintVisible ? 'Hide word' : 'Show word'}
              </Button>
              <Button variant="ghost" size="sm" onClick={next}>
                Überspringen
              </Button>
            </div>
          </div>
        )}

        {phase === 'revealed' && (
          <div className="flex flex-col gap-2">
            <Button
              size="lg"
              className="w-full"
              onClick={next}
              icon={isLast ? undefined : <Icon icon={ArrowRight} size={20} />}
            >
              {isLast ? 'Ergebnis ansehen' : 'Weiter'}
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="w-full"
              onClick={retry}
              icon={<Icon icon={Renew} size={20} />}
            >
              Nochmal versuchen
            </Button>
          </div>
        )}
      </div>
    </main>
  )
}
