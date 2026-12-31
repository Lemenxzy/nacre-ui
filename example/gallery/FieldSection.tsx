import { Text, View, signal, token } from 'nsh'
import type { Tokens } from 'nsh'
import { Button, IconButton, SearchField, Segmented, SelectTrigger, TextField, TEXT_SIZE, TOUCH, ScrollArea } from 'nacre-ui'
import type { ButtonVariant } from 'nacre-ui'
import { Section } from './Section'
import { tx } from '../../docs/i18n'

const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost', 'subtle', 'destructive', 'link']
const SIZES = ['xs', 'sm', 'md', 'lg'] as const

function variantName(variant: ButtonVariant): string {
  switch (variant) {
    case 'primary': return tx('主按钮', 'Primary', '主要', '主按鈕')
    case 'secondary': return tx('次按钮', 'Secondary', '副次', '次按鈕')
    case 'outline': return tx('描边', 'Outline', '枠線', '描邊')
    case 'ghost': return tx('幽灵', 'Ghost', 'ゴースト', '幽靈')
    case 'subtle': return tx('次要', 'Subtle', '控えめ', '次要')
    case 'destructive': return tx('删除', 'Delete', '削除', '刪除')
    default: return tx('链接', 'Link', 'リンク', '連結')
  }
}

const heightOf = (size: (typeof SIZES)[number]) => Number(token(`control-h-${size}` as keyof Tokens))

/** 放不下就折到下一行，标签跟第一行的控件居中对齐。`size` 是这一行控件的档；高度不一的（带计数的多行）用 `align="start"` 顶边对齐 */
function Row(props: { label: string; size?: (typeof SIZES)[number]; align?: 'center' | 'start'; children?: unknown }) {
  return (
    <View class="flex-row items-start gap-3">
      <View class="w-16 shrink-0 justify-center" style={{ minHeight: heightOf(props.size ?? 'sm') }}>
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{props.label}</Text>
      </View>
      <View class={`flex-1 min-w-0 flex-row flex-wrap gap-3 ${props.align === 'start' ? 'items-start' : 'items-center'}`}>{props.children as never}</View>
    </View>
  )
}

