// t() for text with markup inside it: the placeholders may be React elements,
// so a sentence with a bold or linked part stays one sentence for the
// translator, who can move the part wherever their language puts it.
//
//   tr("{streak} · back tomorrow", { streak: <strong>{t("{n}-day streak", { n })}</strong> })
import { createElement, Fragment, useEffect, useSyncExternalStore } from "react"
import type { ReactNode } from "react"
import { languageDataVersion, loadLanguageData, onLanguageData, t } from "./index"
import type { Key } from "./index"

export function tr(key: Key, vars: Record<string, ReactNode>): ReactNode {
  const plain: Record<string, string | number> = {}
  for (const [k, v] of Object.entries(vars)) if (typeof v === "string" || typeof v === "number") plain[k] = v
  // Translate with the plain values filled in; the elements stay as {name}
  // (or {name:gen}: an element keeps its own form).
  const text = t(key, plain)
  const parts: ReactNode[] = []
  let at = 0
  for (const m of text.matchAll(/\{(\w+)(?::[a-z]+)?\}/g)) {
    const name = m[1]
    if (!(name in vars)) continue
    parts.push(text.slice(at, m.index), vars[name])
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
