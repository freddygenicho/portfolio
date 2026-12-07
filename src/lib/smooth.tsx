import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

export type ScrollOptions = { offset?: number; duration?: number; linear?: boolean; immediate?: boolean; onComplete?: () => void }
type ScrollTo = (target: string | number, opts?: ScrollOptions) => void
const ScrollCtx = createContext<ScrollTo>(() => {})
export const useScrollTo = () => useContext(ScrollCtx)

/** Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  const scrollTo: ScrollTo = (target, opts = {}) => {
    const lenis = lenisRef.current
    const offset = opts.offset ?? -72
    if (lenis) {
      lenis.scrollTo(target, {
        offset,
        duration: opts.duration,
        immediate: opts.immediate,
        easing: opts.linear ? (t: number) => t : undefined,
        onComplete: opts.onComplete,
      })
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target + offset })
      opts.onComplete?.()
    } else {
      document.querySelector(target)?.scrollIntoView()
      opts.onComplete?.()
    }
  }

  return <ScrollCtx.Provider value={scrollTo}>{children}</ScrollCtx.Provider>
}
