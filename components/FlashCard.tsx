'use client'

import { WordCard } from '@/lib/types'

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
      <span
        key={i}
        style={{
          backgroundColor: '#fde68a',
          color: '#78350f',
          borderRadius: '4px',
          padding: '0 3px',
          fontWeight: 600,
        }}
      >
        {part}
      </span>
    ) : (
      part
    )
  )
}

export default function FlashCard({ card, revealed, isCorrect, shake }: FlashCardProps) {
  const baseClass =
    'rounded-2xl p-8 shadow-md min-h-52 flex flex-col justify-center items-center text-center transition-colors duration-300 w-full'

  const colorClass = !revealed
    ? 'bg-white border border-gray-200'
    : isCorrect
    ? 'bg-green-50 border-2 border-green-400'
    : 'bg-red-50 border-2 border-red-400'

  return (
    <div className={`${baseClass} ${colorClass} ${shake ? 'animate-shake' : ''}`}>
      {!revealed ? (
        <p className="text-2xl font-semibold text-gray-800 leading-relaxed">
          {highlight(card.gapSentence, card.highlights ?? [])}
        </p>
      ) : (
        <div className="space-y-3">
          <p className={`text-base font-bold ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
            {isCorrect ? '✓ Richtig!' : `✗ Die Antwort war: „${card.word}"`}
          </p>
          <p className="text-2xl font-semibold text-gray-800 leading-relaxed">
            {highlight(card.germanSentence, [card.word, ...(card.highlights ?? [])])}
          </p>
          <p className="text-lg text-gray-500 italic">{card.englishTranslation}</p>
        </div>
      )}
    </div>
  )
}
