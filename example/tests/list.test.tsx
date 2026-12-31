// covers: ListBox, ListActionRow, ListRow, ListPreview, ChoiceList
import { expect, open, test } from './app'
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

// 没选的行不留勾的位，换选时长标题会跟着重新截断、来回挪
test('只能选一个的列表：选中的在行尾打勾，没选的也留着这一列，换选时文字不挪；读屏念已选中', async () => {
  const app = await openPage('list')
  await app.waitFor('id:list-lead-a')
  const text = (id: string, name: string) => app.layout(`id:list-lead-${id} >> text:${name}`)!
  const both = () => [text('a', '林嘉怡'), text('b', '陈智源')].map((it) => [it.x, it.width])
  const before = both()
  expect(before[0]).toEqual(before[1])
  expect([app.shows('id:list-lead-a-check'), app.shows('id:list-lead-b-check')]).toEqual([false, true])
  const row = app.layout('id:list-lead-b')!
  const mark = app.layout('id:list-lead-b-check')!
  expect(row.x + row.width - (mark.x + mark.width)).toBe(11)
  await app.press('id:list-lead-a')
  await app.waitFor('id:list-lead-a-check')
  expect(app.shows('id:list-lead-b-check')).toBe(false)
  expect(both()).toEqual(before)
  expect([app.accessibility('id:list-lead-a')?.selected, app.accessibility('id:list-lead-b')?.selected]).toEqual([true, false])
})

