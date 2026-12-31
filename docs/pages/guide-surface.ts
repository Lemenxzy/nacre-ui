import type { GuideDoc } from '../types'

export const doc: GuideDoc = {
  kind: 'guide',
  key: 'surface',
  title: '表面与层级',
  summary: '一块东西离底有多远，靠底色、描边和投影看出来，从低到高是 plane、tile、float、overlay。每一层的圆角、描边和投影都写在组件库里，直接取用。',
  markdown: `## 四层

| 层 | 用在 | 怎么写 | 圆角 桌面 / 手机 |
|---|---|---|---|
| plane | 窗口的底 | \`bg-plane\` | 无 |
| tile | 看板小卡、分组框 | \`TILE_CLASS\` 加 \`tileStyle()\` | 14 / 18 |
| float | 菜单、下拉、气泡 | \`FLOAT_CLASS\` 加 \`floatStyle()\` | 10 / 14，手机的菜单 24 |
| overlay | 对话框、抽屉 | \`OVERLAY_CLASS\` 加 \`overlayStyle()\` | 14 / 32 |

桌面的浮层是实底。手机的浮层是玻璃，底部弹层是实底。提示条不用纯黑，圆角 8。

## 规则

- 一层只用一种深度手段。在卡片上再分块，底色、描边、投影选一样，不再叠第二层卡。
- 浮层里不再开浮层。
- 内外圆角同心：里面的圆角等于外面的圆角减去内缩。外 14、内缩 6，里面就是 8。
- 描边用真边框，不用模糊为 0 的阴影画线，那种线在 macOS 上会化开。
- 状态换颜色，不加粗描边。
- 状态点外圈的颜色，等于它压着的那块底。

## 分隔线

线是 1pt，颜色用 \`border\`。两侧的底本来就看得出差别时，不用再画线。
`,
  en: {
    title: 'Surfaces and elevation',
    summary: 'Background, border and shadow show how far a surface sits above the window, from plane to tile, float and overlay. The library defines the radius, border and shadow of each layer, so use them as they are.',
    markdown: `## Four layers

| Layer | Used for | In code | Radius, desktop / phone |
|---|---|---|---|
| plane | The window background | \`bg-plane\` | None |
| tile | Dashboard tiles, grouped boxes | \`TILE_CLASS\` with \`tileStyle()\` | 14 / 18 |
| float | Menus, dropdowns, popovers | \`FLOAT_CLASS\` with \`floatStyle()\` | 10 / 14, phone menus 24 |
| overlay | Dialogs, drawers | \`OVERLAY_CLASS\` with \`overlayStyle()\` | 14 / 32 |

Floating layers are solid on desktop. On phones they are glass, except for bottom sheets, which are solid. Tooltips are never pure black and have a radius of 8.

## Rules

- One kind of depth per layer. To divide a card further, pick a fill, a border or a shadow; don’t stack a second card on it.
- Don’t open a floating layer from inside another.
- Keep nested corners concentric: the inner radius is the outer radius minus the inset. An outer 14 with an inset of 6 gives 8.
- Draw outlines with a real border, not with a zero-blur shadow, which blurs on macOS.
- Show a state with color, not with a thicker border.
- The ring around a status dot has the color of the surface it sits on.

## Dividers

Dividers are 1pt in \`border\`. Skip the line when the two sides already differ visibly.
`,
  },
}
