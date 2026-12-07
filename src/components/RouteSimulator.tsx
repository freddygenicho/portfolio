import type { ReactElement } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import * as ToggleGroup from '@radix-ui/react-toggle-group'
import * as HoverCard from '@radix-ui/react-hover-card'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Play, RotateCcw, XCircle, AlertTriangle } from 'lucide-react'
import { useReducedMotion } from '../lib/smooth'
import type { Flow, Status, Tone } from '../flows'

const idleFor = (flow: Flow): Record<string, Status> => Object.fromEntries(flow.nodes.map((n) => [n.id, 'idle']))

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

/** Runs a payment or media flow as an animated route, with scenarios the visitor can pick. */
export function RouteSimulator({ flow, autoPlay = false, heading: Heading = 'h2' }: { flow: Flow; autoPlay?: boolean; heading?: 'h2' | 'h3' }) {
  const keys = Object.keys(flow.scenarios)
  const NODES = flow.nodes
  const n = NODES.length
  const narrow = useIsNarrow()
  const reduced = useReducedMotion()
  const [scenario, setScenario] = useState(keys[0])
  const [status, setStatus] = useState(() => idleFor(flow))
  const [log, setLog] = useState<{ id: number; text: string; tone: Tone }[]>([])
  const [running, setRunning] = useState(false)
  const [tip, setTip] = useState<string | null>(null)
  const packet = useRef<SVGCircleElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const started = useRef(false)

  const W = narrow ? 320 : 232 + (n - 1) * 256
  const H = narrow ? 84 + (n - 1) * 96 : 190
  const box = narrow ? { w: 280, h: 68 } : { w: 206, h: 92 }
  const pos = useCallback(
    (id: string) => {
      const i = NODES.findIndex((n) => n.id === id)
      return narrow ? { x: 160, y: 42 + i * 96 } : { x: 116 + i * 256, y: 95 }
    },
    [narrow, NODES],
  )

  const run = useCallback(
    (which: string) => {
      tl.current?.kill()
      setStatus(idleFor(flow))
      setLog([])
      setRunning(true)
      const start = pos(NODES[0].id)
      const t = gsap.timeline({ onComplete: () => setRunning(false) })
      t.set(packet.current, { attr: { cx: start.x, cy: start.y }, opacity: 1 })
      let seq = 0
      for (const op of flow.scenarios[which].ops) {
        if ('move' in op) {
          const p = pos(op.move)
          t.to(packet.current, { attr: { cx: p.x, cy: p.y }, duration: reduced ? 0 : 0.85, ease: 'power2.inOut' })
        } else if ('status' in op) {
          const [id, s] = op.status
          t.call(() => setStatus((prev) => ({ ...prev, [id]: s })))
        } else if ('log' in op) {
          const [text, tone] = op.log
          const id = seq++
          t.call(() => setLog((prev) => [...prev, { id, text, tone }]))
          t.to({}, { duration: reduced ? 0 : 0.35 })
        } else {
          t.to({}, { duration: reduced ? 0 : op.wait })
        }
      }
      t.to(packet.current, { opacity: 0, duration: 0.3 })
      tl.current = t
    },
    [pos, reduced, flow],
  )

  useEffect(() => {
    if (autoPlay && !started.current) {
      started.current = true
      run(keys[0])
    }
  }, [autoPlay, run, keys])

  useEffect(() => () => void tl.current?.kill(), [])

  // Reset when the layout flips between wide and narrow.
  useEffect(() => {
    tl.current?.kill()
    setRunning(false)
    gsap.set(packet.current, { opacity: 0 })
  }, [narrow])

  const wires = NODES.slice(1).map((b, i) => [NODES[i].id, b.id] as const)
  const subs = flow.scenarios[scenario]?.subs ?? {}

  return (
    <div className="rounded-2xl border border-rule bg-panel p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Heading className="text-lg font-bold">{flow.title}</Heading>
          <p className="max-w-[60ch] text-sm text-slate">{flow.intro}</p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <ToggleGroup.Root
            type="single"
            value={scenario}
            onValueChange={(v) => v && setScenario(v)}
            aria-label="Scenario"
            className="flex max-w-full overflow-x-auto rounded-full border border-rule bg-paper p-1 [scrollbar-width:none]"
          >
            {keys.map((k) => (
              <ToggleGroup.Item
                key={k}
                value={k}
                className="shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium sm:py-1.5 text-slate transition-colors hover:text-ink data-[state=on]:bg-ink data-[state=on]:text-paper"
              >
                {flow.scenarios[k].label}
              </ToggleGroup.Item>
            ))}
          </ToggleGroup.Root>
          <button
            type="button"
            onClick={() => run(scenario)}
            className="inline-flex items-center gap-2 rounded-full bg-carbon px-4 py-2 text-sm font-semibold text-on-carbon transition-opacity hover:opacity-90"
          >
            {running ? <RotateCcw className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
            {running ? 'Restart' : flow.runLabel}
          </button>
        </div>
      </div>

      <div className={`mt-5 grid gap-5 ${n > 4 ? "" : "lg:grid-cols-[minmax(0,1fr)_18rem]"}`}>
        <svg viewBox={`0 0 ${W} ${H}`} className="ledger-ruled h-auto w-full rounded-xl" role="img" aria-label={flow.ariaLabel}>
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
          {NODES.map((node) => {
            const p = pos(node.id)
            const s = statusStyle[status[node.id]]
            return (
              <HoverCard.Root key={node.id} openDelay={120} closeDelay={80} open={tip === node.id} onOpenChange={(o) => setTip((t) => (o ? node.id : t === node.id ? null : t))}>
                <HoverCard.Trigger asChild>
                  <g tabIndex={0} onClick={() => setTip(node.id)} className="cursor-help outline-none [&:focus-visible_rect]:stroke-[var(--carbon)]" aria-label={`${node.title}: ${node.about}`}>
                    <rect
                      x={p.x - box.w / 2} y={p.y - box.h / 2} width={box.w} height={box.h} rx={14}
                      fill={s.fill} stroke={s.stroke} strokeWidth={2}
                      style={{ transition: 'fill 0.3s, stroke 0.3s' }}
                    />
                    <node.Icon x={p.x - box.w / 2 + 16} y={p.y - 12} width={24} height={24} color="var(--ink)" strokeWidth={1.75} aria-hidden />
                    <text x={p.x - box.w / 2 + 52} y={p.y - 3} fill="var(--ink)" fontSize={17} fontWeight={700}>{node.title}</text>
                    <text x={p.x - box.w / 2 + 52} y={p.y + 19} fill="var(--slate)" fontSize={14}>{subs[node.id] ?? node.sub}</text>
                  </g>
                </HoverCard.Trigger>
                <HoverCard.Portal>
                  <HoverCard.Content
                    side="bottom"
                    sideOffset={8}
                    collisionPadding={12}
                    className="z-50 max-w-64 rounded-xl border border-rule bg-panel p-3 text-sm text-ink shadow-lg data-[state=open]:animate-in"
                  >
                    <p className="font-semibold">{node.title}</p>
                    <p className="mt-1 text-slate">{node.about}</p>
                  </HoverCard.Content>
                </HoverCard.Portal>
              </HoverCard.Root>
            )
          })}
          <circle ref={packet} r={9} fill="var(--carbon)" stroke="var(--panel)" strokeWidth={3} opacity={0} />
        </svg>

        <div className="min-h-40 rounded-xl border border-rule bg-paper p-3" aria-live="polite">
          <p className="mb-2 text-xs font-semibold text-slate">Event log</p>
          {log.length === 0 && <p className="text-sm text-slate">{flow.emptyLog}</p>}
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
