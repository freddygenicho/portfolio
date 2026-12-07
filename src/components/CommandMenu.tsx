import type { ComponentType } from 'react'
import { useEffect, useMemo, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { motion } from 'framer-motion'
import { Briefcase, Copy, CornerDownLeft, FolderOpen, Mail, Moon, Play, Search, Sparkles, User, Wrench } from 'lucide-react'
import { GithubIcon, LinkedinIcon } from './BrandIcons'
import { contact } from '../data'
import { useScrollTo } from '../lib/smooth'

type Action = { id: string; label: string; hint: string; Icon: ComponentType<{ className?: string }>; run: () => unknown }

export function CommandMenu({ open, onOpenChange, toggleTheme }: { open: boolean; onOpenChange: (o: boolean) => void; toggleTheme: () => void }) {
  const scrollTo = useScrollTo()
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)

  const actions: Action[] = useMemo(() => {
    const go = (h: string) => () => scrollTo(h)
    return [
      { id: 'top', label: 'Run the payment route', hint: 'Section', Icon: Sparkles, run: go('#top') },
      { id: 'about', label: 'About', hint: 'Section', Icon: User, run: go('#about') },
      { id: 'experience', label: 'Experience', hint: 'Section', Icon: Briefcase, run: go('#experience') },
      { id: 'projects', label: 'Selected projects', hint: 'Section', Icon: FolderOpen, run: go('#projects') },
      { id: 'simulations', label: 'Run the systems I built', hint: 'Section', Icon: Play, run: go('#simulations') },
      { id: 'skills', label: 'What I work with', hint: 'Section', Icon: Wrench, run: go('#skills') },
      { id: 'contact', label: 'Contact', hint: 'Section', Icon: Mail, run: go('#contact') },
      { id: 'email', label: 'Email Fredrick', hint: 'Action', Icon: Mail, run: () => (window.location.href = `mailto:${contact.email}`) },
      { id: 'copy', label: 'Copy email address', hint: 'Action', Icon: Copy, run: () => void navigator.clipboard?.writeText(contact.email) },
      { id: 'theme', label: 'Switch light or dark theme', hint: 'Action', Icon: Moon, run: toggleTheme },
      { id: 'linkedin', label: 'Open LinkedIn', hint: 'Link', Icon: LinkedinIcon, run: () => window.open(contact.linkedin, '_blank', 'noreferrer') },
      { id: 'github', label: 'Open GitHub', hint: 'Link', Icon: GithubIcon, run: () => window.open(contact.github, '_blank', 'noreferrer') },
    ]
  }, [scrollTo, toggleTheme])

  const results = actions.filter((a) => a.label.toLowerCase().includes(q.trim().toLowerCase()))

  useEffect(() => {
    if (!open) {
      setQ('')
      setSel(0)
    }
  }, [open])
  useEffect(() => setSel(0), [q])

  const choose = (a?: Action) => {
    if (!a) return
    onOpenChange(false)
    setTimeout(a.run, 60)
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[var(--scrim)] backdrop-blur-[2px]" />
        <Dialog.Content asChild aria-describedby={undefined}>
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className="fixed top-[14vh] left-1/2 z-50 w-[min(36rem,calc(100%-1.5rem))] -translate-x-1/2 overflow-hidden rounded-2xl border border-rule bg-panel shadow-2xl"
            data-lenis-prevent
          >
            <Dialog.Title className="sr-only">Jump to a section or action</Dialog.Title>
            <div className="flex items-center gap-3 border-b border-rule px-4">
              <Search className="size-5 text-slate" aria-hidden />
              <input
                autoFocus={typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(results.length - 1, s + 1)) }
                  if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)) }
                  if (e.key === 'Enter') { e.preventDefault(); choose(results[sel]) }
                }}
                placeholder="Jump to a section or action"
                aria-label="Search sections and actions"
                className="h-14 w-full bg-transparent text-lg outline-none placeholder:text-slate"
              />
            </div>
            <ul role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
              {results.length === 0 && <li className="px-3 py-6 text-center text-slate">Nothing matches “{q}”. Try “email” or “projects”.</li>}
              {results.map((a, i) => (
                <li key={a.id} role="option" aria-selected={i === sel}>
                  <button
                    type="button"
                    onMouseMove={() => setSel(i)}
                    onClick={() => choose(a)}
                    className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left ${i === sel ? 'text-ink' : 'text-ink/80'}`}
                  >
                    {i === sel && <motion.span layoutId="cmd-sel" className="absolute inset-0 rounded-lg bg-paper" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                    <a.Icon className="relative size-4 text-slate" />
                    <span className="relative flex-1 font-medium">{a.label}</span>
                    <span className="relative text-xs text-slate">{a.hint}</span>
                    {i === sel && <CornerDownLeft className="relative size-3.5 text-slate" aria-hidden />}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
