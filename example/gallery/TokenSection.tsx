import { Text, View, token } from 'nsh'
import type { JSX, Tokens } from 'nsh'
import { Tag, TEXT_SIZE } from 'nacre-ui'
import { Section } from './Section'
import { tx } from '../../docs/i18n'

type Name = keyof Tokens

/** 品牌层：接入方换主题的主入口 */
const BRAND: Name[] = ['primary', 'primary-hover', 'primary-foreground', 'primary-solid', 'primary-solid-hover', 'primary-solid-pressed', 'primary-solid-foreground', 'brand', 'brand-strong', 'chart-brand', 'brand-subtle', 'brand-subtle-border', 'brand-text', 'brand-text-chrome', 'brand-foreground', 'ring']

/** 语义层：可覆盖，须浅深两套都给并过对比度校验 */
const SEMANTIC: { key: 'text' | 'surface' | 'action' | 'status'; names: Name[] }[] = [
  { key: 'text', names: ['background', 'foreground', 'muted', 'muted-foreground', 'text-secondary', 'text-tertiary', 'border', 'input', 'control-border'] },
  { key: 'surface', names: ['plane', 'chat-surface', 'surface', 'card', 'tile-top', 'tile-bottom', 'raised', 'raised-hover', 'popover', 'fill-subtle', 'hover-tint', 'selected-tint', 'accent', 'overlay'] },
  { key: 'action', names: ['secondary', 'secondary-hover', 'secondary-foreground'] },
  { key: 'status', names: ['destructive', 'destructive-text', 'success', 'success-strong', 'success-text', 'warning', 'warning-text', 'info', 'info-strong', 'info-text'] },
]

function groupTitle(key: (typeof SEMANTIC)[number]['key']): string {
  switch (key) {
    case 'text': return tx('底和文字', 'Backgrounds and text', '背景と文字', '底和文字')
    case 'surface': return tx('表面', 'Surfaces', '面', '表面')
    case 'action': return tx('操作', 'Actions', '操作', '操作')
    case 'status': return tx('状态', 'Status', '状態', '狀態')
  }
}

function Swatch(props: { name: Name }) {
  const value = () => String(token(props.name))
  return (
    <View testID={`token-${props.name}`} class="w-[148px] gap-1.5">
      <View class="h-10 rounded-lg border border-foreground/10" style={{ backgroundColor: value() }} />
      <Text class={`${TEXT_SIZE.small} text-foreground truncate`}>{props.name}</Text>
      {/* 不透明时省掉 ff；带透明度的（fill-subtle、hover-tint）照实写 8 位，否则看起来像实色 */}
      <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{value().length === 9 && value().endsWith('ff') ? value().slice(0, 7) : value()}</Text>
    </View>
  )
}

function Layer(props: { title: string; editable: string; tone: 'success' | 'info'; note: string; children?: JSX.Element }) {
  return (
    <View class="gap-3">
      <View class="flex-row items-center gap-2">
        <Text class={`${TEXT_SIZE.title} font-semibold text-foreground`}>{props.title}</Text>
        <View class="flex-row">
          <Tag variant="level" tone={props.tone} label={props.editable} />
        </View>
      </View>
      <Text class={`${TEXT_SIZE.smallLoose} text-muted-foreground`}>{props.note}</Text>
      {props.children}
    </View>
  )
}

export function TokenSection() {
  return (
    <Section title={tx('现在这套主题的颜色', 'Colors in the current theme', '現在のテーマの色', '現在這套主題的顏色')} testID="gallery-tokens">
      <View class="gap-8">
        <Layer title={tx('品牌层', 'Brand', 'ブランド', '品牌層')} editable={tx('可以改', 'Yours to change', '変更できる', '可以改')} tone="success" note={tx('主按钮、勾选、开关、品牌文字和焦点环用的颜色。换品牌主题时，只有这一层在变。', 'Colors for primary buttons, checks, switches, brand text and the focus ring. Only this layer changes when you switch the brand theme.', '主要ボタン、チェック、スイッチ、ブランドの文字、フォーカスリングの色です。ブランドのテーマを替えると、この層だけが変わります。', '主按鈕、勾選、開關、品牌文字和焦點環用的顏色。換品牌主題時，只有這一層在變。')}>
          <View class="flex-row flex-wrap gap-4">
            <Each of={BRAND} key={(n) => n}>{(name) => <Swatch name={name()} />}</Each>
          </View>
        </Layer>
        <Layer title={tx('语义层', 'Semantic', 'セマンティック', '語義層')} editable={tx('可以覆盖', 'Can be overridden', '上書きできる', '可以覆蓋')} tone="info" note={tx('底、文字、表面、操作和状态的颜色。覆盖时浅色和深色一起给，并过对比度。', 'Colors for backgrounds, text, surfaces, actions and status. Override the light and the dark value together, and check the contrast.', '背景、文字、面、操作、状態の色です。上書きするときはライトとダークの両方を指定し、コントラストを確かめます。', '底、文字、表面、操作和狀態的顏色。覆蓋時淺色和深色一起給，並過對比度。')}>
          <View class="gap-5">
            <Each of={SEMANTIC} key={(g) => g.key}>
              {(group) => (
                <View class="gap-2">
                  <Text class={`${TEXT_SIZE.small} font-medium text-muted-foreground`}>{groupTitle(group().key)}</Text>
                  <View class="flex-row flex-wrap gap-4">
                    <Each of={group().names} key={(n) => n}>{(name) => <Swatch name={name()} />}</Each>
                  </View>
                </View>
              )}
            </Each>
          </View>
        </Layer>
      </View>
    </Section>
  )
}
