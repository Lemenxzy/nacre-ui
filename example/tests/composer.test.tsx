// covers: ComposerFrame
import { expect, open, test } from './app'
import { realPlatform } from 'nacre-ui/testing'
import { openPage } from './gallery'

test('ComposerFrame：chip 可删；有内容才可发，Return 与发送钮都提交并清空', async () => {
  const app = await openPage('composer')
  await app.waitFor('id:demo-composer-frame-input')
  expect(app.count('id:demo-composer-frame-chip')).toBe(1)
  expect(app.accessibility('id:demo-composer-frame-chip-remove')?.label).toBe('移除')
  await app.press('id:demo-composer-frame-chip-remove')
  await app.waitUntil(() => app.count('id:demo-composer-frame-chip') === 0)
  expect(app.enabled('id:demo-composer-frame-send')).toBe(false)
  await app.type('id:demo-composer-frame-input', '中签率')
  expect(app.enabled('id:demo-composer-frame-send')).toBe(true)
  await app.submit('id:demo-composer-frame-input')
  await app.waitUntil(() => app.texts().includes('已发送 1'))
  expect(app.value('id:demo-composer-frame-input')).toBe('')
  await app.type('id:demo-composer-frame-input', '再问')
  await app.press('id:demo-composer-frame-send')
  await app.waitUntil(() => app.texts().includes('已发送 2'))
})

test('ComposerFrame：输入随内容长高', async () => {
  const app = await openPage('composer')
  await app.waitFor('id:demo-composer-frame-input')
  const one = app.layout('id:demo-composer-frame')!.height
  expect(one).toBeGreaterThan(30)
  // 换行按 ⇧⏎：真窗口里字中间的换行按的是回车，等于发送
  for (const line of ['第一行', '第二行', '第三行']) {
    await app.type('id:demo-composer-frame-input', line)
    await app.keyboard.press('shift+enter')
  }
  await app.waitUntil(() => app.layout('id:demo-composer-frame')!.height > one + 10)
})

test('ComposerFrame：生成中行尾是停止钮，停下后换回发送', async () => {
  const app = await openPage('composer')
  await app.waitFor('id:demo-composer-streaming-stop')
  expect(app.accessibility('id:demo-composer-streaming-stop')?.label).toBe('停止')
  expect(app.shows('id:demo-composer-streaming-send')).toBe(false)
  await app.press('id:demo-composer-streaming-stop')
  await app.waitFor('id:demo-composer-streaming-send')
})

// 原来「会话已结束」和「可以打字」两种排法不一样高，按下按钮整页往上跳；按钮没了以后焦点也丢了，还得再点一下才能打字
test('ComposerFrame：disabled 只禁输入区，footer 里的按钮照常可点；重新发起后外框不变高，接着就能打字', async () => {
  const app = await openPage('composer')
  await app.waitFor('id:demo-composer-disabled-input')
  expect(app.enabled('id:demo-composer-disabled-input')).toBe(false)
  expect(app.enabled('id:demo-composer-start')).toBe(true)
  const before = app.layout('id:demo-composer-disabled')!
  await app.press('id:demo-composer-start')
  await app.waitUntil(() => app.enabled('id:demo-composer-disabled-input') === true)
  expect(app.shows('id:demo-composer-start')).toBe(false)
  expect(app.layout('id:demo-composer-disabled')!.height).toBe(before.height)
  expect(app.enabled('id:demo-composer-disabled-send')).toBe(false)
  await app.wait(50)
  for (const key of ['h', 'i']) await app.keyboard.press(key)
  await app.waitUntil(() => app.value('id:demo-composer-disabled-input') === 'hi')
  await app.press('id:demo-composer-disabled-send')
  expect(app.value('id:demo-composer-disabled-input')).toBe('')
})

const modes = () => open('./fixtures/composer-modes.tsx', { platform: 'macos', width: 560, height: 720 })

test('ComposerFrame：stacked 改叫 orientation，旧写法排出来一样；两个都给时 orientation 为准', async () => {
  const app = await modes()
  await app.waitFor('id:vertical-old')
  for (const name of ['new', 'old']) {
    expect(app.shows(`id:${name}-footer`)).toBe(true)
    expect(app.shows(`id:${name}-leading`)).toBe(false)
  }
  expect(app.shows('id:both-footer')).toBe(false)
  expect(app.shows('id:both-leading')).toBe(true)
  expect(app.layout('id:vertical-old')!.height).toBe(app.layout('id:vertical-new')!.height)
})

