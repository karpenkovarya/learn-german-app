import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic()

export async function POST(request: NextRequest) {
  const body = await request.json()
  const word: string = body?.word?.trim()

  if (!word) {
    return NextResponse.json({ error: 'Word is required' }, { status: 400 })
  }

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 256,
    messages: [
      {
        role: 'user',
        content: `You are helping someone learn German vocabulary. Given a German word, create a flashcard.

Word: "${word}"

Write a short, natural German sentence (A2–B1 level, max 12 words) that uses this word.
Use the word in its base/dictionary form when possible (infinitive for verbs, nominative singular for nouns, uninflected for adjectives/adverbs).

Respond with valid JSON only — no markdown, no extra text:
{
  "germanSentence": "...",
  "englishTranslation": "...",
  "gapSentence": "... ___ ..."
}`,
      },
    ],
  })

  const content = message.content[0]
  if (content.type !== 'text') {
    return NextResponse.json({ error: 'Unexpected response from Claude' }, { status: 500 })
  }

  try {
    const result = JSON.parse(content.text.trim())
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({ error: 'Failed to parse Claude response' }, { status: 500 })
  }
}
