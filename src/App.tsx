import { useCallback, useEffect, useState } from 'react'
import { SmoothScroll } from './lib/smooth'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { About } from './components/About'
import { Experience } from './components/Experience'
import { Projects } from './components/Projects'
import { Skills } from './components/Skills'
import { Simulations } from './components/Simulations'
import { Story } from './components/Story'
import { Contact } from './components/Contact'
import { CommandMenu } from './components/CommandMenu'

export default function App() {
  const [dark, setDark] = useState(() => typeof document !== 'undefined' && document.documentElement.classList.contains('dark'))
  const [menu, setMenu] = useState(false)

  const toggleTheme = useCallback(() => {
    setDark((d) => {
      const next = !d
      document.documentElement.classList.toggle('dark', next)
      try {
        localStorage.setItem('theme', next ? 'dark' : 'light')
      } catch {
        /* storage unavailable */
      }
      return next
    })
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setMenu((m) => !m)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <SmoothScroll>
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        Skip to content
      </a>
      <Nav dark={dark} toggleTheme={toggleTheme} openMenu={() => setMenu(true)} />
      <main>
        <Hero />
        <Story />
        <div className="border-t border-rule">
          <About />
        </div>
        <div className="border-t border-rule">
          <Experience />
        </div>
        <div className="border-t border-rule">
          <Projects />
        </div>
        <div className="border-t border-rule">
          <Simulations />
        </div>
        <div className="border-t border-rule">
          <Skills />
        </div>
        <Contact />
      </main>
      <footer className="bg-ink pb-10 text-paper/60">
        <div className="mx-auto flex w-[min(1180px,100%-2.5rem)] flex-wrap justify-between gap-3 border-t border-paper/15 pt-6 text-sm">
          <span>Fredrick Ochieng, Nairobi, Kenya</span>
          <span className="hidden [@media(pointer:fine)]:inline">Press {navigator.platform.includes('Mac') ? '⌘K' : 'Ctrl K'} to jump anywhere</span>
        </div>
      </footer>
      <CommandMenu open={menu} onOpenChange={setMenu} toggleTheme={toggleTheme} />
    </SmoothScroll>
  )
}
