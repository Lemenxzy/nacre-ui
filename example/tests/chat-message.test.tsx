// covers: ChatMessage, ChatBubble, ChatDeliveryIndicator, ChatCollapsibleMessage
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('连续发送与重置时上一条保持原位，减少动态效果也能显示和撤下第二条', async () => {
  for (const reducedMotion of [false, true]) {
    const app = await open('./fixtures/chat-message-arrival.tsx', { platform: 'macos', width: 560, height: 320, clock: {}, reducedMotion })
    const first = app.layout('id:arrival-first')!
    await app.press('id:arrival-toggle')
    expect(app.layout('id:arrival-first')).toEqual(first)
    expect(app.shows('id:arrival-row >> text:请查收确认邮件。')).toBe(true)
    const next = app.layout('id:arrival-next')!
    expect(Math.abs(first.x + first.width - next.x - next.width)).toBeLessThan(1)
    expect(Math.abs(next.y - first.y - first.height - 4)).toBeLessThan(1)
    await app.press('id:arrival-toggle')
    expect(app.shows('id:arrival-next')).toBe(false)
    expect(app.layout('id:arrival-first')).toEqual(first)
  }
})

test('ChatMessage：对方气泡在左、我方在右；组首带作者，组间距大于组内间距，发送中向读屏报告忙碌', async () => {
  const app = await openPage('chat-message')
  expect(app.accessibility('id:demo-chat-out-2')?.busy).toBe(true)
  await app.waitFor('id:demo-chat')
  const demo = app.layout('id:demo-chat')!
  const inFirst = app.layout('id:demo-chat-in-1')!
  const out = app.layout('id:demo-chat-out-1 >> text:中签结果一般在上市前一个交易日晚上公布')!
  const inText = app.layout('id:demo-chat-in-1 >> text:那中签率大概多少？')!
  // 对方贴左、我方贴右：我方正文的右缘比对方正文的右缘更靠右，左缘也更靠右
  expect(out.x).toBeGreaterThan(inText.x)
  expect(out.x + out.width).toBeGreaterThan(demo.x + demo.width * 0.7)
  expect(inText.x).toBeLessThan(demo.x + demo.width * 0.3)
  expect(app.texts()).toContain('我')
  // 组首比组内多留组间距
  const gap = (a: string, b: string) => app.layout(b)!.y - (app.layout(a)!.y + app.layout(a)!.height)
  expect(app.layout('id:demo-chat-in-2')!.y).toBeGreaterThan(inFirst.y)
  // 量正文之间的空白：组间距在下一行的上内边距里，比行盒子会量成 0
  expect(gap('id:demo-chat-in-2 >> text:结果什么时候公布？', 'id:demo-chat-out-1 >> text:我')).toBeGreaterThan(
    gap('id:demo-chat-in-1 >> text:那中签率大概多少？', 'id:demo-chat-in-2 >> text:结果什么时候公布？'),
  )
  expect(app.viewStyle('id:demo-chat-out-2 >> text:稍后我把链接发给您')?.effectiveOpacity).toBe(1)
})

test('ChatMessage：组头（名字、时间）在组首气泡外上方，头像在组首与组头顶对齐，组内其余气泡不写时间；悬停只在气泡外侧出图标钮，正文位置稳定', async () => {
  const app = await openPage('chat-message')
  await app.waitFor('id:demo-chat-in-1-author')
  // 组头在气泡外：名字不进气泡，在气泡上方；组内第二条没有组头
  expect(app.shows('id:demo-chat-in-1-bubble >> id:demo-chat-in-1-author')).toBe(false)
  expect(app.layout('id:demo-chat-in-1-author')!.y + app.layout('id:demo-chat-in-1-author')!.height).toBeLessThanOrEqual(app.layout('id:demo-chat-in-1-bubble')!.y)
  expect(app.shows('id:demo-chat-in-2-bubble-header')).toBe(false)
  // 头像只在组首（in-1），顶边与组头齐平、在气泡左边
  const avatar = app.layout('id:demo-chat-in-avatar')!
  const head = app.layout('id:demo-chat-in-1-bubble-header')!
  expect(Math.abs(app.layout('id:demo-chat-in-1-author')!.x - app.layout('id:demo-chat-in-1-bubble')!.x)).toBeLessThanOrEqual(0.5)
  expect(Math.abs(avatar.y - head.y)).toBeLessThanOrEqual(0.5)
  expect(avatar.x + avatar.width).toBeLessThanOrEqual(app.layout('id:demo-chat-in-1-bubble')!.x)
  // 组内间距 4；没有尾巴
  expect(Math.abs(app.layout('id:demo-chat-in-2-bubble')!.y - (app.layout('id:demo-chat-in-1-bubble')!.y + app.layout('id:demo-chat-in-1-bubble')!.height) - 4)).toBeLessThanOrEqual(0.5)
  expect(app.shows('id:bubble-tail')).toBe(false)
  // 时间只在组头：组首有，组内第二条没有
  expect(app.shows('id:demo-chat-in-1-bubble-header >> id:demo-chat-group-time')).toBe(true)
  const text = 'id:demo-chat-in-2 >> text:结果什么时候公布？'
  const before = app.layout(text)!
  await app.hover(text)
  await app.waitFor('id:demo-chat-reply')
  expect(app.layout(text)).toEqual(before)
  // 工具条在对方气泡的右外侧，不压正文，里面不放时刻
  expect(app.layout('id:demo-chat-actions')!.x).toBeGreaterThanOrEqual(before.x + before.width)
  expect(app.shows('id:demo-chat-actions >> id:demo-chat-group-time')).toBe(false)
  await app.press('id:demo-chat-reply')
  await app.waitFor('id:demo-chat-quoting')
  expect(app.shows('id:demo-chat-quoting >> text:结果什么时候公布？')).toBe(true)
  await app.press('id:demo-chat-quoting-dismiss')
  await app.waitFor('id:demo-chat-quoting', { state: 'gone' })
})

