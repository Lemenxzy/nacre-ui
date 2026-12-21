import { Text, View, mount, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, ComboboxPopover, SelectTrigger } from 'nacre-ui'
import { readableWidthScans } from '../../../src/dropdownFit'

const OPTIONS = [
  { value: 'a', label: '林嘉怡' },
  { value: 'b', label: '王小明' },
  { value: 'c', label: 'Chan Ka Yi' },
]
/** 五个字的标签 + 48 宽的文字后缀：量不到后缀的宽，右边放不下就该右沿对齐保持整宽，不收窄截断 */
const LONG = [
  { value: 'x', label: '港股打新组' },
  { value: 'y', label: '美股期权组' },
]

/** 40 个选项：重复读位置时不该再扫一遍估宽 */
const MANY = Array.from({ length: 40 }, (_, i) => ({ value: `m${i}`, label: `选项 ${i}` }))
/** 10 个选项：列表会出滚动条 */
const TEN = Array.from({ length: 10 }, (_, i) => ({ value: `t${i}`, label: `第 ${i} 项` }))
/** 行首附加 48 宽（宽度量不到）的短标签 */
const SHORT = [
  { value: 'c', label: 'Choice' },
  { value: 'o', label: 'Other' },
]

/** 10 个 W：宽字形，粗估（0.55em）会估窄 */
const YES_NO = [
  { value: 'true', label: '是' },
  { value: 'false', label: '否' },
]
const WIDE = [
  { value: 'w', label: 'WWWWWWWWWW' },
  { value: 's', label: 'Short' },
]
/** 选项带状态色：触发器的值前面留同一列点位 */
const TONED = [
  { value: 'resolved', label: '已解决', tone: 'success' as const },
  { value: 'pending', label: '待跟进' },
]
/** 非即时多选的两个短选项：底栏「清空 / 应用」要放得下 */
const AB = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
]

/**
 * ComboboxPopover 的对齐夹具：
 * - 上排左边一个随窗口伸缩的整行字段（SelectTrigger block）；
 * - 上排右边一个贴着窗口右缘的窄按钮，下面一个右边只剩 160 的按钮（选项带后缀）；
 * - 下排：可切换的触发器（A / B）、带 defaultOpen 却禁用的选择
 */
