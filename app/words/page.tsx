'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { WordCard } from '@/lib/types'
import { renderPattern } from '@/components/highlight'
import { Button } from '@/components/lime/ui/button'
import { Skeleton } from '@/components/lime/ui/skeleton'
import { Empty, EmptyIcon, EmptyTitle, EmptyDescription } from '@/components/lime/ui/empty'
import { Icon, ArrowRight, Book } from '@/components/lime/icon'

// Cards grouped by deck, decks in the order they appear in words.md.
function groupByDeck(cards: WordCard[]): [string, WordCard[]][] {
  const groups = new Map<string, WordCard[]>()
  for (const c of cards) groups.set(c.deck, [...(groups.get(c.deck) ?? []), c])
  return [...groups]
}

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
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-4 pb-8 sm:px-6">
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-2 border-b border-line bg-page sm:mt-4">
        <h1 className="text-xl leading-tight font-semibold tracking-tight sm:text-2xl">Meine Wörter</h1>
        {cards.length > 0 && (
          <Button
            size="sm"
            nativeButton={false}
            render={<Link href="/" />}
            icon={<Icon icon={ArrowRight} size={16} />}
          >
            Üben
          </Button>
        )}
      </header>

      <p className="pt-4 pb-2 text-sm text-fg-2">
        Add words by editing <code className="rounded-sm bg-surface-2 px-1">words.md</code> and pushing to git.
      </p>

      {loading ? (
        <ul className="flex flex-col divide-y divide-line" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="flex flex-col gap-2 py-4">
              <Skeleton className="w-1/3" />
              <Skeleton className="w-full" />
              <Skeleton className="w-2/3" />
            </li>
          ))}
        </ul>
      ) : cards.length === 0 ? (
        <Empty className="flex-1 justify-center">
          <EmptyIcon>
            <Icon icon={Book} size={24} />
          </EmptyIcon>
          <EmptyTitle>No cards yet</EmptyTitle>
          <EmptyDescription>Add a word to words.md and redeploy to see it here.</EmptyDescription>
        </Empty>
      ) : (
        <div className="flex flex-col gap-6">
          {groupByDeck(cards).map(([deck, deckCards]) => (
            <section key={deck} className="flex flex-col">
              <h2 className="pt-4 text-lg leading-tight font-semibold">
                {deck} <span className="text-sm font-normal text-fg-2">· {deckCards.length}</span>
              </h2>
              <ul className="flex flex-col divide-y divide-line">
                {deckCards.map((card) => (
                  <li key={card.id} className="flex flex-col gap-1 py-4">
                    <p className="text-base font-semibold">{card.word}</p>
                    <p className="text-sm">{card.germanSentence}</p>
                    <p className="text-sm text-fg-2">{card.englishTranslation}</p>
                    {card.highlights.length > 0 && (
                      <ul className="mt-1 flex flex-col gap-0.5 text-sm text-fg-2">
                        {card.highlights.map((p, i) => (
                          <li key={i}>{renderPattern(p)}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </main>
  )
}
