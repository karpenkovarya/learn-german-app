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
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/lime/ui/card'
import { Icon, ArrowLeft, ArrowRight, Book, Renew } from '@/components/lime/icon'

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

type Phase = 'question' | 'revealed' | 'done'

const ALL_DECKS = '__all__'

// Deck names in the order they first appear in words.md, with their card counts.
function deckList(cards: WordCard[]): { name: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const c of cards) counts.set(c.deck, (counts.get(c.deck) ?? 0) + 1)
  return [...counts].map(([name, count]) => ({ name, count }))
}

export default function PracticePage() {
  const [allCards, setAllCards] = useState<WordCard[]>([])
  const [deck, setDeck] = useState<string | null>(null)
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

  useEffect(() => {
    fetch('/api/cards')
      .then((r) => r.json())
      .then(setAllCards)
      .finally(() => setLoading(false))
  }, [])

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

  // Start (or restart) a session with the cards of one deck, shuffled.
  function startDeck(name: string) {
    setDeck(name)
    setCards(shuffle(name === ALL_DECKS ? allCards : allCards.filter((c) => c.deck === name)))
    setIndex(0)
    setPhase('question')
    setIsCorrect(null)
    setInput('')
    setCorrect(0)
    setHintVisible(false)
    setRetried(false)
  }

  function chooseDeck() {
    setDeck(null)
  }

  if (loading) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 pt-4 pb-8 sm:px-6 sm:pt-8" aria-busy="true">
        <Skeleton className="h-2" />
        <Skeleton shape="block" className="h-56" />
        <Skeleton className="h-(--control-lg) rounded-field" />
      </main>
    )
  }

  if (allCards.length === 0) {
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

  if (deck === null || cards.length === 0) {
    const decks = deckList(allCards)
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pt-4 pb-8 sm:px-6 sm:pt-8">
        <header className="flex h-14 items-center justify-between gap-3">
          <h1 className="text-xl leading-tight font-semibold tracking-tight sm:text-2xl">Deck wählen</h1>
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/words" />}>
            Wörter
          </Button>
        </header>
        <ul className="flex flex-col gap-3 pt-4">
          {decks.map((d) => (
            <li key={d.name}>
              <Card interactive onClick={() => startDeck(d.name)}>
                <CardHeader>
                  <CardTitle>{d.name}</CardTitle>
                  <CardDescription>
                    {d.count} {d.count === 1 ? 'Wort' : 'Wörter'}
                  </CardDescription>
                </CardHeader>
              </Card>
            </li>
          ))}
          {decks.length > 1 && (
            <li>
              <Card variant="outline" interactive onClick={() => startDeck(ALL_DECKS)}>
                <CardHeader>
                  <CardTitle>Alle Wörter</CardTitle>
                  <CardDescription>{allCards.length} Wörter</CardDescription>
                </CardHeader>
              </Card>
            </li>
          )}
        </ul>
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
          <Button size="lg" onClick={() => startDeck(deck)} icon={<Icon icon={Renew} size={20} />}>
            Nochmal üben
          </Button>
          <Button size="lg" variant="outline" onClick={chooseDeck}>
            Anderes Deck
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
        <h1 className="sr-only">Üben: {deck === ALL_DECKS ? 'Alle Wörter' : deck}</h1>
        <Button variant="ghost" size="icon-sm" onClick={chooseDeck} aria-label="Deck wählen">
          <Icon icon={ArrowLeft} size={20} />
        </Button>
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
