// Portuguese's data parts: every country's fun fact and tip (./pt/facts.ts),
// and the Codex overviews, Flag News, World Cup and Atlas texts
// (./pt/content.ts). Their own chunk, loaded right after the first render
// (languages.ts → loadData; loadLanguageData() in ./index.ts), so the core
// that blocks the first paint stays small. Until it arrives those texts show
// in English.
import { mergeParts } from "./types"
import facts from "./pt/facts"
import content from "./pt/content"

export default mergeParts([facts, content])
