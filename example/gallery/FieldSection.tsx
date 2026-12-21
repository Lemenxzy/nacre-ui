import { Text, View, signal, token } from 'nsh'
import type { Tokens } from 'nsh'
import { Button, IconButton, SearchField, Segmented, SelectTrigger, TextField, ScrollArea } from 'nacre-ui'
import type { ButtonVariant } from 'nacre-ui'
import { Section } from './Section'
import { tx } from '../../docs/i18n'

const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost', 'subtle', 'destructive', 'link']
const NAMES: Record<string, string> = { primary: '主按钮', secondary: '次按钮', outline: '描边', ghost: '幽灵', subtle: '次要', destructive: '删除', link: '链接' }
const SIZES = ['xs', 'sm', 'md', 'lg'] as const

/** `align="start"`：高度不一的控件（带计数的多行）按顶边对齐 */
function Row(props: { label: string; wrap?: boolean; align?: 'center' | 'start'; tight?: boolean; children?: unknown }) {
  return (
    <If
      when={props.wrap}
      else={
        <View class={`flex-row ${props.tight ? 'gap-2' : 'gap-3'} ${props.align === 'start' ? 'items-start' : 'items-center'}`}>
          <Text class="w-16 shrink-0 text-caption text-muted-foreground">{props.label}</Text>
          {props.children as never}
        </View>
      }
    >
      {/* 可折行的行（各 200 宽的输入框）：窗口窄时折到下一行；标签与第一行（md 32 高）居中对齐 */}
      <View class="flex-row items-start gap-3">
        <Text class="w-16 shrink-0 h-8 leading-8 text-caption text-muted-foreground">{props.label}</Text>
        <View class="flex-1 min-w-0 flex-row flex-wrap items-center gap-3">{props.children as never}</View>
      </View>
    </If>
  )
}

/**
 * 组件基线（component-standard.md）：按钮全变体 × 常态 / 禁用 / 提交中；尺寸矩阵——同一行的按钮、图标钮、输入、下拉、搜索、分段同一档、同高同圆角；
 * 输入常态 / 聚焦（测试里打字进去）/ 出错 / 禁用；下拉三种外观。
 */
export function FieldSection() {
  const text = signal('')
  const seg = signal<'a' | 'b'>('a')
  return (
    <Section title="按钮与输入 Button / Field（基线：尺寸 × 状态）" testID="gallery-field">
      <View class="gap-3">
        <Row label="常态">
          {VARIANTS.map((v) => <Button variant={v}>{NAMES[v]}</Button>)}
        </Row>
        <Row label="禁用">
          {VARIANTS.map((v) => <Button variant={v} disabled>{NAMES[v]}</Button>)}
        </Row>
        <Row label="提交中">
          <Button variant="primary" loading>保存</Button>
          <Button variant="outline" loading>保存</Button>
          <IconButton icon="refresh" label="刷新" loading />
        </Row>
        <Row label="带图标">
          <Button variant="primary" icon="plus">新增分类</Button>
          <Button variant="secondary" icon="sparkles">AI 填写</Button>
          <Button variant="outline" icon="export" trailingIcon="chevron-down">导出</Button>
          <Text class="text-caption text-muted-foreground">行内：</Text>
          <Button variant="subtle" size="inline">查看</Button>
          <Button variant="link" size="inline">展开全部</Button>
        </Row>
        {/* 尺寸矩阵要同一行并排比高度，不折行：控件收窄、间距 8，1100 宽窗口里整行放得下；更窄时整块横向滚动。
            滚动区裁掉盒子外的绘制：凸起按钮、下拉的 0.5pt 外环是投影画在盒外，上下各留内边（pt-1 / pb-2）才不被吞。
            行标签读 control-h-* 实值：切紧凑 / 宽松种子后跟着变 */}
        <ScrollArea horizontal fade class="min-w-0" contentClass="flex-row">
          <View class="gap-3 pt-1 pb-2">
        {SIZES.map((size) => (
          <Row tight label={`${size} ${Number(token(`control-h-${size}` as keyof Tokens))}`}>
            <Button size={size} variant="primary">保存</Button>
            <Button size={size} variant="outline" icon="export">导出</Button>
            <IconButton size={size} icon="download" label="下载" />
            <IconButton size={size} icon="send" label="发送" variant="primary" />
            <IconButton size={size} icon="plus" label="添加" variant="secondary" round />
            <TextField class="w-24" size={size} placeholder="输入" accessibilityLabel="输入" />
            <SelectTrigger class="w-28" size={size} value="简体中文" accessibilityLabel="语言" />
            <SearchField class="w-24" size={size} value="" onChange={() => {}} />
            <If when={size !== 'lg'}>
              <Segmented size={size === 'lg' ? 'md' : size} value={seg()} onChange={(value) => seg.set(value)} options={[{ value: 'a', label: '今日' }, { value: 'b', label: '本周' }]} />
            </If>
          </Row>
        ))}
          </View>
        </ScrollArea>
        <Row label="浮钮 float">
          <View class="flex-row items-center gap-3 p-3 rounded-lg bg-muted">
            <IconButton icon="chevron-left" label="上一张" variant="float" size="lg" round />
            <Button variant="float" size="md" round icon="arrow-down" iconColor="muted-foreground">3 条新消息</Button>
            <Button variant="float" size="lg" class="w-48">还有 2 条提醒</Button>
          </View>
        </Row>
        <Row label="图标钮">
          <IconButton icon="copy" label="复制" size="2xs" />
          <IconButton icon="close" label="关闭" size="xs" />
          <IconButton icon="sidebar-left" label="侧栏" pressed />
          <IconButton icon="download" label="下载" disabled />
        </Row>
        <Row label="输入" wrap>
          <TextField testID="field-live" accessibilityLabel={tx('客户姓名', 'Customer name', '顧客名', '客戶姓名')} class="w-[200px]" size="md" value={text()} onChange={(value) => text.set(value)} placeholder="点进来看聚焦" />
          <TextField class="w-[200px]" size="md" value="出错的值" accessibilityLabel={tx('客户编号', 'Customer ID', '顧客番号', '客戶編號')} invalid />
          <TextField class="w-[200px]" size="md" value="禁用" accessibilityLabel={tx('只读编号', 'Read-only ID', '読み取り専用の番号', '唯讀編號')} disabled />
          <TextField class="w-[200px]" size="md" value="超长值：港股美股开户与资金问题二线支持组，夜班，Michael Wong" accessibilityLabel="超长值" />
        </Row>
        <Row label="多行" align="start">
          <TextField class="w-[260px]" multiline rows={2} maxLength={200} counter value="底部带计数" accessibilityLabel={tx('处理备注', 'Case note', '対応メモ', '處理備註')} />
          <TextField class="w-[260px]" multiline rows={2} placeholder="多行占位" accessibilityLabel={tx('补充说明', 'Additional details', '補足説明', '補充說明')} />
        </Row>
        <Row label="下拉" wrap>
          <SelectTrigger class="w-40" placeholder="请选择" />
          <SelectTrigger class="w-40" value="必填未选" invalid />
          <SelectTrigger class="w-40" value="禁用" disabled />
          <SelectTrigger variant="filled" prefix="热线：" value="国内" />
          <SelectTrigger variant="ghost" size="xs" value="1.5x" />
        </Row>
      </View>
    </Section>
  )
}
