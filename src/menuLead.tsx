import { View, signal, untracked } from 'nsh'
import { Icon } from './Icon'
import type { MenuEntry } from './menu'
import { TOUCH } from './textSize'

/**
 * 菜单的行首那一列：任一项有图标或自定义内容时每行都留，文字起始线对齐（AppKit 同样）。
 * 有图标时列宽固定（桌面 16、手机 18），内容居中；只有自定义内容（状态点）时靠左放，点的左缘就是选项的左缘（组件标准 9.1），列宽跟最宽的那个走
 */
export type MenuLead = { slot: () => boolean; icons: () => boolean; width: () => number; report: (width: number) => void }

/** 图标那一列的宽 */
export const MENU_LEAD_WIDTH = TOUCH ? 18 : 16

export function createMenuLead(entries: () => readonly MenuEntry[]): MenuLead {
  const widest = signal(0)
  const icons = () => entries().some((item) => !!item.icon)
  return {
    slot: () => entries().some((item) => !!item.icon || !!item.leading),
    icons,
    width: () => (icons() ? MENU_LEAD_WIDTH : widest()),
    report: (width) => { if (width > untracked(widest)) widest.set(width) },
  }
}

/** 一行的行首：图标，或项自己给的内容；都没有时留空位。只是装饰（读屏读行名就够），对读屏隐藏，免得状态点和项名重复读两遍 */
export function MenuLeadSlot(props: { lead: MenuLead; item: MenuEntry; color: 'destructive-text' | 'danger-action-text' | 'muted-foreground' | 'foreground' | 'background' }) {
  return (
    <If when={props.lead.slot()}>
      <View
        accessibilityElementsHidden
        class="shrink-0 justify-center"
        classList={{ 'items-center': props.lead.icons(), 'items-start': !props.lead.icons() }}
        style={props.lead.icons() ? { width: MENU_LEAD_WIDTH } : { minWidth: props.lead.width() }}
        onLayout={(e) => props.lead.report(e.bounds.size.width)}
      >
        <If when={props.item.leading} else={
          <If when={props.item.icon}>{(name) => <Icon name={name()} size={TOUCH ? 18 : 14} color={props.color} />}</If>
        }>
          {props.item.leading}
        </If>
      </View>
    </If>
  )
}
