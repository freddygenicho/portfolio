import type { ReactElement } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import * as ToggleGroup from '@radix-ui/react-toggle-group'
import * as HoverCard from '@radix-ui/react-hover-card'
import { AnimatePresence, motion } from 'framer-motion'
import { Banknote, CheckCircle2, Play, RotateCcw, Server, Smartphone, Workflow, XCircle, AlertTriangle } from 'lucide-react'
import { useReducedMotion } from '../lib/smooth'

type NodeId = 'ussd' | 'camel' | 'cbs' | 'mpesa'
type Status = 'idle' | 'busy' | 'ok' | 'warn' | 'fail'
type Tone = 'info' | 'ok' | 'warn' | 'fail'
type Scenario = 'happy' | 'timeout' | 'cancel'
type Op =
  | { move: NodeId }
  | { status: [NodeId, Status] }
  | { log: [string, Tone] }
  | { wait: number }

const NODES: { id: NodeId; title: string; sub: string; about: string; Icon: typeof Server }[] = [
  { id: 'ussd', title: 'USSD request', sub: 'Home Fibre renewal', about: 'The customer dials a short code on any phone. No data connection or app needed.', Icon: Smartphone },
  { id: 'camel', title: 'Apache Camel', sub: 'Validate, map, retry', about: 'My integration layer: validates the request, maps it to SOAP/XML, and handles faults with retries and backoff.', Icon: Workflow },
  { id: 'cbs', title: 'Core banking', sub: 'TIBCO CBS', about: 'The bank’s system of record posts the payment and returns a reference.', Icon: Server },
  { id: 'mpesa', title: 'M-Pesa', sub: 'PIN-on-App approval', about: 'The customer approves in the M-Pesa app instead of typing a PIN into USSD, which lifted payment success by about 25%.', Icon: Banknote },
]

const step = (from: NodeId, to: NodeId, msg: string): Op[] => [
  { status: [from, 'ok'] },
  { move: to },
  { status: [to, 'busy'] },
  { log: [msg, 'info'] },
]

const SCENARIOS: Record<Scenario, { label: string; ops: Op[] }> = {
  happy: {
    label: 'Happy path',
    ops: [
      { status: ['ussd', 'busy'] },
      { log: ['Customer starts a Home Fibre renewal on USSD', 'info'] },
      ...step('ussd', 'camel', 'Camel validates the request and maps it to SOAP/XML'),
      ...step('camel', 'cbs', 'Core banking posts the payment'),
      ...step('cbs', 'mpesa', 'Customer approves with PIN-on-App'),
      { wait: 0.5 },
      { status: ['mpesa', 'ok'] },
      { log: ['Paid. Line renewed and receipt sent', 'ok'] },
    ],
  },
  timeout: {
    label: 'Bank timeout',
    ops: [
      { status: ['ussd', 'busy'] },
      { log: ['Customer starts a Home Fibre renewal on USSD', 'info'] },
      ...step('ussd', 'camel', 'Camel validates the request and maps it to SOAP/XML'),
      { status: ['camel', 'ok'] },
      { move: 'cbs' },
      { status: ['cbs', 'busy'] },
      { wait: 0.6 },
      { status: ['cbs', 'warn'] },
      { log: ['Core banking timed out after 5 seconds', 'warn'] },
      { move: 'camel' },
      { status: ['camel', 'busy'] },
      { log: ['Camel retries with backoff, attempt 2 of 3', 'info'] },
      ...step('camel', 'cbs', 'Core banking posts the payment'),
      ...step('cbs', 'mpesa', 'Customer approves with PIN-on-App'),
      { wait: 0.5 },
      { status: ['mpesa', 'ok'] },
      { log: ['Paid on the retry. The customer never saw the failure', 'ok'] },
    ],
  },
  cancel: {
    label: 'Customer cancels',
    ops: [
      { status: ['ussd', 'busy'] },
      { log: ['Customer starts a Home Fibre renewal on USSD', 'info'] },
      ...step('ussd', 'camel', 'Camel validates the request and maps it to SOAP/XML'),
      ...step('camel', 'cbs', 'Core banking posts the payment'),
      ...step('cbs', 'mpesa', 'Waiting for PIN-on-App approval'),
      { wait: 0.6 },
      { status: ['mpesa', 'fail'] },
      { log: ['Customer declines on their phone', 'fail'] },
      { move: 'cbs' },
      { status: ['cbs', 'busy'] },
      { log: ['Camel posts a reversal to core banking', 'warn'] },
      { wait: 0.4 },
      { status: ['cbs', 'ok'] },
      { log: ['Reversed cleanly. No money lost, and the customer can try again', 'ok'] },
    ],
  },
}

