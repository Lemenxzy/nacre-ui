# 高亮 Highlight

> 命中关键词的文字用品牌色和 500 字重。默认单行，摘要可用 lines={2}；截断时悬停显示全文，外面已经有提示的给 showFullText={false}。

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

### 很长，截成一行

放不下时从末尾截，悬停看全文；命中落在截掉的那段里时看不到，要让人看见就用两行。

```tsx
import { View } from 'nsh'
import { Highlight, TEXT_SIZE } from 'nacre-ui'

const complaint = () => '客户反馈港股开户提交三天仍未通过，身份证、地址证明和银行流水都已核对，等合规复核后再联系客户补件'

const opening = () => '开户'

export function HighlightTruncate() {
  return (
    <View class="w-60 max-w-full">
      <Highlight testID="highlight-truncate" class={`${TEXT_SIZE.small} text-muted-foreground`} text={complaint()} keyword={opening()} />
    </View>
  )
}
```

### 折成两行

搜索结果的摘要给 lines={2}，超出两行再截。

```tsx
import { View } from 'nsh'
import { Highlight, TEXT_SIZE } from 'nacre-ui'

const complaint = () => '客户反馈港股开户提交三天仍未通过，身份证、地址证明和银行流水都已核对，等合规复核后再联系客户补件'

const opening = () => '开户'

export function HighlightLines() {
  return (
    <View class="w-60 max-w-full">
      <Highlight testID="highlight-lines" lines={2} class={`${TEXT_SIZE.small} text-muted-foreground`} text={complaint()} keyword={opening()} />
    </View>
  )
}
```

### 加粗标题里的命中

标题本来就粗，再加粗看不出来，命中段多画一条点状下划线；普通字重的那行只加粗。

```tsx
import { View } from 'nsh'
import { Highlight, TEXT_SIZE } from 'nacre-ui'

const opening = () => '开户'

export function HighlightTitle() {
  return (
    <View class="w-80 max-w-full gap-1">
      <Highlight testID="highlight-title" class={`${TEXT_SIZE.body} font-semibold text-foreground`} text="港股开户资料补充" keyword={opening()} />
      <Highlight class={`${TEXT_SIZE.small} text-muted-foreground`} text="开户时缺地址证明，已发短信提醒客户" keyword={opening()} />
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
| `text` * | `string` | — | 原文，照原样显示，大小写不变 |
| `keyword` | `string` | — | 要找的字，直接接搜索框的值：不分大小写，每一处命中都高亮；空串或不给时整行没有高亮 |
| `lines` | `1 \| 2` | `1` | 最多显示几行 |
| `showFullText` | `boolean` | `true` | 文字截断时，悬停显示全文。所在的行自己会弹出整条预览时传 false。 |
| `class` | `string` | — | 整行文字的类：字号、颜色、字重和布局。命中段的颜色、字重由组件定，字重按这里写的加一档 |
| `testID` | `string` | — | 测试用的标识，挂在整行文字上 |

\* 必填

## 相关

- 搜索框 SearchField（search-field）
- 列表 List（list）
