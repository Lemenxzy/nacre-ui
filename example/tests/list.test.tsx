// covers: ListBox, ListActionRow, ListRow, ListPreview, ChoiceList
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('ListActionRow：点行套用，行尾删除钮删掉这一行且不触发套用；禁用行不可点', async () => {
  const app = await openPage('list')
  await app.waitFor('id:example-ListActionRows')
  const state = () => app.texts().find((s) => s.startsWith('已套用：')) ?? ''
  const first = '本周差评'
  await app.press(`id:action-row-${first}`)
  expect(state()).toBe(`已套用：${first}`)
  await app.press('id:action-row-有效会话')
  expect(state()).toBe('已套用：有效会话')
  await app.press(`id:action-row-delete-${first}`)
  await app.waitFor(`id:action-row-${first}`, { state: 'gone' })
  expect(state()).toBe('已套用：有效会话')
  expect(app.enabled('label:管理员共享的视图')).toBe(false)
})

test('ListBox：行从内缩容器里排开，ListRow 选中切换', async () => {
  const app = await openPage('list')
  await app.waitFor('id:example-ListSelectable')
  const picked = () => app.texts().find((s) => s.startsWith('已选：')) ?? ''
  expect(picked()).toBe('已选：林嘉怡')
  await app.press('id:list-b')
  expect(picked()).toBe('已选：林嘉怡、陈智源')
  await app.press('id:list-a')
  expect(picked()).toBe('已选：陈智源')
  // 禁用行（周可欣）点了不变
  expect(app.enabled('id:list-d')).toBe(false)
})

test('ListRow 复合模式：content 渲染，点行选中，行尾操作不触发行，右键回调', async () => {
  const app = await openPage('list')
  await app.waitFor('id:example-ListCompound')
  expect(app.texts()).toContain('港股开户流程更新')
  expect(app.accessibility('id:compound-n1')?.selected).toBe(true)
  const notice = app.accessibility('id:compound-n1')!.name
  for (const text of ['港股开户流程更新', '14:32', '重要', '税务居民']) expect(notice).toContain(text)
  await app.press('id:compound-n2')
  expect(app.accessibility('id:compound-n2')?.selected).toBe(true)
  expect(app.accessibility('id:compound-n1')?.selected).toBe(false)
  // 有底部信息时，悬停操作出现在摘要下方，阅读中的两行摘要不重新折行。
  const body = app.layout('id:compound-body-n1')!
  await app.hover('id:compound-n1')
  expect(app.layout('id:compound-body-n1')!.width).toBe(body.width)
  expect(app.layout('id:compound-delete-n1')!.y).toBeGreaterThanOrEqual(body.y + body.height)
  // 行尾删除：只触发自己，行的选中不动
  await app.press('id:compound-delete-n1')
  expect(app.texts()).toContain('删除：港股开户流程更新')
  expect(app.accessibility('id:compound-n2')?.selected).toBe(true)
  expect(app.accessibility('id:compound-n1')?.selected).toBe(false)
  await app.rightClick('id:compound-n1')
  expect(app.texts()).toContain('右键：港股开户流程更新')
  expect(app.accessibility('id:compound-n2')?.selected).toBe(true)
})

test('ListRow：selected 读作已选中，current 不读作选中（读屏另报当前项），点击移动当前项', async () => {
  const app = await openPage('list')
  await app.waitFor('id:example-ListSelectedCurrent')
  expect(app.accessibility('id:sc-selected')?.selected).toBe(true)
  expect(app.accessibility('id:sc-current-1')?.selected).toBe(false)
  expect(app.accessibility('id:sc-current-1')?.role).toBe('button')
  await app.press('id:sc-current-2')
  expect(app.accessibility('id:sc-current-2')?.selected).toBe(false)
})

test('ListRow 管理列表：没有 onPress 的行不是按钮，actions 可点', async () => {
  const app = await openPage('list')
  await app.waitFor('id:example-ListManage')
  expect(app.accessibility('id:manage-0')?.role ?? null).toBeNull()
  expect(app.enabled('id:manage-up-0')).toBe(false)
  await app.press('id:manage-up-1')
  const order = app.texts().filter((s) => ['开户', '出入金', '交易'].includes(s))
  expect(order.slice(0, 3)).toEqual(['出入金', '开户', '交易'])
})

