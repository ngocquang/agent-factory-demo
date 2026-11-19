import { useEffect, useRef } from 'react'
import { openAudio, playCue } from './sound.ts'
import type { Cue } from './sound.ts'

export function useSound(soundOn: boolean): (cue: Cue) => void {
  const audioRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    if (!soundOn) return
    function unlock() {
      audioRef.current ??= openAudio()
      if (audioRef.current?.state === 'suspended') void audioRef.current.resume().catch(() => undefined)
    }
    window.addEventListener('pointerdown', unlock, { capture: true })
    window.addEventListener('pointerup', unlock, { capture: true })
    window.addEventListener('keydown', unlock, { capture: true })
    return () => {
      window.removeEventListener('pointerdown', unlock, { capture: true })
      window.removeEventListener('pointerup', unlock, { capture: true })
      window.removeEventListener('keydown', unlock, { capture: true })
    }
  }, [soundOn])

  return (cue) => {
    const audio = audioRef.current
    if (!soundOn || audio === null || audio.state === 'closed') return
    playCue(audio, cue)
  }
}
