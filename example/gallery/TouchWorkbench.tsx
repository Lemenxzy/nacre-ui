import { Scroll, Text, View, computed, signal, windowSize } from 'nsh'
import { Button, IconButton, Segmented, Slider, floatStyle, touchPageValue } from 'nacre-ui'
import { tx } from '../../docs/i18n'
import { focusedField } from '../../src/focusMemory'
import { CodeBlock, copySource, exampleSource } from './DocPage'
import { createTokenEditor, samples } from './workbenchData'

export const labTitle = () => tx('主题实验室', 'Theme lab', 'テーマラボ', '主題實驗室')

export function TouchWorkbench() {
  const selected = signal(samples[0]!.value)
  const code = signal(false)
  const sample = () => samples.find(item => item.value === selected())!
  // 只保留本次进入后实际预览过的示例。在 TSX 页切换时无需创建原生输入框。
  const previews = computed<typeof samples>((seen: typeof samples = []) => {
    if (code()) return seen
    const next = sample()
    return seen.includes(next) ? seen : [...seen, next]
  })
  const switchView = (key: string, source: boolean) => {
    // 隐藏的预览仍在树上，先收起输入法，避免按键写入上一份草稿。
    if (!code() && (source || key !== selected())) focusedField()?.blur?.()
    selected.set(key)
    code.set(source)
  }
  const expanded = signal(true)
  const toggleLabel = () => expanded()
    ? tx('收起调节区', 'Hide adjustments', '調整を閉じる', '收起調節區')
    : tx('展开调节区', 'Show adjustments', '調整を開く', '展開調節區')
  const { controls, layout, shadows, values, setValue, reset, json } = createTokenEditor()
  const mode = signal('controls')
  const groups = [
    { value: 'controls', label: tx('控件', 'Controls', '部品', '控制項'), fields: controls },
    { value: 'layout', label: tx('排版', 'Layout', '組版', '排版'), fields: layout },
    { value: 'shadow', label: tx('投影', 'Shadows', '影', '投影'), fields: shadows },
  ]
  const fields = () => groups.find(group => group.value === mode())!.fields
  const sourceLabel = () => code() ? tx('预览', 'Preview', 'プレビュー', '預覽') : 'TSX'
  return <View class="flex-1">
    <View class="mx-4 pt-2">
      <Segmented fill testID="lab-sample" accessibilityLabel={labTitle()} options={samples} value={selected()} onChange={key => switchView(key, code())} />
    </View>
    {/* 示例各自滚动，切换时保留输入和滚动位置。 */}
    <Each of={previews()} key={item => item.value}>
      {item => {
        const Sample = item().render
        const active = () => !code() && item().value === selected()
        return <Scroll class="flex-1" classList={{ hidden: !active() }} testID={active() ? 'lab-scroll' : undefined} keyboardShouldPersistTaps="handled">
          <View testID={active() ? 'lab-preview' : undefined} class="pt-3 pb-4 items-center" style={{ paddingHorizontal: touchPageValue('m-page-inset') }}>
            <Sample />
          </View>
        </Scroll>
      }}
    </Each>
    <If when={code()}>
      <Scroll class="flex-1">
        <View class="mx-4 my-4 p-2 rounded-3xl bg-card">
          <CodeBlock phone testID="lab-source-code" code={exampleSource(sample().value + '/' + sample().fn)} />
        </View>
      </Scroll>
    </If>
    {/* 工具条本身就是小浮层的预览，不额外弹一个挡住滑块的菜单。 */}
    <View testID="lab-actions" class="flex-row mx-4 my-2 p-1 gap-1 items-center rounded-3xl" style={floatStyle(true)}>
      <If when={!code()}>
        <IconButton testID="lab-toggle" variant="ghost" icon="sliders-horizontal" label={toggleLabel()} pressed={expanded()} onPress={() => expanded.set(!expanded())} />
      </If>
      <Button testID="lab-source" variant="ghost" icon={code() ? 'eye' : 'file'} onPress={() => switchView(selected(), !code())}>{sourceLabel()}</Button>
      <View class="flex-1" />
      <IconButton testID="lab-reset" icon="undo" label={tx('还原默认值', 'Reset tokens', '初期値に戻す', '還原預設值')} onPress={reset} />
      <Button testID="lab-copy-theme" variant="ghost" icon="copy" onPress={() => copySource(json())}
        accessibilityLabel={tx('复制主题参数', 'Copy theme tokens', 'テーマをコピー', '複製主題參數')}>
        {windowSize().width < 360 ? 'JSON' : 'theme.json'}
      </Button>
    </View>
    <If when={!code() && expanded()}>
      <View class="bg-card rounded-3xl mx-4 mb-2 pt-3 pb-1" style={{ borderCurve: 'continuous' }}>
        <View class="px-3 pb-1">
          <Segmented testID="lab-mode" fill options={groups} value={mode()} onChange={mode.set}
            accessibilityLabel={tx('调节项目', 'Adjustments', '調整項目', '調節項目')} />
        </View>
        <Scroll style={{ maxHeight: Math.min(fields().length * 44, windowSize().height * 0.28) }} keyboardShouldPersistTaps="handled">
          <View class="px-4">
            <Each of={fields()} key={item => item.key}>
              {item => <View class="flex-row items-center gap-2">
                <Text class="w-22 text-m-small text-foreground">{item().label}</Text>
                <Slider class="flex-1" testID={'lab-' + item().key} accessibilityLabel={item().label} min={item().min} max={item().max}
                  value={parseInt(values()[item().key]!)} onChange={v => setValue(item().key, v)} />
                <Text class="w-10 text-right text-m-caption text-muted-foreground tabular-nums">{values()[item().key]}</Text>
              </View>}
            </Each>
          </View>
        </Scroll>
      </View>
    </If>
  </View>
}
