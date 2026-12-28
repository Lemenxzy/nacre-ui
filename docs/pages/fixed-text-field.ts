import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'fixed-text-field',
  title: '固定文字 FixedTextField',
  summary: '一句话里夹一段用户改不了、也删不掉的文字，前后随便写，比如「您可以点击 转人工 联系客服」。外框、聚焦、出错、字数和 TextField 同一套。',
  status: 'experimental',
  components: ['FixedTextField'],
  usage: { fn: 'FixedTextFieldUsage', title: '用法', description: '没有直接参照的上游组件，来自一类业务需求：在后台改一句提示语，句中的按钮名要和界面上一致，不能改。固定文字是编辑器里的一个原子节点（参照 ProseMirror 的 NodeSpec.atom：https://prosemirror.net/docs/ref/#model.NodeSpec.atom），光标整段越过；区别是退格、剪切也删不掉它。外框和各种状态沿用 TextField。' },
  examples: [
    { fn: 'FixedTextFieldStates', title: '状态', description: '还没写、只读、出错、禁用。两段都空时占位跟在固定文字后面；只读去掉框，仍可选中和复制整句，两段都空时写「未填写」；禁用不进 Tab 序列，原因写在旁边。' },
    { fn: 'FixedTextFieldTable', states: true, wide: true, title: '全部状态', description: '7 种状态 × 4 档尺寸。焦点点进去看。' },
    { fn: 'FixedTextFieldLong', title: '写满一行', description: '写到第二行时框往下长，字数留在右下角。maxLength 只数前后两段，不含固定文字；外部填进来的超长内容照常显示，字数变红。' },
    { fn: 'FixedTextFieldSizes', title: '尺寸', description: 'xs 24 / sm 28（默认）/ md 32 / lg 36，和同一行的 TextField、按钮等高。', touch: '手机档 xs 28 / sm 36（默认）/ md 44 / lg 50，字 16。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦到输入框，光标在句末（禁用的跳过）' },
    { keys: '← / →', action: '逐字移动，固定文字整段越过' },
    { keys: 'Backspace / Delete', action: '光标贴着固定文字时越过它，继续按删另一边的字' },
    { keys: '⌘A 后删除、剪切或打字', action: '只清空或替换前后两段，固定文字留着' },
    { keys: 'Return', action: '提交（onSubmit），不换行' },
    { keys: 'Esc', action: '收起所在的对话框、抽屉或气泡；不在其中时交出焦点' },
  ],
  a11y: [
    '没有可见标签时 accessibilityLabel 必填；放在 Field 里时自动用它的标签、说明和错误。',
    '读屏读到的值是整句，固定文字包含在内。',
    '出错不只靠红边：用 Field 的 error 写清哪里不对，框会跟着变红并向读屏报「无效」，不用再写 invalid。',
  ],
  dos: ['固定文字用界面上真实出现的字，比如按钮名', '保存时按 before、after 两段存，展示时再拼上固定文字', '有长度上限时开计数'],
  donts: ['用它让用户自由插入多个变量', '把整句说明塞进固定文字', '用占位符代替标签'],
  related: ['text-field', 'field'],
  en: {
    title: 'FixedTextField',
    summary: 'A sentence with a piece of text the user can’t change or delete, free to write on both sides, such as “Tap Live agent to reach us”. The frame, focus, error and count match TextField.',
    examples: {
      FixedTextFieldUsage: { title: 'Usage', description: 'No upstream component to follow; it comes from a product need: editing a prompt whose button name must match the interface and stay as it is. The fixed text is an atom node in the editor (after ProseMirror’s NodeSpec.atom: https://prosemirror.net/docs/ref/#model.NodeSpec.atom), so the caret steps over it as one piece; unlike there, backspace and cut can’t remove it. The frame and every state follow TextField.' },
      FixedTextFieldStates: { title: 'States', description: 'Empty, read-only, error and disabled. When both sides are empty the placeholder follows the fixed text. Read-only drops the box and still lets the user select and copy the whole sentence; with both sides empty it says “Not filled”. Disabled leaves the Tab order, with the reason next to it.' },
      FixedTextFieldTable: { title: 'All states', description: '7 states × 4 sizes. Click into a field to see focus.' },
      FixedTextFieldLong: { title: 'Longer than one line', description: 'The field grows when the text reaches a second line, and the count stays at the bottom right. maxLength counts both sides without the fixed text. Longer content set from outside still shows, with the count in red.' },
      FixedTextFieldSizes: { title: 'Sizes', description: 'xs 24 / sm 28 (default) / md 32 / lg 36, the same heights as TextField and buttons in one row.', touch: 'On phones: xs 28 / sm 36 (default) / md 44 / lg 50 with 16 pt text.' },
    },
    keyboard: [
      'Focus the field with the caret at the end (disabled fields are skipped)',
      'Move by character, stepping over the fixed text as one piece',
      'Next to the fixed text the caret steps over it; press again to delete on the other side',
      'Clear or replace both sides only; the fixed text stays',
      'Submit (onSubmit) without a new line',
      'Close the surrounding dialog, drawer or popover; outside one, give up the focus',
    ],
    a11y: [
      'accessibilityLabel is required when there is no visible label; inside a Field it takes the label, description and error from the Field.',
      'Screen readers read the whole sentence as the value, fixed text included.',
      'Don’t rely on a red border alone for errors: say what is wrong in Field’s error. The box turns red and reports invalid to screen readers with it, so you don’t have to pass invalid.',
    ],
    dos: ['Use words that really appear in the interface, such as a button name', 'Save before and after separately and add the fixed text when showing the sentence', 'Turn on the count when there is a length limit'],
    donts: ['Use it to let people insert several variables', 'Put a whole explanation into the fixed text', 'Use a placeholder instead of a label'],
  },
}
