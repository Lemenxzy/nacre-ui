# 滚动区 ScrollArea

> 内容溢出时可滚动。原生桌面的鼠标滚轮每一格用 100–200ms 平滑推进，触控板跟随手势。网页画廊使用浏览器的滚动行为，手机使用系统滚动。

状态：stable，组件：ScrollArea

## 引入

```tsx
import { ScrollArea } from 'nacre-ui'
```

## 滚动与边缘提示

滚到列表中间，切换「显示边缘渐隐」直接对比。fade 只改变内容边缘的 24pt 遮罩。只能向下滚时只淡出底部，内容全部可见时两端都清晰。覆盖式滚动条在滚动时用 120ms 出现，停下 1200ms 后用 300ms 隐去。

```tsx
import { Text, View, signal } from 'nsh'
import { CheckRow, ScrollArea, TEXT_SIZE, TOUCH } from 'nacre-ui'

const topics = () => [
  '开户进度查询',
  '出金未到账',
  '修改绑定手机号',
  '港股打新规则',
  '美股盘前交易',
  '账户冻结申诉',
  '佣金套餐咨询',
  '资金划转失败',
  '登录设备异常',
  '资料补充提醒',
  '期权权限开通',
  '结单下载',
  '汇率换算',
  '分红到账时间',
  '税表填写',
  '注销账户',
]

export function ScrollAreaUsage() {
  const fade = signal(true)
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-65 max-w-full'} gap-2`}>
      <CheckRow testID="demo-scroll-fade" checked={fade()} onChange={(checked) => fade.set(checked)}
        label="显示边缘渐隐" />
      {/* 高度停在一行中间，最后一行露一半，看得出下面还有 */}
      <View class={TOUCH ? 'h-45' : 'h-47.5 rounded-xl border border-border'}>
        <ScrollArea testID="demo-scrollarea-v" fade={fade()} focusable accessibilityLabel="咨询主题" class={TOUCH ? 'flex-1' : 'flex-1 rounded-[13px]'}>
          <View class="p-3 gap-2">
            {topics().map((topic) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{topic}</Text>)}
          </View>
        </ScrollArea>
      </View>
    </View>
  )
}
```

## 示例

### 连续阅读

转写全文和整页阅读通常省略 fade，让文字到视口边缘都清晰。桌面滚轮和滚动条的行为与前例相同。

```tsx
import { Text, View } from 'nsh'
import { ScrollArea, TEXT_SIZE, TOUCH } from 'nacre-ui'

const transcript = () => [
  '客户：你好，我上周五申请的出金到现在还没到账。',
  '坐席：您好，我帮您查一下。出金申请已于周一审核通过，银行处理一般需要 1–3 个工作日。',
  '客户：收款银行是汇丰，会不会更慢？',
  '坐席：汇丰通常在 2 个工作日内入账；如果周四还没收到，请把银行流水截图发给我，我为您提交加急工单。',
  '客户：好的，谢谢。',
  '坐席：不客气。另外提醒您，收款账户的姓名要和开户姓名一致，否则银行会退回。',
  '客户：姓名是一致的。',
  '坐席：好的，那请留意到账短信。',
]

export function ScrollAreaPlain() {
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-xl border border-border'} h-44`}>
      <ScrollArea testID="demo-transcript" focusable accessibilityLabel="通话转写" class={TOUCH ? 'flex-1' : 'flex-1 rounded-[13px]'}>
        <View class="p-3 gap-2">
          {transcript().map((line) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{line}</Text>)}
        </View>
      </ScrollArea>
    </View>
  )
}
```

### 横向

horizontal + contentClass 排内容（横向默认 flex-row）；快捷回复、附件条这类一行放不下的内容。

```tsx
import { View } from 'nsh'
import { ScrollArea, Tag, TOUCH } from 'nacre-ui'

const replies = () => [
  '您好，请问有什么可以帮您？',
  '请稍等，我帮您查询一下',
  '已为您提交工单',
  '请提供开户手机号',
  '感谢您的耐心等待',
  '还有其他问题吗？',
]

