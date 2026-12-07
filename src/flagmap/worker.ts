// Flag Map's worker: fetches one level's TopoJSON and cuts it into what the
// GPU draws and what taps are tested against (build.ts), off the main thread
// so a pinch never stutters. With `globe`, the level's globe mesh too (only
// while the globe is shown).
import type { Topology } from "topojson-specification"
import type { LayerData } from "./types"
import { buildLayer } from "./build"

self.onmessage = async (e: MessageEvent<{ id: number; key: string; url: string; globe?: boolean }>) => {
  const { id, key, url, globe } = e.data
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`${res.status}`)
    const topo = (await res.json()) as Topology
    const layer: LayerData = { key, ...buildLayer(topo, !!globe) }
    const buffers = [layer.ringPos.buffer, ...layer.lods.flatMap(l => [l.fillPos.buffer, l.fillIdx.buffer, l.linePos.buffer, l.lineIdx.buffer]),
      ...(layer.globe ?? []).flatMap(g => [g.pos.buffer, g.idx.buffer, g.line.buffer, g.lineIdx.buffer]), ...(layer.caps ? [layer.caps.buffer] : [])]
    ;(self as unknown as Worker).postMessage({ id, layer }, buffers)
  } catch (err) {
    ;(self as unknown as Worker).postMessage({ id, error: String(err) })
  }
}