test('ChatBubble：我方组头「时间 名字」与气泡右缘齐平，送达状态对齐最后一行，收发底色可区分', async () => {
  const app = await openPage('chat-message')
  await app.waitFor('id:demo-chat-out-1-status')
  const bubble = app.layout('id:demo-chat-out-1-bubble')!
  const time = app.layout('id:demo-chat-out-1-time')!
  const name = app.layout('id:demo-chat-out-1-bubble-header >> text:我')!
  const status = app.layout('id:demo-chat-out-1-status')!
  // 组头在气泡上方，时间在名字左边，名字与气泡外沿对齐。
  expect(time.y + time.height).toBeLessThanOrEqual(bubble.y)
  expect(time.x + time.width).toBeLessThanOrEqual(name.x)
  expect(Math.abs(name.x + name.width - (bubble.x + bubble.width))).toBeLessThanOrEqual(0.5)
  // 送达状态在气泡左边（朝消息区中间），对着气泡最后一行（单行气泡高 36 的一半）
  expect(app.shows('id:demo-chat-out-1-bubble >> id:demo-chat-out-1-status')).toBe(false)
  expect(status.x + status.width).toBeLessThanOrEqual(bubble.x)
  expect(Math.abs(status.y + status.height / 2 - (bubble.y + bubble.height - 18))).toBeLessThanOrEqual(1)
  const reply = app.viewStyle('id:demo-chat-out-1-bubble')?.backgroundColor
  const incoming = app.viewStyle('id:demo-chat-in-1-bubble')?.backgroundColor
  expect(reply).toBeTruthy()
  expect(incoming).toBeTruthy()
  expect(reply === incoming).toBe(false)
})

test('ChatBubble：timePlacement="beside" 时每条的时间都在气泡外、对着最后一行，组头只留名字，长消息不挤掉时间', async () => {
  const app = await open('./fixtures/chat-message-times.tsx', { platform: 'macos', width: 420, height: 400 })
  await app.waitFor('id:demo-times')
  const lineOffset = (id: string) => {
    const time = app.layout(`id:${id}-time`)!
    const bubble = app.layout(`id:${id}`)!
    return Math.abs(time.y + time.height / 2 - (bubble.y + bubble.height - 18))
  }
  for (const id of ['demo-times-in-1', 'demo-times-in-2', 'demo-times-out']) {
    expect(lineOffset(id)).toBeLessThanOrEqual(1)
    expect(app.shows(`id:${id} >> id:${id}-time`)).toBe(false)
    expect(app.shows(`id:${id}-header >> id:${id}-time`)).toBe(false)
  }
  expect(app.shows('id:demo-times-in-1-header >> text:陈智源')).toBe(true)
  const long = app.layout('id:demo-times-in-2')!
  const longTime = app.layout('id:demo-times-in-2-time')!
  expect(long.height).toBeGreaterThan(app.layout('id:demo-times-in-1')!.height)
  expect(longTime.x).toBeGreaterThanOrEqual(long.x + long.width)
  expect(longTime.height).toBe(app.layout('id:demo-times-in-1-time')!.height)
  // 组内间距仍是 4：时间不占行高
  const first = app.layout('id:demo-times-in-1')!
  expect(Math.abs(long.y - first.y - first.height - 4)).toBeLessThanOrEqual(0.5)
  const time = app.layout('id:demo-times-out-time')!
  const status = app.layout('id:demo-times-out-status')!
  expect(time.x + time.width).toBeLessThanOrEqual(status.x)
  expect(status.x + status.width).toBeLessThanOrEqual(app.layout('id:demo-times-out')!.x)
})

