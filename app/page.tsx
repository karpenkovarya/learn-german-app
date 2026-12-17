'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { WordCard } from '@/lib/types'
import { isCorrectAnswer } from '@/lib/answer'
import { DeckScore, daysSincePractice, getDeckScores, saveDeckScore, updateDeckMissed } from '@/lib/scores'
import FlashCard, { gapCount } from '@/components/FlashCard'
import VoiceButton from '@/components/VoiceButton'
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

// The result of the last finished full round of a deck, shown on its card in the deck list.
function LastScore({ score }: { score?: DeckScore }) {
  if (!score) return null
  const pct = Math.round((score.correct / score.total) * 100)
  return (
    <div className="flex shrink-0 flex-col items-end gap-1 text-end">
      <span className="text-lg leading-tight font-semibold tabular-nums">{pct}%</span>
      <span className="text-sm text-fg-2 tabular-nums">
        <span className="sr-only">Letztes Ergebnis: </span>
        {score.correct}/{score.total}
      </span>
    </div>
  )
}

// How long ago a deck was last practised: green up to 7 days, orange up to 15, red after that.
function LastPracticed({ score }: { score?: DeckScore }) {
  const days = daysSincePractice(score)
  if (days === undefined) return null
  const color = days <= 7 ? 'text-success-text' : days <= 15 ? 'text-warn-text' : 'text-danger-text'
  const label = days === 0 ? 'heute' : days === 1 ? 'vor 1 Tag' : `vor ${days} Tagen`
  return (
    <>
      {' · '}
      <span className={`font-medium tabular-nums ${color}`}>
        <span className="sr-only">Zuletzt geübt: </span>
        {label}
      </span>
    </>
  )
}

