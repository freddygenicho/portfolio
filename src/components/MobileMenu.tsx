import * as Dialog from '@radix-ui/react-dialog'
import { motion } from 'framer-motion'
import { Mail, Menu, Moon, Sun, X } from 'lucide-react'
import { GithubIcon, LinkedinIcon } from './BrandIcons'
import { contact } from '../data'
import { useScrollTo } from '../lib/smooth'

type Link = readonly [href: string, label: string]

/** Phone navigation: a bottom sheet with large tap targets, in reach of the thumb. */
export function MobileMenu({ links, active, dark, toggleTheme }: { links: readonly Link[]; active: string; dark: boolean; toggleTheme: () => void }) {
  const scrollTo = useScrollTo()

  return (
    <Dialog.Root>
      <Dialog.Trigger className="inline-flex h-10 items-center gap-2 rounded-full border border-rule px-4 text-sm font-semibold md:hidden">
        <Menu className="size-4" aria-hidden /> Menu
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[var(--scrim)]" />
        <Dialog.Content asChild aria-describedby={undefined}>
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl border-t border-rule bg-panel px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl"
            data-lenis-prevent
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-rule" aria-hidden />
            <div className="flex items-center justify-between">
              <Dialog.Title className="text-lg font-extrabold">Go to</Dialog.Title>
              <Dialog.Close aria-label="Close menu" className="grid size-10 place-items-center rounded-full hover:bg-paper">
                <X className="size-5" aria-hidden />
              </Dialog.Close>
            </div>
            <nav aria-label="Sections" className="mt-2">
              <ul className="divide-y divide-rule border-y border-rule">
                {links.map(([h, label]) => (
                  <li key={h}>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        onClick={() => setTimeout(() => scrollTo(h), 80)}
                        aria-current={active === h ? 'true' : undefined}
                        className="flex h-14 w-full items-center justify-between text-left text-xl font-bold text-slate aria-[current]:text-ink"
                      >
                        {label}
                        {active === h && <span className="size-2 rounded-full bg-carbon" aria-hidden />}
                      </button>
                    </Dialog.Close>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-5 flex items-center gap-2">
              <a
                href={`mailto:${contact.email}`}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-carbon font-bold text-on-carbon"
              >
                <Mail className="size-4" aria-hidden /> Email me
              </a>
              <a href={contact.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="grid size-12 place-items-center rounded-full border border-rule">
                <LinkedinIcon className="size-5" aria-hidden />
              </a>
              <a href={contact.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="grid size-12 place-items-center rounded-full border border-rule">
                <GithubIcon className="size-5" aria-hidden />
              </a>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
                className="grid size-12 place-items-center rounded-full border border-rule"
              >
                {dark ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
              </button>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