test('ComposerFrame：只读时没有引用删除钮、不能发，内容还在', async () => {
  const app = await modes()
  await app.waitFor('id:locked-input')
  expect(app.value('id:locked-input')).toBe('明天上午十点前答复')
  expect(app.shows('id:locked-chip')).toBe(true)
  expect(app.shows('id:locked-chip-remove')).toBe(false)
  expect(app.enabled('id:locked-send')).toBe(false)
  expect(app.enabled('id:locked-empty-send')).toBe(false)
})

test('ComposerFrame：放进 Field 时读它的标签；没给名字时不拿占位字顶替', async () => {
  const app = await modes()
  await app.waitFor('id:wrong-input')
  expect(app.accessibility('id:wrong-input')?.label).toBe('回复内容')
  expect(app.accessibility('id:unnamed-input')?.label ?? '').not.toBe('问点什么')
})

// 原来窄的地方占位字在框边硬切掉半个字，后面写了什么也看不到
test('ComposerFrame：占位字放不下时出省略号，悬停看全文；外框高度不变', async () => {
  const app = await open('./fixtures/composer-fit.tsx', { platform: 'macos', width: 640, height: 200, host: {} })
  await app.waitFor('id:fit-input')
  const full = app.texts('id:natural')[0]
  const height = app.layout('id:fit')!.height
  const tipped = async (width: number) => {
    await app.host.send('width', width)
    await app.wait(100)
    await app.hover('id:natural')
    await app.wait(300)
    await app.hover('id:fit-input')
    await app.wait(800)
    // 提示里的长句会折行
    return [app.texts().filter((text) => text.replaceAll('\n', '') === full).length === 2, app.layout('id:fit')!.height]
  }
  expect(await tipped(560)).toEqual([false, height])
  expect(await tipped(160)).toEqual([true, height])
})

/** 一句占位在几个宽度下：写出来的那段连省略号放得下，再多一个字就放不下。`letters` 一项是看着的一个字；不给宽度就每一种截法都在刚好放得下的宽度上试一遍，拆在一个字中间的截法也试：放得下它的地方，仍要停在前一个字。`written` 是写进去的原文，里面有换行时和拼起来的不一样 */
async function checkCut(letters: string[], widths?: number[], written = letters.join('')) {
  const app = await open('./fixtures/composer-fit.tsx', { platform: 'macos', width: 640, height: 220, host: {} })
  // 无头的排版不分行，看不到省略号
  if (!(await realPlatform(app))) return
  await app.waitFor('id:fit-input')
  /** 外框比输入框宽多少 */
  const chrome = app.layout('id:fit')!.width - app.layout('id:fit-input')!.width
  const cut = (count: number) => `${letters.slice(0, count).join('').trimEnd()}…`
  const widthOf = async (text: string) => {
    await app.host.send('probe', text)
    await app.wait(40)
    return Number(app.texts('id:exact')[0])
  }
  const all: number[] = []
  for (let count = 0; count < letters.length; count++) all.push(await widthOf(cut(count)))
  const torn: number[] = []
  if (!widths) for (const [at, letter] of letters.entries()) for (let part = 1; part < [...letter].length; part++) torn.push(await widthOf(`${letters.slice(0, at).join('')}${[...letter].slice(0, part).join('')}…`))
  const whole = await widthOf(letters.join(''))
  // 量完清掉，不然屏上这一句会被当成占位字
  await app.host.send('probe', '')
  await app.host.send('hint', written)
  // 少一个字、多一个省略号，可能比整句还宽：整句放得下的那几档本来就不截
  for (const width of widths ?? [...new Set([...all, ...torn].map((one) => Math.ceil(one * 2) / 2 + chrome))].filter((one) => one - chrome < whole)) {
    await app.host.send('width', width)
    await app.wait(120)
    const room = app.layout('id:fit-input')!.width
    const best = all.findLastIndex((one) => one <= room)
    expect([width, app.shows(`text:${cut(best)}`), app.shows(`text:${cut(best + 1)}`) && cut(best + 1) !== cut(best)]).toEqual([width, true, false])
  }
}

// 量字用的隐藏文字有好几行、好几千宽，不裁掉的话，外面的滚动区末尾多出一截空白
test('ComposerFrame：占位字放不下时，外面的滚动区不会多出能滚的空白', async () => {
  const app = await open('./fixtures/composer-scroll.tsx', { platform: 'macos', width: 400, height: 300 })
  await app.waitFor('id:last-input')
  await app.wait(200)
  const before = app.layout('id:last')!.y
  // 本来就滚不动：无头里滚一下会报错，真窗口里不动
  await app.scroll('id:scroll', 300).catch(() => {})
  await app.wait(200)
  expect(app.layout('id:last')!.y).toBe(before)
})

