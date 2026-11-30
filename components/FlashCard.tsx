'use client'

import { WordCard } from '@/lib/types'

interface FlashCardProps {
  card: WordCard
  revealed: boolean
  isCorrect: boolean | null
  shake: boolean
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
          {card.gapSentence}
        </p>
      ) : (
        <div className="space-y-3">
          <p className={`text-base font-bold ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
            {isCorrect ? '✓ Richtig!' : `✗ Die Antwort war: „${card.word}"`}
          </p>
          <p className="text-2xl font-semibold text-gray-800 leading-relaxed">
            {card.germanSentence}
          </p>
          <p className="text-lg text-gray-500 italic">{card.englishTranslation}</p>
        </div>
      )}
    </div>
  )
}
