'use client'

import { WordCard } from '@/lib/types'
import { Card } from '@/components/lime/ui/card'
import { GapInput } from '@/components/lime/ui/gap-input'
import { Icon, CheckmarkFilled, ErrorFilled } from '@/components/lime/icon'
import { cn } from '@/lib/lime/utils'
import { highlight, patternKeywords, renderPattern } from './highlight'
import { answerOf } from '@/lib/answer'

interface FlashCardProps {
  card: WordCard
  revealed: boolean
  isCorrect: boolean | null
  shake: boolean
  answers: string[]
  onAnswersChange: (answers: string[]) => void
  onSubmit: () => void
}

/** The text around the blanks: "a ___ b ___ c" → ["a ", " b ", " c"]. */
export function gapParts(card: WordCard): string[] {
  return card.gapSentence.split('___')
}

/** How many fields the card shows: one per blank, or one after the sentence if nothing is blanked. */
export function gapCount(card: WordCard): number {
  return Math.max(gapParts(card).length - 1, 1)
}

export default function FlashCard({
  card,
  revealed,
  isCorrect,
  shake,
  answers,
  onAnswersChange,
  onSubmit,
}: FlashCardProps) {
  const tone = !revealed ? 'bg-surface' : isCorrect ? 'bg-success-tint' : 'bg-danger-tint'

  const patterns = card.highlights ?? []
  const keywords = patternKeywords(patterns)

  // "eingerichtet (einrichten)", or "nehmen … wahr (wahrnehmen)" for two blanks.
  const headword = answerOf(card.word)
  const blank = (card.gaps ?? []).join(' … ')
  const expected =
    !blank || blank.toLowerCase() === headword.toLowerCase() ? `„${headword}“` : `„${blank}“ (${headword})`

  const parts = gapParts(card)
  const count = gapCount(card)

  // Handwriting takes more room than typed text, so each blank leaves about one and a half
  // characters of width per letter of its answer, and never less than four.
  function gapWidth(i: number): string {
    const answer = card.gaps?.[i] ?? headword
    return `${Math.max(answer.length, 4) * 1.5}ch`
  }

  // iPadOS draws its own text cursor and ignores caret-color, which distracts when writing with
  // Apple Pencil. It shows no cursor in a fully transparent field, so the real input sits invisibly
  // on top and the span underneath draws the gap and what has been written.
  function field(i: number) {
    return (
      <span
        key={`gap-${i}`}
        className="relative mx-0.5 inline-block min-w-(--gap-width) max-w-full rounded-sm border-0 border-b-2 border-line-strong bg-field px-1 text-left align-baseline text-fg has-focus-visible:border-accent-line has-focus-visible:outline-2 has-focus-visible:outline-offset-0"
        style={{ '--gap-width': gapWidth(i) } as React.CSSProperties}
      >
        <span aria-hidden className="whitespace-pre">
          {answers[i] || '\u00a0'}
        </span>
        <GapInput
          value={answers[i] ?? ''}
          onChange={(e) => {
            const next = [...answers]
            next[i] = e.target.value
            onAnswersChange(next)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onSubmit()
          }}
          aria-label={count > 1 ? `Lücke ${i + 1} von ${count}` : 'Fehlendes Wort'}
          autoFocus={i === 0}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          lang="de"
          className="absolute inset-0 m-0 size-full min-w-0 text-left opacity-0 caret-transparent"
        />
      </span>
    )
  }

  return (
    <Card
      className={cn(
        'min-h-56 justify-center gap-5 p-6 text-center transition-[background-color] duration-(--dur-base) ease-out sm:p-8',
        tone,
        shake && 'shake'
      )}
      aria-live="polite"
    >
      {!revealed ? (
        <p className="text-2xl leading-10 font-medium">
          {parts.map((text, i) => (
            <span key={i}>
              {highlight(text, keywords)}
              {i < parts.length - 1 && field(i)}
            </span>
          ))}
          {parts.length === 1 && <> {field(0)}</>}
        </p>
      ) : (
        <>
          <p
            className={cn(
              'inline-flex items-start justify-center gap-2 text-base font-semibold',
              isCorrect ? 'text-success-text' : 'text-danger-text'
            )}
          >
            <Icon icon={isCorrect ? CheckmarkFilled : ErrorFilled} size={20} className="mt-0.5" />
            {isCorrect ? 'Richtig' : `Die Antwort war ${expected}`}
          </p>
          <p className="text-2xl leading-snug font-medium">
            {highlight(card.germanSentence, [...(card.gaps ?? [card.word]), ...keywords])}
          </p>
          <p className="text-base text-fg-2">{card.englishTranslation}</p>
          {patterns.length > 0 && (
            <ul className="flex flex-col gap-1 text-base text-fg-2">
              {patterns.map((p, i) => (
                <li key={i}>{renderPattern(p)}</li>
              ))}
            </ul>
          )}
        </>
      )}
    </Card>
  )
}
