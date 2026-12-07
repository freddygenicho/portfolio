import { AnimatePresence, motion } from 'framer-motion'
import type { PhoneScreen } from '../story'

function Screen({ screen }: { screen: PhoneScreen }) {
  switch (screen.kind) {
    case 'ussd':
      return (
        <div className="rounded-xl bg-panel p-3 text-[13px] leading-snug shadow-sm ring-1 ring-rule">
          <p className="font-bold">{screen.title}</p>
          <ul className="mt-1.5 space-y-0.5">
            {screen.lines.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <div className="mt-3 rounded-md border border-rule bg-paper px-2 py-1.5 font-semibold">
            {screen.input}
            <span className="ml-0.5 inline-block h-3.5 w-px animate-pulse bg-ink align-middle" />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-center font-semibold">
            <span className="rounded-md py-1.5 text-slate">Cancel</span>
            <span className="rounded-md bg-ink py-1.5 text-paper">Send</span>
          </div>
        </div>
      )
    case 'wait':
      return (
        <div className="rounded-xl bg-panel p-3 text-[13px] leading-snug shadow-sm ring-1 ring-rule">
          <p className="font-bold">{screen.title}</p>
          <p className="mt-1.5">{screen.line}</p>
          <div className="mt-3 flex gap-1.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="size-2 rounded-full bg-carbon"
                animate={{ opacity: [0.25, 1, 0.25] }}
                transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18 }}
              />
            ))}
          </div>
        </div>
      )
    case 'approve':
      return (
        <div className="rounded-xl bg-panel p-3 text-[13px] leading-snug shadow-sm ring-1 ring-rule">
          <p className="text-slate">Approve payment</p>
          <p className="mt-1 text-2xl font-extrabold tracking-[-0.02em]">{screen.amount}</p>
          <p className="text-slate">{screen.payee}</p>
          <div className="mt-3 flex justify-center gap-2" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <motion.span key={i} className="size-2.5 rounded-full bg-ink" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.25 + i * 0.15 }} />
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-center font-semibold">
            <span className="rounded-md py-1.5 text-slate">Decline</span>
            <span className="rounded-md bg-carbon py-1.5 text-on-carbon">Approve</span>
          </div>
        </div>
      )
    case 'sms':
      return (
        <div className="text-[13px] leading-snug">
          <p className="text-center text-xs font-semibold text-slate">{screen.from}</p>
          <div className="mt-2 rounded-2xl rounded-bl-md bg-panel p-3 shadow-sm ring-1 ring-rule">{screen.body}</div>
          <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-green">
            <span className="size-2 rounded-full bg-green" /> Line active
          </p>
        </div>
      )
  }
}

/** A plain phone showing the customer's side of the current chapter. */
export function PhoneMock({ screen, screenKey, className = '' }: { screen: PhoneScreen; screenKey: string; className?: string }) {
  return (
    <div className={`relative aspect-[9/18] w-full rounded-[2.2rem] border-[7px] border-ink bg-paper p-3 shadow-2xl ${className}`}>
      <div className="mx-auto mb-4 h-4 w-16 rounded-full bg-ink" aria-hidden />
      <AnimatePresence mode="wait">
        <motion.div
          key={screenKey}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
        >
          <Screen screen={screen} />
        </motion.div>
      </AnimatePresence>
      <p className="absolute inset-x-0 bottom-3 text-center text-[10px] text-slate">Illustrative, sample data</p>
    </div>
  )
}
