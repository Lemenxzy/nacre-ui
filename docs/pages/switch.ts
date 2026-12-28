import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'switch',
  title: '开关 Switch',
  summary: '立即生效的二选一设置；要点保存才生效的用勾选。默认轨道在桌面为 32 × 18，手机为 64 × 28。轨道与滑块跟随 sm 档的高度和圆角，手机按住时滑块放大。开态使用品牌色，滑块用弹簧连续平移。',
  status: 'stable',
  components: ['Switch'],
  usage: { fn: 'SwitchUsage', title: '用法' },
  examples: [
    { fn: 'SwitchStates', states: true, wide: true, title: '全部状态', description: '两种底（default、inverse）× 开、关，各有平常和禁用。关着是浅底加深边、一个 12 的灰滑块，开着主色实底、16 的白滑块，不靠颜色也分得出；悬停时边或轨道深一档，按下再深一档；禁用的不可点、不进 Tab 序列。' },
    { fn: 'SwitchSettings', title: '设置项', description: '手机设置项使用 TouchRow，说明紧跟标题，开关在行尾对齐。桌面设置项使用横排 Field。' },
    { fn: 'SwitchInverse', title: '反色表面', description: '放在主色实底上用 surface="inverse"：关态是 70% 的前景色，和主色底至少 3:1；开态前景色实底，滑块取主色，焦点环取前景色。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦到开关' },
    { keys: 'Space', action: '切换' },
  ],
  a11y: ['role 是 switch，开关态读作 checked；accessibilityLabel 必填，写设置项名称（「免打扰」），不写「开 / 关」。', '禁用的开关不进 Tab 序列。'],
  dos: ['切换后立刻生效', '标签写设置项名称，不写动作'],
  donts: ['需要点保存才生效的表单项（用勾选）', '用开关表示两个不同的选项（用分段或单选）'],
  related: ['checkbox', 'field', 'slider'],
  en: {
    title: 'Switch',
    summary: 'A two-state setting that takes effect immediately; use a checkbox when it applies only after Save. The track defaults to 32 × 18 on desktop and 64 × 28 on touch. The track and thumb follow the sm height and radius tokens. The thumb grows while held on touch. The on state uses the brand color and the thumb slides on a spring in one continuous move.',
    examples: {
      SwitchUsage: { title: 'Usage' },
      SwitchStates: { title: 'All states', description: 'The two surfaces (default, inverse), on and off, enabled and disabled. Off is a light track with a dark edge and a 12 pt gray thumb; on is a solid primary track with a 16 pt white thumb, so the two differ without color. Hovering darkens the edge or the track one step, pressing one step further; a disabled switch can’t be pressed and is not in the Tab order.' },
      SwitchInverse: { title: 'Inverse surface', description: 'On a solid primary fill, use surface="inverse": a 70% foreground track when off, at least 3:1 on the primary fill, a solid foreground track when on, a primary thumb and a foreground focus ring.' },
      SwitchSettings: { title: 'Settings rows', description: 'Use TouchRow on phones with a leading label and description and a trailing switch. On desktop use a horizontal Field.' },
    },
    keyboard: ['Focus the switch', 'Toggle'],
    a11y: ['role is switch and the on state reads as checked; accessibilityLabel is required and names the setting (“Do not disturb”), not “on / off”.', 'A disabled switch is not in the Tab order.'],
    dos: ['Take effect as soon as it’s toggled', 'Label it with the setting’s name, not an action'],
    donts: ['Form fields that apply only after Save (use a checkbox)', 'Use a switch for two different options (use a segmented control or radio buttons)'],
  },
}
