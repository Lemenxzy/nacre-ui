import type { GuideDoc } from '../types'

export const doc: GuideDoc = {
  kind: 'guide',
  key: 'quick-start',
  title: '快速开始',
  summary: '在应用里引入组件、套主题、写第一个界面；以及改组件库要遵守的规则。',
  markdown: `## 引入

把 Nacre UI 仓库克隆到应用旁边，进入应用目录，将它加入依赖。组件按包名导入。

\`\`\`sh
git clone https://github.com/Lemenxzy/nacre-ui ../nacre-ui
nsh add --path ../nacre-ui
\`\`\`

\`\`\`tsx
import { Button, Dialog, TextField } from 'nacre-ui'
\`\`\`

会话和电话组件分别从 \`nacre-ui/chat\` 和 \`nacre-ui/call\` 导入。

## 主题

在应用的 \`nsh.json\` 中设置 \`"theme": "theme.json"\`，再从应用目录生成主题。

\`\`\`sh
node ../nacre-ui/theme/theme-import.ts --app .
node ../nacre-ui/theme/theme-import.ts --app . --check
\`\`\`

颜色使用语义 token，例如 \`bg-background\` 和 \`text-muted-foreground\`。在应用的 \`themes/app.json\` 中可以覆盖品牌色。

每个窗口的根视图加上 \`antialiased\`，例如 \`<View class="flex-1 bg-background antialiased">\`。macOS 默认的字体平滑会把深色底上的浅色字加粗，中文笔画容易粘连；这个类会继承到窗口里的菜单和对话框，另开的窗口要在它自己的根上再加一次。

## 第一个界面

\`\`\`tsx
import { View, signal } from 'nsh'
import { Button, Field, TextField } from 'nacre-ui'

export function RemarkForm() {
  const remark = signal('')
  return (
    <View class="gap-3">
      <Field label="备注" required>
        <TextField value={remark()} onChange={(v) => remark.set(v)} accessibilityLabel="备注" />
      </Field>
      <Button variant="primary" disabled={!remark().trim()}>保存</Button>
    </View>
  )
}
\`\`\`

NSH 不是 React：组件函数只执行一次，之后靠 \`signal\` / \`computed\` / \`effect\` 更新；props 在 JSX 里写 \`props.x\`，解构会丢响应性。

## 改组件库

- 新组件先在画廊有示例与文档页（\`packages/ui/docs/pages/<key>.ts\` + \`<key>.examples.tsx\`），再写测试（\`packages/ui/example/tests/<key>.test.tsx\`，开头 \`// covers:\`）。
- 改完跑：

\`\`\`sh
node packages/ui/scripts/ui-exports.ts --check   # 公开导出清单与测试覆盖
node packages/ui/scripts/ui-api.ts               # API 表
node packages/ui/scripts/ui-docs.ts              # 文档 Markdown 与 llms.txt
node packages/ui/scripts/ui-mcp.selftest.ts      # MCP 服务器读到的数据完整
nsh test packages/ui/example/tests/<key>.test.tsx
\`\`\`
`,
  en: {
    title: 'Quick start',
    summary: 'Import components into the app, apply a theme, build a first screen; and the rules for changing the library.',
    markdown: `## Import

Clone the Nacre UI repository next to the application. From the application directory, add it as a local dependency and import components by package name.

\`\`\`sh
git clone https://github.com/Lemenxzy/nacre-ui ../nacre-ui
nsh add --path ../nacre-ui
\`\`\`

\`\`\`tsx
import { Button, Dialog, TextField } from 'nacre-ui'
\`\`\`

Chat and call components are available from \`nacre-ui/chat\` and \`nacre-ui/call\`.

## Theme

Set \`"theme": "theme.json"\` in the application’s \`nsh.json\`. From the application directory, generate the theme.

\`\`\`sh
node ../nacre-ui/theme/theme-import.ts --app .
node ../nacre-ui/theme/theme-import.ts --app . --check
\`\`\`

Use semantic tokens such as \`bg-background\` and \`text-muted-foreground\`. Override brand colors in the application’s \`themes/app.json\`.

Add \`antialiased\` to the root view of every window, for example \`<View class="flex-1 bg-background antialiased">\`. The default macOS font smoothing thickens light text on dark backgrounds and makes CJK strokes run together. Menus and dialogs in the window inherit the class; add it again at the root of each additional window.

## A first screen

\`\`\`tsx
import { View, signal } from 'nsh'
import { Button, Field, TextField } from 'nacre-ui'

export function RemarkForm() {
  const remark = signal('')
  return (
    <View class="gap-3">
      <Field label="Remark" required>
        <TextField value={remark()} onChange={(v) => remark.set(v)} accessibilityLabel="Remark" />
      </Field>
      <Button variant="primary" disabled={!remark().trim()}>Save</Button>
    </View>
  )
}
\`\`\`

NSH is not React: a component function runs once, and \`signal\` / \`computed\` / \`effect\` update it afterwards; read props as \`props.x\` in JSX, since destructuring loses reactivity.

## Changing the library

- A new component first gets examples and a docs page (\`packages/ui/docs/pages/<key>.ts\` + \`<key>.examples.tsx\`), then tests (\`packages/ui/example/tests/<key>.test.tsx\`, starting with \`// covers:\`).
- Then run:

\`\`\`sh
node packages/ui/scripts/ui-exports.ts --check   # export manifest and test coverage
node packages/ui/scripts/ui-api.ts               # API tables
node packages/ui/scripts/ui-docs.ts              # docs Markdown and llms.txt
node packages/ui/scripts/ui-mcp.selftest.ts      # the MCP server reads complete data
nsh test packages/ui/example/tests/<key>.test.tsx
\`\`\`
`,
  },
}
