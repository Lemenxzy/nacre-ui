import { Text, View, mount, signal } from 'nsh'
import { Button, DropdownMenu, PresenceDot, TEXT_SIZE } from 'nacre-ui'
import type { PresenceKind } from 'nacre-ui'

/**
 * DropdownMenu selectLike：触发器显示当前值（状态点 + 状态名），菜单里选中写回。窗口 600 × 600，几处位置：
 * - roomy：左侧宽敞（左沿对齐、要多宽给多宽）
 * - narrow：离右缘 172（放不下先收窄）；edge：贴右缘（收不动改右沿对齐）
 * - stretch：放在会拉伸子元素的 384 宽列里（量的是按钮，不是被拉宽的那层）
 * - plain：按钮没有图标、菜单项有（按钮不留图标位，选项从菜单左边排）
 * - english：Break / Lunch break 长短切换（按钮按最长的可选项留宽，不变宽）
 * - wide：W 这类宽字形（拉丁估宽偏窄）：按保守估宽判断放不下，改右沿对齐
 * - fresh：标题里有不是响应式的计数（同摘要里读 Date.now() 的时长），每次打开要重新取
 * - trunc：离右缘 280、有一项特别长（按钮按它留宽，菜单还要加快捷键、勾两列）：右边放不下整宽，改右沿对齐、选项读全；trunc-roomy：同一份菜单放在左边宽敞处
 * - heading-natural：默认摘要「小休，0 个会话，00:00:00」按内容排开（与菜单组标题同字阶），测试拿它的宽当摘要的自然宽
 * - squeeze：摘要特别长，配 240 宽的窗口两边都放不下：先截摘要（悬停看全文），选项标签不截
 * - busy / busy-dots：loading={false}、没有图标的按钮（走留加载槽的那条排版），菜单项分别不带、带状态点
 * - inline：inline 按钮不支持，退回 align（默认 end）
 * - moving：靠右的一排里，右边有一段 120 宽的告警位（顶栏断线告警的写法），按「drop-spacer」800ms 后消失、状态钮右移：开着的菜单跟着重新放
 * - field：字段式按钮（sm、行尾上下箭头 chevrons-up-down）、两个短选项：按钮至少是菜单的宽，浮层与它同宽，勾对着箭头
 */
type State = { id: string; label: string; kind: PresenceKind }
const STATES: State[] = [
  { id: 'online', label: '在线', kind: 'online' },
  { id: 'break', label: '小休', kind: 'break' },
  { id: 'offline', label: '挂起', kind: 'offline' },
]
const ENGLISH: State[] = [
  { id: 'online', label: 'Online', kind: 'online' },
  { id: 'break', label: 'Break', kind: 'break' },
  { id: 'lunch', label: 'Lunch break', kind: 'break' },
]
const WIDE: State[] = [
  { id: 'online', label: 'WWWWWWWWWWWW', kind: 'online' },
  { id: 'break', label: 'Break', kind: 'break' },
]

const LONG: State[] = [
  { id: 'online', label: '在线', kind: 'online' },
  { id: 'break', label: '这是一个特别特别特别长的状态名称', kind: 'break' },
]

// 不是响应式的：只有菜单重新取 items 才看得到新值
let tick = 0
const spacer = signal(true)
const SHORT: State[] = [
  { id: 'online', label: '是', kind: 'online' },
  { id: 'break', label: '否', kind: 'break' },
]

function StatusMenu(props: { testID: string; states?: State[]; heading?: string | (() => string); plain?: boolean; class?: string; noDots?: boolean; busy?: boolean; size?: 'inline' | 'sm'; field?: boolean }) {
  const states = props.states ?? STATES
  const value = signal('break')
  const current = () => states.find((s) => s.id === value())!
  return (
    <DropdownMenu
      testID={`${props.testID}-menu`}
      selectLike
      items={() => {
        return [
          { type: 'heading', label: typeof props.heading === 'function' ? props.heading() : props.heading ?? `${current().label}，0 个会话，00:00:00` },
          { type: 'separator' },
          ...states.map((s) => ({
            label: s.label,
            leading: props.noDots ? undefined : <PresenceDot testID={`${props.testID}-menu-dot-${s.id}`} kind={s.kind} label="" />,
            checked: value() === s.id,
            shortcut: '⌃⌘1',
            onSelect: () => value.set(s.id),
          })),
        ]
      }}
      trigger={(open) => (
        <Button
          testID={props.testID}
          labelTestID={`${props.testID}-value`}
          variant="ghost"
          size={props.size}
          {...(props.busy ? { loading: false } : {})}
          class={props.class}
          pressed={open()}
          expanded={open()}
          icon={props.plain ? undefined : () => <PresenceDot testID={`${props.testID}-dot`} kind={current().kind} label="" />}
          trailingIcon={props.field ? 'chevrons-up-down' : 'chevron-down'}
        >
          {current().label}
        </Button>
      )}
    />
  )
}

