# 高亮 Highlight

> 命中关键词的文字用品牌色和 500 字重。默认单行，摘要可用 lines={2}，开启 showFullText 后仅在截断时悬停显示全文。

状态：stable，组件：Highlight

## 引入

```tsx
import { Highlight } from 'nacre-ui'
```

## 用法

```tsx
import { View } from 'nsh'
import { Highlight, TEXT_SIZE } from 'nacre-ui'

export function HighlightUsage() {
  return (
    <View class="w-80 max-w-full">
      <Highlight
        lines={2}
        showFullText
        class={`${TEXT_SIZE.body} text-muted-foreground`}
        text="港股开户需要准备身份证与地址证明"
        keyword="开户"
      />
    </View>
  )
}
```

## 示例

### 跟随搜索框

keyword 直接接搜索框的值，结果边输边高亮；关键字为空时整行原样显示。

```tsx
import { View, signal } from 'nsh'
import { Highlight, SearchField, TEXT_SIZE } from 'nacre-ui'

const faq = () => [
  '港股开户需要准备身份证与地址证明',
  '美股账户的资金何时到账',
  '资金转出后多久可以到银行卡',
  '如何修改绑定的手机号',
]

export function HighlightSearch() {
  const keyword = signal('资金')
  return (
    <View class="w-90 max-w-full gap-2">
      <SearchField value={keyword()} onChange={(v) => keyword.set(v)} placeholder="搜索常见问题" />
      <View class="gap-1.5">
        {faq().map((text) => (
          <Highlight class={`${TEXT_SIZE.small} text-muted-foreground`} text={text} keyword={keyword()} />
        ))}
      </View>
    </View>
  )
}
```

### 多处命中与大小写

同一行里每一处命中都高亮，不区分大小写，显示的仍是原文的大小写。

```tsx
import { View } from 'nsh'
import { Highlight, TEXT_SIZE } from 'nacre-ui'

export function HighlightMatches() {
  return (
    <View class="w-80 max-w-full gap-2">
      <Highlight
        class={`${TEXT_SIZE.body} text-muted-foreground`}
        text="VIP 客户升级为 vip 专线后由专人跟进"
        keyword="vip"
      />
      <Highlight
        class={`${TEXT_SIZE.body} text-muted-foreground`}
        text="转入资金、转出资金都需要先完成认证"
        keyword="资金"
      />
    </View>
  )
}
```

## 无障碍

- 读屏读整行原文，高亮只是视觉强调，不单独念。

## 该用 / 不该用

**该用**

- 只高亮用户输入的关键字
- 其余文字用 muted-foreground，命中段才跳出来

**不该用**

- 用来强调普通文案
- 在需要完整阅读的长正文里用

## API

### Highlight

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `text` * | `string` | — |  |
| `keyword` | `string` | — |  |
| `lines` | `1 \| 2` | — | 最多显示的行数，默认 1 行。 |
| `showFullText` | `boolean` | — | 文字截断时，悬停显示全文。已有整行预览时无需开启。 |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |

\* 必填

## 相关

- 搜索框 SearchField（search-field）
- 列表 List（list）
