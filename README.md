# Nacre UI

**Write components in TSX. Native UI powered by Rust.**

Nacre UI is the component library for [NSH](https://nsh.dev) desktop and touch apps: 160+ components and 330+ live examples, from buttons, fields and filters to tables, overlays, chat and call widgets. Docs and playground: <https://nacre.chuzilaoxu.uk>.

▶ Watch the 30-second tour on YouTube: <https://www.youtube.com/watch?v=PMmUAB5CSRU>

🎬 Watch the film, whose HUD panels were recorded from live Nacre UI components: <https://youtu.be/D2VXMJIqcu4>

- **TSX in, native out.** You write TSX; NSH's Rust runtime draws it with the platform's own views: AppKit on macOS, UIKit on iOS. No Electron, no WebView.
- **One library for desktop and touch.** Keyboard, focus rings and macOS depth on desktop; touch-sized controls and sheets on iOS and Android, from the same imports.
- **One TSX file, different looks.** Sizes, radii and colors all come from tokens. Switch brand skins, radius, density, or light and dark without touching component code; a theme generator writes the tokens and CI checks them.
- **Built for real work.** Beyond buttons and fields: filter bars, query tables with paging, cascaders, command palette, charts, plus chat and call widgets that run in a production support workspace.
- **Accessible and tested.** Every interactive element has a role and a name, text contrast is checked at 4.5:1 in light and dark, and every public component has behavior tests that CI requires.
- **Four languages built in.** Component text ships in Simplified Chinese, Traditional Chinese, English and Japanese, and follows the app's language.
- **Motion that respects the user.** Components share semantic motion recipes and fall back to a fade, or no motion, when Reduce Motion is on.
- **Try before you install.** The playground runs the real components in your browser, and every example copies as runnable TSX.
- **Ready for AI assistants.** An MCP server, `llms.txt`, a component JSON catalog and "Copy for AI" on every page give coding agents the right component and API.

> 公开仓库 <https://github.com/Lemenxzy/nacre-ui> 是单向镜像：组件库在一个上游应用仓库里开发，改动合并后用 `scripts/sync-nacre-ui.ts` 同步到这里。API 稳定前版本停在 0.x，每个版本在公开仓库有同名 tag。
>
> 欢迎提 issue 和 PR。PR 在这里评审；被接受的改动由维护者移植到上游，再随下一次同步回到这里，所以 PR 会标为「已移植」后关闭，而不是直接合并。

**Contributing.** This repository is a one-way mirror: Nacre UI is developed inside an upstream app repository and synced here with `scripts/sync-nacre-ui.ts`. Issues and pull requests are welcome. Pull requests are reviewed here; an accepted change is ported upstream by a maintainer and comes back with the next sync, so the PR is closed as "ported" rather than merged directly.

**用 TSX 写组件，Rust 驱动原生体验。**

Nacre UI 是 NSH 桌面与触控应用的组件库，有 160 多个组件、330 多个可运行示例，覆盖按钮、输入框、筛选、表格、弹层，以及会话和电话组件。

▶ 在 YouTube 看 30 秒组件导览：<https://www.youtube.com/watch?v=PMmUAB5CSRU>

🎬 看宣传片（片中的 HUD 界面由 Nacre UI 组件实时录制）：<https://youtu.be/D2VXMJIqcu4>

- **TSX 写，原生跑**：界面用 TSX 写，由 NSH 的 Rust 运行时用系统自己的视图来画：macOS 上是 AppKit，iOS 上是 UIKit。不是 Electron，也不是网页视图。
- **桌面、触控一套库**：桌面有键盘操作、焦点环和 macOS 的层次，iOS 和 Android 上有触控尺寸的控件和底部面板，用同样的导入。
- **一份 TSX，多种外观**：尺寸、圆角、颜色都来自 token，换品牌皮肤、圆角、密度或明暗都不用改组件代码；主题生成器写出 token，CI 负责校验。
- **为真实业务而做**：不止按钮和输入框，还有筛选栏、带分页的查询表格、级联选择、命令面板、图表，以及在真实客服工作台里跑着的会话和电话组件。
- **无障碍、有测试**：每个可交互元素都有角色和名字，文字对比度在浅深两套下都按 4.5:1 检查；每个公开组件都有行为测试，CI 强制覆盖。
- **自带四种语言**：组件文案有简体中文、繁体中文、英文、日文，跟随应用语言切换。
- **动效照顾用户**：组件共用语义动效配方，系统开了「减弱动态效果」就只淡入淡出或不播。
- **装之前先试**：在线画廊在浏览器里运行真组件，每个示例都能复制成可运行的 TSX。
- **给 AI 用的入口齐全**：MCP 服务、`llms.txt`、组件 JSON 目录，每个组件页都能「复制给 AI」，编程助手能找对组件和 API。

0.5.15 已在 NSH 正式版 0.11.0 上验证，也兼容 0.9。各版本的变化与升级要改的地方见[更新日志](CHANGELOG.md)。主题生成工具需要 Node.js 22.6 或更高版本。Node.js 22.6–22.17 需设置 `NODE_OPTIONS=--experimental-strip-types`。

## 接入

把组件库克隆到应用旁边，在应用根目录执行以下命令。

```sh
git clone --branch v0.5.15 https://github.com/Lemenxzy/nacre-ui ../nacre-ui
nsh add --path ../nacre-ui
node ../nacre-ui/theme/theme-import.ts --app .
nsh check
nsh build
```

在应用的 `nsh.json` 将 `theme` 设为 `"theme.json"`。生成器写入应用的 `theme.json`、三套 `themes/*.json` 和应用配置的 `tailwind` 段。提交这些文件及 `nsh.lock`，CI 运行 `node ../nacre-ui/theme/theme-import.ts --app . --check` 检查主题键和生成值。消费端可在 `themes/app.json` 的 `tokens` 加入自己的浅深色值，在 `skins` 覆写各皮肤的品牌色。在同一文件的 `tailwind` 中可覆写预设的字号或圆角。生成器保留应用配置中额外的字号、圆角和其他组。

```tsx
import { View, appInfo, effect, mount } from 'nsh'
import { Button, assertTheme, setUiLocale } from 'nacre-ui'

setUiLocale('zh-CN')
mount(() => {
  if (appInfo().development) effect(assertTheme)
  return <View class="flex-1 bg-background"><Button>确定</Button></View>
})
```

| 入口 | 用途 |
| --- | --- |
| `nacre-ui` | 通用组件、主题校验、文案与动效 |
| `nacre-ui/chat` | 消息气泡、引用、时间线、输入区 |
| `nacre-ui/call` | 电话状态卡与面板标题 |
| `nacre-ui/testing` | 截图与真实平台判断 |
| `nacre-ui/theme.json` | 共享结构值与浅深颜色 |
| `nacre-ui/tailwind.json` | 圆角、字号、缓动预设 |

默认文案使用简体中文，可通过 `setUiLocale` 切换繁体中文、英语或日语。开发态 `assertTheme()` 在当前外观缺少自定义 token 时抛出含键路径的错误。内建键可由 NSH 兜底，系统字体在运行时用空值表示，CI 的文件比对覆盖这些声明。

## 移动端

iOS、Android 和触控预览共用[移动端设计规范](docs/md/mobile.md)和[手机验收说明](docs/mobile.md)。在 `csp-ui` MCP 中，给 `get_rules` 和 `get_tokens` 都传 `{"device":"touch"}`。英文版见 [Mobile design guidelines](docs/md/en/mobile.md)。

## 画廊与验证

[在线文档与交互画廊](https://nacre.chuzilaoxu.uk/) 和桌面、手机画廊均默认使用英语。可切换到简体中文、繁体中文或日语。站点无语言前缀的链接和 `/en/` 都显示英文，其他语言的入口为 `/zh-cn/`、`/zh-hk/` 和 `/ja/`。接入 Nacre UI 的应用仍自行设置组件语言。

站点源码在 `site/`，真实示例来自 Nacre UI 画廊。自行构建需要 Node.js 22.23.4+ 和与本仓库固定版本一致、已安装 Web 组件的 NSH CLI。在 `site/` 运行 `npm ci`、`npm run build`。本地浏览用 `npm run preview`，浏览器回归用 `npx playwright install chromium` 和 `npm test`。测试会将从文档复制的代码保存为 `test-results/select-consumer.tsx`，可用 `node scripts/check-example.mjs test-results/select-consumer.tsx` 在临时应用里验证。部署到有项目成员鉴权的 HTTPS 域名时，可在构建前用 `NACRE_SITE_ORIGIN` 指定站点源地址。

用 `nsh run example` 打开原生桌面画廊。首页的会话看板可以暂停，点击指标可跳到对应示例。在「一份 TSX，多种外观」里调整圆角、高度、间距和输入框内边距，复制主题参数或源码。离开首页会还原临时参数。

「组件画廊」按分类或收藏筛选，⌘K / Ctrl+K 搜索组件和示例。进入文档后，F6 在侧栏、工具栏、正文和本页目录之间移动。需要集中检查所有基础控件时，打开侧栏「组件基线」。

桌面画廊与站点共用 `docs/gallery.json` 的精选顺序和看板数据。品牌图和工作台截图放在 `example/assets/site/`，站点构建时会同步到原有公开路径。

在组件库根目录运行以下命令。画廊通过自己的锁文件引用父目录的 Nacre UI。

```sh
nsh run example
nsh check example
nsh test example
node scripts/test-consumer.ts
node theme/theme-import.ts --check
node scripts/icons.ts --check
node scripts/ui-exports.ts --check
node scripts/ui-docs.ts --check
```

`scripts/test-consumer.ts` 创建目录外的独立应用，安装、生成并检查主题，然后通过六个入口完成构建与运行时验证。在 macOS 可追加 `--target macos` 运行真实窗口测试。

编程助手可通过 [csp-ui MCP 接入指南](docs/md/ai.md)配置本地服务。用 `search_components` 查找组件，用 `get_component` 按需读取示例、属性或完整文档。支持资源的客户端还可以直接读 `nacre://catalog` 和 `nacre://docs/zh-CN/field`。离线索引见[组件 JSON](docs/generated/catalog.json)。

组件开发与验收见[组件标准](docs/component-standard.md)，颜色、结构与动效规则见[设计 token](docs/tokens.md)。平台限制、绕法和源码中的历史编号可查阅[兼容性说明](FINDINGS.md)。具体 API 和可复制示例见[组件目录](docs/llms.txt)及[英文目录](docs/llms.en.txt)。每个导出的入口和稳定性记录在[导出清单](exports.json)。在 0.x 期间，stable API 的破坏性变更进入次版本。

各版本的变化与升级时要改的地方见[更新日志](CHANGELOG.md)。

## 许可证

Apache-2.0，见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)。`assets/icons` 与 `assets/icons-vw` 中的图标改自 [Lucide](https://lucide.dev)（ISC），许可声明见 [assets/LICENSE-lucide.txt](assets/LICENSE-lucide.txt)。
