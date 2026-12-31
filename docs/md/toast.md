# 通知 Toast

> 操作结果与错误的轻提示，不打断操作：任何地方调 toast.show({ tone, message, … }) 弹出，应用根上挂一次 <ToastHost /> 负责画（窗口顶部居中，宽 356，带动作按钮的在 1440 及以上宽的窗口里按内容加宽，最多 480；最多叠 3 条，默认停 4 秒，错误与带动作的停 10 秒，悬停或键盘焦点在里面时暂停计时）。手机端换一套规则：success 默认不弹（结果在界面上看不出来的传 essential: true 才弹，画成状态栏下的胶囊、停 2 秒）；destructive / warning 是常驻横幅，不计时，手动关闭或被同 key 替换。

> 手机：操作结果与错误的轻提示：手机上成功提示默认不弹（看不出结果的传 essential），警告和错误是导航栏下方的横幅。

状态：stable，组件：ToastHost、ToastLayer

## 引入

```tsx
import { ToastHost, ToastLayer } from 'nacre-ui'
```

## 用法

toast.show 弹一条；tone 默认 info（旧参数 kind 仍可用，error 对应 destructive）。ToastHost 在应用根上挂一次（本页所在的应用已经挂好）。

```tsx
import { Button, toast, TOUCH } from 'nacre-ui'

export function ToastUsage() {
  return (
    <Button onPress={() => toast.show({ tone: 'success', message: '已保存', essential: TOUCH })}>
      保存
    </Button>
  )
}
```

## 示例

### 四种语气

info / success / warning / destructive：图标与颜色区分，错误是圆圈感叹号、警告是三角；警告与错误带关闭键。

```tsx
import { View } from 'nsh'
import { Button, toast, TOUCH } from 'nacre-ui'

export function ToastTones() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button variant="outline" onPress={() => toast.show({ message: '已复制会话链接' })}>提示</Button>
      <Button variant="outline" onPress={() => toast.show({ tone: 'success', message: '已转接给陈智源', essential: TOUCH })}>成功</Button>
      <Button variant="outline" onPress={() => toast.show({ tone: 'warning', message: '客户已离线，消息将在上线后送达' })}>警告</Button>
      <Button variant="outline" onPress={() => toast.show({ tone: 'destructive', message: '发送失败，请检查网络' })}>错误</Button>
    </View>
  )
}
```

### 带动作

action 给一个按钮（「重试」），点了执行并收起；带动作的提示可以手动关闭。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, toast, TEXT_SIZE } from 'nacre-ui'

export function ToastRetry() {
  const attempts = signal(0)
  const send = () => {
    attempts.update((n) => n + 1)
    toast.show({ tone: 'destructive', message: '网络异常，消息未发出', action: { label: '重试', onPress: send } })
  }
  return (
    <View class="flex-row items-center gap-3">
      <Button variant="outline" onPress={send}>发送消息</Button>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`已尝试 ${attempts()} 次`}</Text>
    </View>
  )
}
```

### 说明与去重

description 是第二行说明（最多 3 行）；同 key 的提示还在时替换它而不是再叠一条，适合同类请求错误；问题解决后用 toast.dismiss(key) 收起，也可以传 toast.show 弹出的那条的 id；duration 改停留时间。

```tsx
import { Button, toast } from 'nacre-ui'

export function ToastKeyed() {
  return (
    <Button
      variant="outline"
      onPress={() =>
        toast.show({
          tone: 'destructive',
          key: 'customer-profile-error',
          message: '客户资料加载失败',
          description: '服务暂时不可用，请稍后重试；多次失败请联系管理员。',
          duration: 10000,
        })
      }
    >
      加载客户资料
    </Button>
  )
}
```

### 三条叠着

新来的排在下面，最多 3 条；第 4 条来时收走最早的一条，正停着鼠标或键盘焦点的留下。说明超过 3 行就截断，鼠标停上去看全文。

```tsx
import { Button, toast, TOUCH } from 'nacre-ui'

