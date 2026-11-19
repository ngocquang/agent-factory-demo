import { useRef } from 'react'

export function useShake<Target extends HTMLElement>() {
  const ref = useRef<Target>(null)

  function shake() {
    const element = ref.current
    if (element === null) return
    element.classList.remove('is-shaking')
    element.getBoundingClientRect()
    element.classList.add('is-shaking')
  }

  return { ref, shake }
}
