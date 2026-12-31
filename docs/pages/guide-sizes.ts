import type { GuideDoc } from '../types'

export const doc: GuideDoc = {
  kind: 'guide',
  key: 'sizes',
  title: '尺寸与对齐',
  summary: '同一行里的按钮、图标钮、输入框、下拉、搜索框和分段用同一档尺寸，高度和圆角就都一样。默认是 sm。',
  markdown: `## 桌面

| size | 高 | 圆角 | 用在 |
|---|---|---|---|
| \`2xs\` | 16 | 6 | 只有图标钮，嵌在一行小字里 |
| \`xs\` | 24 | 8 | 表格底栏、紧凑的工具条 |
| \`sm\`（默认） | 28 | 10 | 工具栏、筛选条、页面上的操作 |
| \`md\` | 32 | 10 | 对话框和表单 |
| \`lg\` | 36 | 10 | 单独一个的主要操作 |

分段没有 \`lg\`。

## 手机

| size | 高 | 圆角 |
|---|---|---|
| \`xs\` | 28 | 10 |
| \`sm\`（默认） | 36 | 12 |
| \`md\`（主要操作） | 44 | 14 |
| \`lg\` | 50 | 16 |

看得见的高不到 44 的，能点的范围也补到 44。手机上按钮和分段是整圆。

## 对齐

- 一行里只用一档，不混用两档。
- 同一列里同级的左缘对齐；铺满整列的，右缘也对齐。
- 只有子级、图标位和表单的标签列可以缩进，缩进至少 4。
- 间距按 4 的倍数取，可以到 2。面板内边距 16，区块之间 21。
- 一行里不同字号的字按基线对齐，图标和字按中线对齐，数字靠右。
- 换密度时整个应用一起换，不单独改一个控件的高。
`,
  en: {
    title: 'Sizes and alignment',
    summary: 'Buttons, icon buttons, inputs, selects, search fields and segmented controls in one row share one size, which gives them the same height and radius. The default is sm.',
    markdown: `## Desktop

| size | Height | Radius | Used for |
|---|---|---|---|
| \`2xs\` | 16 | 6 | Icon buttons only, inside a line of small text |
| \`xs\` | 24 | 8 | Table footers, compact toolbars |
| \`sm\` (default) | 28 | 10 | Toolbars, filter bars, page actions |
| \`md\` | 32 | 10 | Dialogs and forms |
| \`lg\` | 36 | 10 | A main action on its own |

Segmented controls have no \`lg\`.

## Phone

| size | Height | Radius |
|---|---|---|
| \`xs\` | 28 | 10 |
| \`sm\` (default) | 36 | 12 |
| \`md\` (main actions) | 44 | 14 |
| \`lg\` | 50 | 16 |

Anything drawn shorter than 44 still gets a tap area of 44. Buttons and segmented controls are fully rounded on phones.

## Alignment

- One size per row. Don’t mix two.
- Items at the same level share a left edge. Items that fill the column share the right edge too.
- Only children, icon slots and form label columns are indented, by at least 4.
- Spacing comes in steps of 4, with 2 as the half step. Panels have 16 of padding, sections are 21 apart.
- Text of different sizes in one row lines up on the baseline, icons line up with the middle of the text, and numbers align right.
- Change the density of the whole app, not the height of one control.
`,
  },
}
