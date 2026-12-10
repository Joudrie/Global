// Italian's data parts: every country's fun fact and tip (./it/facts.ts),
// and the Codex overviews, Flag News, World Cup and Atlas texts
// (./it/content.ts). Their own chunk, loaded right after the first render
// (languages.ts → loadData; loadLanguageData() in ./index.ts), so the core
// that blocks the first paint stays small. Until it arrives those texts show
// in English.
import { mergeParts } from "./types"
import facts from "./it/facts"
import content from "./it/content"

export default mergeParts([facts, content])
