import { inflateSync } from 'zlib'

/** 读截图（PNG；手机截图是 16 位，只取高 8 位）：多宽、一个像素的红绿蓝。真窗口动过的画布会带 ±1 的抖动，比颜色要留余量，不能逐字节比 */
export function readPng(png: Uint8Array): { width: number; at: (x: number, y: number) => number[] } {
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength)
  const packed: number[] = []
  let width = 0
  let bpp = 0
  /** 一个颜色分量占几个字节 */
  let depth = 1
  for (let at = 8; at < png.length; at += 12 + view.getUint32(at)) {
    const size = view.getUint32(at)
    const kind = String.fromCharCode(...png.subarray(at + 4, at + 8))
    if (kind === 'IHDR') {
      width = view.getUint32(at + 8)
      if ((png[at + 16] !== 8 && png[at + 16] !== 16) || (png[at + 17] !== 2 && png[at + 17] !== 6)) throw new Error('只认 8 位、16 位的 RGB / RGBA')
      depth = png[at + 16]! / 8
      bpp = (png[at + 17] === 6 ? 4 : 3) * depth
    }
    if (kind === 'IDAT') for (const byte of png.subarray(at + 8, at + 8 + size)) packed.push(byte)
  }
  const raw = inflateSync(new Uint8Array(packed))
  const stride = width * bpp
  const rows: Uint8Array[] = []
  /** 一行一行还原，只还原到要看的那一行 */
  const row = (y: number) => {
    for (let r = rows.length; r <= y; r++) {
      const at = r * (stride + 1)
      const line = new Uint8Array(raw.subarray(at + 1, at + 1 + stride))
      const up = rows[r - 1] ?? new Uint8Array(stride)
      const filter = raw[at]
      for (let i = 0; filter && i < stride; i++) {
        const a = i < bpp ? 0 : line[i - bpp]
        const b = up[i]
        const c = i < bpp ? 0 : up[i - bpp]
        const [pa, pb, pc] = [Math.abs(b - c), Math.abs(a - c), Math.abs(a + b - 2 * c)]
        line[i] += filter === 1 ? a : filter === 2 ? b : filter === 3 ? (a + b) >> 1 : pa <= pb && pa <= pc ? a : pb <= pc ? b : c
      }
      rows.push(line)
    }
    return rows[y]
  }
  return { width, at: (x, y) => [0, 1, 2].map((i) => row(Math.round(y))[Math.round(x) * bpp + i * depth]!) }
}