test('ChatMessage：单独一条（组首兼组尾）只给头像、不给作者和时间，头像照样画在气泡旁', async () => {
  const app = await open('./fixtures/chat-message-bare-avatar.tsx', { platform: 'macos', width: 400, height: 200 })
  await app.waitFor('id:bare')
  expect(app.shows('id:bare-avatar')).toBe(true)
  const avatar = app.layout('id:bare-avatar')!
  const text = app.layout('id:bare >> text:结果什么时候公布？')!
  expect(avatar.x + avatar.width).toBeLessThanOrEqual(text.x)
})

test('ChatMessage：用键盘从组内消息行进入工具条并回复', async () => {
  const app = await open('./fixtures/chat-message-usage.tsx', { platform: 'macos', width: 600, height: 600 })
  await app.waitFor('id:demo-chat-in-2')
  await app.keyboard.press('tab')
  await app.waitFor('id:demo-chat-actions')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitFor('id:demo-chat-quoting')
})

test('ChatDeliveryIndicator：每种状态都有读屏名，换状态时格子一样大；能重试的才是按钮，不能重试的读出原因', async () => {
  const app = await openPage('chat-message', { height: 1200 })
  await app.waitFor('id:demo-delivery-read-sm')
  const names = { sending: '发送中', sent: '已发送', delivered: '已送达', read: '已读', failed: '重试', final: '失败，不能重试' }
  for (const [size, side] of [['sm', 16], ['md', 20]] as const) {
    for (const [status, name] of Object.entries(names)) {
      const mark = `id:demo-delivery-${status}-${size}`
      expect(app.accessibility(mark)?.label).toBe(name)
      expect(app.accessibility(mark)?.role === 'button').toBe(status === 'failed')
      expect([app.layout(mark)!.width, app.layout(mark)!.height]).toEqual([side, side])
    }
  }
})

test('ChatMessage：发送失败点重试，先报忙碌再变成已发送，失败原因跟着收起；过期的文件只说明原因', async () => {
  const app = await openPage('chat-message', { height: 1200, clock: {} })
  await app.waitFor('id:demo-parts-status')
  expect(app.shows('id:demo-parts-failed >> text:发送失败，网络断开了')).toBe(true)
  expect(app.accessibility('id:demo-parts-expired-status')?.role).not.toBe('button')
  expect(app.accessibility('id:demo-parts-expired-status')?.label).toBe('文件已过期，不能重新发送')
  app.clock?.pause()
  await app.press('id:demo-parts-status')
  expect(app.accessibility('id:demo-parts-status')?.label).toBe('发送中')
  expect(app.accessibility('id:demo-parts-failed')?.busy).toBe(true)
  await app.clock?.runFor(1000)
  expect(app.accessibility('id:demo-parts-status')?.label).toBe('已发送')
  expect(app.shows('id:demo-parts-failed >> text:发送失败，网络断开了')).toBe(false)
})

test('ChatMessage：气泡前的翻译钮能收起、再放出译文，读屏知道译文开没开', async () => {
  const app = await openPage('chat-message')
  await app.waitFor('id:demo-parts-translate')
  expect(app.accessibility('id:demo-parts-translate')?.expanded).toBe(true)
  await app.press('id:demo-parts-translate')
  expect(app.accessibility('id:demo-parts-translate')?.expanded).toBe(false)
  expect(app.texts()).not.toContain('译文：我昨天转的，还没到')
  await app.press('id:demo-parts-translate')
  expect(app.texts()).toContain('译文：我昨天转的，还没到')
})

test('ChatDeliveryIndicator：键盘连按两下只重试一次，又失败时焦点还在原处；发送中移走以后不再停在上面', async () => {
  const app = await open('./fixtures/chat-retry.tsx', { platform: 'macos', width: 320, height: 240, clock: {} })
  await app.waitFor('id:mark')
  app.clock?.pause()
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.keyboard.press('enter')
  expect(app.accessibility('id:mark')?.label).toBe('发送中')
  expect(app.texts('id:tries')).toEqual(['tries 1 others 0'])
  await app.clock?.runFor(500)
  expect(app.accessibility('id:mark')?.label).toBe('重试')
  await app.keyboard.press('enter')
  expect(app.texts('id:tries')).toEqual(['tries 2 others 0'])
  // 发送中只是一枚图标：Tab 走到按钮上，再退一步，绕回来的还是按钮
  await app.keyboard.press('tab')
  await app.keyboard.press('shift+tab')
  await app.keyboard.press('enter')
  expect(app.texts('id:tries')).toEqual(['tries 2 others 1'])
})

