import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Avatar, Button, Cascader, DropdownMenu, GrowMenu, GrowMenuFooter, Highlight, IconButton, Segmented, SelectMenu, SelectTrigger, EMPTY_VALUE } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'
import { tx } from '../../docs/i18n'
import { Section } from './Section'

export const AGENTS = [
  { value: 'a', label: '林嘉怡', group: '一线' },
  { value: 'b', label: '陈智源', group: '一线' },
  { value: 'c', label: '周可欣', group: '二线' },
  { value: 'd', label: 'Michael Wong', group: '二线' },
  { value: 'e', label: '离职坐席', group: '二线', disabled: true },
  // 超过 8 行（列表滚动、右侧让出滚动条位）与超长名（截断 + 悬停全文）的基线样本
  { value: 'f', label: '王雨桐', group: '三线' },
  { value: 'g', label: '黄子轩', group: '三线' },
  { value: 'h', label: 'Christina Lau', group: '三线' },
  { value: 'i', label: '欧阳晓晴（香港机构客户服务部，高净值专属通道）', group: '三线' },
  { value: 'j', label: '刘思远', group: '三线' },
  { value: 'k', label: '郑嘉豪', group: '三线' },
]

export const TREE: CascaderNode[] = [
  { value: 'acct', label: '账户', children: [{ value: 'open', label: '开户', children: [] }, { value: 'close', label: '销户', children: [] }] },
  { value: 'fund', label: '资金', children: [{ value: 'in', label: '入金', children: [] }, { value: 'out', label: '出金', children: [] }] },
]

/** 菜单与选择的基线：下拉菜单全部变体（图标、快捷键、勾选、分隔、组标题、危险项、禁用）；选择框打开态；可搜索组合框；级联 */
export function MenuSection() {
  const lang = signal(tx('zh', 'en', 'en', 'hk'))
  const one = signal<string[]>(['a'])
  const path = signal<string[]>([])
  const last = signal('')
  const grow = signal(false)
  let growTrigger: ViewRef | undefined
  const seg = signal<'a' | 'b'>('a')
  return (
    <Section title="菜单与选择 DropdownMenu / SelectMenu / Combobox / Cascader" testID="gallery-menu">
      <View class="flex-row flex-wrap items-start gap-6">
        <View class="gap-3">
          <Text class="text-caption text-muted-foreground">下拉菜单（点开看全部变体）</Text>
          <DropdownMenu
            align="start"
            trigger={(open) => <Button testID="menu-trigger" class="self-start" variant="outline" icon="more" trailingIcon="chevron-down" tooltip={open() ? null : undefined} expanded={open()} pressed={open()}>操作</Button>}
            items={() => [
              { type: 'heading', label: '会话' },
              { label: '复制链接', icon: 'copy', shortcut: '⌘C', onSelect: () => last.set('复制链接') },
              { label: '导出…', icon: 'export', shortcut: '⇧⌘E', onSelect: () => last.set('导出') },
              { label: '置顶', checked: true, onSelect: () => last.set('置顶') },
              { label: '转接（无权限）', icon: 'reply', disabled: true },
              { type: 'separator' },
              { label: '删除会话', icon: 'trash', destructive: true, onSelect: () => last.set('删除') },
            ]}
          />
          <Text testID="menu-last" class="text-small text-muted-foreground">{`选了：${last() || EMPTY_VALUE}`}</Text>
          <Text class="text-caption text-muted-foreground">选择框（打开期间保持打开外观）</Text>
          <SelectMenu
            testID="menu-lang"
            accessibilityLabel="语言"
            options={[{ value: 'zh', label: '简体中文' }, { value: 'hk', label: '繁體中文' }, { value: 'en', label: 'English' }]}
            value={lang()}
            onChange={(v) => lang.set(v)}
            searchable={false}
            trigger={<SelectTrigger class="w-40" value={{ zh: '简体中文', hk: '繁體中文', en: 'English' }[lang()]} accessibilityLabel="语言" />}
          />
          <IconButton icon="more" label="行操作" />
          <Text class="text-caption text-muted-foreground">账号菜单（从底部一行向上长出，开在窗口左下）</Text>
          <Button testID="grow-trigger" class="self-start" viewRef={(node) => (growTrigger = node)} variant="outline" pressed={grow()} expanded={grow()} onPress={() => grow.set(!grow())}>
            打开账号菜单
          </Button>
          <GrowMenu
            testID="gallery-grow"
            returnFocus={() => growTrigger}
            open={grow()}
            onClose={() => grow.set(false)}
            left={24}
            bottom={24}
            width={240}
            items={[
              { label: '在线', presence: 'online', checked: true, onSelect: () => grow.set(false) },
              { label: '小休', presence: 'break', onSelect: () => grow.set(false) },
              { label: '挂起', presence: 'offline', onSelect: () => grow.set(false) },
              { type: 'separator' },
              { label: '外观', icon: 'sun-moon', submenu: [{ label: '跟随系统', checked: true, onSelect: () => {} }, { label: '浅色', onSelect: () => {} }, { label: '深色', onSelect: () => {} }] },
              { label: '语言', mark: '简', onSelect: () => grow.set(false) },
              { label: '退出登录', icon: 'logout', destructive: true, onSelect: () => grow.set(false) },
            ]}
            footer={
              <GrowMenuFooter testID="gallery-grow-footer" leading={<Avatar name="智源" self size={28} />} title="智源" subtitle={['在线', '00:12:40']} onPress={() => grow.set(false)} />
            }
          />
        </View>
        <View class="w-[200px] gap-3">
          <Text class="text-caption text-muted-foreground">关键字高亮 Highlight</Text>
          <Highlight testID="gallery-highlight" class="text-body text-muted-foreground" text="港股开户需要准备身份证与地址证明" keyword="开户" />
          <Text class="text-caption text-muted-foreground">分段：禁用</Text>
          <View class="self-start">
            <Segmented size="sm" value={seg()} onChange={(value) => seg.set(value)} disabled accessibilityLabel="时间段" options={[{ value: 'a', label: '今日' }, { value: 'b', label: '本周' }]} />
          </View>
        </View>
        <View class="gap-2">
          {/* 组合框只在浮层里出现：常驻摆出来会自动聚焦、绑键，抢走页面上别的控件的 Esc / Tab */}
          <Text class="text-caption text-muted-foreground">组合框：可搜索、分组、禁用项（多选见下方表格筛选）</Text>
          <SelectMenu
            testID="combo-one"
            accessibilityLabel="坐席"
            options={AGENTS}
            value={one()[0] ?? ''}
            onChange={(v) => one.set([v])}
            searchable
            trigger={<SelectTrigger testID="combo-one-trigger" class="w-44" value={AGENTS.find((a) => a.value === one()[0])?.label} accessibilityLabel="坐席" />}
          />
        </View>
        <View class="w-[220px] gap-2">
          <Text class="text-caption text-muted-foreground">级联（逐级下钻 + 搜索，只能选叶子）</Text>
          <Cascader testID="cascader" label="分类" tree={TREE} value={path()} onChange={(p) => path.set(p)} placeholder="请选择分类" clearable />
          <Cascader testID="cascader-invalid" label="分类" tree={TREE} value={[]} onChange={() => {}} placeholder="必填未选" invalid />
          <Cascader testID="cascader-disabled" label="分类" tree={TREE} value={['fund', 'in']} onChange={() => {}} disabled />
        </View>
      </View>
    </Section>
  )
}