export function ScrollAreaHorizontal() {
  return (
    <View class={TOUCH ? 'w-full' : 'w-80 max-w-full rounded-xl border border-border'}>
      <ScrollArea horizontal fade focusable accessibilityLabel="快捷回复" class={TOUCH ? undefined : 'rounded-[13px]'} contentClass="flex-row gap-2 p-3">
        {replies().map((text) => <Tag variant="soft" label={text} />)}
      </ScrollArea>
    </View>
  )
}
```

### 停在中间、内容放得下

左边打开时停在上次读到的地方，上下都还有内容，两头各淡出 24pt。右边的内容放得下，不淡出，也没有滚动条。

```tsx
import { Text, View } from 'nsh'
import type { ScrollRef } from 'nsh'
import { ScrollArea, TEXT_SIZE, TOUCH } from 'nacre-ui'

const topics = () => [
  '开户进度查询',
  '出金未到账',
  '修改绑定手机号',
  '港股打新规则',
  '美股盘前交易',
  '账户冻结申诉',
  '佣金套餐咨询',
  '资金划转失败',
  '登录设备异常',
  '资料补充提醒',
  '期权权限开通',
  '结单下载',
  '汇率换算',
  '分红到账时间',
  '税表填写',
  '注销账户',
]

export function ScrollAreaEdges() {
  let list: ScrollRef | undefined
  let placed = false
  // 第一次排好就停到上次读到的地方，不带动画；之后不再动它
  const place = () => {
    if (placed) return
    placed = true
    list?.scrollTo({ y: 68, animated: false })
  }
  return (
    <View class={TOUCH ? 'gap-4' : 'flex-row flex-wrap gap-4'}>
      <View class={TOUCH ? 'h-42.5' : 'w-50 h-42.5 rounded-xl border border-border'}>
        <ScrollArea testID="demo-scroll-middle" fade focusable accessibilityLabel="上次读到的主题" scrollRef={(node) => { list = node }} onLayout={place} class={TOUCH ? 'flex-1' : 'flex-1 rounded-[13px]'}>
          <View class="p-3 gap-2">
            {topics().map((topic) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{topic}</Text>)}
          </View>
        </ScrollArea>
      </View>
      <View class={TOUCH ? 'h-42.5' : 'w-50 h-42.5 rounded-xl border border-border'}>
        <ScrollArea testID="demo-scroll-fits" fade focusable accessibilityLabel="常用主题" class={TOUCH ? 'flex-1' : 'flex-1 rounded-[13px]'}>
          <View class="p-3 gap-2">
            {topics().slice(0, 4).map((topic) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{topic}</Text>)}
          </View>
        </ScrollArea>
      </View>
    </View>
  )
}
```

### 监听滚动与回顶

向下滚动可查看当前偏移。点「回到顶部」通过 scrollRef 请求动画定位，启用减弱动效时立即到达；已经在顶部时按钮禁用。恢复上次阅读位置可显式传 animated: false。

```tsx
import { Text, View, reduceMotion, signal } from 'nsh'
import type { ScrollRef } from 'nsh'
import { Button, ScrollArea, TEXT_SIZE } from 'nacre-ui'