test('ChatBubble：描边沿气泡边画、不占位，正文与不描边的气泡同样的内边距；一排气泡顶边对齐', async () => {
  const app = await openPage('chat-message')
  await app.waitFor('id:demo-bubble-border')
  const framed = app.layout('id:demo-bubble-border')!
  const framedText = app.layout('id:demo-bubble-border >> text:这只基金保本')!
  const plain = app.layout('id:demo-bubble-out')!
  const plainText = app.layout('id:demo-bubble-out >> text:身份证和住址证明')!
  expect([framedText.x - framed.x, framedText.y - framed.y]).toEqual([plainText.x - plain.x, plainText.y - plain.y])
  expect(app.layout('id:demo-bubble-border-ring')).toEqual(framed)
  expect(framed.y).toBe(plain.y)
  expect(app.layout('id:demo-bubble-in')!.y).toBe(plain.y)
})

test('ChatBubble：质检结果晚到时描边沿气泡边出现，气泡与正文不挪', async () => {
  const app = await open('./fixtures/chat-bubble-qc.tsx', { platform: 'macos', width: 400, height: 200 })
  await app.waitFor('id:qc-bubble')
  expect(app.shows('id:qc-bubble-ring')).toBe(false)
  const bubble = app.layout('id:qc-bubble')!
  const before = app.layout('id:qc-bubble >> text:稍后我把链接发给您')!
  await app.press('id:qc-arrive')
  await app.waitFor('id:qc-bubble-ring')
  expect(app.layout('id:qc-bubble >> text:稍后我把链接发给您')).toEqual(before)
  expect(app.layout('id:qc-bubble')).toEqual(bubble)
  expect(app.layout('id:qc-bubble-ring')).toEqual(bubble)
})

test('ChatCollapsibleMessage：超过高度才收起，「展开全文」展开后变「收起」', async () => {
  const app = await openPage('chat-message')
  await app.waitFor('id:demo-collapsible-toggle')
  const folded = app.layout('id:demo-collapsible')!.height
  expect(app.accessibility('id:demo-collapsible-toggle')?.expanded).toBe(false)
  await app.press('id:demo-collapsible-toggle')
  await app.waitUntil(() => app.texts().includes('收起'))
  expect(app.layout('id:demo-collapsible')!.height).toBeGreaterThan(folded + 10)
  await app.press('id:demo-collapsible-toggle')
  await app.waitUntil(() => app.texts().includes('展开全文'))
})

test('ChatBubble：点哪一句选中哪一句，读屏报出来，尺寸不变', async () => {
  const app = await openPage('chat-message')
  const bubble = 'id:demo-current-bubble-0'
  await app.waitFor(bubble)
  expect(app.accessibility(bubble)?.role).toBe('button')
  expect(app.accessibility(bubble)?.label).toBe('我的入金还没到账')
  expect(app.accessibility('id:demo-current-bubble-1')?.selected).toBe(true)
  const box = app.layout(bubble)!
  const color = app.viewStyle(bubble)?.backgroundColor
  await app.press(bubble)
  expect(app.accessibility(bubble)?.selected).toBe(true)
  expect(app.accessibility('id:demo-current-bubble-1')?.selected).toBe(false)
  expect(app.viewStyle(bubble)?.backgroundColor).not.toBe(color)
  expect(app.layout(bubble)?.height).toBe(box.height)
  expect(app.layout(bubble)?.width).toBe(box.width)
})

test('ChatBubble：有录音后可用 Tab 到达，Space 和 Return 激活', async () => {
  const app = await open('./fixtures/seekable-bubble.tsx', { platform: 'macos', colorScheme: 'light' })
  await app.waitFor('id:enable')
  expect(app.accessibility('id:line')?.role).not.toBe('button')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitUntil(() => app.accessibility('id:line')?.role === 'button')
  await app.keyboard.press('tab')
  await app.keyboard.press('space')
  expect(app.accessibility('id:line')?.selected).toBe(true)
  await app.keyboard.press('enter')
  expect(app.accessibility('id:line')?.selected).toBe(false)
  await app.press('id:enable')
  expect(app.accessibility('id:line')?.role).not.toBe('button')
  expect(app.accessibility('id:line')?.selected).toBe(false)
})

