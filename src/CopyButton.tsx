import { createCopy } from './createCopy'
import { IconButton } from './IconButton'
import { uiText } from '../text'
import { TOUCH } from './textSize'

export type CopyButtonProps = {
  /** 写进剪贴板的值；空串时按钮是禁用的 */
  value: string
  /** 读屏名与悬停提示，默认「复制」；一屏有几个时写清复制什么（「复制会话编号」） */
  label?: string
  /** 复制成功后 1.5 秒内的读屏名，也是桌面播报、手机提示的话；默认「已复制」 */
  copiedLabel?: string
  /** 没复制成时调用，由调用方告诉用户；不给时组件自己提示「复制失败」 */
  onError?: (error: unknown) => void
  /** 测试用的标识，挂在按钮上 */
  testID?: string
  /** 2xs（默认）嵌在一行小字里；sm 与工具栏、页签行里的 IconButton 并排时用，悬停底与它一致。手机同样按这里取，2xs 的点击区由 hitSlop 补足 44 */
  size?: '2xs' | 'sm'
  /** 桌面端所在 `group` 悬停或自己聚焦时出现；复制后的对勾保持可见。手机一直显示 */
  reveal?: boolean
  /** 根节点的布局类（外边距、self），不改颜色 */
  class?: string
}

/**
 * 只有图标的复制钮：写剪贴板后换成对勾 1.5 秒，桌面向读屏播报，手机弹成功提示。放在编号、链接、单元格旁边；整段字能点着复制的用 CopyText。
 * 2xs 嵌在一行小字里，不撑高所在行，手机也是 20 见方、命中区向外补到 44
 */
export function CopyButton(props: CopyButtonProps) {
  const { copied, copy, doneLabel } = createCopy(props)
  const hidden = () => !TOUCH && props.reveal === true && !copied()
  return (
    <IconButton
      testID={props.testID}
      icon={copied() ? 'check' : 'copy'}
      label={copied() ? doneLabel() : props.label ?? uiText('ui.common.copy')}
      size={props.size ?? '2xs'}
      iconColor={copied() ? 'success-text' : undefined}
      disabled={!props.value}
      onPress={copy}
      class={`shrink-0 ${hidden() ? 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100' : ''} ${props.class ?? ''}`}
    />
  )
}
