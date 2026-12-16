/**
 * @file The documents still match the repository. In the Markdown files, every link and every
 * path in backticks leads to a file that exists, every name placed in a file ("`planSheet`
 * in `src/render/sheet.ts`") is in that file, and every document is in the map of README.md and
 * in the table of CONTRIBUTING.md. Everywhere, code comments included, every section cited by
 * name ("Guards" in CONTRIBUTING.md, or (see "Guards") within its own document) is a heading of
 * that document. A renamed file, function or heading then fails here instead of leaving a
 * document wrong. See CONTRIBUTING.md, "Where things are written".
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, posix, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = fileURLToPath(new URL('../..', import.meta.url))

/** Folders with no documents of the project in them: dependencies, builds, test output. */
const SKIPPED = new Set([
  '.git',
  'node_modules',
  'dist',
  'dev-dist',
  'coverage',
  'test-results',
  'playwright-report',
  'blob-report',
])

/** Every file and folder of the repository, as paths from its root with `/`. */
function walk(dir = ROOT, found: { files: string[]; dirs: string[] } = { files: [], dirs: [] }) {
  for (const name of readdirSync(dir)) {
    if (SKIPPED.has(name)) continue
    const full = join(dir, name)
    const path = relative(ROOT, full).split(sep).join('/')
    if (statSync(full).isDirectory()) {
      found.dirs.push(path)
      walk(full, found)
    } else found.files.push(path)
  }
  return found
}

const { files: FILES, dirs: DIRS } = walk()
const DOCUMENTS = FILES.filter((path) => path.endsWith('.md'))
/** The code and configuration files whose comments can cite a document. */
const SOURCES = FILES.filter((path) => /\.(ts|vue|css|ya?ml|html)$/.test(path))

const read = (path: string): string => readFileSync(join(ROOT, path), 'utf8')

/** File extensions that make a word in backticks a path to check. */
const PATH_EXTENSION = /\.(ts|vue|css|md|json|svg|png|ya?ml|html)$/
/** Folders a path in backticks can start from, even without an extension. */
const PATH_ROOTS = /^(src|e2e|public|scripts|\.github)\//

/**
 * The file or folder a document means by `path`: relative to the document, from the root, or,
 * for a bare name like `decks.spec.ts`, any file of that name. Undefined if there is none.
 */
function resolvePath(path: string, from: string): string | undefined {
  const clean = path.replace(/\/$/, '')
  const candidates = [posix.join(posix.dirname(from), clean), posix.normalize(clean)]
  const exact = candidates.find((c) => FILES.includes(c) || DIRS.includes(c))
  if (exact) return exact
  if (PATH_ROOTS.test(path)) return undefined
  return [...FILES, ...DIRS].find((p) => p.endsWith(`/${clean}`))
}

/** A document's text without its code blocks, in one line. */
const prose = (text: string): string => text.replace(/^```[\s\S]*?^```/gm, '').replace(/\s+/g, ' ')