export function ScrollAreaOnScroll() {
  let scroll: ScrollRef | undefined
  const offset = signal(0)
  return (
    <View class="w-65 max-w-full gap-2">
      <View class="h-41.5 rounded-xl border border-border">
        <ScrollArea testID="demo-offset-list" focusable accessibilityLabel="会话记录" scrollRef={(node) => { scroll = node }}
          scrollEventThrottle={50} fade class="flex-1 rounded-[13px]" onScroll={(e) => offset.set(Math.round(e.offset.y))}>
          <View class="p-3 gap-2">
            {Array.from({ length: 20 }, (_, i) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{'会话记录' + ' ' + (i + 1)}</Text>)}
          </View>
        </ScrollArea>
      </View>
      <View class="flex-row">
        <Button testID="demo-scroll-top" size="sm" disabled={offset() <= 0} onPress={() => scroll?.scrollTo({ y: 0, animated: !reduceMotion() })}>
          回到顶部
        </Button>
      </View>
      <Text testID="demo-scroll-offset" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{offset() > 0 ? '已向下滚动' + ` ${offset()}pt` : '在顶部'}</Text>
    </View>
  )
}
```

## 无障碍

- 纯文本滚动区设置 focusable 并用 accessibilityLabel 命名，Tab 可进入阅读区。已有按钮或输入框的列表通常沿用子控件的焦点。
- fade 只改变绘制，读屏仍可读取完整内容。系统启用减弱动效时，原生桌面采用系统滚轮步进并跳过滚动条显隐过渡。

## 该用 / 不该用

**该用**

- 在限高列表或弹层正文上用 fade 提示还有内容
- 给视口一个确定或受限的高度，停在一行中间，让最后一行露一半
- 外面有带边的框、又开了 focusable 时，用 class 写上「框的圆角 − 1」，焦点环和框才同心
- 随输入类型保留原生滚动。虚拟列表可在 List 上传 smoothWheel 和 scrollbar={scrollbarTheme()}

**不该用**

- 整页滚动加渐隐
- 在 ScrollArea 里再套同方向的 ScrollArea
- 虚拟列表放进表格的格子，或从格子里打开的对话框、气泡时，还传 scrollbarTheme()：同一格的按钮会按不动，用默认的滚动条。ScrollArea 自己会换，不用管

## API

### ScrollArea

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `fade` | `boolean` | — | 还能往哪一侧滚，那一侧的边缘淡出 24pt（coss ScrollArea 的 scrollFade）：用在弹层、对话框、定高列表里，提示「下面还有」；整页滚动不用 |
| `horizontal` | `boolean` | — | 横向滚动，内容默认排成一行 |
| `scrollbar` | `boolean` | — | false 隐藏覆盖式滚动条，仍可滚动。 |
| `scrollRef` | `(node: ScrollRef) => void` | — | 读取原生滚动句柄，供定位、恢复位置或回到最新。 |
| `scrollEventThrottle` | `number` | — | 两次滚动事件之间的最短毫秒数。 |
| `keyboardShouldPersistTaps` | `ScrollProps['keyboardShouldPersistTaps']` | — | 手机软键盘显示时如何处理内容上的轻点；handled 允许按钮等控件响应第一次轻点。 |
| `class` | `string` | — | 滚动区自己的布局类；默认随内容，定高列表里给 `flex-1` |
| `classList` | `ScrollProps['classList']` | — | 按条件加的类 |
| `style` | `StyleProp<ViewStyle>` | — | 按数据算的尺寸、位置 |
| `contentClass` | `string` | — | 内容容器的 class（横向滚动时默认 flex-row） |
| `focusable` | `boolean` | — | 滚动区本身进 Tab 序列：里面只有文字、没有可聚焦的控件时打开，键盘才能进来滚动（WCAG 2.1.1）； 里面有按钮、输入框时不用开，焦点进到控件上自然会滚到可见。开了要给 accessibilityLabel。 焦点环画在滚动区外面一层，class、style 也落在那一层；它的圆角默认 8，外面有描边的框时用 class 给「框的圆角 − 1」 |
| `accessibilityLabel` | `string` | — | 读屏名（focusable 时必填）：「客户备注」 |
| `testID` | `string` | — | 测试用的标识 |
| `onLayout` | `ScrollProps['onLayout']` | — | 滚动视口完成布局时报告其位置与尺寸。 |
| `onScroll` | `(e: ScrollEvent) => void` | — | 滚动时回调，带当前偏移、内容和视口的尺寸 |
| `scrollValue` | `ScrollProps['scrollValue']` | — | 跟着滚动位置走的动画值，原生同一帧更新：排序列表接 `createRowReorder` 的 `scrollValue` |
| `children` | `JSX.Element` | — | 要滚动的内容 |

\* 必填

## 相关

- 列表 List（list）
- 对话框 Dialog（dialog）
