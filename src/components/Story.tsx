import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, Pause, Play, RotateCcw } from 'lucide-react'
import { chapterAt, chapters } from '../story'
import { PhoneMock } from './PhoneMock'
import { prefersReducedMotion, useScrollTo } from '../lib/smooth'
import type { Palette } from './StoryScene'

const StoryScene = lazy(() => import('./StoryScene'))

const N = chapters.length

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement)
  const v = (n: string) => css.getPropertyValue(`--${n}`).trim()
  return { paper: v('paper'), panel: v('panel'), ink: v('ink'), slate: v('slate'), rule: v('rule'), ledger: v('ledger'), carbon: v('carbon'), green: v('green') }
}

/** Re-read the palette whenever the theme class on <html> changes. */
function usePalette() {
  const [palette, setPalette] = useState<Palette | null>(null)
  useEffect(() => {
    setPalette(readPalette())
    const mo = new MutationObserver(() => setPalette(readPalette()))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => mo.disconnect()
  }, [])
  return palette
}

/** Seconds since dialling, interpolated so the counter runs while the payment travels. */
function elapsedAt(p: number) {
  const x = Math.min(0.9999, Math.max(0, p)) * N
  const i = Math.floor(x)
  if (i === 0) return 0
  const f = Math.min(1, (x - i) / 0.55)
  return chapters[i - 1].at + (chapters[i].at - chapters[i - 1].at) * f
}

const intro = 'The Home Fibre renewal I built at Safaricom, from the customer’s phone to the bank and back. Scroll to follow it.'

/** Without WebGL, or when motion is reduced: the same story as a plain sequence. */
function StaticStory() {
  return (
    <section id="story" aria-labelledby="story-title" className="mx-auto w-[min(1180px,100%-2.5rem)] py-20 sm:py-28">
      <h2 id="story-title" className="text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.05] font-extrabold tracking-[-0.03em]">
        Follow one payment
      </h2>
      <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-slate">{intro.replace(' Scroll to follow it.', '')}</p>
      <ol className="mt-12 space-y-14">
        {chapters.map((c, i) => (
          <li key={c.id} className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_15rem]">
            <div>
              <p className="text-sm font-semibold text-carbon">
                Step {i + 1} of {N}, {c.at.toFixed(1)} s after dialling
              </p>
              <h3 className="mt-2 text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">{c.title}</h3>
              <p className="mt-3 max-w-[56ch] text-lg leading-relaxed">{c.body}</p>
            </div>
            <PhoneMock screen={c.phone} screenKey={c.id} className="mx-auto max-w-56" />
          </li>
        ))}
      </ol>
    </section>
  )
}

/** "Follow one payment": a pinned, scroll-driven 3D story of the Home Fibre payment flow. */
export function Story() {
  const [mode] = useState<'3d' | 'static'>(() =>
    typeof window === 'undefined' || prefersReducedMotion() || !hasWebGL() ? 'static' : '3d',
  )
  if (mode === 'static') return <StaticStory />
  return <PinnedStory />
}

