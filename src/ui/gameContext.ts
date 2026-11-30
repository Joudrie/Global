import { createContext } from "react"

/** The game on screen: App.tsx provides it from the registry entry of the
 *  open screen, so a result screen's Share result button (components/gameUi.tsx)
 *  knows which game to name and link without each game passing it. Null on
 *  screens that aren't a registry game. Kept tiny: App's first load imports it. */
export interface GameRef { id: string; title: string }
export const GameContext = createContext<GameRef | null>(null)
