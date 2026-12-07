import { useEffect, useRef, useState } from 'react'
import * as Tabs from '@radix-ui/react-tabs'
import { AnimatePresence, motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { Section } from './Section'
import { jobs } from '../data'

export function Experience() {
  const [active, setActive] = useState(jobs[0].id)
  const list = useRef<HTMLDivElement>(null)
  const first = useRef(true)

  // On phones the roles scroll sideways: keep the chosen one in view.
  useEffect(() => {
    if (first.current) return void (first.current = false)
    list.current?.querySelector('[data-state=active]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
  }, [active])

  return (
    <Section id="experience" title="Experience" intro={<>Pick a role to see what I did there.<span className="hidden [@media(pointer:fine)]:inline"> Arrow keys move between them.</span></>}>
      <Tabs.Root value={active} onValueChange={setActive} orientation="vertical" className="grid gap-8 md:grid-cols-[17rem_minmax(0,1fr)]">
        <Tabs.List ref={list} aria-label="Roles" className="relative -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:snap-none md:flex-col md:overflow-visible md:border-l-2 md:border-rule md:px-0 md:pb-0">
          {jobs.map((j) => (
            <Tabs.Trigger
              key={j.id}
              value={j.id}
              className="group relative shrink-0 snap-start rounded-lg border border-rule px-4 py-3 text-left transition-colors hover:bg-panel data-[state=active]:border-carbon data-[state=active]:bg-panel md:rounded-l-none md:border-0"
            >
              {active === j.id && (
                <motion.span
                  layoutId="job-marker"
                  className="absolute -left-[2px] top-0 hidden h-full w-[3px] rounded-full bg-carbon md:block"
                  transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                />
              )}
              <span className="block font-bold group-data-[state=inactive]:text-slate">{j.short}</span>
              <span className="block text-sm text-slate">{j.when}</span>
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <div className="md:min-h-[22rem]">
          <AnimatePresence mode="wait">
            {jobs
              .filter((j) => j.id === active)
              .map((j) => (
                <Tabs.Content key={j.id} value={j.id} forceMount asChild>
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="rounded-2xl border border-rule bg-panel p-6 sm:p-8"
                  >
                    <p className="text-sm font-semibold text-carbon">{j.when}</p>
                    <h3 className="mt-1 text-2xl font-extrabold tracking-[-0.02em]">{j.company}</h3>
                    <p className="text-slate">{j.role}</p>
                    <p className="mt-5 max-w-[60ch] text-lg leading-relaxed">{j.summary}</p>
                    <ul className="mt-6 space-y-3">
                      {j.highlights.map((h, i) => (
                        <motion.li
                          key={h}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.08 + i * 0.06 }}
                          className="flex gap-3 leading-relaxed"
                        >
                          <Check className="mt-1 size-4 shrink-0 text-carbon" aria-hidden />
                          <span>{h}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                </Tabs.Content>
              ))}
          </AnimatePresence>
        </div>
      </Tabs.Root>
    </Section>
  )
}