test('ListRow 禁用：不可点，读屏报禁用', async () => {
  const app = await openPage('list')
  await app.waitFor('id:example-ListDisabledCompound')
  expect(app.enabled('id:compound-disabled')).toBe(false)
  expect(app.accessibility('id:compound-disabled')?.disabled).toBe(true)
})

test('ListRow height：固定行高、内容居中；onHoverChange 报悬停进出', async () => {
  const app = await openPage('list')
  await app.waitFor('id:example-ListFixedHeight')
  expect(app.layout('id:fixed-f1')?.height).toBe(64)
  expect(app.layout('id:fixed-f2')?.height).toBe(64)
  expect(app.accessibility('id:fixed-f1')?.selected).toBe(true)
  expect(app.accessibility('id:fixed-f1')?.name).toBe('林嘉怡，14:32，好的，我把资料补上')
  await app.press('id:fixed-f2')
  expect(app.accessibility('id:fixed-f2')?.selected).toBe(true)
  await app.hover('id:fixed-f1')
  await app.waitUntil(() => app.viewStyle('id:fixed-hint-f1')?.opacity === 1)
  expect(app.viewStyle('id:fixed-hint-f2')?.opacity).toBe(0)
  await app.hover('id:fixed-f2')
  await app.waitUntil(() => app.viewStyle('id:fixed-hint-f2')?.opacity === 1)
  expect(app.viewStyle('id:fixed-hint-f1')?.opacity).toBe(0)
})

test('即时多选保留筛选外的选项，移除最后一项后焦点回到搜索', async () => {
  const app = await openPage('list')
  await app.press('id:demo-choices-option-hk')
  await app.type('id:demo-choices-search', '新')
  await app.waitFor('id:demo-choices-option-hk', { state: 'gone' })
  await app.press('id:demo-choices-option-sg')
  expect(app.accessibility('id:demo-choices-tag-hk-remove')?.label).toBe('移除香港')
  await app.press('id:demo-choices-tag-hk-remove')
  await app.keyboard.press('space')
  await app.waitFor('id:demo-choices-tag-sg-remove', { state: 'gone' })
  await app.keyboard.press('space')
  await app.waitUntil(() => app.value('id:demo-choices-search') === '新 ')
})

test('单选替换、多选追加，已停用的选项保留原值，历史值以回退名称显示', async () => {
  const app = await open('./fixtures/choice-modes.tsx', { width: 360, height: 480 })
  await app.press('id:choice-item-a')
  expect(app.accessibility('id:selected')?.name).toBe('a')
  await app.press('id:choice-item-b')
  expect(app.accessibility('id:selected')?.name).toBe('b')
  expect(app.enabled('id:choice-item-c')).toBe(false)
  await app.press('id:multiple')
  await app.press('id:choice-item-a')
  expect(app.accessibility('id:selected')?.name).toBe('b,a')
  await app.press('id:tags')
  expect(app.texts()).toContain('历史坐席')
  expect(app.enabled('id:choice-option-c')).toBe(false)
  expect(app.shows('id:choice-tag-c-remove')).toBe(false)
  await app.press('id:choice-tag-old-remove')
  expect(app.accessibility('id:selected')?.name).toBe('c')
})

test('ListRow 复合行悬停：行尾操作浮在内容上，正文宽、时间位置都不变（不重排、不抖）', async () => {
  const app = await openPage('list')
  await app.waitFor('id:compound-n2')
  const body = app.layout('id:compound-body-n2')!
  const time = app.layout('id:compound-n2 >> text:昨天')!
  await app.hover('id:compound-n2')
  await app.waitFor('id:compound-delete-n2')
  const after = app.layout('id:compound-body-n2')!
  expect(after.width).toBe(body.width)
  expect(after.height).toBe(body.height)
  expect(app.layout('id:compound-n2 >> text:昨天')!.x).toBe(time.x)
})