// 多行输入框把装不下的折到看不见的第二行。截出来的字宽出一两点，最后一个字就带着省略号一起不见，看着像硬切断的
test('ComposerFrame：截断的占位字连省略号都放得下，也没有多截（真窗口）', () => checkCut([...'输入回复，按回车发送，按住 Shift 再按回车换行'], [330, 240, 200, 180, 160]))

// 原来按平均字宽换算：数字、半角假名、韩文集中在一头时差出好几点，有的把省略号挤到第二行，有的多截几个字。
// 英文大写后面、标点后面接省略号，和省略号接在别处不一样宽，差一点整个末词就折下去
for (const text of ['请输入客户姓名或电话11111111111', '11111111111 或输入客户姓名', 'お客様の氏名をｶﾀｶﾅで入力', '搜索（选填）姓名，电话', 'Your name or account number', 'ToToToToToToTo'])
  test(`ComposerFrame：「${text}」在每个临界宽度上都截得正好（真窗口）`, () => checkCut([...text]))

// 「が」截成「か」、韩文截成另一个音节、键帽截成数字、一家人截成一个人，都成了另一个字
for (const [what, letters] of [
  ['浊点、拆开写的韩文', ['ひ', 'ら', 'か\u3099', 'な', '\u1112\u1161\u11ab', '\u1100\u1173\u11af', '名', '前']],
  ['键帽、一家人、肤色、国旗', ['搜', '索', '1\ufe0f\u20e3', '👨\u200d👩\u200d👧\u200d👦', '👍🏽', '🇭🇰', '联', '系', '人']],
  // 几个字母连成一个字；两个汉字中间夹着零宽连接符，还是两个字
  ['印地文、零宽连接符', ['客', '户', 'क्षि', 'क', 'क्षा', '姓', '名\u200d', '或', '电', '话']],
  ['爪哇文、韩文老写法的两个声母', ['搜', '索', '\ua9b2', '\ua98f\ua9c0\ua9b1', '\ua9ab', '\u1107\u1109\u1161\u11af', '名', '称']],
  // 梵文词尾的记号后面接汉字，是两个字
  ['基拉特文拆开写的元音、梵文后面接汉字', ['请', '输', '入', '\u{16d43}', '\u{16d63}\u{16d67}\u{16d67}', '名', 'त', 'म्', '称']],
] as const)
  test(`ComposerFrame：截断时不拆开组合字：${what}（真窗口）`, () => checkCut([...letters]))

// 两句的每一种截法都一样，不会重新排一遍：量好的宽认不出还能用的话，省略号从此不出来
test('ComposerFrame：占位字只换了最后一个字，省略号照样在（真窗口）', async () => {
  const app = await open('./fixtures/composer-fit.tsx', { platform: 'macos', width: 640, height: 220, host: {} })
  if (!(await realPlatform(app))) return
  await app.waitFor('id:fit-input')
  await app.host.send('width', 160)
  const seen: (string | undefined)[] = []
  for (const text of ['请输入客户姓名或电话', '请输入客户姓名或电邮', '请输入客户姓名或电话']) {
    await app.host.send('hint', text)
    await app.wait(200)
    seen.push([...text].map((_, count) => `${text.slice(0, count)}…`).findLast((one) => app.shows(`text:${one}`)))
  }
  expect(seen[0]).toBeTruthy()
  expect(seen).toEqual([seen[0], seen[0], seen[0]])
})

test('ComposerFrame：占位字写了换行也只占一行，连着的空格照原样留着', async () => {
  const app = await open('./fixtures/composer-fit.tsx', { platform: 'macos', width: 640, height: 220, host: {} })
  await app.waitFor('id:fit-input')
  // 排字时会断行的都要认，漏一种，量宽的行数就对不上，省略号从此不出来
  const missed: string[] = []
  for (const mark of ['\n', '\r\n', '\v', '\f', '\x85', '\u2028', '\u2029']) {
    await app.host.send('hint', `客户 ${mark} 姓名　　或电话`)
    await app.wait(100)
    if (!app.shows('id:fit-input >> text:客户 姓名　　或电话') && !app.shows('text:客户 姓名　　或电话')) missed.push(JSON.stringify(mark))
    await app.host.send('hint', '')
    await app.wait(40)
  }
  expect(missed).toEqual([])
})

test('ComposerFrame：占位字里有少见的换行符，放不下时省略号照样出来（真窗口）', () => checkCut([...'请输入客户姓名 或电话号码'], [200, 160], '请输入客户姓名\x85或电话号码'))
