import { Text, View, token } from 'nsh'
import type { JSX, Tokens } from 'nsh'
import { Card, Tag } from 'nacre-ui'
import { Section } from './Section'

type Name = keyof Tokens

/** 品牌层：接入方换主题的主入口 */
const BRAND: Name[] = ['primary', 'primary-hover', 'primary-foreground', 'primary-solid', 'primary-solid-hover', 'primary-solid-pressed', 'primary-solid-foreground', 'brand', 'brand-strong', 'chart-brand', 'brand-subtle', 'brand-subtle-border', 'brand-text', 'brand-text-chrome', 'brand-foreground', 'ring']

/** 语义层：可覆盖，须浅深两套都给并过对比度校验 */
const SEMANTIC: { title: string; names: Name[] }[] = [
  { title: '底与文字', names: ['background', 'foreground', 'muted', 'muted-foreground', 'text-secondary', 'text-tertiary', 'border', 'input', 'control-border'] },
  { title: '表面', names: ['plane', 'chat-surface', 'surface', 'card', 'tile-top', 'tile-bottom', 'raised', 'raised-hover', 'popover', 'fill-subtle', 'hover-tint', 'selected-tint', 'accent', 'overlay'] },
  { title: '操作', names: ['secondary', 'secondary-hover', 'secondary-foreground'] },
  { title: '状态', names: ['destructive', 'destructive-text', 'success', 'success-strong', 'success-text', 'warning', 'warning-text', 'info', 'info-strong', 'info-text'] },
]

/** 结构层：随库版本走，接入方不能改——整体风格一致靠它 */
const STRUCTURE: { title: string; rows: [string, string][] }[] = [
  { title: '尺寸档（控件高）', rows: [['2xs', '20'], ['xs', '24'], ['sm（默认）', '28'], ['md', '32'], ['lg', '36']] },
  { title: '圆角（按高度取）', rows: [['≤ 28 高', '8'], ['≥ 32 高', '10'], ['卡片 / 浮层', '14'], ['芯片 / 小件', '6']] },
  { title: '字阶', rows: [['caption', '11 / 14'], ['small', '12 / 16'], ['small-loose', '12 / 18'], ['body', '13 / 20'], ['title', '16 / 24'], ['heading', '21 / 28'], ['metric', '34 / 40']] },
  { title: '动效', rows: [['菜单', '直接出现，退 110ms 淡出'], ['卡片浮层', '200ms ease-out，0.97 → 1'], ['提示', '100ms'], ['选中块', 'crisp 弹簧'], ['键盘高亮', '瞬时，不过渡']] },
  { title: '规则', rows: [['焦点', '2pt ring，键盘可见'], ['禁用', '整体 40%'], ['选中', '不改字重，用勾 / 描边 / 实底 / 强调色'], ['层级', 'plane → tile → float → overlay']] },
]

function Swatch(props: { name: Name }) {
  const value = () => String(token(props.name))
  return (
    <View testID={`token-${props.name}`} class="w-[148px] gap-1.5">
      <View class="h-10 rounded-lg border border-foreground/10" style={{ backgroundColor: value() }} />
      <Text class="text-small text-foreground truncate">{props.name}</Text>
      {/* 不透明时省掉 ff；带透明度的（fill-subtle、hover-tint）照实写 8 位，否则看起来像实色 */}
      <Text class="text-caption text-muted-foreground tabular-nums">{value().length === 9 && value().endsWith('ff') ? value().slice(0, 7) : value()}</Text>
    </View>
  )
}

function Layer(props: { title: string; editable: string; tone: 'success' | 'info' | 'neutral'; note: string; children?: JSX.Element }) {
  return (
    <View class="gap-3">
      <View class="flex-row items-center gap-2">
        <Text class="text-title font-semibold text-foreground">{props.title}</Text>
        <View class="flex-row">
          <Tag tone={props.tone} label={props.editable} />
        </View>
      </View>
      <Text class="text-small text-muted-foreground">{props.note}</Text>
      {props.children}
    </View>
  )
}


export function TokenSection() {
  return (
    <Section title="Token 分层（ADR 0014）" testID="gallery-tokens">
      <View class="gap-8">
        <Layer title="品牌层" editable="接入方可改" tone="success" note="换主题的主入口：主色（主按钮、勾选、开关）、点缀色、品牌文字、焦点环。顶栏切换品牌主题时只有这一层在变；青与紫是消费端应用的皮肤，主色跟品牌走（ADR 0016），琥珀示范接入方连主色一起换。">
          <View class="flex-row flex-wrap gap-4">
            <Each of={BRAND} key={(n) => n}>{(name) => <Swatch name={name()} />}</Each>
          </View>
        </Layer>
        <Layer title="语义层" editable="可覆盖，须过对比度校验" tone="info" note="底、文字、表面、操作与状态色。覆盖时浅深两套都要给；*-foreground 对底、*-text 对背景 ≥ 4.5:1，ring 对背景 ≥ 3:1。">
          <View class="gap-5">
            <Each of={SEMANTIC} key={(g) => g.title}>
              {(group) => (
                <View class="gap-2">
                  <Text class="text-small font-medium text-muted-foreground">{group().title}</Text>
                  <View class="flex-row flex-wrap gap-4">
                    <Each of={group().names} key={(n) => n}>{(name) => <Swatch name={name()} />}</Each>
                  </View>
                </View>
              )}
            </Each>
          </View>
        </Layer>
        <Layer title="结构层" editable="锁定" tone="neutral" note="尺寸、圆角、字阶、动效、层级与交互规则随库版本发布，接入方不能覆盖：换了品牌色，组件长相仍是同一套。">
          <View class="flex-row flex-wrap gap-4">
            <Each of={STRUCTURE} key={(g) => g.title}>
              {(group) => (
                <Card variant="muted" size="sm" class="w-[260px]">
                  <Text class="text-small font-medium text-foreground">{group().title}</Text>
                  <Each of={group().rows} key={(r) => r[0]}>
                    {(row) => (
                      <View class="flex-row justify-between gap-3">
                        <Text class="text-small text-muted-foreground">{row()[0]}</Text>
                        <Text class="shrink text-small text-foreground tabular-nums text-right">{row()[1]}</Text>
                      </View>
                    )}
                  </Each>
                </Card>
              )}
            </Each>
          </View>
        </Layer>
      </View>
    </Section>
  )
}
