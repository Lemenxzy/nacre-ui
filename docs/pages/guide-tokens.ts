import type { GuideDoc } from '../types'

export const doc: GuideDoc = {
  kind: 'guide',
  key: 'tokens',
  title: 'Token 与主题',
  summary: '颜色、尺寸、圆角、字阶和动效分三层：品牌层可以换，语义层可以覆盖，结构层锁定。换了品牌色，组件的长相仍是同一套。',
  markdown: `## 三层

| 层 | 有什么 | 接入方 |
|---|---|---|
| 品牌层 | 主色、点缀色、品牌文字、焦点环：\`primary*\`、\`brand*\`、\`chart-brand\`、\`ring\` | 可以改，换主题从这里开始 |
| 语义层 | 底、文字、表面、操作和状态的颜色 | 可以覆盖，浅色和深色两套一起给，并过对比度 |
| 结构层 | 尺寸档、圆角、字阶、动效、层级 | 不能改，随组件库的版本走 |

## 覆盖颜色时的对比度

- 文字对它压着的底不低于 4.5∶1：\`*-foreground\` 对同名的底，\`*-text\` 对页面的底。
- 焦点环 \`ring\` 对页面的底不低于 3∶1。

## 怎么用

- 颜色只写语义名，如 \`bg-background\`、\`text-muted-foreground\`。不写 \`#1a1a1a\` 这样的色值，也不用 \`bg-zinc-100\` 这样的调色板类。
- 不在组件里写 \`dark:\`。每个颜色都有浅深两个值，换外观时自己跟着换。
- 不为某一页单独改圆角、字号或控件高。要更紧或更松，整个应用一起换密度。

全部变量和用在哪里见 \`docs/tokens.md\`。
`,
  en: {
    title: 'Tokens and themes',
    summary: 'Colors, sizes, radii, type and motion come in three layers: the brand layer is yours to change, the semantic layer can be overridden, and the structure layer is locked. Change the brand color and every component keeps its shape.',
    markdown: `## Three layers

| Layer | What it holds | In your app |
|---|---|---|
| Brand | Primary, accent, brand text and focus ring: \`primary*\`, \`brand*\`, \`chart-brand\`, \`ring\` | Change it. Theming starts here |
| Semantic | Colors for backgrounds, text, surfaces, actions and status | Override it with both a light and a dark value, and check the contrast |
| Structure | Sizes, radii, type scale, motion and elevation | Locked. It ships with the library version |

## Contrast when you override a color

- Text needs at least 4.5:1 against what it sits on: \`*-foreground\` on the background of the same name, \`*-text\` on the page background.
- The focus ring, \`ring\`, needs at least 3:1 against the page background.

## Using tokens

- Name colors by role, such as \`bg-background\` and \`text-muted-foreground\`. Don’t write values like \`#1a1a1a\` or palette classes like \`bg-zinc-100\`.
- Don’t write \`dark:\` in a component. Every color has a light and a dark value and switches with the appearance.
- Don’t change a radius, font size or control height for one page. To make things tighter or looser, change the density of the whole app.

See \`docs/tokens.md\` for every variable and where it is used.
`,
  },
}
