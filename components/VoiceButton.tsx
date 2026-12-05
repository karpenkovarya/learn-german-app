'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/lime/ui/button'
import { Icon, Microphone } from '@/components/lime/icon'

interface VoiceButtonProps {
  onResult: (transcript: string) => void
  disabled?: boolean
}

// A microphone button that listens for one German phrase. Renders nothing where speech recognition is missing.
export default function VoiceButton({ onResult, disabled }: VoiceButtonProps) {
  const [listening, setListening] = useState(false)
  const [voiceSupported, setVoiceSupported] = useState(false)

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
    recognition.lang = 'de-DE'
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onstart = () => setListening(true)
    recognition.onend = () => setListening(false)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      onResult(event.results[0][0].transcript.trim())
    }
    recognition.onerror = () => setListening(false)

    recognition.start()
  }

  if (!voiceSupported) return null

  return (
    <Button
      variant="secondary"
      size="icon-lg"
      onClick={startListening}
      pending={listening}
      disabled={disabled}
      aria-label={listening ? 'Hört zu' : 'Antwort sprechen'}
    >
      <Icon icon={Microphone} size={20} />
    </Button>
  )
}
