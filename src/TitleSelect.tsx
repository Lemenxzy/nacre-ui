import { Button } from './Button'
import { DropdownMenu } from './DropdownMenu'
import { TEXT_SIZE } from './textSize'

/** 桌面标题的字号（与 TEXT_SIZE.body / title 同值），给菜单按它估最长选项的宽：换成长短不同的数据源时箭头和计数不挪（留宽只在桌面做，同 selectLike） */
const titleFontSize = (size: TitleSelectProps<string>['size']) => (size === 'panel' ? 16 : 13)

export type TitleSelectOption<T extends string> = {
  value: T
  label: string
}

export type TitleSelectProps<T extends string> = {
  /** 当前看的那一份数据 */
  value: T
  /**
   * 可切换的数据源，至少两项；只有一项时调用方改用纯文字标题。
   * 桌面按最长的一项给标题留宽（换值时箭头和计数不挪），所以名字要短到栏头放得下：留出的宽不会再收缩，太长会把计数和右侧按钮挤出栏外
   */
  options: readonly TitleSelectOption<T>[]
  /** 选了另一项才调；选当前项只收起菜单 */
  onChange: (value: T) => void
  /** 选的是什么（「留言来源」「热线」），读屏读作「留言来源：在线留言」 */
  accessibilityLabel: string
  /**
   * 标题字号：pane 13（栏头）、panel 16（浮层与抽屉的栏头）
   * @default 'pane'
   */
  size?: 'pane' | 'panel'
  /** 触发器；标题文字是 `${testID}-label`，菜单是 `${testID}-menu`，菜单行 `${testID}-menu-item-<n>` */
  testID?: string
  /** 布局逃生口（外边距、伸缩），不改颜色和字号 */
  class?: string
}

/**
 * 标题即切换：栏头或筛选条最左显示「当前数据源 ⌄」，按下弹单选菜单（当前项打勾），换的是整份数据（在线 / 呼叫留言、热线），
 * 不是同一份数据的筛选（那用 Segmented）。参照 Xcode 的 Scheme、GitHub Desktop 的 Current Repository、Slack 的工作区标题。
 * 外观是标题：无底无边、悬停才出淡底，字号字重与栏头标题相同；按钮内边距向左让出去，文字仍和栏头内边对齐。
 * 菜单按下拉对齐铁规摆（DropdownMenu selectLike）
 */
export function TitleSelect<T extends string>(props: TitleSelectProps<T>) {
  const current = () => props.options.find((option) => option.value === props.value)?.label ?? ''
  return (
    <DropdownMenu
      testID={props.testID ? `${props.testID}-menu` : undefined}
      selectLike
      valueFontSize={titleFontSize(props.size)}
      items={() =>
        props.options.map((option) => ({
          label: option.label,
          checked: option.value === props.value,
          onSelect: () => {
            if (option.value !== props.value) props.onChange(option.value)
          },
        }))
      }
      trigger={(open) => (
        <Button
          testID={props.testID}
          labelTestID={props.testID ? `${props.testID}-label` : undefined}
          variant="ghost"
          size="sm"
          pressed={open()}
          expanded={open()}
          accessibilityLabel={`${props.accessibilityLabel}：${current()}`}
          trailingIcon="chevron-down"
          class={`-ml-(--control-px-sm) shrink min-w-0 ${props.class ?? ''}`}
          // 字号放在按钮自己的文字上：套一层 16 号的 Text 会被按钮 12 号字的行高（16）夹住，下伸部被裁
          labelClass={`${props.size === 'panel' ? TEXT_SIZE.title : TEXT_SIZE.body} text-foreground`}
        >
          {/* 当前值暂时不在选项里（选项还在加载）时给不换行空格：文字节点不消失，最长选项的留宽还在、计数不往左挪 */}
          {current() || '\u00a0'}
        </Button>
      )}
    />
  )
}