// A deck in the deck list. With cards still to practise from its last round, it offers the whole
// deck or only those; otherwise the whole card starts the deck.
function DeckCard({
  variant,
  title,
  count,
  score,
  missedCount,
  onStart,
  onStartMissed,
}: {
  variant?: 'outline'
  title: string
  count: number
  score?: DeckScore
  missedCount: number
  onStart: () => void
  onStartMissed: () => void
}) {
  const header = (
    <div className="flex items-center justify-between gap-4">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          {count} {count === 1 ? 'Wort' : 'Wörter'}
          <LastPracticed score={score} />
        </CardDescription>
      </CardHeader>
      <LastScore score={score} />
    </div>
  )
  if (missedCount === 0) {
    return (
      <Card variant={variant} interactive onClick={onStart}>
        {header}
      </Card>
    )
  }
  return (
    <Card variant={variant}>
      {header}
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" className="flex-1" onClick={onStart}>
          Alle Wörter
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="flex-1"
          onClick={onStartMissed}
          icon={<Icon icon={Renew} size={16} />}
        >
          Nur Fehler ({missedCount})
        </Button>
      </div>
    </Card>
  )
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
  const [answers, setAnswers] = useState<string[]>([])
  const [correct, setCorrect] = useState(0)
  const [hintVisible, setHintVisible] = useState(false)
  const [retried, setRetried] = useState(false)
  // Cards in this round that were answered wrong, skipped, or needed the hint.
  const [missed, setMissed] = useState<Set<string>>(new Set())
  // Whether this round is the whole deck (not a repeat of missed cards); only those rounds are scored.
  const [fullRound, setFullRound] = useState(false)
  const [scores, setScores] = useState<Record<string, DeckScore>>({})

  useEffect(() => {
    setScores(getDeckScores())
    fetch('/api/cards')
      .then((r) => r.json())
      .then(setAllCards)
      .finally(() => setLoading(false))
  }, [])

  const currentCard = cards[index]

  const markMissed = useCallback((id: string) => {
    setMissed((prev) => (prev.has(id) ? prev : new Set(prev).add(id)))
  }, [])

  const checkAnswer = useCallback(
    (answer: string) => {
      if (phase !== 'question' || !currentCard) return
      const ok = isCorrectAnswer(answer, currentCard)
      setIsCorrect(ok)
      setPhase('revealed')
      // Only the first attempt at a card counts toward the score.
      if (ok && !retried) setCorrect((n) => n + 1)
      if (!ok) {
        markMissed(currentCard.id)
        setShake(true)
        setTimeout(() => setShake(false), 600)
      }
    },
    [phase, currentCard, retried, markMissed]
  )

  // Spoken answers fill the fields word by word; the last field takes whatever is left.
  function voiceAnswer(transcript: string) {
    const words = transcript.split(/\s+/).filter(Boolean)
    const n = gapCount(currentCard)
    setAnswers([...words.slice(0, n - 1), words.slice(n - 1).join(' ')])
    checkAnswer(transcript)
  }

  // missedNow is passed by skip, whose own update to missed has not landed yet.
  function next(missedNow: Set<string> = missed) {
    if (index + 1 >= cards.length) {
      if (deck !== null) {
        const played = cards.map((c) => c.id)
        setScores(
          fullRound
            ? saveDeckScore(deck, correct, cards.length, played.filter((id) => missedNow.has(id)))
            : updateDeckMissed(deck, played, missedNow)
        )
      }
      setPhase('done')
    } else {
      setIndex((i) => i + 1)
      setPhase('question')
      setIsCorrect(null)
      setAnswers([])
      setHintVisible(false)
      setRetried(false)
    }
  }

  // Show the same card again, unanswered.
  function retry() {
    setPhase('question')
    setIsCorrect(null)
    setAnswers([])
    setHintVisible(false)
    setRetried(true)
  }

  function skip() {
    markMissed(currentCard.id)
    next(new Set(missed).add(currentCard.id))
  }

  function toggleHint() {
    if (!hintVisible) markMissed(currentCard.id)
    setHintVisible((v) => !v)
  }

  // Start a round with the given cards, shuffled.
  function startRound(roundCards: WordCard[], full: boolean) {
    setFullRound(full)
    setCards(shuffle(roundCards))
    setMissed(new Set())
    setIndex(0)
    setPhase('question')
    setIsCorrect(null)
    setAnswers([])
    setCorrect(0)
    setHintVisible(false)
    setRetried(false)
  }

  function deckCards(name: string): WordCard[] {
    return name === ALL_DECKS ? allCards : allCards.filter((c) => c.deck === name)
  }

  // The cards of a deck missed in its last full round and not answered right since.
  function deckMissed(name: string): WordCard[] {
    const ids = new Set(scores[name]?.missed)
    return deckCards(name).filter((c) => ids.has(c.id))
  }

  // Start (or restart) a session with the whole of one deck.
  function startDeck(name: string) {
    setDeck(name)
    startRound(deckCards(name), true)
  }

  // Start a session with only the cards of a deck still to practise.
  function startDeckMissed(name: string) {
    setDeck(name)
    startRound(deckMissed(name), false)
  }

  // Repeat only the cards from the last round that were missed.
  function repeatMissed() {
    startRound(cards.filter((c) => missed.has(c.id)), false)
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
              <DeckCard
                title={d.name}
                count={d.count}
                score={scores[d.name]}
                missedCount={deckMissed(d.name).length}
                onStart={() => startDeck(d.name)}
                onStartMissed={() => startDeckMissed(d.name)}
              />
            </li>
          ))}
          {decks.length > 1 && (
            <li>
              <DeckCard
                variant="outline"
                title="Alle Wörter"
                count={allCards.length}
                score={scores[ALL_DECKS]}
                missedCount={deckMissed(ALL_DECKS).length}
                onStart={() => startDeck(ALL_DECKS)}
                onStartMissed={() => startDeckMissed(ALL_DECKS)}
              />
            </li>
          )}
        </ul>
      </main>
    )
  }

  if (phase === 'done') {
    const total = cards.length
    const pct = Math.round((correct / total) * 100)
    const missedCount = missed.size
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
            {missedCount > 0 && ` · ${missedCount} zum Wiederholen`}
          </p>
        </div>
        <div className="flex w-full flex-col gap-2">
          {missedCount > 0 && (
            <Button size="lg" className="w-full" onClick={repeatMissed} icon={<Icon icon={Renew} size={20} />}>
              Nur Fehler wiederholen ({missedCount})
            </Button>
          )}
          <Button
            size="lg"
            variant={missedCount > 0 ? 'secondary' : 'primary'}
            className="w-full"
            onClick={() => startDeck(deck)}
            icon={missedCount > 0 ? undefined : <Icon icon={Renew} size={20} />}
          >
            Ganzes Deck wiederholen
          </Button>
          <Button size="lg" variant="outline" className="w-full" onClick={chooseDeck}>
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
          key={index}
          card={currentCard}
          revealed={phase === 'revealed'}
          isCorrect={isCorrect}
          shake={shake}
          answers={answers}
          onAnswersChange={setAnswers}
          onSubmit={() => answers.join('').trim() && checkAnswer(answers.join(' '))}
        />

        {phase === 'question' && (
          <div className="flex flex-col gap-3">
            {hintVisible && (
              <p className="self-center rounded-field bg-surface-2 px-4 py-2 text-lg font-semibold">
                {currentCard.word}
              </p>
            )}
            <div className="flex items-center gap-2">
              <Button
                size="lg"
                className="flex-1"
                onClick={() => checkAnswer(answers.join(' '))}
                disabled={!answers.join('').trim()}
              >
                Antwort prüfen
              </Button>
              <VoiceButton onResult={voiceAnswer} />
            </div>
            <div className="flex justify-center gap-2">
              <Button variant="ghost" size="sm" onClick={toggleHint}>
                {hintVisible ? 'Hide word' : 'Show word'}
              </Button>
              <Button variant="ghost" size="sm" onClick={skip}>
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
              onClick={() => next()}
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
