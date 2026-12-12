export type Cue = 'tick' | 'stamp'

const QUIET = 0.0001

export function openAudio(): AudioContext | null {
  if (!('AudioContext' in window)) return null
  try {
    return new AudioContext()
  } catch {
    return null
  }
}

function noise(context: AudioContext, seconds: number): AudioBufferSourceNode {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * seconds), context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let index = 0; index < samples.length; index++) {
    samples[index] = (Math.random() * 2 - 1) * (1 - index / samples.length)
  }
  const source = context.createBufferSource()
  source.buffer = buffer
  return source
}

function envelope(context: AudioContext, at: number, peak: number, attack: number, release: number): GainNode {
  const gain = context.createGain()
  gain.gain.setValueAtTime(QUIET, at)
  gain.gain.exponentialRampToValueAtTime(peak, at + attack)
  gain.gain.exponentialRampToValueAtTime(QUIET, at + attack + release)
  gain.connect(context.destination)
  return gain
}

function playTick(context: AudioContext, at: number) {
  const scratch = noise(context, 0.04)
  const band = context.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = 3400
  band.Q.value = 1.2
  scratch.connect(band).connect(envelope(context, at, 0.07, 0.002, 0.03))
  scratch.start(at)
  scratch.stop(at + 0.04)

  const nib = context.createOscillator()
  nib.type = 'sine'
  nib.frequency.setValueAtTime(2100, at)
  nib.frequency.exponentialRampToValueAtTime(1300, at + 0.02)
  nib.connect(envelope(context, at, 0.025, 0.001, 0.02))
  nib.start(at)
  nib.stop(at + 0.03)
}

function playStamp(context: AudioContext, at: number) {
  const body = context.createOscillator()
  body.type = 'sine'
  body.frequency.setValueAtTime(150, at)
  body.frequency.exponentialRampToValueAtTime(58, at + 0.16)
  body.connect(envelope(context, at, 0.2, 0.004, 0.22))
  body.start(at)
  body.stop(at + 0.24)

  const press = noise(context, 0.09)
  const muffle = context.createBiquadFilter()
  muffle.type = 'lowpass'
  muffle.frequency.value = 900
  press.connect(muffle).connect(envelope(context, at, 0.06, 0.003, 0.08))
  press.start(at)
  press.stop(at + 0.09)
}

export function playCue(context: AudioContext, cue: Cue) {
  const at = context.currentTime + 0.005
  switch (cue) {
    case 'tick':
      return playTick(context, at)
    case 'stamp':
      return playStamp(context, at)
    default: {
      const exhaustive: never = cue
      return exhaustive
    }
  }
}
