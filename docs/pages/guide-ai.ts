import type { GuideDoc } from '../types'

// 片段以 Nacre UI 仓库为工作目录。客户端从别处启动时换成脚本的绝对路径。
const config = JSON.stringify({
  mcpServers: { 'csp-ui': { command: 'node', args: ['--no-warnings', 'scripts/ui-mcp.ts'] } },
}, null, 2)
const example = JSON.stringify({ name: 'Field', example: 'FieldHorizontal', locale: 'en' }, null, 2)
const block = (code: string) => ['```json', code, '```'].join('\n')

export const doc: GuideDoc = {
  kind: 'guide',
  key: 'ai',
  title: 'AI 接入',
  summary: '从画廊复制示例，或让编程助手通过 csp-ui MCP 查询组件、用法和主题。',
  markdown: [
    '## 在画廊里复制',
    '只需要一段能运行的 TSX 时，点示例右上角的复制按钮。需要选型依据、边界和属性说明时，用页首的「复制给 AI」获取整页 Markdown。支持读取资源的助手只需「复制 MCP 地址」得到的链接。正文有中文和英文两版。',
    '## 配置 MCP',
    '在本地检出 Nacre UI，使用 Node.js 22.18 或更新的版本。在支持 stdio 的客户端配置下列服务。启动目录为 Nacre UI 仓库根目录，其他目录请将脚本改为绝对路径。',
    block(config),
    '重新加载客户端，确认 csp-ui 列出了五个工具。服务只读本地文件，无需密钥。',
    '## 按任务取资料',
    '- 先用 get_rules 了解原生交互和样式约束。用 list_components 浏览分类，或用 search_components 查找“多选 筛选”。',
    '- 做手机界面时，给 get_rules 和 get_tokens 都传 {"device":"touch"}。前者读取移动端设计规范，后者返回触控主题参数。也可直接读取 nacre://rules/touch。',
    '- 用 get_component 查询组件名或页面 key。只查属性时传 part 为 api，只看该用、不该用和无障碍时传 guidance。要看结构化字段时传 format 为 json。',
    '- 用以下参数调用 get_component，只取横排表单示例。示例函数名见组件 JSON 的 examples。',
    block(example),
    '- 用 get_tokens 查询主题，例如 theme 为 amber、query 为 control-h，或用 preset 预览 compact 的结构值。',
    '## 资源和离线文件',
    '可直接读取 nacre://rules、nacre://catalog、nacre://index/zh-CN 和 nacre://tokens/amber。单页文档用 nacre://docs/zh-CN/field，结构化数据用 nacre://components/zh-CN/field，单个示例用 nacre://examples/en/field/FieldHorizontal。',
    '没有 MCP 时，从 docs/llms.txt 或 docs/llms.en.txt 找到对应的 Markdown。完整离线资料在 docs/llms-full.txt 和 docs/llms-full.en.txt。',
  ].join('\n\n'),
  en: {
    title: 'AI integration',
    summary: 'Copy examples from the gallery or let your coding assistant look up components and themes with csp-ui MCP.',
    markdown: [
      '## Copy from the gallery',
      'Copy a runnable TSX example from its toolbar. Use Copy for AI at the top of a page for the complete Markdown, including props, guidance and accessibility notes. Use Copy MCP URI to share a reference with an assistant that can read MCP resources. Pages are available in Chinese and English.',
      '## Configure MCP',
      'Check out Nacre UI locally and use Node.js 22.18 or later. Add this server to a client that supports stdio. Start it in the Nacre UI repository root or use an absolute path to the script.',
      block(config),
      'Reload the client and verify that csp-ui lists five tools. It reads local files and needs no credentials.',
      '## Request only what you need',
      '- Read get_rules for interaction and styling conventions. Use list_components to browse groups or search_components to find relevant pages.',
      '- For mobile UI, pass {"device":"touch","locale":"en"} to get_rules and {"device":"touch"} to get_tokens. The English guide is also available at nacre://docs/en/mobile.',
      '- Call get_component with a component name or page key. Set part to api for props or guidance for do’s, don’ts and accessibility. Set format to json for structured data.',
      '- These get_component arguments fetch just the horizontal field example. The examples array in the component JSON lists the available function names.',
      block(example),
      '- Use get_tokens with theme set to amber and query set to control-h. Set preset to compact to inspect its sizing.',
      '## Resources and offline files',
      'Read nacre://rules, nacre://catalog, nacre://index/en and nacre://tokens/amber. Use nacre://docs/en/field for Markdown, nacre://components/en/field for JSON and nacre://examples/en/field/FieldHorizontal for one example.',
      'Without MCP, follow the links in docs/llms.en.txt or docs/llms.txt. For offline use, see docs/llms-full.en.txt and docs/llms-full.txt.',
    ].join('\n\n'),
  },
}
