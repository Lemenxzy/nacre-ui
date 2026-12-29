import { expect, open, test } from './app'

// TEXT_SIZE 按端取字阶：smallLoose 桌面 12 / 18、手机 14 / 22，字号与行高打包，不在 small 上叠 leading。
// 手机档用触屏预览 fixture（同 MobilePreview），headless 与 --target macos 都能跑。
const height = async (fixture: 'text-size' | 'text-size-touch', id: string) => {
  // 视口给足，两段文字都是单行，量到的高就是行高
  const app = await open(`./fixtures/${fixture}.tsx`, { platform: 'macos', colorScheme: 'light', width: 600, height: 300 })
  await app.waitFor(`id:${id}`)
  return Math.round(app.layout(`id:${id}`)!.height)
}

test('TEXT_SIZE.smallLoose：桌面行高 18，比 small 的 16 松一档', async () => {
  expect(await height('text-size', 'small')).toBe(16)
  expect(await height('text-size', 'small-loose')).toBe(18)
})

test('TEXT_SIZE.smallLoose：触屏行高 22，比 m-small 松', async () => {
  const loose = await height('text-size-touch', 'small-loose')
  expect(loose).toBe(22)
  expect(loose).toBeGreaterThan(await height('text-size-touch', 'small'))
})

test('TEXT_SIZE.smallLoose：折行后每行都是宽松行高（桌面 18、触屏 22），多行不被裁', async () => {
  // 长句在窄框里一定折行（headless 与真窗口字宽不同，行数可能不同）：高度是行高的整数倍、至少两行
  const desk = await height('text-size', 'small-loose-wrap')
  expect(desk).toBeGreaterThanOrEqual(36)
  expect(desk % 18).toBe(0)
  const touch = await height('text-size-touch', 'small-loose-wrap')
  expect(touch).toBeGreaterThanOrEqual(44)
  expect(touch % 22).toBe(0)
})
