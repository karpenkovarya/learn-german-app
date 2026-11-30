import { NextResponse } from 'next/server'
import { parseWords } from '@/lib/parseWords'

export async function GET() {
  const cards = parseWords()
  return NextResponse.json(cards)
}
