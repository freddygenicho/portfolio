import { renderToString } from 'react-dom/server'
import App from './App'

/** Renders the page to static HTML at build time so crawlers and link previews see real content. */
export function render() {
  return renderToString(<App />)
}