mount(() => {
  const value = signal<string[]>(['a'])
  const swapped = signal(false)
  const scans = signal(0)
  // 不靠按钮读：点浮层外面会关掉浮层，测试要在浮层开着时读
  setInterval(() => scans.set(readableWidthScans()), 50)
  const nextPresses = signal(0)
  const focusValue = signal<string[]>([])
  let next: ViewRef | undefined
  const grown = signal(false)
  const narrowed = signal(false)
  const label = () => OPTIONS.find((o) => o.value === value()[0])?.label ?? null
  return (
    <View class="flex-1 bg-background p-6 gap-6">
      <View class="flex-row gap-6 items-start">
        <View class="flex-1 min-w-0">
          <ComboboxPopover
            testID="align-list"
            title="客户"
            accessibilityLabel="客户"
            options={OPTIONS}
            value={value()}
            onChange={(v) => value.set(v)}
            block
            trigger={(open) => <SelectTrigger testID="align-trigger" accessibilityLabel="客户" block expanded={open()} value={label()} placeholder="请选择" />}
          />
        </View>
        <View class="gap-3 items-end">
          <ComboboxPopover
            testID="edge-list"
            title="客户"
            accessibilityLabel="客户"
            options={OPTIONS}
            value={value()}
            onChange={(v) => value.set(v)}
            trigger={<Button testID="edge-trigger">选择</Button>}
          />
          <View class="w-36 items-start">
            <ComboboxPopover
              testID="suffix-list"
              title="分组"
              accessibilityLabel="分组"
              options={LONG}
              value={[]}
              onChange={() => {}}
              suffix={() => <View class="w-12 h-4" />}
              trigger={<Button testID="suffix-trigger">分组</Button>}
            />
          </View>
          <View class="w-36 items-start">
            <ComboboxPopover
              testID="leading-list"
              title="选项"
              accessibilityLabel="选项"
              options={SHORT}
              value={[]}
              onChange={() => {}}
              leading={() => <View class="w-12 h-4" />}
              trigger={<Button testID="leading-trigger">行首</Button>}
            />
          </View>
          <View class="w-36 items-start">
            <ComboboxPopover
              testID="multi-list"
              title="选项"
              accessibilityLabel="选项"
              options={AB}
              value={[]}
              multiple
              onChange={() => {}}
              trigger={<SelectTrigger testID="multi-trigger" accessibilityLabel="选项" class="w-20" placeholder="多选" />}
            />
          </View>
          {/* 同一组宽字形标签，触发器左移 10：右边剩 170（10 个 W 按 0.9em 估 117 时会收窄到 170，实际 125 放不下） */}
          <View class="items-start" style={{ width: 154 }}>
            <ComboboxPopover
              testID="wide170-list"
              title="选项"
              accessibilityLabel="选项"
              options={WIDE}
              value={[]}
              onChange={() => {}}
              trigger={<Button testID="wide170-trigger">宽字</Button>}
            />
          </View>
          <View class="w-36 items-start">
            <ComboboxPopover
              testID="wide-list"
              title="选项"
              accessibilityLabel="选项"
              options={WIDE}
              value={[]}
              onChange={() => {}}
              trigger={<Button testID="wide-trigger">宽字</Button>}
            />
          </View>
        </View>
      </View>
      <View class="flex-row gap-3 items-center">
        <ComboboxPopover
          testID="swap-list"
          title="客户"
          accessibilityLabel="客户"
          options={OPTIONS}
          value={value()}
          onChange={(v) => value.set(v)}
          trigger={swapped() ? <Button testID="swap-b">换过的触发器</Button> : <Button testID="swap-a">A</Button>}
        />
        <Button testID="swap-toggle" onPress={() => swapped.set(!swapped())}>换触发器</Button>
        <ComboboxPopover
          testID="disabled-list"
          title="客户"
          accessibilityLabel="客户"
          options={OPTIONS}
          value={[]}
          onChange={(v) => value.set(v)}
          defaultOpen
          disabled
          trigger={<Button testID="disabled-trigger" disabled>禁用</Button>}
        />
        <Text testID="picked">{value().join(',')}</Text>
        <ComboboxPopover
          testID="many-list"
          title="选项"
          accessibilityLabel="选项"
          options={MANY}
          value={[]}
          onChange={() => {}}
          trigger={<Button testID="many-trigger">多</Button>}
        />
        {/* 只有「是 / 否」的按钮触发：浮层按按钮与选项定宽，不撑到 222。放在 scans 计数前面：计数打开时会变，排在它后面的会被挤动 */}
        <ComboboxPopover
          testID="yn-list"
          title="是否有效"
          accessibilityLabel="是否有效"
          options={YES_NO}
          value={['true']}
          onChange={() => {}}
          trigger={<Button testID="yn-trigger">是否有效</Button>}
        />
        <Text testID="scans">{`scans ${scans()}`}</Text>
      </View>
      <View class="flex-row gap-3 items-center">
        <ComboboxPopover
          testID="rebuild-list"
          title="客户"
          accessibilityLabel="客户"
          options={grown() ? [...OPTIONS, { value: 'd', label: '新来的' }] : OPTIONS}
          value={[]}
          onChange={() => {}}
          trigger={() => <Button testID="rebuild-trigger">换选项</Button>}
        />
        {/* 延后加：真窗口里点浮层外面会关掉浮层，测试先按这个、再打开浮层，选项在浮层开着时到 */}
        <Button testID="grow-options" onPress={() => setTimeout(() => grown.set(true), 800)}>加一项</Button>
        <Button testID="narrow-later" onPress={() => setTimeout(() => narrowed.set(true), 800)}>变窄</Button>
      </View>
      <View class="flex-row gap-3 items-center">
        {/* 带前缀的字段：选项从菜单左边排（与「排序：」同一竖线） */}
        <View class="w-56">
          <ComboboxPopover
            testID="prefix-list"
            title="排序"
            accessibilityLabel="排序"
            options={OPTIONS}
            value={['a']}
            onChange={() => {}}
            trigger={<SelectTrigger testID="prefix-trigger" accessibilityLabel="排序" block prefix="排序：" value="林嘉怡" valueTestID="prefix-value" />}
          />
        </View>
        {/* 选项带状态色：值前面有同色的点，点对着点、文字对着文字 */}
        <View class="w-48">
          <ComboboxPopover
            testID="tone-list"
            title="状态"
            accessibilityLabel="状态"
            options={TONED}
            value={['resolved']}
            onChange={() => {}}
            trigger={<SelectTrigger testID="tone-trigger" accessibilityLabel="状态" block value="已解决" valueTestID="tone-value" />}
          />
        </View>
        {/* 宿主定宽、窗口不变，只有触发器自己变窄（192 → 160）：开着的浮层跟着重新定宽 */}
        <View class="w-48">
          <ComboboxPopover
            testID="resize-list"
            title="客户"
            accessibilityLabel="客户"
            options={OPTIONS}
            value={['a']}
            onChange={() => {}}
            trigger={<SelectTrigger testID="resize-trigger" accessibilityLabel="客户" class={narrowed() ? 'w-40' : 'w-48'} value="林嘉怡" />}
          />
        </View>
      </View>
      <View class="flex-row gap-3 items-center">
        <View class="w-48">
          <ComboboxPopover
            testID="narrow-list"
            title="客户"
            accessibilityLabel="客户"
            options={OPTIONS}
            value={['a']}
            onChange={() => {}}
            block
            trigger={<SelectTrigger testID="narrow-trigger" accessibilityLabel="客户" block value="林嘉怡" placeholder="请选择" />}
          />
        </View>
        <View class="w-48">
          <ComboboxPopover
            testID="focus-list"
            title="客户"
            accessibilityLabel="客户"
            options={OPTIONS}
            value={focusValue()}
            onChange={(v) => {
              focusValue.set(v)
              // 选完把焦点交给下一个控件（表单里常见）：浮层退场结束后不该再抢回
              setTimeout(() => next?.focus(), 40)
            }}
            block
            trigger={<SelectTrigger testID="focus-trigger" accessibilityLabel="客户" block value={OPTIONS.find((o) => o.value === focusValue()[0])?.label ?? null} placeholder="请选择" />}
          />
        </View>
        <Button testID="focus-next" viewRef={(node) => { next = node }} onPress={() => nextPresses.set(nextPresses() + 1)}>下一个</Button>
        <Text testID="next-presses">{`next ${nextPresses()}`}</Text>
      </View>
      <View class="w-72">
        <ComboboxPopover
          testID="scroll-list"
          title="项目"
          accessibilityLabel="项目"
          options={TEN}
          value={['t1']}
          onChange={() => {}}
          block
          trigger={<SelectTrigger testID="scroll-trigger" accessibilityLabel="项目" block value="第 1 项" placeholder="请选择" />}
        />
      </View>
    </View>
  )
})
