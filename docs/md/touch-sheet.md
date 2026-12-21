# 底部面板 TouchSheet

> 在手机底部展开一块临时操作区域。标题和搜索框固定在顶部，结果列表可滚动，选项行和底部安全区共用面板材质，行间用内缩细线分隔。

状态：experimental，组件：TouchSheet、TouchSheetFrame、TouchSearchField、TouchTrigger

## 引入

```tsx
import { TouchSheet, TouchSheetFrame, TouchSearchField, TouchTrigger } from 'nacre-ui'
```

## 搜索并选择

点按语言字段，输入关键词筛选语言。点选结果后收起面板并更新字段。

```tsx
import { signal, View } from 'nsh'
import { SelectTrigger, TouchGroup, TouchRow, TouchSearchField, TouchSheet, TouchTrigger } from 'nacre-ui'

export function TouchSheetSearch() {
  const open = signal(false)
  const query = signal('')
  const value = signal('')
  const title = () => '语言'
  const languages = ['English', '日本語', '简体中文']
  return <View>
    <TouchTrigger label={value() ? `${title()}：${value()}` : title()} expanded={open()} onPress={() => { query.set(''); open.set(true) }}>
      <SelectTrigger accessibilityLabel={title()} placeholder={title()} value={value()} expanded={open()} />
    </TouchTrigger>
    <TouchSheet testID="demo-touch-sheet" open={open()} title={title()} contentHeight={176} onClose={() => open.set(false)}
      top={<TouchSearchField value={query()} onChange={(v) => query.set(v)} />}>
      <TouchGroup><Each of={languages.filter((name) => name.toLowerCase().includes(query().trim().toLowerCase()))} key={(name) => name}>
        {(name) => <TouchRow label={name()} checked={name() === value()} onPress={() => { value.set(name()); open.set(false) }} />}
      </Each></TouchGroup>
    </TouchSheet>
  </View>
}
```

## 无障碍

- TouchTrigger 的 label 提供字段名和当前值，expanded 跟随面板开合。
- TouchSheet 的 title 是面板的读屏名称。

## 该用 / 不该用

**该用**

- 把搜索框传给 top，让列表滚动时仍能输入
- 在 onClose 中更新打开状态
- 需要停靠档位、自定义顶栏或多步确认时用 TouchSheetFrame，并按档位安排滚动视口

**不该用**

- 用底部面板代替桌面的确认对话框
- 为普通选值重写 SelectMenu 或 ComboboxPopover 已有的交互

## API

### TouchSheet

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` * | `boolean` | — |  |
| `onClose` * | `() => void` | — |  |
| `title` * | `string` | — |  |
| `testID` | `string` | — |  |
| `left` | `TouchSheetAction` | — |  |
| `right` | `TouchSheetAction` | — |  |
| `footer` | `TouchSheetAction` | — | 底部确认按钮左边的次要操作（多选的「清空」）；只在 right 是 primary 时出现 |
| `top` | `JSX.Element` | — | 列表上方固定不滚的一行（搜索框） |
| `contentHeight` * | `number` | — | 首次显示时的列表高度估算。布局完成后使用实际内容高度，整张面板最高为屏高的 85%。 |
| `children` | `JSX.Element` | — |  |

\* 必填

### TouchSheetFrame

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` * | `boolean` | — |  |
| `onOpenChange` * | `(open: boolean) => void` | — |  |
| `title` * | `string` | — | 面板与拖拽条的读屏名称 |
| `detents` | `SheetDetent[]` | — | 省略时按内容定高。多档时内容按最大档位布局，调用方安排各档位的滚动视口。 |
| `detent` | `SheetDetent` | — |  |
| `onDetentChange` | `(detent: SheetDetent) => void` | — |  |
| `grabber` | `boolean` | — |  |
| `children` | `JSX.Element` | — |  |

\* 必填

### TouchSearchField

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `string` | — |  |
| `onChange` * | `(value: string) => void` | — |  |
| `testID` | `string` | — |  |
| `placeholder` | `string` | — |  |
| `inputRef` | `(node: InputRef) => void` | — |  |
| `autoFocus` | `boolean` | — | 出现时就聚焦并弹出键盘（专门的搜索页）；面板里的搜索框不要设，免得一打开就顶起键盘 |
| `onFocus` | `() => void` | — |  |
| `onBlur` | `() => void` | — |  |
| `surface` | `'secondary' \| 'card' \| 'glass'` | — | 页面底为 plane 时可用 card 加强对比；`glass` 是浮在内容上的玻璃胶囊（iOS 26 Liquid Glass，更早的系统退回半透明底 + 模糊），用在玻璃顶栏里。选择面板里的搜索框跟随面板材质。 |
| `size` | `'sm' \| 'md'` | `'sm'` | 高度档：`sm` 36 用在面板和列表里；`md` 44 给整页搜索的顶栏（专门的搜索页，框是这一屏的主角） |

\* 必填

### TouchTrigger

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `onPress` * | `() => void` | — |  |
| `disabled` | `boolean` | — |  |
| `block` | `boolean` | — |  |
| `label` | `string` | — |  |
| `expanded` | `boolean` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — |  |
| `children` | `JSX.Element` | — |  |

\* 必填

## 相关

- 对话框 Dialog（dialog）
- 选择 Select（select）
- 组合框 Combobox（combobox）
