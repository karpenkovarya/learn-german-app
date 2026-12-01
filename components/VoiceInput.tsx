'use client'

import { useState, useEffect, useRef } from 'react'
import { Field, FieldLabel, FieldDescription } from '@/components/lime/ui/field'
import { Input } from '@/components/lime/ui/input'
import { Button } from '@/components/lime/ui/button'
import { Icon, Microphone } from '@/components/lime/icon'

interface VoiceInputProps {
  value: string
  onChange: (v: string) => void
  onSubmit: (v: string) => void
  disabled?: boolean
}

export default function VoiceInput({ value, onChange, onSubmit, disabled }: VoiceInputProps) {
  const [listening, setListening] = useState(false)
  const [voiceSupported, setVoiceSupported] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null)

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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
    <Field disabled={disabled} className="w-full">
      <FieldLabel>Fehlendes Wort</FieldLabel>
      <div className="flex items-center gap-2">
        <Input
          size="lg"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Wort eingeben"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          lang="de"
          className="flex-1"
        />
        {voiceSupported && (
          <Button
            variant="secondary"
            size="icon-lg"
            onClick={startListening}
            pending={listening}
            aria-label={listening ? 'Hört zu' : 'Antwort sprechen'}
          >
            <Icon icon={Microphone} size={20} />
          </Button>
        )}
      </div>
      {listening && <FieldDescription>Hört zu, sprich jetzt</FieldDescription>}
    </Field>
  )
}
