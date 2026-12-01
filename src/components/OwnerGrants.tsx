import { useEffect } from "react"
import { useAccount } from "../account/useAccount"
import { isOwnerView } from "../account/gifts"
import { unlockAll } from "../profile/achievements"

/* What the owner (the profile "sean", signed in) gets on any device: every
   achievement, unlocked for real and synced like any other unlock. Unlimited
   Flag Gacha pulls are the other half (hasUnlimitedPulls, in Flag Gacha).
   Renders nothing, and loads nothing for a signed-out player. A new
   achievement added later unlocks for the owner the next time this runs. */
export default function OwnerGrants() {
  const { view } = useAccount()
  const owner = isOwnerView(view)
  useEffect(() => { if (owner) unlockAll() }, [owner])
  return null
}
