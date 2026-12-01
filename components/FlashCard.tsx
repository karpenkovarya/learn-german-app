'use client'

import { WordCard } from '@/lib/types'
import { Card } from '@/components/lime/ui/card'
import { Icon, CheckmarkFilled, ErrorFilled } from '@/components/lime/icon'
import { cn } from '@/lib/lime/utils'

interface FlashCardProps {
  card: WordCard
  revealed: boolean
  isCorrect: boolean | null
  shake: boolean
}

function highlight(text: string, phrases: string[]): React.ReactNode {
  if (!phrases.length) return text
  const escaped = phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi')
  const parts = text.split(regex)
  return parts.map((part, i) =>
    phrases.some((p) => p.toLowerCase() === part.toLowerCase()) ? (
      <mark key={i} className="rounded-sm bg-accent-wash px-0.5 font-semibold text-fg">
        {part}
      </mark>
    ) : (
      part
    )
  )
}

export default function FlashCard({ card, revealed, isCorrect, shake }: FlashCardProps) {
  const tone = !revealed ? 'bg-surface' : isCorrect ? 'bg-success-tint' : 'bg-danger-tint'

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
        <p className="text-2xl leading-snug font-medium">
          {highlight(card.gapSentence, card.highlights ?? [])}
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
            {isCorrect ? 'Richtig' : `Die Antwort war „${card.word}“`}
          </p>
          <p className="text-2xl leading-snug font-medium">
            {highlight(card.germanSentence, [card.word, ...(card.highlights ?? [])])}
          </p>
          <p className="text-base text-fg-2">{card.englishTranslation}</p>
        </>
      )}
    </Card>
  )
}