mount(() => (
  <View class="flex-1 bg-background">
    <View class="absolute" style={{ left: 16, top: 16 }}>
      <StatusMenu testID="roomy" />
    </View>
    {/* 同顶栏右段：撑满一行、靠右排，告警位消失时状态钮在这一行里右移 */}
    <View class="absolute flex-row items-center justify-end" style={{ left: 0, right: 8, top: 500 }}>
      <StatusMenu testID="moving" />
      <If when={spacer()}>
        <View class="w-30 h-4" />
      </If>
      {/* 常驻的 24 宽（工具箱钮的位置）：按钮挪过去后右沿离窗口右缘 32，原生菜单贴窗口边的夹取对不上它 */}
      <View class="w-6 h-4" />
    </View>
    <View class="absolute" style={{ left: 16, top: 460 }}>
      <StatusMenu testID="field" states={SHORT} heading="有效" plain noDots size="sm" field />
    </View>
    <View class="absolute" style={{ left: 420, top: 16 }}>
      <StatusMenu testID="narrow" />
    </View>
    <View class="absolute" style={{ right: 8, top: 300 }}>
      <StatusMenu testID="edge" />
    </View>
    <View class="absolute items-stretch" style={{ left: 16, top: 120, width: 384 }}>
      <StatusMenu testID="stretch" heading="状态" class="self-start" />
    </View>
    <View class="absolute" style={{ left: 16, top: 200 }}>
      <StatusMenu testID="plain" plain heading="状态" />
    </View>
    <View class="absolute" style={{ left: 16, top: 300 }}>
      <StatusMenu testID="english" states={ENGLISH} heading="Status" />
    </View>
    <View class="absolute" style={{ left: 357, top: 420 }}>
      <StatusMenu testID="wide" states={WIDE} heading="Status" />
    </View>
    <View class="absolute" style={{ left: 200, top: 200 }}>
      <StatusMenu testID="fresh" heading={() => `tick ${tick}`} />
    </View>
    <View class="absolute" style={{ left: 312, top: 160 }}>
      <StatusMenu testID="trunc" states={LONG} heading="状态" />
    </View>
    <View class="absolute" style={{ left: 16, top: 240 }}>
      <StatusMenu testID="trunc-roomy" states={LONG} heading="状态" />
    </View>
    <View class="absolute" style={{ left: 16, top: 340 }}>
      <StatusMenu testID="squeeze" heading="在线状态，今天已接待 12 个会话，平均响应 00:01:30" />
    </View>
    <View class="absolute" style={{ left: 16, top: 380 }}>
      <StatusMenu testID="busy" states={ENGLISH} heading="Status" busy plain noDots />
    </View>
    <View class="absolute" style={{ left: 200, top: 380 }}>
      <StatusMenu testID="busy-dots" states={ENGLISH} heading="Status" busy plain />
    </View>
    <View class="absolute" style={{ left: 200, top: 300 }}>
      <StatusMenu testID="inline" heading="状态" plain size="inline" />
    </View>
    <View class="absolute" style={{ left: 280, bottom: 24 }}>
      <Text testID="heading-natural" class={TEXT_SIZE.small}>小休，0 个会话，00:00:00</Text>
    </View>
    <View class="absolute flex-row items-center gap-2" style={{ left: 16, bottom: 16 }}>
      <Button testID="bump" onPress={() => { tick += 1 }}>bump</Button>
      <Button testID="drop-spacer" onPress={() => setTimeout(() => spacer.set(false), 800)}>drop</Button>
    </View>
  </View>
))
