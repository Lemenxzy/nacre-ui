import type { GuideDoc } from '../types'

export const doc: GuideDoc = {
  kind: 'guide',
  key: 'typography',
  title: '字阶与正文排版',
  summary: '字号经 TEXT_SIZE 取字阶（按端给桌面或手机的值），多行小字用 TEXT_SIZE.smallLoose；Markdown 正文与富文本编辑器用库里的排版配方 proseClasses / PROSE_EDITOR，不手写 text-[13px]、不叠 leading-*。',
  markdown: `## 字阶

代码里写 \`TEXT_SIZE.<档>\`，它按端取桌面或手机的字阶类。手机数据页还可用 \`touchTextStyle(role)\` 读取可选的字号主题，见「移动端设计规范」。字号与行高打包在一个类里，不再叠 \`leading-*\`：叠的值不随端变，手机上反而更紧。

| \`TEXT_SIZE\` | 桌面 字号 / 行高 | 手机 | 用在 |
|---|---|---|---|
| \`heading\` | 20 / 28 | 20 / 26 | 页面标题、页头问候 |
| \`title\` | 16 / 24 | 17 / 24 | 区块、弹窗标题，Markdown 小标题 |
| \`bodyLg\` | 14 / 20 | 16 / 24 | md、lg 输入框里的字，卡片和空状态的标题 |
| \`body\` | 13 / 20 | 16 / 24 | 正文、列表行、控件 |
| \`small\` | 12 / 16 | 14 / 20 | 次要说明、表格辅助列 |
| \`smallLoose\` | 12 / 18 | 14 / 22 | 两行以上的小号正文：摘要、小记、说明、提示气泡 |
| \`caption\` | 12 / 16 | 12 / 16 | 时间戳、计数、序号圆点 |

没有 \`TEXT_SIZE\` 档的两个只在一端出现，直接写类名：桌面看板指标 \`text-metric\`（30 / 36）、手机页面大标题 \`text-m-large\`（28 / 34）。

字号来自 \`packages/ui/tailwind.json\` 的 \`fontSize\`。主题生成器将它同步到应用和画廊配置的 \`tailwind.fontSize\`。不写 \`text-[15px]\` 这类裸字号：介于两档之间时选一档，层级靠字重和颜色补。字符当图形用（★、●）时换成 \`Icon\`，尺寸按图标给，不靠字号。

## 字重和数字

- 字重只有三档：正文 400，按钮、表头、标签 500，标题 600。不用 700。
- 悬停和选中不改字重：字一变粗就变宽，旁边的内容会跟着挪。选中用勾、描边、底色或强调色表示。
- 计数、时间、页码和表格里的数字加 \`tabular-nums\`，每个数字一样宽，上下行才对得齐。数字列靠右排。

## Markdown 正文：proseClasses

\`TextView\` 的 \`classes\` 用 \`proseClasses(kind, root?)\`：正文一律 \`text-body\`，小标题 \`text-title\`，链接 \`text-brand-text\`；只有行距分两档。

- \`'message'\`（默认）：行高 20。聊天气泡、Copilot 回答、翻译块。
- \`'article'\`：行高 24。通知公告这类成篇长文。

第二个参数是根节点的附加类，默认 \`text-foreground\`；气泡里传气泡自己的前景色。

\`\`\`tsx
import { TextView } from 'nsh/base'
import { proseClasses } from 'nacre-ui'

<TextView markdown={notice.content} links="open" classes={proseClasses('article')} />
<TextView markdown={message.text} links="open" classes={proseClasses('message', 'text-bubble-self-foreground')} />
\`\`\`

## 富文本编辑器：PROSE_EDITOR

\`RichEditor\` 的段落与行内标记用 \`PROSE_EDITOR.paragraph\` / \`PROSE_EDITOR.marks\`，和 \`proseClasses('message')\` 同字号同行距，输入时与发出去后看起来一样。内边距、光标、占位、图片按编辑器自己的位置另传；占位字的颜色按编辑器的底选：\`field\`、\`card\` 这类底用 \`text-tertiary\`，灰底（\`muted\`、\`fill-subtle\`）用 \`muted-foreground\`。例如：

\`\`\`tsx
<RichEditor
  editor={editor}
  classes={{
    content: 'px-2 py-1.5',
    placeholder: 'text-text-tertiary',
    nodes: { paragraph: PROSE_EDITOR.paragraph, image: 'max-h-24 rounded-md' },
    marks: PROSE_EDITOR.marks,
  }}
/>
\`\`\`
`,
  en: {
    title: 'Type scale and prose',
    summary: 'Font sizes come from TEXT_SIZE, which picks the desktop or phone step; multi-line small text uses TEXT_SIZE.smallLoose. Markdown bodies and rich-text editors use the library’s prose recipes proseClasses / PROSE_EDITOR instead of hand-written text-[13px] or stacked leading-*.',
    markdown: `## Type scale

Write \`TEXT_SIZE.<step>\` in code; it picks the desktop or phone class. Mobile data pages can also use \`touchTextStyle(role)\` with the optional type tokens in the mobile design guidelines. Size and line height come together in one class; don’t stack \`leading-*\` on it: a stacked value doesn’t change per platform and ends up tighter on phones.

| \`TEXT_SIZE\` | Desktop size / line height | Phone | Used for |
|---|---|---|---|
| \`heading\` | 20 / 28 | 20 / 26 | Page titles, the page-header greeting |
| \`title\` | 16 / 24 | 17 / 24 | Section and dialog titles, Markdown headings |
| \`bodyLg\` | 14 / 20 | 16 / 24 | Text in md and lg inputs, card and empty-state titles |
| \`body\` | 13 / 20 | 16 / 24 | Body text, list rows, controls |
| \`small\` | 12 / 16 | 14 / 20 | Secondary notes, supporting table columns |
| \`smallLoose\` | 12 / 18 | 14 / 22 | Small text over two lines or more: summaries, notes, descriptions, tooltips |
| \`caption\` | 12 / 16 | 12 / 16 | Timestamps, counts, index dots |

Two steps appear on one platform only and have no \`TEXT_SIZE\` entry; write their classes directly: the dashboard metric \`text-metric\` (30 / 36) on desktop and the phone page title \`text-m-large\` (28 / 34).

The scale comes from \`fontSize\` in \`packages/ui/tailwind.json\`. The theme generator copies it into \`tailwind.fontSize\` in the workbench and gallery configurations. Don’t write raw sizes such as \`text-[15px]\`: between two steps, pick one and use weight and color for hierarchy. When a character is used as a graphic (★, ●), use an \`Icon\` sized as an icon instead of a font size.

## Weight and numerals

- Three weights only: 400 for body text, 500 for buttons, table headers and tags, 600 for titles. No 700.
- Hover and selection never change the weight: bolder text is wider, so whatever sits next to it moves. Show selection with a check, a border, a fill or the accent color.
- Counts, times, page numbers and figures in tables take \`tabular-nums\`, so every digit is equally wide and rows line up. Align number columns to the right.

## Markdown bodies: proseClasses

Pass \`proseClasses(kind, root?)\` to a \`TextView\`’s \`classes\`: body text is always \`text-body\`, headings \`text-title\`, links \`text-brand-text\`; only the line height has two steps.

- \`'message'\` (default): line height 20. Chat bubbles, Copilot answers, translation blocks.
- \`'article'\`: line height 24. Long-form text such as announcements.

The second argument adds classes to the root, \`text-foreground\` by default; inside a bubble pass the bubble’s own foreground.

\`\`\`tsx
import { TextView } from 'nsh/base'
import { proseClasses } from 'nacre-ui'

<TextView markdown={notice.content} links="open" classes={proseClasses('article')} />
<TextView markdown={message.text} links="open" classes={proseClasses('message', 'text-bubble-self-foreground')} />
\`\`\`

## Rich-text editors: PROSE_EDITOR

Use \`PROSE_EDITOR.paragraph\` / \`PROSE_EDITOR.marks\` for a \`RichEditor\`’s paragraphs and inline marks: the same size and line height as \`proseClasses('message')\`, so text looks the same while typing and after sending. Padding, caret, placeholder and images are passed per editor. Pick the placeholder color by the editor’s background: \`text-tertiary\` on \`field\`, \`card\` and similar surfaces, \`muted-foreground\` on gray fills (\`muted\`, \`fill-subtle\`). For example:

\`\`\`tsx
<RichEditor
  editor={editor}
  classes={{
    content: 'px-2 py-1.5',
    placeholder: 'text-text-tertiary',
    nodes: { paragraph: PROSE_EDITOR.paragraph, image: 'max-h-24 rounded-md' },
    marks: PROSE_EDITOR.marks,
  }}
/>
\`\`\`
`,
  },
}
