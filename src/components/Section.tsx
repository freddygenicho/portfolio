import type { ReactNode } from 'react'

/** A page section with a heading and optional intro. */
export function Section({ id, title, intro, children }: { id: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto w-[min(1180px,100%-2.5rem)]">
        <h2 className="text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.05] font-extrabold tracking-[-0.03em]">{title}</h2>
        {intro && <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-slate">{intro}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  )
}
