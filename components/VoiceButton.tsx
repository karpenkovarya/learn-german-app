'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/lime/ui/button'
import { Icon, Microphone } from '@/components/lime/icon'

interface VoiceButtonProps {
  onResult: (transcript: string) => void
  /** Called with a message when listening fails, and with null when a new attempt starts. */
  onError: (message: string | null) => void
  disabled?: boolean
}

// What each SpeechRecognition error code means for the person tapping the button.
const ERRORS: Record<string, string> = {
  'not-allowed':
    'The microphone is blocked. Allow it for this site in the browser, and on iPad check that Dictation is on (Settings > General > Keyboard).',
  'service-not-allowed':
    'Speech recognition is not available in this browser. On iPad, turn on Dictation (Settings > General > Keyboard) or try Safari.',
  'no-speech': "Didn't hear anything. Tap the microphone and try again.",
  'audio-capture': 'No microphone was found.',
  network: 'Speech recognition needs an internet connection.',
  'language-not-supported': 'German speech recognition is not available on this device.',
}

// How long a pause after speech ends the answer, and the longest one attempt may listen. Apple's WebKit, which every
// iPad and iPhone browser uses, often never ends recognition on its own, so the app decides when you are done.
const SILENCE_MS = 1200
const MAX_LISTEN_MS = 10000
// A second tap this soon after starting is the same tap arriving twice (touch and click on iPad), not a stop.
const DOUBLE_TAP_MS = 600
// How often a recognition that ends before any speech is restarted within one attempt.
const MAX_RESTARTS = 3

// A microphone button that listens for one German phrase. Tap again to stop and use what was heard.
// Renders nothing where speech recognition is missing.
export default function VoiceButton({ onResult, onError, disabled }: VoiceButtonProps) {
  const [listening, setListening] = useState(false)
  const [voiceSupported, setVoiceSupported] = useState(false)
  // The running attempt's "stop now" function. Holding it also keeps the recognition object referenced: WebKit stops
  // delivering events if it is garbage-collected mid-session.
  const stopRef = useRef<{ stop: (silent?: boolean) => void; startedAt: number } | null>(null)

  useEffect(() => {
    const supported =
      typeof window !== 'undefined' &&
      ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
    setVoiceSupported(supported)
    // Leaving the card ends listening without reporting anything.
    return () => stopRef.current?.stop(true)
  }, [])

  function toggleListening() {
    if (disabled) return
    if (stopRef.current) {
      if (Date.now() - stopRef.current.startedAt > DOUBLE_TAP_MS) stopRef.current.stop()
      return
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) return

    const recognition = new SR()
    recognition.lang = 'de-DE'
    // Partial results let us see speech arrive, so a pause can end the attempt even if WebKit never does.
    // Continuous mode stops WebKit from ending the moment it starts; the pause timer decides when you are done.
    recognition.interimResults = true
    recognition.continuous = true
    recognition.maxAlternatives = 1

    let heard = ''
    let done = false
    let restarts = 0
    let silenceTimer: ReturnType<typeof setTimeout> | undefined
    const maxTimer = setTimeout(() => finish('timeout'), MAX_LISTEN_MS)

    // Ends the attempt once: hands over what was heard, or says why nothing was. A reason without a space is a short
    // code for how a silent attempt ended, shown in brackets so a report from a device says which path it took.
    function finish(error?: string, silent = false) {
      if (done) return
      done = true
      clearTimeout(silenceTimer)
      clearTimeout(maxTimer)
      stopRef.current = null
      setListening(false)
      try {
        recognition.abort()
      } catch {}
      if (silent) return
      if (heard) onResult(heard)
      else if (error?.includes(' ')) onError(error)
      else onError(`Didn't catch that. Tap the microphone and try again.${error ? ` (${error})` : ''}`)
    }

    recognition.onstart = () => setListening(true)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const results = Array.from(event.results as ArrayLike<any>) // eslint-disable-line @typescript-eslint/no-explicit-any
      heard = results.map((r) => r[0]?.transcript ?? '').join(' ').replace(/\s+/g, ' ').trim()
      // WebKit can send an empty result as it starts; only real words count.
      if (!heard) return
      if (results.at(-1)?.isFinal) return finish()
      clearTimeout(silenceTimer)
      silenceTimer = setTimeout(() => finish(), SILENCE_MS)
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      // "aborted" is our own abort in finish(), not a failure.
      if (event.error === 'aborted') return
      finish(ERRORS[event.error] ?? `Speech recognition failed (${event.error}). Try again or type the answer.`)
    }
    // WebKit may end right after starting, before you said anything. Start again rather than give up.
    recognition.onend = () => {
      if (done) return
      if (heard) return finish()
      if (restarts >= MAX_RESTARTS) return finish('ended')
      restarts++
      try {
        recognition.start()
      } catch {
        finish('ended')
      }
    }

    stopRef.current = { stop: (silent) => finish(silent ? undefined : 'stopped', silent), startedAt: Date.now() }
    onError(null)
    try {
      recognition.start()
      setListening(true)
    } catch {
      finish('Could not start the microphone. Try again or type the answer.')
    }
  }

  if (!voiceSupported) return null

  return (
    <Button
      variant={listening ? 'solid' : 'secondary'}
      size="icon-lg"
      onClick={toggleListening}
      disabled={disabled}
      aria-pressed={listening}
      aria-label={listening ? 'Zuhören beenden' : 'Antwort sprechen'}
    >
      <Icon icon={Microphone} size={20} />
    </Button>
  )
}
