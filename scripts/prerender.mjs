// Injects server-rendered markup into dist/index.html after `vite build`.
import { readFile, writeFile, rm } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const { render } = await import(pathToFileURL(resolve(root, 'dist-ssr/entry-server.js')).href)
const file = resolve(root, 'dist/index.html')
const html = await readFile(file, 'utf8')
const marker = '<div id="root"></div>'
if (!html.includes(marker)) throw new Error('root marker not found in dist/index.html')
await writeFile(file, html.replace(marker, `<div id="root">${render()}</div>`))
await rm(resolve(root, 'dist-ssr'), { recursive: true, force: true })
console.log('Prerendered dist/index.html')