function PinnedStory() {
  const section = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const bar = useRef<HTMLDivElement>(null)
  const clock = useRef<HTMLSpanElement>(null)
  const [chapter, setChapter] = useState(0)
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  const [playing, setPlaying] = useState(false)
  const palette = usePalette()
  const scrollTo = useScrollTo()

  // Load the 3D scene shortly before it scrolls into view; pause rendering when it leaves.
  useEffect(() => {
    const el = section.current
    if (!el) return
    const pre = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '150% 0px' })
    const on = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    pre.observe(el)
    on.observe(el)
    return () => {
      pre.disconnect()
      on.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!playing) return
    const stop = () => setPlaying(false)
    window.addEventListener('wheel', stop, { passive: true })
    window.addEventListener('touchstart', stop, { passive: true })
    window.addEventListener('keydown', stop)
    return () => {
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchstart', stop)
      window.removeEventListener('keydown', stop)
    }
  }, [playing])

  useLayoutEffect(() => {
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const p = self.progress
        progress.current = p
        setChapter(chapterAt(p))
        if (bar.current) bar.current.style.transform = `scaleX(${p})`
        if (clock.current) clock.current.textContent = elapsedAt(p).toFixed(1)
      },
    })
    return () => st.kill()
  }, [])

  const geometry = () => {
    const el = section.current!
    const top = el.getBoundingClientRect().top + window.scrollY
    return { top, span: el.offsetHeight - window.innerHeight }
  }
  const goToChapter = (i: number) => {
    const { top, span } = geometry()
    setPlaying(false)
    scrollTo(top + span * ((i + 0.62) / N), { offset: 0, duration: 1.2 })
  }
  const play = () => {
    if (playing) {
      setPlaying(false)
      scrollTo(window.scrollY, { offset: 0, immediate: true })
      return
    }
    const { top, span } = geometry()
    const from = progress.current >= 0.995 ? 0 : progress.current
    if (from === 0) scrollTo(top, { offset: 0, immediate: true })
    setPlaying(true)
    scrollTo(top + span, { offset: 0, duration: (1 - from) * 18, linear: true, onComplete: () => setPlaying(false) })
  }
  const replay = () => {
    const { top } = geometry()
    setPlaying(false)
    scrollTo(top, { offset: 0, immediate: true })
  }

  const c = chapters[chapter]

  return (
    <section id="story" ref={section} aria-labelledby="story-title" style={{ height: `${N * 90 + 100}svh` }} className="relative">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0 bg-paper">
          {near && palette && (
            <Suspense fallback={null}>
              <StoryScene progress={progress} palette={palette} active={visible} />
            </Suspense>
          )}
        </div>

        {/* legibility wash behind the text */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-paper via-paper/60 via-35% to-transparent to-60% md:bg-gradient-to-r md:from-paper/95 md:via-paper/65 md:via-32% md:to-transparent md:to-50%" aria-hidden />

        <div className="relative mx-auto flex h-full w-[min(1180px,100%-2.5rem)] flex-col pt-20 pb-6 sm:pt-24">
          <div className="flex items-start justify-between gap-4">
            <h2 id="story-title" className="text-base font-bold sm:text-lg">
              Follow one payment
            </h2>
            <p className="shrink-0 rounded-full border border-rule bg-panel/90 px-3 py-1 text-sm tabular-nums backdrop-blur">
              <span ref={clock}>0.0</span> s since dialling
            </p>
          </div>

          <div className="mt-4 grid flex-1 grid-cols-1 items-start gap-6 md:mt-8 md:grid-cols-[minmax(0,32rem)_1fr_13.5rem] md:items-center">
            <div aria-live="polite" className="min-h-[13rem]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="text-sm font-semibold text-carbon">
                    {chapter + 1} of {N}
                  </p>
                  <h3 className="mt-2 text-[clamp(1.6rem,4vw,3rem)] leading-[1.05] font-extrabold tracking-[-0.03em]">{c.title}</h3>
                  <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-ink/85 sm:text-lg">{c.body}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="hidden md:block" />
            <PhoneMock screen={c.phone} screenKey={c.id} className="ml-auto hidden max-w-[13.5rem] md:block" />
          </div>

          {/* chapter bar */}
          <div className="mt-4 flex items-end gap-3 sm:gap-5">
            <div className="flex-1">
              <div className="relative h-1 rounded-full bg-rule">
                <div ref={bar} className="absolute inset-0 origin-left rounded-full bg-carbon" style={{ transform: 'scaleX(0)' }} />
              </div>
              <ol className="mt-2 grid" style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}>
                {chapters.map((ch, i) => (
                  <li key={ch.id}>
                    <button
                      type="button"
                      onClick={() => goToChapter(i)}
                      aria-current={i === chapter ? 'step' : undefined}
                      className="w-full py-1.5 text-left text-xs font-semibold text-slate transition-colors hover:text-ink aria-[current]:text-ink sm:text-sm"
                    >
                      <span className="sm:hidden">{i + 1}</span>
                      <span className="hidden sm:inline">{ch.label}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex shrink-0 gap-2 pb-1">
              <button
                type="button"
                onClick={play}
                aria-label={playing ? 'Pause the story' : 'Play the story'}
                className="grid size-11 place-items-center rounded-full bg-carbon text-on-carbon transition-opacity hover:opacity-90"
              >
                {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
              </button>
              <button
                type="button"
                onClick={replay}
                aria-label="Back to the start of the story"
                className="grid size-11 place-items-center rounded-full border border-rule bg-panel transition-colors hover:border-ink"
              >
                <RotateCcw className="size-4" aria-hidden />
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setPlaying(false)
              scrollTo('#about')
            }}
            className="mt-1 inline-flex w-fit items-center gap-1.5 text-sm text-slate hover:text-ink"
          >
            Skip the story <ArrowDown className="size-3.5" aria-hidden />
          </button>
        </div>
      </div>

      {/* the whole story as text, for screen readers and search engines */}
      <ol className="sr-only">
        {chapters.map((ch) => (
          <li key={ch.id}>
            {ch.title} {ch.body}
          </li>
        ))}
      </ol>
      <p className="sr-only">{intro}</p>
    </section>
  )
}
