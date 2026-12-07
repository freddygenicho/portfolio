import { useState } from 'react'
import * as Tooltip from '@radix-ui/react-tooltip'
import { Check, Copy, Mail } from 'lucide-react'
import { GithubIcon as Github, LinkedinIcon as Linkedin } from './BrandIcons'
import { contact } from '../data'

export function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${contact.email}`
    }
  }

  return (
    <section id="contact" className="night scroll-mt-20 bg-paper py-24 text-ink sm:py-32">
      <div className="mx-auto w-[min(1180px,100%-2.5rem)]">
        <h2 className="max-w-[14ch] text-[clamp(2.6rem,7vw,5.5rem)] leading-[0.98] font-extrabold tracking-[-0.045em]">
          Hiring for payments or integration work?
        </h2>
        <p className="mt-6 max-w-[50ch] text-lg text-slate">
          I’m open to remote, hybrid and on-site roles. Email is the fastest way to reach me.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <a
            href={`mailto:${contact.email}`}
            className="inline-flex items-center gap-3 rounded-full bg-carbon px-7 py-4 text-lg font-bold text-on-carbon"
          >
            <Mail className="size-5" aria-hidden /> Email me
          </a>
          <Tooltip.Provider delayDuration={150}>
            <Tooltip.Root open={copied ? true : undefined}>
              <Tooltip.Trigger asChild>
                <button
                  type="button"
                  onClick={copy}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-rule px-5 py-3 font-semibold transition-colors hover:border-ink"
                >
                  {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                  {contact.email}
                </button>
              </Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Content sideOffset={8} className="z-50 rounded-lg bg-paper px-3 py-1.5 text-sm font-semibold text-ink shadow-lg">
                  {copied ? 'Email address copied' : 'Copy email address'}
                  <Tooltip.Arrow className="fill-[var(--paper)]" />
                </Tooltip.Content>
              </Tooltip.Portal>
            </Tooltip.Root>
          </Tooltip.Provider>
        </div>
        <ul className="mt-14 flex flex-wrap gap-x-8 gap-y-3 text-lg">
          <li>
            <a href={contact.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-semibold text-slate transition-colors hover:text-ink">
              <Linkedin className="size-5" aria-hidden /> LinkedIn
            </a>
          </li>
          <li>
            <a href={contact.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-semibold text-slate transition-colors hover:text-ink">
              <Github className="size-5" aria-hidden /> GitHub
            </a>
          </li>
        </ul>
      </div>
    </section>
  )
}
