import { useState } from 'react'
import * as ToggleGroup from '@radix-ui/react-toggle-group'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { MousePointerClick } from 'lucide-react'
import { Section } from './Section'
import { jobs, nameFor, projects, skills, type SkillGroup } from '../data'
import { useScrollTo } from '../lib/smooth'

const groups: ('All' | SkillGroup)[] = ['All', 'Backend', 'Integration', 'Security', 'Infrastructure', 'Mobile']

export function Skills() {
  const [group, setGroup] = useState<'All' | SkillGroup>('All')
  const [picked, setPicked] = useState<string | null>('Apache Camel')
  const scrollTo = useScrollTo()
  const visible = skills.filter((s) => group === 'All' || s.group === group)
  const skill = skills.find((s) => s.name === picked)
  const usedJobs = skill?.usedIn.filter((id) => jobs.some((j) => j.id === id)) ?? []
  const usedProjects = skill?.usedIn.filter((id) => projects.some((p) => p.id === id)) ?? []

  return (
    <Section id="skills" title="What I work with" intro="Filter by area, then pick a skill to see where I’ve used it.">
      <ToggleGroup.Root
        type="single"
        value={group}
        onValueChange={(v) => v && setGroup(v as typeof group)}
        aria-label="Filter skills by area"
        className="flex flex-wrap gap-2"
      >
        {groups.map((g) => (
          <ToggleGroup.Item
            key={g}
            value={g}
            className="rounded-full border border-rule px-4 py-2 text-sm font-semibold text-slate transition-colors hover:text-ink data-[state=on]:border-ink data-[state=on]:bg-ink data-[state=on]:text-paper"
          >
            {g}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <LayoutGroup>
          <motion.ul layout className="flex flex-wrap content-start gap-2.5">
            <AnimatePresence mode="popLayout">
              {visible.map((s) => {
                const on = s.name === picked
                return (
                  <motion.li
                    key={s.name}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  >
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setPicked(on ? null : s.name)}
                      className={`rounded-xl border-2 px-4 py-2.5 text-base font-semibold transition-colors ${
                        on ? 'border-carbon bg-carbon-soft text-ink' : 'border-rule bg-panel hover:border-ink'
                      }`}
                    >
                      {s.name}
                    </button>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </motion.ul>
        </LayoutGroup>

        <div className="order-first min-h-36 rounded-2xl border border-rule bg-panel p-5 sm:p-6 lg:order-none" aria-live="polite">
          <AnimatePresence mode="wait">
            {skill ? (
              <motion.div key={skill.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
                <p className="text-sm text-slate">{skill.group}</p>
                <h3 className="mt-1 text-2xl font-extrabold">{skill.name}</h3>
                {usedJobs.length > 0 && (
                  <>
                    <p className="mt-5 text-sm font-semibold text-slate">Used at</p>
                    <ul className="mt-2 space-y-1.5">
                      {usedJobs.map((id) => (
                        <li key={id}>
                          <button type="button" onClick={() => scrollTo('#experience')} className="link text-left font-semibold">
                            {nameFor(id)}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {usedProjects.length > 0 && (
                  <>
                    <p className="mt-5 text-sm font-semibold text-slate">In projects</p>
                    <ul className="mt-2 space-y-1.5">
                      {usedProjects.map((id) => (
                        <li key={id}>
                          <button type="button" onClick={() => scrollTo('#projects')} className="link text-left font-semibold">
                            {nameFor(id)}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </motion.div>
            ) : (
              <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-slate">
                <MousePointerClick className="size-5" aria-hidden /> Pick a skill to see where I’ve used it.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Section>
  )
}
