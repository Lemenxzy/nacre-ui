# 介绍

> 用 TSX 写组件，Rust 驱动原生体验。Nacre UI 是 NSH 桌面与触控应用的组件库，另有可单独导入的会话和电话组件。

应用里的界面只用这里的组件，颜色只用主题里的语义 token；缺的组件先补进组件库再用。

## 设计原则

- **一套设计系统，多种风格**：组件的尺寸、圆角、颜色都来自 token；换品牌主题（中性 / 青 / 紫 / 琥珀）和风格种子（圆角、密度）不改组件代码（ADR 0015 / 0016）。
- **克制**：品牌色只出现在「我的、当前的、要马上处理的、链接」四类位置；主色实心只给关键动作。
- **桌面、触控都原生**：桌面有 macOS 的凸凹、焦点环和键盘操作，手机有触控尺寸的控件和底部面板，同一套导入；每个可交互元素都有读屏名。

## 给 AI 编程助手

- 每个组件页右上角「复制给 AI」：复制本页的 Markdown（用法、示例代码、API、键盘与无障碍、该用 / 不该用）。
- 全部文档：`docs/llms.txt`（目录）与 `docs/llms-full.txt`（全文），英文版 `llms.en.txt` / `llms-full.en.txt`，由 `node scripts/ui-docs.ts` 生成，CI 检查与源码一致。
- MCP 服务 `csp-ui`：用 Node.js 启动组件包中的 `scripts/ui-mcp.ts`，通过标准输入输出接入客户端。可调用 `get_rules`、`list_components`、`search_components`、`get_component`、`get_tokens`。
- Agent Skill：`skills/csp-ui/SKILL.md`，写界面前读的流程与硬规则；MCP 的 `get_rules` 返回的就是它。

## 参与贡献

欢迎在 <https://github.com/Lemenxzy/nacre-ui> 提 issue 和 PR。公开仓库是单向镜像，组件库在上游应用仓库里开发：PR 在公开仓库评审，被接受的改动由维护者移植到上游，再随下一次同步回来，所以 PR 会标为「已移植」后关闭，而不是直接合并。

## 状态

- **stable**：0.x 期间破坏性变更进入次版本，补丁版本保持兼容。
- **experimental**：可用但可能改。
