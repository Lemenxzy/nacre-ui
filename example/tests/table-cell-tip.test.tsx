// covers: QueryTable
import { expect, open, test } from './app'
import { onRealTarget } from 'nacre-ui/testing'
import { realTest } from './real'
import { windowTest } from './window'

/** 字里的换行、提示里长句自己断的行都不算 */
const flat = (text: string) => text.replace(/\n/g, '')

const table = async (page = 'table-cell-tip', width = 1100, mixedWidth?: number) => {
  const app = await open(`./fixtures/${page}.tsx`, { platform: 'macos', colorScheme: 'light', width, height: page === 'table-cell-tip-fit' ? 400 : 340, host: { params: { mixedWidth } } })
  await app.waitFor('text:客户')
  await app.wait(300)
  /** 停到这一格上，弹出来几条和它一样的字 */
  const tips = async (start: string) => {
    const text = app.texts().find((one) => one.startsWith(start))!
    const same = () => app.texts().filter((one) => flat(one) === flat(text)).length
    await app.hover('text:客户')
    await app.wait(150)
    const before = same()
    await app.hover(`text:${text}`)
    await app.wait(800)
    return same() - before
  }
  return { app, tips }
}

// 无头的每个字都按 0.55em 排，窄字母那一格只有真的排版才放得下，要 --target web、--target macos 才查
test('表格里默认画的字放得下，悬停不弹一样的提示：不写列宽的、按内容定宽的也是（6.6）', async () => {
  const { app, tips } = await table()
  for (const start of ['林嘉怡', '已开户', '2026/', ...((await onRealTarget(app)) ? ['illi'] : [])]) expect([start, await tips(start)]).toEqual([start, 0])
})

test('表格里默认画的字放不下，悬停看全文：不写列宽的、写了的、两行的（6.6）', async () => {
  const { tips } = await table()
  for (const start of ['甲', '乙', '丙']) expect([start, await tips(start)]).toEqual([start, 1])
})

// 首列画 500 字重、金额画等宽数字，表格定宽时都按细的量，列就比字窄。无头的每个字一样宽，这两格和表情那一格要 --target web、--target macos 才查得出
test('按内容定宽的列也会放不下：英文名、金额、表格没量到的那一行，悬停照样看全文（6.6）', async () => {
  const { app, tips } = await table('table-cell-tip-fit')
  const real = (await onRealTarget(app)) ? 1 : 0
  const seen = { name: await tips('Alexander'), money: await tips('1,118'), far: 0 }
  await app.press('text:Alexander Hamilton')
  await app.keyboard.press('end')
  await app.waitFor('text:末行')
  seen.far = await tips('客户说')
  expect(seen).toEqual({ name: real, money: real, far: 1 })
})

test('字里有换行、有表情的也不漏：一行的格子只画第一行，表情比字宽；末尾多一个换行的不算（6.6）', async () => {
  const { app, tips } = await table('table-cell-tip-fit')
  const real = (await onRealTarget(app)) ? 1 : 0
  expect({ broken: await tips('已打过'), party: await tips('🎉'), mark: await tips('✅') }).toEqual({ broken: 1, party: real, mark: 0 })
})

// 自动列宽在 103 左右。中西文间距随系统变化，比较同一窗口里一行排完要多宽，另用固定列宽把截断和放得下都测到。
windowTest('混排的入账金额按内容定宽，画不全时悬停看全文，画得全时不弹（6.6）', async () => {
  const { app, tips } = await table('table-cell-tip-fit')
  const shown = app.layout('text:入金 1,111.11 HKD')!.width
  const mixed = await tips('入金')
  await app.host.send('measure', {})
  await app.waitFor('id:mixed-natural')
  const natural = app.layout('id:mixed-natural')!.width
  expect({ natural, shown, mixed }).toEqual({ natural, shown, mixed: natural > shown ? 1 : 0 })
})

windowTest('同一笔入账金额放在窄列要提示全文，宽列不重复提示（6.6）', async () => {
  for (const width of [100, 170]) {
    const { tips } = await table('table-cell-tip-fit', 1200, width)
    expect([width, await tips('入金')]).toEqual([width, width === 100 ? 1 : 0])
  }
})

const macTest = await realTest('./fixtures/table-cell-tip-fit.tsx', 'macos')
macTest('真窗口里表情截断了，悬停看全文，按内容定宽的中文列放得下，不弹（6.6）', async () => {
  const { tips } = await table('table-cell-tip-fit')
  expect({ cheer: await tips('客户🎉'), plain: await tips('银行说') }).toEqual({ cheer: 1, plain: 0 })
})

// 无头的汉字也只有 0.55em 宽，中文那一格一行就放得下，要 --target web、--target macos 才查得出
test('两行的格子，断不开的词让前一行空出一截、放不下的，悬停看全文；一行就放得下的不弹（6.6）', async () => {
  const { app, tips } = await table('table-cell-tip-tight')
  const real = (await onRealTarget(app)) ? 1 : 0
  expect({ word: await tips('Paid auth'), wrap: await tips('转接失败'), nbsp: await tips('Paid 10'), short: await tips('已开户') }).toEqual({ word: 1, wrap: real, nbsp: 1, short: 0 })
})

// 只有浏览器这样：格宽往下取整，字宽另有零头，量出来刚好放得下的，画出来已经是省略号；两行的折行也和估的不一样。要 --target web 才查
const webTest = await realTest('./fixtures/table-cell-tip-tight.tsx', 'web')
webTest('网页上字和格子差不到 1、两行差一点、字里有制表符，悬停都看全文；放得下的不弹（6.6）', async () => {
  const { tips } = await table('table-cell-tip-tight')
  expect({ count: await tips('已添加'), reason: await tips('No failure'), tab: await tips('入金'), short: await tips('已开户') }).toEqual({ count: 1, reason: 1, tab: 1, short: 0 })
})
