/** 手机示例的版式：padded 白卡留 16 内边距（默认）；flush 白卡不留内边距（示例本身是整行）；
 * framed 不包白卡、只留两侧 16（示例自带描边框或手机屏幕框）；bare 什么都不包（示例自带分组卡 TouchGroup，或自己留了边距）
 */
export type PhoneLayout = 'padded' | 'flush' | 'framed' | 'bare'

/** 示例自己就是整行或分组卡的，不再套一层留白白卡（见 ExampleBlock 的 PhoneLayout） */
export const PHONE_LAYOUT: Record<string, PhoneLayout> = {
  ...Object.fromEntries(['TextFieldTouchNote', 'TextFieldTouchComposer', 'TextFieldTouchComposerOpen', 'ListTouchActions', 'ListTouchContent', 'ComboboxTouchLabels', 'ComboboxTouchLoading', 'CascaderTouchSheet'].map((fn) => [fn, 'bare' as const])),
  FilterBarCollapsed: 'flush', FilterBarUsage: 'flush', FilterBarOverflow: 'flush', RadioWithDescription: 'flush',
  // 列表、单选整行、滚动区、骨架行：手机上去掉示例自带的描边，直接铺在白卡里
  ...Object.fromEntries(['ListUsage', 'ListTwoLine', 'ListManage', 'ListDisabledCompound', 'ListFixedHeight', 'RadioRows',
    'ScrollAreaUsage', 'ScrollAreaPlain', 'ScrollAreaHorizontal', 'SkeletonListRow'].map((fn) => [fn, 'flush' as const])),
  ComboboxTouchForm: 'flush', TouchNavigationUsage: 'bare',
  // 指标卡放在 plane 上（看板的版式），手机页底就是 plane，示例直接放在页底上
  StatCardUsage: 'bare', StatCardLongValue: 'bare', StatCardDetail: 'bare', StatCardSelectable: 'bare', StatCardStates: 'bare', CardTile: 'bare',
  // 示例自带描边框（会话流、空态区、列表框、输入外框…）：套进白卡后两层圆角不同心，只留两侧边距放在灰底上
  ...Object.fromEntries([
    'CardUsage', 'CardSurfaces', 'CardFlush', 'InviteCard', 'TrafficReport', 'ReplyEditor',
    'SkeletonCard',
    'TabsUsage', 'TabsOverflow', 'ComposerUsage', 'ComposerStreaming', 'ComposerDisabled',
  ].map((fn) => [fn, 'framed' as const])),
  // 设置项示例本身是整行 TouchRow
  SwitchSettings: 'flush',
}
