import type { ReactNode } from 'react'

const MARK_STYLE = {
  backgroundColor: '#fde68a',
  color: '#78350f',
  borderRadius: '4px',
  padding: '0 3px',
  fontWeight: 600,
}

const BOLD = /\*\*(.+?)\*\*/g

function Mark({ children }: { children: ReactNode }) {
  return <span style={MARK_STYLE}>{children}</span>
}

/** The **bold** parts of grammar patterns, e.g. "sich **zu** + Dat. verpflichten" → ["zu"]. */
export function patternKeywords(patterns: string[]): string[] {
  return patterns.flatMap((p) => [...p.matchAll(BOLD)].map((m) => m[1].trim()))
}

/** Renders a grammar pattern, marking its **bold** parts. */
export function renderPattern(pattern: string): ReactNode {
  return pattern.split(BOLD).map((part, i) => (i % 2 ? <Mark key={i}>{part}</Mark> : part))
}

/** Marks whole-word occurrences of the given phrases in a sentence. */
export function highlight(text: string, phrases: string[]): ReactNode {
  const list = [...new Set(phrases.map((p) => p.trim()).filter(Boolean))]
  if (!list.length) return text
  const escaped = list
    .sort((a, b) => b.length - a.length)
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const regex = new RegExp(`(?<!\\p{L})(${escaped.join('|')})(?!\\p{L})`, 'giu')
  return text.split(regex).map((part, i) => (i % 2 ? <Mark key={i}>{part}</Mark> : part))
}