export function ToastStacked() {
  const retry = () => toast.show({ tone: 'success', message: '李文静的会话已转接给港股开户组', essential: TOUCH })
  const transfer = () => {
    toast.show({ tone: 'success', message: '陈智源的会话已转接给港股开户组', essential: TOUCH })
    toast.show({ tone: 'warning', message: '周可欣已离线，上线后再转接' })
    toast.show({
      tone: 'destructive',
      message: '李文静的会话没有转出',
      description: '港股开户组今天的接待已满 40 个，18:00 后不再接收转接。可以先留在自己名下，明天 9:00 恢复接待后再转；客户着急时，转给同一天值班的综合组，或请组长临时调高接待上限。',
      action: { label: '重试', onPress: retry },
    })
  }
  return (
    <Button testID="demo-toast-stacked" variant="outline" onPress={transfer}>
      转接选中的 3 个会话
    </Button>
  )
}
```

### 每个窗口挂一次

应用自己开的窗口，内容外面包 OverlayScope，里面挂一个 ToastHost。toast.show 的 window 传 useOverlayWindow() 拿到的窗口，提示就画在这个窗口里；这里用一块区域代替第二个窗口。

```tsx
import { Text, View } from 'nsh'
import { Button, OverlayScope, ToastHost, toast, TEXT_SIZE, useOverlayWindow } from 'nacre-ui'

export function ToastHostUsage() {
  return (
    <OverlayScope class="w-90 max-w-full">
      <TicketWindow />
      <ToastHost />
    </OverlayScope>
  )
}

function TicketWindow() {
  const window = useOverlayWindow()
  return (
    <View class="px-4 py-3 flex-row items-center justify-between gap-3 rounded-xl bg-card border border-border">
      <Text class={`${TEXT_SIZE.body} text-foreground tabular-nums`}>工单 C20261125</Text>
      <Button testID="demo-toast-host" onPress={() => toast.show({ message: '已复制工单号', window })}>
        复制工单号
      </Button>
    </View>
  )
}
```

## 无障碍

- 错误、警告是 role="alert"，出现时读屏立即播报；成功与普通提示礼貌播报（polite），不打断正在读的内容。
- 错误、警告与带动作的提示有关闭按钮，读屏名带上这一条的内容（「关闭：发送失败，请检查网络」），几条叠着时听得出关的是哪一条；动作是普通按钮，Tab 可达。
- 鼠标停在提示上、键盘焦点在里面时暂停计时，离开后按剩余时间继续（至少再停 1 秒）。
- 用键盘按了「重试」或关闭，提示收起，焦点交给 ToastHost 的 returnFocus；没写就回到刚才所在的 FocusRegion。两样都没有时，下一次 Tab 从窗口开头走起。对话框里的提示收起后，焦点回到对话框。
- 手机端的失败横幅不自动消失，关闭键 44pt；轻提示胶囊点一下就收起。

## 该用 / 不该用

**该用**

- 先问界面上看不看得出结果：看得出就不弹（行移走、计数变就是反馈）
- 复制到剪贴板、要等对方确认这类看不出结果的成功传 essential: true
- 错误给重试动作
- 同类请求错误用 key 去重
- 文案写结果（「已转接给陈智源」），不写「操作成功」
- ToastHost 只在应用根上挂一次；多窗口应用在每个窗口的 OverlayScope 里各挂一次，提示显示在最近聚焦的窗口，窗口关闭时移到主窗口
- 自己用 nsh/base 的 Dialog、Sheet 搭弹层时，在内容里放一个 <ToastLayer open={…} />，提示才不会被遮罩盖住；库里的对话框、查看器和手机弹层已经放好

**不该用**

- 为已经看得到的结果再弹一条「操作成功」
- 表单校验错误只放在提示里（贴在字段旁边）
- 用来要用户做决定（用对话框）
- 把必须看到的信息只放在提示里（几秒就消失）
- 同一时刻连弹多条同类提示

## API

### ToastHost

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `returnFocus` | `() => { focus(): void } \| undefined` | — | 用键盘按了提示里的「重试」或关闭以后，焦点交给谁。不给时回到刚才所在的 `FocusRegion`；两样都没有，下一次 Tab 从窗口开头走起 |

\* 必填

### ToastLayer

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` * | `boolean` | — | 这一层开着吗。关闭动画期间就要给 false，提示马上交还下面那层 |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | 用键盘按了提示里的「重试」或关闭以后，焦点交给这一层里的谁：对话框的卡片、关闭钮 |

\* 必填

## 相关

- 对话框 Dialog（dialog）
- 空态 EmptyState（empty-state）