test('ChatMessage：定位时离气泡 1 画 1.5pt 品牌描边、不伸进相邻气泡，整行不铺底；搜索命中仍整行铺底', async () => {
  const app = await open('./fixtures/chat-message-locate.tsx', { platform: 'macos', width: 480, height: 300 })
  await app.waitFor('id:loc-row')
  const row = app.layout('id:loc-row')!
  const bubble = app.layout('id:loc-bubble')!
  const rowFill = app.viewStyle('id:loc-row')?.backgroundColor
  await app.press('id:loc-flash')
  await app.waitFor('id:loc-row-locate')
  const ring = app.layout('id:loc-row-locate')!
  expect(Math.abs(ring.x - (bubble.x - 2.5))).toBeLessThanOrEqual(0.5)
  expect(Math.abs(ring.y - (bubble.y - 2.5))).toBeLessThanOrEqual(0.5)
  expect(Math.abs(ring.width - (bubble.width + 5))).toBeLessThanOrEqual(0.5)
  expect(Math.abs(ring.height - (bubble.height + 5))).toBeLessThanOrEqual(0.5)
  // 组内行距只有 4：描边不越过上一条气泡的底边，否则被它盖住
  const prev = app.layout('id:loc-prev-bubble')!
  expect(ring.y).toBeGreaterThanOrEqual(prev.y + prev.height - 0.5)
  expect(app.layout('id:loc-row')).toEqual(row)
  expect(app.layout('id:loc-bubble')).toEqual(bubble)
  expect(app.viewStyle('id:loc-row')?.backgroundColor).toEqual(rowFill)
  await app.press('id:loc-hit')
  await app.waitUntil(() => !app.shows('id:loc-row-locate'))
  expect(app.viewStyle('id:loc-row')?.backgroundColor).not.toEqual(rowFill)
})

test('改过名的属性：旧的 current、pending、label、borderClass 仍生效，两个都给时新名优先', async () => {
  const app = await open('./fixtures/chat-old-names.tsx', { platform: 'macos', width: 480, height: 640 })
  await app.waitFor('id:row-old')
  expect(app.accessibility('id:row-old')?.busy).toBe(true)
  expect(app.viewStyle('id:bubble-old-ring')?.borderColors).toEqual(app.viewStyle('id:bubble-new-ring')?.borderColors)
  expect(app.accessibility('id:picked-old')?.selected).toBe(true)
  expect(app.viewStyle('id:picked-old')?.backgroundColor).toEqual(app.viewStyle('id:picked-new')?.backgroundColor)
  expect(app.accessibility('id:picked-both')?.selected).toBe(false)
  expect(app.accessibility('id:mark-old')?.label).toBe('已读')
  expect(app.accessibility('id:mark-both')?.label).toBe('已读')
})

for (const [platform, width] of [['macos', 640], ['ios', 390]] as const) {
  test(`${platform}：气泡前有一颗图标钮时，译文还和气泡左缘对齐；失败说明、标签和气泡右缘对齐`, async () => {
    const app = await open('./fixtures/chat-message-parts.tsx', platform === 'macos' ? { platform, width, height: 700 } : { platform })
    await app.waitFor('id:demo-parts-translated')
    const left = (selector: string) => app.layout(selector)!.x
    const right = (selector: string) => app.layout(selector)!.x + app.layout(selector)!.width
    expect(Math.abs(left('text:译文：我昨天转的，还没到') - left('id:demo-parts-translated'))).toBeLessThan(0.5)
    for (const under of ['id:demo-parts-tag', 'text:发送失败，网络断开了', 'text:文件已过期，不能重新发送']) {
      expect(Math.abs(right(under) - right('id:demo-parts-ai'))).toBeLessThan(0.5)
    }
  })
}

test('ChatMessage：消息内容更新时头像不重建，桌面与手机一致', async () => {
  for (const platform of ['macos', 'ios'] as const) {
    const app = await open('./fixtures/chat-message-avatar-once.tsx', { platform, width: 400, height: 400 })
    // 首次只建一份
    expect(app.texts('id:avatar-probe')).toEqual(['avatar 1'])
    await app.press('id:update-row')
    await app.press('id:update-row')
    await app.waitFor('text:第 0 版++')
    expect(app.texts('id:avatar-probe')).toEqual(['avatar 1'])
    // 不再是组首就撤掉，重新成为组首时再出现
    await app.press('id:toggle-first')
    expect(app.shows('id:avatar-probe')).toBe(false)
    await app.press('id:toggle-first')
    expect(app.shows('id:avatar-probe')).toBe(true)
  }
})
