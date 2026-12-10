// t() for text with markup inside it: the placeholders may be React elements,
// so a sentence with a bold or linked part stays one sentence for the
// translator, who can move the part wherever their language puts it.
//
//   tr("{streak} · back tomorrow", { streak: <strong>{t("{n}-day streak", { n })}</strong> })
import { cloneElement, createElement, Fragment, isValidElement, useEffect, useSyncExternalStore } from "react"
import type { ReactElement, ReactNode } from "react"
import { languageDataVersion, loadLanguageData, onLanguageData, t } from "./index"
import type { Key } from "./index"
import { PLACED, PLACED_END } from "./grammar"

// A placeholder's element and the text the translation puts there: an element
// left as {name} (or {name:gen}), or a name it wraps, between marks.
const PART = new RegExp(`${PLACED}([^${PLACED}]*?)([\\u${PLACED_END.toString(16)}-\\u${(PLACED_END + 0xff).toString(16)}])|\\{(\\w+)(?::[a-z]+)?\\}`, "gu")

/** The plain text an element wraps (<b>{country}</b> → "Polska"), else null. */
function wrapped(v: ReactNode): string | null {
  if (!isValidElement(v)) return null
  const children = (v.props as { children?: unknown }).children
  return typeof children === "string" ? children : null
}

export function tr(key: Key, vars: Record<string, ReactNode>): ReactNode {
  const plain: Record<string, string | number> = {}
  // An element around a plain name (<b>{country}</b>) goes in as its text,
  // between marks (./grammar.ts → PLACED), so the translation's form
  // ({country:gen} → "Polski") and the rules after filling (Polish "w" → "na")
  // apply to it as to any name; the element then wraps what came out. Any
  // other element stays {name} (or {name:gen}: it keeps its own form).
  const elements: ReactElement[] = []
  for (const [k, v] of Object.entries(vars)) {
    if (typeof v === "string" || typeof v === "number") { plain[k] = v; continue }
    const text = elements.length < 0x100 ? wrapped(v) : null
    if (text === null) continue
    plain[k] = PLACED + text + String.fromCharCode(PLACED_END + elements.length)
    elements.push(v as ReactElement)
  }
  const text = t(key, plain)
  const parts: ReactNode[] = []
  let at = 0
  for (const m of text.matchAll(PART)) {
    let part: ReactNode
    if (m[3] === undefined) part = cloneElement(elements[m[2].charCodeAt(0) - PLACED_END], undefined, m[1])
    else if (m[3] in vars) part = vars[m[3]]
    else continue
    parts.push(text.slice(at, m.index), part)
    at = m.index! + m[0].length
  }
  parts.push(text.slice(at))
  return createElement(Fragment, null, ...parts)
}

/** For the App root: loads the language's data parts (facts, Codex overviews,
 *  news…) once the first render is on screen, and re-renders when they
 *  arrive, so their text turns from English into the language in use. One
 *  re-render, once; nothing happens in English. */
export function useLanguageData(): number {
  const version = useSyncExternalStore(onLanguageData, languageDataVersion, languageDataVersion)
  useEffect(() => { void loadLanguageData() }, [])
  return version
}
