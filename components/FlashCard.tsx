'use client'

import { WordCard } from '@/lib/types'
import { Card } from '@/components/lime/ui/card'
import { Icon, CheckmarkFilled, ErrorFilled } from '@/components/lime/icon'
import { cn } from '@/lib/lime/utils'
import { highlight, patternKeywords, renderPattern } from './highlight'
import { answerOf } from '@/lib/answer'

interface FlashCardProps {
  card: WordCard
  revealed: boolean
  isCorrect: boolean | null
  shake: boolean
}

export default function FlashCard({ card, revealed, isCorrect, shake }: FlashCardProps) {
  const tone = !revealed ? 'bg-surface' : isCorrect ? 'bg-success-tint' : 'bg-danger-tint'

  const patterns = card.highlights ?? []
  const keywords = patternKeywords(patterns)

  // "eingerichtet (einrichten)", or "nehmen … wahr (wahrnehmen)" for two blanks.
  const headword = answerOf(card.word)
  const blank = (card.gaps ?? []).join(' … ')
  const expected =
    !blank || blank.toLowerCase() === headword.toLowerCase() ? `„${headword}“` : `„${blank}“ (${headword})`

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
        <p className="text-2xl leading-snug font-medium">{highlight(card.gapSentence, keywords)}</p>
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
