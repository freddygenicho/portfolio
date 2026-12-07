import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { ArrowDown, Mail, MapPin } from 'lucide-react'
import { prefersReducedMotion, useScrollTo } from '../lib/smooth'
import { contact } from '../data'

gsap.registerPlugin(SplitText)

export function Hero() {
  const root = useRef<HTMLDivElement>(null)
  const scrollTo = useScrollTo()

  // The name assembles on load; the story below carries the rest.
  useLayoutEffect(() => {
    if (prefersReducedMotion()) {
      return
    }
    const ctx = gsap.context(() => {
      const split = SplitText.create('.hero-name', { type: 'chars', mask: 'chars' })
      const tl = gsap.timeline()
      tl.from(split.chars, { yPercent: 110, duration: 0.9, ease: 'expo.out', stagger: 0.025 })
        .from('.hero-fade', { opacity: 0, y: 14, duration: 0.6, ease: 'power2.out', stagger: 0.08 }, '-=0.45')
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={root} id="top" className="mx-auto w-[min(1180px,100%-2.5rem)] pt-10 pb-16 sm:pt-16">
      <h1 className="hero-name text-[clamp(3.2rem,11vw,8.5rem)] leading-[0.92] font-extrabold tracking-[-0.045em]">
        Fredrick
        <br />
        Ochieng
      </h1>
      <div className="mt-7 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <p className="hero-fade max-w-[40ch] text-xl leading-relaxed text-ink/90 sm:text-2xl">
          Senior backend and integration engineer. I build the Java services that carry payments between telecom, billing and banking systems, and keep them up.
        </p>
        <div className="hero-fade flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href={`mailto:${contact.email}`}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3.5 sm:py-3 font-semibold text-paper transition-opacity hover:opacity-85"
          >
            <Mail className="size-4" aria-hidden /> Email me
          </a>
          <button
            type="button"
            onClick={() => scrollTo('#experience')}
            className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink px-5 py-3.5 sm:py-3 font-semibold transition-colors hover:bg-panel"
          >
            <ArrowDown className="size-4" aria-hidden /> See my experience
          </button>
        </div>
      </div>
      <p className="hero-fade mt-5 inline-flex items-center gap-1.5 text-sm text-slate">
        <MapPin className="size-4" aria-hidden /> Nairobi, Kenya (GMT+3). Open to remote, hybrid and on-site roles.
      </p>
    </div>
  )
}