test('ListPreview：标题、标记、时间、主题、状态、摘要、信息行各就各位，单行至少 20 高、行间 4；时间悬停看完整时间', async () => {
  const app = await openPage('list')
  await app.waitFor('id:example-ListPreviewInbox')
  const at = (part: string) => app.layout(`id:preview-body-t1-${part}`)!
  const root = app.layout('id:preview-body-t1')!
  const title = at('title')
  const time = at('time')
  const subject = at('subject')
  const excerpt = at('excerpt')
  const detail = at('detail-0')
  // 首行：标记紧跟标题，时间靠右贴着内容右缘
  const mark = app.layout('id:preview-body-t1 >> text:重大')!
  expect(mark.x).toBeGreaterThan(title.x + title.width)
  expect(mark.x - (title.x + title.width)).toBeLessThanOrEqual(12)
  expect(Math.round(time.x + time.width)).toBe(Math.round(root.x + root.width))
  // 主题行：状态在行尾，与时间右缘对齐
  const status = app.layout('id:preview-body-t1 >> text:处理中')!
  expect(Math.round(status.x + status.width)).toBe(Math.round(root.x + root.width))
  expect(subject.y).toBeGreaterThanOrEqual(title.y + 20)
  // 从上到下依次排开：摘要最多两行（宽松行高 18），信息行在最后
  expect(excerpt.y).toBeGreaterThan(subject.y)
  expect(excerpt.height).toBeLessThanOrEqual(36)
  expect(detail.y).toBeGreaterThanOrEqual(excerpt.y + excerpt.height)
  expect(Math.round(detail.height)).toBeGreaterThanOrEqual(20)
  expect(Math.round(root.y + root.height)).toBe(Math.round(detail.y + detail.height))
  // 分段数组画成圆点分隔的一行
  expect(app.layout('id:preview-body-t1-detail-0-text-dot-1')).toBeTruthy()
  // 读屏名由行给，包含标题、标记、时间、主题、状态
  const name = app.accessibility('id:preview-t1')!.name
  for (const text of ['林嘉怡', '重大', '15:41', '出入金', '处理中']) expect(name).toContain(text)
  // 时间悬停看完整时间
  await app.hover('id:preview-body-t1-time')
  await app.waitUntil(() => app.texts().includes('2026-12-17 15:41:08'))
  // 没有标记与信息行的行照样对齐：时间右缘一致
  const other = app.layout('id:preview-body-t2-time')!
  expect(Math.round(other.x + other.width)).toBe(Math.round(time.x + time.width))
  await app.press('id:preview-t2')
  expect(app.accessibility('id:preview-t2')?.selected).toBe(true)
})

test('ListPreview 搜索命中：选中行里换一档字色（选中底上仍 ≥ 4.5:1）；本来就加粗的标题、主题，命中段加下划线', async () => {
  const app = await openPage('list')
  // 中性皮肤的品牌字本来就够深，选中与否同色；换到青色皮肤才看得出差别
  await app.press('id:gallery-preset-olo')
  await app.waitFor('id:example-ListPreviewInbox')
  expect(app.accessibility('id:preview-t1')?.selected).toBe(true)
  // 两条摘要都命中「出金」：选中行（t1）与未选中行（t2）的命中色不同，换选中后跟着换
  const hit = (id: string, part: string) => app.spanStyle(`id:preview-body-${id}-${part} >> text:出金`)
  const selectedColor = hit('t1', 'excerpt').color
  const plainColor = hit('t2', 'excerpt').color
  expect(plainColor).toBe('#007a7aff')
  expect(selectedColor).toBe('#006c6cff')
  await app.press('id:preview-t2')
  expect(hit('t2', 'excerpt').color).toBe(selectedColor)
  expect(hit('t1', 'excerpt').color).toBe(plainColor)
  // 摘要是常规字重，命中段加重就够了，不加下划线；主题本来是 500，命中段靠下划线跳出来
  expect(hit('t1', 'excerpt').underline).toBe(false)
  expect(hit('t1', 'excerpt').fontWeight).toBe(500)
  expect(hit('t1', 'subject').underline).toBe(true)
  expect(app.spanStyle('id:preview-body-t1-subject >> text:出入金').underline).toBe(false)
})
