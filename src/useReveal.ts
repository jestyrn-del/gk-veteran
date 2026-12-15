import { useLayoutEffect, useRef } from 'react'

export function useReveal<T extends HTMLElement>(selector: string) {
  const root = useRef<T>(null)

  useLayoutEffect(() => {
    const container = root.current
    if (!container || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.replace('reveal-pending', 'reveal-active')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px 40px' },
    )

    const elements = container.querySelectorAll(selector)
    for (const element of elements) {
      element.classList.add('reveal-pending')
      observer.observe(element)
    }
    return () => {
      observer.disconnect()
      for (const element of elements)
        element.classList.remove('reveal-pending', 'reveal-active')
    }
  }, [selector])

  return root
}