/** 尺寸对照的一行：同一行并排比高度，不折行。标签多占 4，补上比别的行窄的间距，控件的左缘和别的行对齐 */
function SizeRow(props: { label: string; children?: unknown }) {
  return (
    <View class="flex-row items-center gap-2">
      <Text class={`w-17 shrink-0 ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{props.label}</Text>
      {props.children as never}
    </View>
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
    <Section title={tx('各档尺寸和状态', 'Sizes and states', 'サイズと状態', '各檔尺寸和狀態')} testID="gallery-field">
      <View class="gap-3">
        <Row label={tx('常态', 'Default', '通常', '常態')}>
          {VARIANTS.map((v) => <Button variant={v}>{variantName(v)}</Button>)}
        </Row>
        <Row label={tx('禁用', 'Disabled', '無効', '禁用')}>
          {VARIANTS.map((v) => <Button variant={v} disabled>{variantName(v)}</Button>)}
        </Row>
        <Row label={tx('提交中', 'Loading', '送信中', '提交中')}>
          <Button variant="primary" loading>{tx('保存', 'Save', '保存', '儲存')}</Button>
          <Button variant="outline" loading>{tx('保存', 'Save', '保存', '儲存')}</Button>
          <IconButton icon="refresh" label={tx('刷新', 'Refresh', '更新', '重新整理')} loading />
        </Row>
        <Row label={tx('带图标', 'With icon', 'アイコン付き', '帶圖示')}>
          <Button variant="primary" icon="plus">{tx('新增分类', 'New category', 'カテゴリを追加', '新增分類')}</Button>
          <Button variant="secondary" icon="sparkles">{tx('AI 填写', 'Fill with AI', 'AI で入力', 'AI 填寫')}</Button>
          <Button variant="outline" icon="export" trailingIcon="chevron-down">{tx('导出', 'Export', '書き出す', '匯出')}</Button>
          <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{tx('行内', 'Inline', '行内', '行內')}</Text>
          <Button variant="subtle" size="inline">{tx('查看', 'View', '表示', '檢視')}</Button>
          <Button variant="link" size="inline">{tx('展开全部', 'Show all', 'すべて表示', '展開全部')}</Button>
        </Row>
        {/* 尺寸矩阵要同一行并排比高度，不折行：控件收窄、间距 8，1100 宽窗口里整行放得下；更窄时整块横向滚动。
            滚动区裁掉盒子外的绘制：凸起按钮、下拉的 0.5pt 外环是投影画在盒外，上下各留内边（pt-1 / pb-2）才不被吞。
            行标签读 control-h-* 实值：换密度后跟着变 */}
        <ScrollArea horizontal fade class="min-w-0" contentClass="flex-row">
          <View class="gap-3 pt-1 pb-2">
        {SIZES.map((size) => (
          <SizeRow label={`${size} ${heightOf(size)}`}>
            <Button size={size} variant="primary">{tx('保存', 'Save', '保存', '儲存')}</Button>
            <Button size={size} variant="outline" icon="export">{tx('导出', 'Export', '書き出す', '匯出')}</Button>
            <IconButton size={size} icon="download" label={tx('下载', 'Download', 'ダウンロード', '下載')} />
            <IconButton size={size} icon="send" label={tx('发送', 'Send', '送信', '傳送')} variant="primary" />
            <IconButton size={size} icon="plus" label={tx('添加', 'Add', '追加', '新增')} variant="secondary" round />
            <TextField class="w-24" size={size} placeholder={tx('输入', 'Type here', '入力', '輸入')} accessibilityLabel={tx('输入', 'Text', '入力', '輸入')} />
            <SelectTrigger class="w-28" size={size} value={tx('简体中文', 'English', '日本語', '繁體中文')} accessibilityLabel={tx('语言', 'Language', '言語', '語言')} />
            <SearchField class="w-24" size={size} value="" onChange={() => {}} />
            <If when={size !== 'lg'}>
              <Segmented size={size === 'lg' ? 'md' : size} value={seg()} onChange={(value) => seg.set(value)} options={[{ value: 'a', label: tx('今日', 'Today', '今日', '今日') }, { value: 'b', label: tx('本周', 'Week', '今週', '本週') }]} />
            </If>
          </SizeRow>
        ))}
          </View>
        </ScrollArea>
        <Row label={tx('浮钮', 'Floating', 'フロート', '浮鈕')} size="lg">
          <View class={`${TOUCH ? 'w-full ' : ''}flex-row flex-wrap items-center gap-3 p-3 rounded-lg bg-muted`}>
            <IconButton icon="chevron-left" label={tx('上一张', 'Previous image', '前の画像', '上一張')} variant="float" size="lg" round />
            <Button variant="float" size="md" round icon="arrow-down" iconColor="muted-foreground">{tx('3 条新消息', '3 new messages', '新着 3 件', '3 則新訊息')}</Button>
            <Button variant="float" size="lg" class="w-48">{tx('还有 2 条提醒', '2 more reminders', 'リマインダーあと 2 件', '還有 2 條提醒')}</Button>
          </View>
        </Row>
        <Row label={tx('图标钮', 'Icon button', 'アイコン', '圖示鈕')}>
          <IconButton icon="copy" label={tx('复制', 'Copy', 'コピー', '複製')} size="2xs" />
          <IconButton icon="close" label={tx('关闭', 'Close', '閉じる', '關閉')} size="xs" />
          <IconButton icon="sidebar-left" label={tx('侧栏', 'Sidebar', 'サイドバー', '側欄')} pressed />
          <IconButton icon="download" label={tx('下载', 'Download', 'ダウンロード', '下載')} disabled />
        </Row>
        <Row label={tx('输入', 'Input', '入力', '輸入')} size="md">
          <TextField testID="field-live" accessibilityLabel={tx('客户姓名', 'Customer name', '顧客名', '客戶姓名')} class="w-[200px]" size="md" value={text()} onChange={(value) => text.set(value)} placeholder={tx('点进来看聚焦', 'Click to focus', 'クリックしてフォーカス', '點進來看聚焦')} />
          <TextField class="w-[200px]" size="md" value={tx('出错的值', 'Invalid value', '誤った値', '出錯的值')} accessibilityLabel={tx('客户编号', 'Customer ID', '顧客番号', '客戶編號')} invalid />
          <TextField class="w-[200px]" size="md" value={tx('禁用', 'Disabled', '無効', '禁用')} accessibilityLabel={tx('只读编号', 'Read-only ID', '読み取り専用の番号', '唯讀編號')} disabled />
          <TextField class="w-[200px]" size="md" value={tx('超长值：港股美股开户与资金问题二线支持组，夜班，Michael Wong', 'A very long value: tier 2 support for HK and US accounts and funding, night shift, Michael Wong', '長い値：香港株・米国株の口座開設と入出金の二次サポート、夜勤、Michael Wong', '超長值：港股美股開戶與資金問題二線支援組，夜班，Michael Wong')} accessibilityLabel={tx('超长值', 'Long value', '長い値', '超長值')} />
        </Row>
        <Row label={tx('多行', 'Multiline', '複数行', '多行')} size="md" align="start">
          {/* 手机上的多行框是白底，放在浅灰上才看得出边界 */}
          <View class={TOUCH ? 'w-full gap-3 p-3 rounded-lg bg-muted' : 'flex-row flex-wrap items-start gap-3'}>
            <TextField class="w-[260px] max-w-full" multiline rows={2} maxLength={200} counter value={tx('底部带计数', 'With a counter below', '下に文字数を表示', '底部帶計數')} accessibilityLabel={tx('处理备注', 'Case note', '対応メモ', '處理備註')} />
            <TextField class="w-[260px] max-w-full" multiline rows={2} placeholder={tx('多行占位', 'Several lines', '複数行の入力', '多行佔位')} accessibilityLabel={tx('补充说明', 'Additional details', '補足説明', '補充說明')} />
          </View>
        </Row>
        <Row label={tx('下拉', 'Select', '選択', '下拉')}>
          <SelectTrigger class="w-40" placeholder={tx('请选择', 'Select', '選択', '請選擇')} />
          <SelectTrigger class="w-40" value={tx('必填未选', 'Required', '未選択（必須）', '必填未選')} invalid />
          <SelectTrigger class="w-40" value={tx('禁用', 'Disabled', '無効', '禁用')} disabled />
          <SelectTrigger variant="filled" prefix={tx('热线：', 'Hotline: ', '窓口：', '熱線：')} value={tx('国内', 'Mainland', '国内', '內地')} />
          <SelectTrigger variant="ghost" size="xs" value="1.5x" />
        </Row>
      </View>
    </Section>
  )
}
