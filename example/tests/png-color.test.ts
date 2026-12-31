// covers: Sparkline
import { expect, test } from 'nsh/test'
import { screenshotToSrgb } from './pngColor'

// 这里只测 IDAT 之前色域块的判定。跳过签名和 CRC，iCCP 留空以验证先核对所有标记再解压。
// 真窗的完整 ICC 矩阵和色值由 sparkline-color 覆盖。
const chunk = (kind: string, ...bytes: number[]) => [0, 0, 0, bytes.length, ...[...kind].map((c) => c.charCodeAt(0)), ...bytes, 0, 0, 0, 0]
const header = (...chunks: number[][]) => new Uint8Array([...new Uint8Array(8), ...chunks.flat(), ...chunk('IDAT')])
const srgb = chunk('sRGB', 0)
const profile = chunk('iCCP', 65, 0, 0)

test('未标注或明确为全范围 sRGB 的截图保留原色', () => {
  const rgb = [248, 73, 100]
  const known = chunk('cICP', 1, 13, 0, 1)
  for (const png of [header(), header(srgb), header(known), header(known, srgb)]) {
    expect(screenshotToSrgb(png)(rgb)).toEqual(rgb)
  }
})

test('未知 cICP 不能被前后的 sRGB 或 iCCP 覆盖', () => {
  for (const other of [srgb, profile]) {
    for (const tag of [chunk('cICP', 255, 13, 0, 1), chunk('cICP', 1, 13, 0), chunk('cICP', 1, 13, 0, 0)]) {
      expect(() => screenshotToSrgb(header(other, tag))).toThrow('cICP')
      expect(() => screenshotToSrgb(header(tag, other))).toThrow('cICP')
    }
  }
  expect(() => screenshotToSrgb(header(chunk('cICP', 12, 13, 0, 1), srgb))).toThrow('cICP')
})
