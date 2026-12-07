import { useEffect, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ExternalLink, X } from 'lucide-react'
import { Section } from './Section'
import { earlierApps, projects, type Project } from '../data'

function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex h-full flex-col rounded-2xl border border-rule bg-panel p-6 text-left transition-colors hover:border-ink"
    >
      <span className="text-sm text-slate">
        {project.org}, {project.when}
      </span>
      <span className="mt-2 text-2xl font-extrabold tracking-[-0.02em]">{project.title}</span>
      <span className="mt-3 text-lg font-semibold text-carbon">{project.outcome}</span>
      <span className="mt-4 text-slate">{project.stack.slice(0, 4).join(', ')}</span>
      <span className="mt-auto pt-8 font-semibold underline decoration-rule decoration-2 underline-offset-4">
        See how it works, step by step
      </span>
    </button>
  )
}

function Walkthrough({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  useEffect(() => setI(0), [project?.id])
  if (!project) return null
  const last = project.steps.length - 1
  const go = (d: number) => {
    const n = Math.min(last, Math.max(0, i + d))
    if (n !== i) {
      setDir(d)
      setI(n)
    }
  }

  return (
    <Dialog.Root open onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay asChild>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-[var(--scrim)] backdrop-blur-sm"
          />
        </Dialog.Overlay>
        <Dialog.Content
          asChild
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') go(1)
            if (e.key === 'ArrowLeft') go(-1)
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[min(46rem,calc(100%-1.5rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-rule bg-panel p-6 shadow-2xl sm:p-8"
            data-lenis-prevent
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-slate">
                  {project.org}, {project.when}
                </p>
                <Dialog.Title className="mt-1 text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">{project.title}</Dialog.Title>
              </div>
              <Dialog.Close className="rounded-full p-2 text-slate transition-colors hover:bg-paper hover:text-ink" aria-label="Close">
                <X className="size-5" />
              </Dialog.Close>
            </div>
            <Dialog.Description className="mt-4 text-lg leading-relaxed">{project.description}</Dialog.Description>

            <div className="mt-8">
              <div className="flex gap-1.5" role="tablist" aria-label="Steps">
                {project.steps.map((s, k) => (
                  <button
                    key={s.title}
                    type="button"
                    role="tab"
                    aria-selected={k === i}
                    aria-label={`Step ${k + 1}: ${s.title}`}
                    onClick={() => {
                      setDir(k > i ? 1 : -1)
                      setI(k)
                    }}
                    className="h-2 flex-1 overflow-hidden rounded-full bg-rule"
                  >
                    <motion.span
                      className="block h-full rounded-full bg-carbon"
                      initial={false}
                      animate={{ width: k <= i ? '100%' : '0%' }}
                      transition={{ duration: 0.35 }}
                    />
                  </button>
                ))}
              </div>
              <div className="relative mt-6 min-h-36 overflow-hidden">
                <AnimatePresence mode="wait" custom={dir} initial={false}>
                  <motion.div
                    key={i}
                    custom={dir}
                    initial={{ opacity: 0, x: dir * 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: dir * -40 }}
                    transition={{ duration: 0.22 }}
                  >
                    <p className="text-sm font-semibold text-carbon">
                      Step {i + 1} of {project.steps.length}
                    </p>
                    <h3 className="mt-1 text-xl font-bold">{project.steps[i].title}</h3>
                    <p className="mt-2 max-w-[56ch] leading-relaxed text-slate">{project.steps[i].detail}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  disabled={i === 0}
                  className="inline-flex items-center gap-2 rounded-full border border-rule px-4 py-2 font-semibold transition-colors hover:bg-paper disabled:opacity-40"
                >
                  <ArrowLeft className="size-4" aria-hidden /> Back
                </button>
                <button
                  type="button"
                  onClick={() => (i === last ? onClose() : go(1))}
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 font-semibold text-paper transition-transform active:scale-95"
                >
                  {i === last ? 'Done' : 'Next step'} {i !== last && <ArrowRight className="size-4" aria-hidden />}
                </button>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-1.5 border-t border-rule pt-5">
              {project.stack.map((s) => (
                <span key={s} className="rounded-full border border-rule px-2.5 py-0.5 text-sm text-slate">
                  {s}
                </span>
              ))}
              {project.link && (
                <a href={project.link.href} target="_blank" rel="noreferrer" className="link ml-auto inline-flex items-center gap-1.5 font-semibold">
                  {project.link.label} <ExternalLink className="size-4" aria-hidden />
                </a>
              )}
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function Projects() {
  const [open, setOpen] = useState<Project | null>(null)
  return (
    <Section id="projects" title="Selected projects" intro="Open a project to step through how it works, from the first request to the outcome.">
      <div className="grid gap-5 md:grid-cols-3">
        {projects.map((p) => (
          <ProjectCard key={p.id} project={p} onOpen={() => setOpen(p)} />
        ))}
      </div>
      <h3 className="mt-16 text-xl font-bold">Earlier Android apps</h3>
      <ul className="mt-4 grid gap-x-10 border-t border-rule sm:grid-cols-2">
        {earlierApps.map((a) => (
          <li key={a.name} className="border-b border-rule py-4">
            <p className="font-semibold">
              {a.name} <span className="font-normal text-slate">({a.when})</span>
            </p>
            <p className="mt-1 text-slate">{a.what}</p>
          </li>
        ))}
      </ul>
      <Walkthrough project={open} onClose={() => setOpen(null)} />
    </Section>
  )
}
