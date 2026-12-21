# AI 接入

> 从画廊复制示例，或让编程助手通过 csp-ui MCP 查询组件、用法和主题。

## 在画廊里复制

只需要一段能运行的 TSX 时，点示例右上角的复制按钮。需要选型依据、边界和属性说明时，用页首的「复制给 AI」获取整页 Markdown。支持读取资源的助手只需「复制 MCP 地址」得到的链接。正文有中文和英文两版。

## 配置 MCP

在本地检出 Nacre UI，使用 Node.js 22.18 或更新的版本。在支持 stdio 的客户端配置下列服务。启动目录为 Nacre UI 仓库根目录，其他目录请将脚本改为绝对路径。

```json
{
  "mcpServers": {
    "csp-ui": {
      "command": "node",
      "args": [
        "--no-warnings",
        "scripts/ui-mcp.ts"
      ]
    }
  }
}
```

重新加载客户端，确认 csp-ui 列出了五个工具。服务只读本地文件，无需密钥。

## 按任务取资料

- 先用 get_rules 了解原生交互和样式约束。用 list_components 浏览分类，或用 search_components 查找“多选 筛选”。

- 做手机界面时，给 get_rules 和 get_tokens 都传 {"device":"touch"}。前者读取移动端设计规范，后者返回触控主题参数。也可直接读取 nacre://rules/touch。

- 用 get_component 查询组件名或页面 key。只查属性时传 part 为 api，只看该用、不该用和无障碍时传 guidance。要看结构化字段时传 format 为 json。

- 用以下参数调用 get_component，只取横排表单示例。示例函数名见组件 JSON 的 examples。

```json
{
  "name": "Field",
  "example": "FieldHorizontal",
  "locale": "en"
}
```

- 用 get_tokens 查询主题，例如 theme 为 amber、query 为 control-h，或用 preset 预览 compact 的结构值。

## 资源和离线文件

可直接读取 nacre://rules、nacre://catalog、nacre://index/zh-CN 和 nacre://tokens/amber。单页文档用 nacre://docs/zh-CN/field，结构化数据用 nacre://components/zh-CN/field，单个示例用 nacre://examples/en/field/FieldHorizontal。

没有 MCP 时，从 docs/llms.txt 或 docs/llms.en.txt 找到对应的 Markdown。完整离线资料在 docs/llms-full.txt 和 docs/llms-full.en.txt。
