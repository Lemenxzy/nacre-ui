import { inflateSync } from 'zlib'

const signature = (bytes: Uint8Array, at: number) => String.fromCharCode(...bytes.subarray(at, at + 4))
const fixed = (view: DataView, at: number) => view.getInt32(at) / 65536

/** ICC 曲线把一个通道的 8 位编码还原成线性强度。支持取样表、单一 gamma 和参数曲线。 */
function curve(tag: DataView) {
  const kind = signature(new Uint8Array(tag.buffer, tag.byteOffset, tag.byteLength), 0)
  if (kind === 'curv') {
    const count = tag.getUint32(8)
    if (count === 0) return (x: number) => x
    if (count === 1) return (x: number) => x ** (tag.getUint16(12) / 256)
    const sample = (i: number) => tag.getUint16(12 + 2 * i) / 65535
    return (x: number) => {
      const at = x * (count - 1)
      const i = Math.floor(at)
      return sample(i) + (sample(Math.ceil(at)) - sample(i)) * (at - i)
    }
  }
  if (kind === 'para') {
    const type = tag.getUint16(8)
    const [g, a, b, c, d, e, f] = Array.from({ length: [1, 3, 4, 5, 7][type] ?? 0 }, (_, i) => fixed(tag, 12 + 4 * i))
    if (type === 0) return (x: number) => x ** g
    if (type === 1 || type === 2) return (x: number) => Math.max(0, a * x + b) ** g + (c ?? 0)
    if (type === 3 || type === 4) return (x: number) => x < d ? c * x + (f ?? 0) : (a * x + b) ** g + (e ?? 0)
  }
  throw new Error('不支持这张截图的 ICC 曲线')
}

const encode = (linear: number) => Math.round(255 * Math.min(1, Math.max(0, linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055)))

/** RGB 矩阵型显示器配置。ICC 连接空间是 D50 XYZ，目标矩阵取自 LittleCMS 标准 sRGB 配置的 rXYZ、gXYZ、bXYZ 三列的逆，已含白点适配。 */
function matrixProfile(bytes: Uint8Array) {
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (signature(bytes, 36) !== 'acsp' || signature(bytes, 16) !== 'RGB ' || signature(bytes, 20) !== 'XYZ ') throw new Error('需要 RGB / XYZ 截图配置')
  const tags = new Map<string, DataView>()
  for (let i = 0; i < data.getUint32(128); i++) {
    const at = 132 + i * 12
    tags.set(signature(bytes, at), new DataView(bytes.buffer, bytes.byteOffset + data.getUint32(at + 4), data.getUint32(at + 8)))
  }
  if (tags.has('A2B0')) throw new Error('不支持查找表型 ICC 配置')
  const [red, green, blue] = ['r', 'g', 'b'].map((channel) => {
    const xyz = tags.get(channel + 'XYZ')!
    const intensity = curve(tags.get(channel + 'TRC')!)
    return Array.from({ length: 256 }, (_, i) => [8, 12, 16].map((at) => fixed(xyz, at) * intensity(i / 255)))
  })
  return ([r, g, b]: number[]) => {
    const [x, y, z] = red[r].map((v, i) => v + green[g][i] + blue[b][i])
    return [
      encode(3.13427431 * x - 1.61727402 * y - 0.4907348 * z),
      encode(-0.97879557 * x + 1.9161616 * y + 0.03345405 * z),
      encode(0.07197855 * x - 0.22898989 * y + 1.40574837 * z),
    ]
  }
}

/** 每张图单独读 iCCP。显式 sRGB 和未标注的浏览器截图直接读，无法识别的色域让测试报错。 */
export function screenshotToSrgb(png: Uint8Array) {
  const data = new DataView(png.buffer, png.byteOffset, png.byteLength)
  let profile: Uint8Array | undefined
  let p3 = false
  let tagged = false
  let srgb = false
  for (let at = 8; at < png.length; at += 12 + data.getUint32(at)) {
    const kind = signature(png, at + 4)
    if (kind === 'IDAT') break
    if (kind === 'iCCP') {
      const chunk = png.subarray(at + 8, at + 8 + data.getUint32(at))
      const end = chunk.indexOf(0)
      if (end < 1 || chunk[end + 1] !== 0) throw new Error('截图的 iCCP 压缩格式无效')
      profile = chunk.subarray(end + 2)
    }
    if (kind === 'cICP') {
      // 只识别全范围 RGB、sRGB 传递曲线。原色 1 是 sRGB，12 是 Display P3，仍按截图自己的 ICC 换算。
      const [primaries, transfer, matrix, full] = png.subarray(at + 8, at + 12)
      if (data.getUint32(at) !== 4 || transfer !== 13 || matrix !== 0 || full !== 1 || (primaries !== 1 && primaries !== 12)) {
        throw new Error('不支持截图的 cICP 色域')
      }
      if (primaries === 12) p3 = true
      else srgb = true
    }
    if (kind === 'sRGB') srgb = true
    if (kind === 'gAMA' || kind === 'cHRM') tagged = true
  }
  // iCCP 之后也可能还有 cICP，读完整个头再决定是否可以采样。
  if (profile) return matrixProfile(inflateSync(profile))
  if (p3) throw new Error('截图的 cICP 为 P3，但缺少 ICC 配置')
  if (tagged && !srgb) throw new Error('截图的色域不明')
  return (rgb: number[]) => rgb
}