const idle = (): Record<NodeId, Status> => ({ ussd: 'idle', camel: 'idle', cbs: 'idle', mpesa: 'idle' })

function useIsNarrow() {
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)')
    const on = () => setNarrow(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return narrow
}

const statusStyle: Record<Status, { stroke: string; fill: string }> = {
  idle: { stroke: 'var(--rule)', fill: 'var(--paper)' },
  busy: { stroke: 'var(--carbon)', fill: 'var(--carbon-soft)' },
  ok: { stroke: 'var(--green)', fill: 'var(--green-soft)' },
  warn: { stroke: 'var(--amber)', fill: 'var(--amber-soft)' },
  fail: { stroke: 'var(--red)', fill: 'var(--red-soft)' },
}

const toneIcon: Record<Tone, ReactElement> = {
  info: <span className="mt-1.5 size-2 shrink-0 rounded-full bg-carbon" />,
  ok: <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-green" aria-hidden />,
  warn: <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber" aria-hidden />,
  fail: <XCircle className="mt-0.5 size-4 shrink-0 text-red" aria-hidden />,
}

export function RouteSimulator({ autoPlay }: { autoPlay: boolean }) {
  const narrow = useIsNarrow()
  const reduced = useReducedMotion()
  const [scenario, setScenario] = useState<Scenario>('happy')
  const [status, setStatus] = useState(idle)
  const [log, setLog] = useState<{ id: number; text: string; tone: Tone }[]>([])
  const [running, setRunning] = useState(false)
  const packet = useRef<SVGCircleElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const started = useRef(false)

  const W = narrow ? 320 : 1000
  const H = narrow ? 540 : 190
  const box = narrow ? { w: 268, h: 84 } : { w: 206, h: 92 }
  const pos = useCallback(
    (id: NodeId) => {
      const i = NODES.findIndex((n) => n.id === id)
      return narrow ? { x: 160, y: 66 + i * 136 } : { x: 116 + i * 256, y: 95 }
    },
    [narrow],
  )

  const run = useCallback(
    (which: Scenario) => {
      tl.current?.kill()
      setStatus(idle())
      setLog([])
      setRunning(true)
      const start = pos('ussd')
      const t = gsap.timeline({ onComplete: () => setRunning(false) })
      t.set(packet.current, { attr: { cx: start.x, cy: start.y }, opacity: 1 })
      let n = 0
      for (const op of SCENARIOS[which].ops) {
        if ('move' in op) {
          const p = pos(op.move)
          t.to(packet.current, { attr: { cx: p.x, cy: p.y }, duration: reduced ? 0 : 0.85, ease: 'power2.inOut' })
        } else if ('status' in op) {
          const [id, s] = op.status
          t.call(() => setStatus((prev) => ({ ...prev, [id]: s })))
        } else if ('log' in op) {
          const [text, tone] = op.log
          const id = n++
          t.call(() => setLog((prev) => [...prev, { id, text, tone }]))
          t.to({}, { duration: reduced ? 0 : 0.35 })
        } else {
          t.to({}, { duration: reduced ? 0 : op.wait })
        }
      }
      t.to(packet.current, { opacity: 0, duration: 0.3 })
      tl.current = t
    },
    [pos, reduced],
  )

  useEffect(() => {
    if (autoPlay && !started.current) {
      started.current = true
      run('happy')
    }
  }, [autoPlay, run])

  useEffect(() => () => void tl.current?.kill(), [])

  // Reset when the layout flips between wide and narrow.
  useEffect(() => {
    tl.current?.kill()
    setRunning(false)
    gsap.set(packet.current, { opacity: 0 })
  }, [narrow])

  const wires: [NodeId, NodeId][] = [['ussd', 'camel'], ['camel', 'cbs'], ['cbs', 'mpesa']]

  return (
    <div className="rounded-2xl border border-rule bg-panel p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Run a payment through my route</h2>
          <p className="text-sm text-slate">The Home Fibre flow I built at Safaricom. Pick what happens, then run it.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup.Root
            type="single"
            value={scenario}
            onValueChange={(v) => v && setScenario(v as Scenario)}
            aria-label="Scenario"
            className="flex rounded-full border border-rule bg-paper p-1"
          >
            {(Object.keys(SCENARIOS) as Scenario[]).map((k) => (
              <ToggleGroup.Item
                key={k}
                value={k}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-slate transition-colors hover:text-ink data-[state=on]:bg-ink data-[state=on]:text-paper"
              >
                {SCENARIOS[k].label}
              </ToggleGroup.Item>
            ))}
          </ToggleGroup.Root>
          <button
            type="button"
            onClick={() => run(scenario)}
            className="inline-flex items-center gap-2 rounded-full bg-carbon px-4 py-2 text-sm font-semibold text-on-carbon transition-opacity hover:opacity-90"
          >
            {running ? <RotateCcw className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
            {running ? 'Restart' : 'Run payment'}
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <svg viewBox={`0 0 ${W} ${H}`} className="ledger-ruled h-auto w-full rounded-xl" role="img" aria-label="Payment route from USSD through Apache Camel and core banking to M-Pesa">
          {wires.map(([a, b]) => {
            const p = pos(a), q = pos(b)
            const done = status[a] !== 'idle' && status[b] !== 'idle'
            return (
              <line
                key={a + b}
                x1={p.x} y1={p.y} x2={q.x} y2={q.y}
                stroke={done ? 'var(--carbon)' : 'var(--rule)'}
                strokeWidth={2.5}
                strokeDasharray={done ? undefined : '6 6'}
                style={{ transition: 'stroke 0.3s' }}
              />
            )
          })}
          {NODES.map((n) => {
            const p = pos(n.id)
            const s = statusStyle[status[n.id]]
            return (
              <HoverCard.Root key={n.id} openDelay={120} closeDelay={80}>
                <HoverCard.Trigger asChild>
                  <g tabIndex={0} className="cursor-help outline-none [&:focus-visible_rect]:stroke-[var(--carbon)]" aria-label={`${n.title}: ${n.about}`}>
                    <rect
                      x={p.x - box.w / 2} y={p.y - box.h / 2} width={box.w} height={box.h} rx={14}
                      fill={s.fill} stroke={s.stroke} strokeWidth={2}
                      style={{ transition: 'fill 0.3s, stroke 0.3s' }}
                    />
                    <n.Icon x={p.x - box.w / 2 + 16} y={p.y - 12} width={24} height={24} color="var(--ink)" strokeWidth={1.75} aria-hidden />
                    <text x={p.x - box.w / 2 + 52} y={p.y - 3} fill="var(--ink)" fontSize={17} fontWeight={700}>{n.title}</text>
                    <text x={p.x - box.w / 2 + 52} y={p.y + 19} fill="var(--slate)" fontSize={14}>{n.sub}</text>
                  </g>
                </HoverCard.Trigger>
                <HoverCard.Portal>
                  <HoverCard.Content
                    side={narrow ? 'right' : 'bottom'}
                    sideOffset={8}
                    collisionPadding={12}
                    className="z-50 max-w-64 rounded-xl border border-rule bg-panel p-3 text-sm text-ink shadow-lg data-[state=open]:animate-in"
                  >
                    <p className="font-semibold">{n.title}</p>
                    <p className="mt-1 text-slate">{n.about}</p>
                  </HoverCard.Content>
                </HoverCard.Portal>
              </HoverCard.Root>
            )
          })}
          <circle ref={packet} r={9} fill="var(--carbon)" stroke="var(--panel)" strokeWidth={3} opacity={0} />
        </svg>

        <div className="min-h-40 rounded-xl border border-rule bg-paper p-3" aria-live="polite">
          <p className="mb-2 text-xs font-semibold text-slate">Event log</p>
          {log.length === 0 && <p className="text-sm text-slate">Run a payment to see each step here.</p>}
          <ol className="space-y-2">
            <AnimatePresence initial={false}>
              {log.map((e) => (
                <motion.li
                  key={e.id}
                  layout
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex gap-2 text-sm leading-snug"
                >
                  {toneIcon[e.tone]}
                  <span>{e.text}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        </div>
      </div>
    </div>
  )
}
