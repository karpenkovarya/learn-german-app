'use client'

import { useState, useEffect, useRef } from 'react'

interface VoiceInputProps {
  value: string
  onChange: (v: string) => void
  onSubmit: (v: string) => void
  disabled?: boolean
}

export default function VoiceInput({ value, onChange, onSubmit, disabled }: VoiceInputProps) {
  const [listening, setListening] = useState(false)
  const [voiceSupported, setVoiceSupported] = useState(false)
  const recognitionRef = useRef<any>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const supported =
      typeof window !== 'undefined' &&
      ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
    setVoiceSupported(supported)
  }, [])

  function startListening() {
    if (disabled || listening) return
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) return

    const recognition = new SR()
    recognitionRef.current = recognition
    recognition.lang = 'de-DE'
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onstart = () => setListening(true)
    recognition.onend = () => setListening(false)
    recognition.onresult = (event: any) => {
      const transcript: string = event.results[0][0].transcript.trim()
      onChange(transcript)
      onSubmit(transcript)
    }
    recognition.onerror = () => setListening(false)

    recognition.start()
  }

  function handleKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') onSubmit(value)
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      {voiceSupported && (
        <button
          onClick={startListening}
          disabled={disabled || listening}
          aria-label={listening ? 'Listening…' : 'Speak answer'}
          className={`w-16 h-16 rounded-full text-white text-2xl flex items-center justify-center transition-all shadow-md
            ${listening
              ? 'bg-red-500 animate-pulse cursor-not-allowed'
              : 'bg-blue-600 active:scale-95 hover:bg-blue-700'
            }
            ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
        >
          🎤
        </button>
      )}

      <div className="flex gap-2 w-full max-w-sm">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKey}
          disabled={disabled}
          placeholder="Wort eingeben…"
          autoComplete="off"
          autoCapitalize="none"
          className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-40"
        />
        <button
          onClick={() => onSubmit(value)}
          disabled={disabled || !value.trim()}
          className="px-5 py-3 bg-blue-600 text-white rounded-xl text-lg font-medium active:scale-95 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          ✓
        </button>
      </div>
    </div>
  )
}
