import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import * as Tooltip from '@radix-ui/react-tooltip'
import { Command, Moon, Sun } from 'lucide-react'
import { useScrollTo } from '../lib/smooth'

const links = [
  ['#about', 'About'],
  ['#experience', 'Experience'],
  ['#projects', 'Projects'],
  ['#simulations', 'Try it'],
  ['#skills', 'Skills'],
  ['#contact', 'Contact'],
] as const

function useActiveSection() {
  const [active, setActive] = useState('')
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id === 'top' ? '' : '#' + e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ;['#top', ...links.map(([h]) => h)].forEach((h) => {
      const el = document.querySelector(h)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])
  return active
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <button type="button" onClick={onClick} aria-label={label} className="grid size-9 place-items-center rounded-full text-slate transition-colors hover:bg-panel hover:text-ink">
          {children}
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content sideOffset={6} className="z-50 rounded-lg bg-ink px-2.5 py-1 text-xs font-semibold text-paper">
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}

export function Nav({ dark, toggleTheme, openMenu }: { dark: boolean; toggleTheme: () => void; openMenu: () => void }) {
  const scrollTo = useScrollTo()
  const active = useActiveSection()
  const isMac = typeof navigator !== 'undefined' && /Mac/.test(navigator.platform)

  return (
    <Tooltip.Provider delayDuration={200}>
      <header className="sticky top-0 z-40 border-b border-rule/70 bg-paper/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-[min(1180px,100%-2.5rem)] items-center justify-between gap-4">
          <button type="button" onClick={() => scrollTo(0)} className="font-extrabold tracking-[-0.02em]">
            Fredrick Ochieng
          </button>
          <nav aria-label="Sections" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {links.map(([h, label]) => (
                <li key={h}>
                  <button
                    type="button"
                    onClick={() => scrollTo(h)}
                    aria-current={active === h ? 'true' : undefined}
                    className="relative rounded-full px-3.5 py-1.5 text-sm font-semibold text-slate transition-colors hover:text-ink aria-[current]:text-ink"
                  >
                    {active === h && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-panel" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                    <span className="relative">{label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={openMenu}
              className="hidden items-center gap-2 rounded-full border border-rule px-3 py-1.5 text-sm text-slate transition-colors hover:border-ink hover:text-ink sm:inline-flex"
            >
              <Command className="size-3.5" aria-hidden /> Jump to
              <kbd className="rounded bg-panel px-1.5 text-xs">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
            </button>
            <div className="sm:hidden">
              <IconButton label="Jump to a section" onClick={openMenu}>
                <Command className="size-4" aria-hidden />
              </IconButton>
            </div>
            <IconButton label={dark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={toggleTheme}>
              <motion.span key={dark ? 'sun' : 'moon'} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
                {dark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
              </motion.span>
            </IconButton>
          </div>
        </div>
      </header>
    </Tooltip.Provider>
  )
}