/** A code file's text in one line, without the comment markers at the start of its lines. */
const comments = (text: string): string =>
  text.replace(/^\s*(\*|\/\/|#|<!--)?/gm, '').replace(/\s+/g, ' ')

/**
 * The sections a document has: its headings, and the bold lines that head a group of rules
 * ("**Keyboard**"), without their formatting.
 */
function sectionsOf(path: string): Set<string> {
  const names = read(path)
    .split('\n')
    .map((line) => /^#{1,6}\s+(.*?)\s*#*$/.exec(line)?.[1] ?? /^\*\*([^*]+)\*\*$/.exec(line)?.[1])
    .filter((name): name is string => name !== undefined)
    .map((name) => name.replace(/[`*_]/g, ''))
  return new Set(names)
}

/** A document named in prose: `X.md`, in backticks or not, maybe a link. */
const DOC = String.raw`\[?\x60?([\w./-]+\.md)\x60?\]?(?:\([^)]*\))?`
/** "Section" in DOC. */
const SECTION_IN = new RegExp(String.raw`"([^"]+)" in ${DOC}`, 'g')
/** DOC ("Section" and "Other"), or DOC, "Section". */
const DOC_SECTIONS = new RegExp(String.raw`${DOC},? \(?((?:"[^"]+"(?:,? (?:and|or) |, )?)+)`, 'g')

/** see "Section", with no document after it: a section of the document it is written in. */
const SEE_SECTION = new RegExp(String.raw`\bsee "([^"]+)"(?! in ${DOC})`, 'g')

/**
 * Every section a text cites, as [document, section] pairs. In a document, a section cited
 * without one (see "Section") is the document's own, and comes with a null document.
 */
function citedSections(text: string, isDocument: boolean): [string | null, string][] {
  const cited: [string | null, string][] = []
  for (const [, section, doc] of text.matchAll(SECTION_IN)) cited.push([doc!, section!])
  for (const [, doc, list] of text.matchAll(DOC_SECTIONS)) {
    for (const [, section] of list!.matchAll(/"([^"]+)"/g)) cited.push([doc!, section!])
  }
  if (isDocument) for (const [, section] of text.matchAll(SEE_SECTION)) cited.push([null, section!])
  return cited
}

describe('the documents', () => {
  it('link only to files that exist', () => {
    const broken: string[] = []
    for (const doc of DOCUMENTS) {
      const text = prose(read(doc))
      const targets = [
        ...[...text.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]!),
        ...[...text.matchAll(/\b(?:src|srcset|href)="([^"]+)"/g)].map((m) => m[1]!),
      ]
      for (const target of targets) {
        if (/^([a-z]+:|#)/.test(target)) continue
        const path = target.replace(/#.*$/, '')
        if (!existsSync(join(ROOT, dirname(doc), path))) broken.push(`${doc}: ${target}`)
      }
    }
    expect(broken).toEqual([])
  })

  it('name only files and folders that exist', () => {
    const missing: string[] = []
    for (const doc of DOCUMENTS) {
      for (const [, word] of prose(read(doc)).matchAll(/`([^`\s]+)`/g)) {
        // Placeholders, patterns and URLs aren't paths of the repository.
        if (/[<>*{}$=:()]/.test(word!)) continue
        if (!PATH_EXTENSION.test(word!) && !PATH_ROOTS.test(word!)) continue
        if (!resolvePath(word!, doc)) missing.push(`${doc}: ${word}`)
      }
    }
    expect(missing).toEqual([])
  })

  it('place functions and constants in the files that have them', () => {
    const misplaced: string[] = []
    const placed = new RegExp(
      String.raw`\x60(\w+)(?:\(\))?\x60,? (?:in|from|\() ?\[?\x60([\w./-]+\.\w+)\x60`,
      'g',
    )
    for (const doc of DOCUMENTS) {
      for (const [, name, file] of prose(read(doc)).matchAll(placed)) {
        const path = resolvePath(file!, doc)
        if (path && !new RegExp(String.raw`\b${name}\b`).test(read(path))) {
          misplaced.push(`${doc}: ${name} isn't in ${path}`)
        }
      }
    }
    expect(misplaced).toEqual([])
  })

  it('are all in the map of README.md and the table of CONTRIBUTING.md', () => {
    const map = read('README.md')
    const table = /## Where things are written\n([\s\S]*?)\n## /.exec(read('CONTRIBUTING.md'))?.[1]
    expect(table, 'CONTRIBUTING.md has "Where things are written"').toBeDefined()
    const missing: string[] = []
    // The guides at the root, and the README of a folder.
    for (const doc of DOCUMENTS.filter((p) => !p.includes('/') || p.endsWith('/README.md'))) {
      const folder = posix.dirname(doc)
      if (doc !== 'README.md' && doc !== 'CLAUDE.md' && !map.includes(`](${doc})`)) {
        missing.push(`README.md doesn't link to ${doc}`)
      }
      const named = folder === '.' ? `\`${doc}\`` : `\`${folder}/\``
      if (doc !== 'CONTRIBUTING.md' && !table!.includes(named)) {
        missing.push(`CONTRIBUTING.md doesn't name ${named}`)
      }
    }
    expect(missing).toEqual([])
  })

  it('cite sections by the names they have, in documents and in code', () => {
    const wrong: string[] = []
    const texts = [
      ...DOCUMENTS.map((path) => [path, prose(read(path)), true] as const),
      ...SOURCES.map((path) => [path, comments(read(path)), false] as const),
    ]
    for (const [path, text, isDocument] of texts) {
      for (const [doc, section] of citedSections(text, isDocument)) {
        const target = doc === null ? path : resolvePath(doc, path)
        if (!target) wrong.push(`${path}: no document ${doc}`)
        else if (!sectionsOf(target).has(section))
          wrong.push(`${path}: no "${section}" in ${target}`)
      }
    }
    expect(wrong).toEqual([])
  })
})
