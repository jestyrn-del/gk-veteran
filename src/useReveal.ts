import { useLayoutEffect, useRef } from 'react'

export function useReveal<T extends HTMLElement>(selector: string) {
  const root = useRef<T>(null)

  useLayoutEffect(() => {
    const container = root.current
    if (!container || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.classList.replace('reveal-pending', 'reveal-active')
        observer.unobserve(target)
      }
    })

    const elements = container.querySelectorAll(selector)
    for (const element of elements) {
      element.classList.add('reveal-pending')
      observer.observe(element)
    }

    return () => {
      observer.disconnect()
      for (const element of elements) {
        element.classList.remove('reveal-pending', 'reveal-active')
      }
    }
  }, [selector])

  return root
}
