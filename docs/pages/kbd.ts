import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  device: 'desktop',
  key: 'kbd',
  title: '键帽 Kbd',
  summary: '在提示、帮助与空态里显示快捷键：高 16、最小宽 16 的细边键帽。图标钮与菜单项的快捷键用它们自己的 shortcut，不要手拼。',
  status: 'stable',
  components: ['Kbd'],
  usage: { fn: 'KbdUsage', title: '用法' },
  examples: [
    { fn: 'KbdKeys', title: '组合键', description: '一个组合写在一枚键帽里，修饰键按 macOS 顺序 ⌃⌥⇧⌘ 排在前面；单键写名字（Esc、Return）。' },
    { fn: 'KbdInline', title: '放在文字里', description: '帮助与空态里的说明句，键帽和文字同一行、居中对齐。' },
    { fn: 'KbdLong', title: '很长的组合', description: '键帽按内容变宽，不换行、不截断；放不下时让旁边的说明先截断。' },
    { fn: 'KbdBare', title: '没有边', description: '搜索框自己已经有边界，右端的键帽用 variant="plain"，免得框里再套一个框。' },
    { fn: 'KbdSurfaces', title: '放在有色底上', description: '主色实底上用 surface="inverse"，只描边、不铺底，字用按钮的前景色。surface="raised" 是浮起的键帽，高 24，自己带卡片底，放在半透明填充的搜索入口里。surface="chrome" 给铺着半透明底、悬停和按下还会加深的控件（命令面板的入口），字深一档，底最深时也读得清。' },
  ],
  a11y: ['键帽是普通文字，读屏按字符念；说明句要把动作写成文字（「按 ⌘K 搜索会话」）。'],
  dos: ['用 macOS 符号（⌘ ⇧ ⌥ ⌃）', '一个组合一枚键帽', '图标钮、菜单项用各自的 shortcut 属性'],
  donts: ['把快捷键拼进按钮文字', '把每个修饰键拆成单独的键帽'],
  related: ['icon-button', 'dropdown-menu', 'tooltip'],
  en: {
    title: 'Kbd',
    summary: 'Shows a shortcut in tooltips, help and empty states: a keycap 16 tall and at least 16 wide with a thin edge. Icon buttons and menu items use their own shortcut; don’t assemble one by hand.',
    examples: {
      KbdUsage: { title: 'Usage' },
      KbdKeys: { title: 'Key combinations', description: 'One combination goes in one keycap, with modifiers first in macOS order ⌃⌥⇧⌘; a single key is written by name (Esc, Return).' },
      KbdInline: { title: 'In text', description: 'In help and empty-state sentences, the keycap sits on the same line as the text, vertically centered.' },
      KbdLong: { title: 'Long combinations', description: 'A keycap grows with its content and never wraps or truncates; when space runs out, let the text beside it truncate first.' },
      KbdBare: { title: 'No edge', description: 'A search field already has its own edge, so the keycap at its end uses variant="plain" instead of drawing a box inside a box.' },
      KbdSurfaces: { title: 'On colored surfaces', description: 'On a solid primary surface, surface="inverse" draws only an edge, with no fill, and uses the button’s foreground color. surface="raised" is a raised keycap, 24 tall with its own card fill, for a search entry with a translucent fill. surface="chrome" is for controls on a translucent fill that darkens on hover and press (the command palette entry); its text is one step darker, so it stays readable on the darkest fill.' },
    },
    a11y: ['A keycap is plain text that screen readers read character by character; the sentence should spell out the action (“Press ⌘K to search chats”).'],
    dos: ['Use macOS symbols (⌘ ⇧ ⌥ ⌃)', 'One keycap per combination', 'Use the shortcut prop on icon buttons and menu items'],
    donts: ['Put a shortcut in a button’s text', 'Split each modifier into its own keycap'],
  },
}