// 有框的少缩 1，曾经连侧栏里没有框的也少缩了：行比上面的搜索框靠左 1
test('ListBox：放在侧栏里，行和上面的搜索框同一条左缘、一样宽；framed 的行离框外缘四边一样', async () => {
  const app = await open('./fixtures/list-box-variants.tsx', { platform: 'macos', width: 560, height: 200 })
  await app.waitFor('id:rail-row')
  const at = (id: string) => app.layout(`id:${id}`)!
  expect([at('rail-row').x, at('rail-row').width]).toEqual([at('search-frame').x, at('search-frame').width])
  const [box, row] = [at('framed'), at('framed-row')]
  const gap = row.x - box.x
  expect(gap).toBe(6)
  expect([box.x + box.width - row.x - row.width, row.y - box.y, box.y + box.height - row.y - row.height]).toEqual([gap, gap, gap])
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
  const app = await open('./fixtures/choice-modes.tsx', { width: 360, height: 900 })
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

test('tags 模式：勾选框、标签和放大镜在同一条左缘，框和字隔 8，搜索框离外框 4', async () => {
  const app = await open('./fixtures/choice-modes.tsx', { platform: 'macos', width: 360, height: 900 })
  await app.press('id:tags')
  await app.waitFor('id:choice-option-a')
  const frame = app.layout('id:choice')!
  const search = app.layout('id:choice-search-frame')!
  expect([search.x - frame.x, search.y - frame.y]).toEqual([4, 4])
  // 放大镜在搜索框里 13 的位置；勾选行左右各多出 6 给悬停的底
  const magnifier = search.x + 13
  const box = app.layout('id:choice-option-a')!.x + 6
  expect(Math.abs(box - magnifier)).toBeLessThan(0.5)
  expect(Math.abs(app.layout('id:choice-tag-old')!.x - magnifier)).toBeLessThan(0.5)
  // 框 16，和字的间隔跟别处的勾选行一样；不为了对齐搜索字往左收
  expect(app.layout('id:choice-option-a >> text:甲')!.x - box - 16).toBe(8)
})

test('选择列表还没取到：画灰条、读屏报忙，不写「没有匹配」；旧名 loadingText 一样，两个都给时以 loading 为准', async () => {
  const app = await open('./fixtures/choice-modes.tsx', { width: 360, height: 900 })
  for (const id of ['pending', 'pending-old']) {
    expect(app.accessibility(`id:${id}-loading`)?.busy).toBe(true)
    expect(app.shows(`id:${id}-empty`)).toBe(false)
  }
  expect(app.accessibility('id:pending-old-loading')?.name).toBe('正在取坐席')
  expect(app.texts()).not.toContain('正在取坐席')
  expect(app.shows('id:arrived-loading')).toBe(false)
  expect(app.texts()).toContain('还没有坐席')
  // 占位字不是名字：外面没有 Field、也没给名字时就叫「搜索」
  expect(app.accessibility('id:pending-search')?.name).toBe('搜索')
})

for (const platform of ['macos', 'ios'] as const) {
  // 手机的灰条原先画 48，行是 44；桌面带头像的行 38，不带的 36
  test(`${platform} 选择列表：带不带头像的行一样高，灰条照行高画，名单到了不跳`, async () => {
    const app = await open('./fixtures/choice-modes.tsx', { platform, width: 360, height: 900 })
    const row = app.layout('id:people-item-plain')!.height
    expect(row).toBe(platform === 'ios' ? 44 : 36)
    expect(app.layout('id:people-item-face')!.height).toBe(row)
    // 行和灰条从外缘往里一样远，外圆角减去它正好是行的圆角：桌面 14 − 6 = 8，手机 18 − 8 = 10
    const [bars, inset, edge] = platform === 'ios' ? [1, 7, 8] : [2, 5, 6]
    const loading = app.layout('id:pending-loading')!
    expect(app.layout('id:people-item-plain')!.x - app.layout('id:people')!.x).toBe(edge)
    expect(loading.x + inset - app.layout('id:pending')!.x).toBe(edge)
    expect(loading.height).toBe(2 * inset + bars * row + (bars - 1) * 2)
  })
}

test('选择列表放在 Field 里：搜索框念字段名，不能选的行念出原因', async () => {
  const app = await openPage('list')
  await app.waitFor('id:demo-handler-search')
  expect(app.accessibility('id:demo-handler-search')?.name).toBe('处理人（选一个）')
  expect(app.enabled('id:demo-handler-item-wong')).toBe(false)
  expect(app.shows('id:demo-handler-item-wong >> text:已离职')).toBe(true)
  await app.press('id:demo-team-item-chen')
  expect(app.accessibility('id:demo-team-item-chen')?.selected).toBe(true)
  await app.press('id:demo-team-item-lin')
  expect(app.accessibility('id:demo-team-item-lin')?.selected).toBe(false)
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
  // 量的是字：两个标签各有自己的左右内边距，等级 6、状态 8
  expect(mark.x - 6 - (title.x + title.width)).toBeLessThanOrEqual(12)
  expect(Math.round(time.x + time.width)).toBe(Math.round(root.x + root.width))
  // 主题行：状态在行尾，与时间右缘对齐
  const status = app.layout('id:preview-body-t1 >> text:处理中')!
  expect(Math.round(status.x + status.width + 8)).toBe(Math.round(root.x + root.width))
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

test('ListRow：点了有反应的行悬停才铺底；只是行尾有操作的行不铺，禁用的也不铺', async () => {
  const app = await openPage('list')
  await app.waitFor('id:example-ListManage')
  const fill = (id: string) => app.viewStyle(`id:${id}-fill`)?.backgroundColor ?? null
  await app.hover('id:list-b')
  await app.waitUntil(() => fill('list-b') !== null)
  await app.hover('id:manage-1')
  await app.waitUntil(() => fill('list-b') === null)
  await app.wait(200)
  expect(fill('manage-1')).toBeNull()
  await app.hover('id:compound-disabled')
  await app.wait(200)
  expect(fill('compound-disabled')).toBeNull()
})

test('建议列表：指针停到哪行，当前项就跟到哪行，同一时刻只亮一行', async () => {
  const app = await openPage('list')
  await app.waitFor('id:example-ListSelectedCurrent')
  const lit = () => [0, 1, 2].filter((i) => (app.viewStyle(`id:sc-current-${i}-fill`)?.backgroundColor ?? null) !== null)
  expect(lit()).toEqual([1])
  await app.hover('id:sc-current-2')
  await app.waitUntil(() => lit().includes(2))
  await app.wait(200)
  expect(lit()).toEqual([2])
})

test('禁用的行只淡一次：行尾的删除钮按自己的禁用淡到 40%，不和行叠成 16%', async () => {
  const app = await openPage('list')
  await app.waitFor('id:example-ListActionRows')
  expect(app.enabled('label:删除 管理员共享的视图')).toBe(false)
  expect(app.viewStyle('label:删除 管理员共享的视图')!.effectiveOpacity).toBeCloseTo(0.4, 2)
  expect(app.viewStyle('text:管理员共享的视图')!.effectiveOpacity).toBeCloseTo(0.4, 2)
})

test('行尾操作的读屏名带上是哪一行，同一个列表里不重名', async () => {
  const app = await openPage('list')
  await app.waitFor('id:example-ListManage')
  const names = ['id:action-row-delete-有效会话', 'id:action-row-delete-本周差评', 'id:compound-delete-n1', 'id:compound-delete-n2', 'id:manage-up-0', 'id:manage-up-1', 'id:manage-up-2'].map((id) => app.accessibility(id)?.label)
  expect(names).toEqual(['删除 有效会话', '删除 本周差评', '删除 港股开户流程更新', '删除 今晚 22:00 系统维护', '上移 开户', '上移 出入金', '上移 交易'])
})

test('行尾操作浮出来时，ListPreview 的时间让开；移走就回来。操作在下方那行的不用让', async () => {
  const app = await openPage('list')
  await app.waitFor('id:compound-n2')
  const time = (id: string) => app.viewStyle(`id:compound-body-${id}-time`)!.opacity
  await app.hover('id:compound-n2')
  await app.waitUntil(() => time('n2') === 0)
  await app.hover('id:compound-n1')
  await app.waitUntil(() => time('n2') === 1)
  await app.wait(200)
  expect(time('n1')).toBe(1)
})

test('复合行：带底部信息和不带的，首行离行顶一样高；底部信息离正文 4，删除钮和它在同一条中线上', async () => {
  const app = await openPage('list')
  await app.waitFor('id:compound-n1')
  const top = (id: string) => app.layout(`id:compound-body-${id}`)!.y - app.layout(`id:compound-${id}`)!.y
  expect(top('n1')).toBe(top('n2'))
  const body = app.layout('id:compound-body-n1')!
  const footer = app.layout('id:compound-n1-footer')!
  expect(footer.y - (body.y + body.height)).toBe(4)
  await app.hover('id:compound-n1')
  await app.waitUntil(() => app.viewStyle('id:compound-delete-n1')!.effectiveOpacity === 1)
  const button = app.layout('id:compound-delete-n1')!
  expect(button.y + button.height / 2).toBe(footer.y + footer.height / 2)
  // 按钮不伸到正文上
  expect(button.y).toBeGreaterThanOrEqual(body.y + body.height)
})

test('复合行：底部信息折成两行时，操作对着最后一行，行高不变', async () => {
  const app = await open('./fixtures/list-row-footer.tsx', { platform: 'macos', width: 480, height: 320 })
  await app.waitFor('id:folded-last')
  const height = app.layout('id:folded')!.height
  await app.hover('id:folded')
  await app.waitUntil(() => app.viewStyle('id:folded-delete')!.effectiveOpacity === 1)
  const button = app.layout('id:folded-delete')!
  const last = app.layout('id:folded-last')!
  expect(button.y + button.height / 2).toBe(last.y + last.height / 2)
  expect(app.layout('id:folded')!.height).toBe(height)
})

test('行尾还有角标时，浮出来的操作照样盖着时间，时间让开', async () => {
  const app = await open('./fixtures/list-row-actions.tsx', { platform: 'macos', width: 480, height: 320 })
  await app.waitFor('id:mail-body-time')
  expect(app.viewStyle('id:mail-body-time')!.opacity).toBe(1)
  await app.hover('id:mail')
  await app.waitUntil(() => app.viewStyle('id:mail-body-time')!.opacity === 0)
})

// 原来搜索框跟着外面的字段标红、读屏念「无效」，而没选对的是整块
test('ChoiceList 放在出错的 Field 里：红的是整块的外框，搜索框不红', async () => {
  const app = await open('./fixtures/choice-error.tsx', { platform: 'macos', width: 360, height: 320 })
  await app.waitFor('id:teams-search')
  const line = (id: string) => app.viewStyle(`id:${id}`)?.borderColors?.[0]
  const plain = await open('./fixtures/choice-modes.tsx', { platform: 'macos', width: 360, height: 700 })
  await plain.waitFor('id:choice-search')
  const calm = (id: string) => plain.viewStyle(`id:${id}`)?.borderColors?.[0]
  expect(line('teams-search-frame')).toEqual(calm('choice-search-frame'))
  expect(line('teams-frame')).not.toEqual(calm('choice-frame'))
})
