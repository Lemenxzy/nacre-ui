import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { Button } from '../Button'
import { formatCount } from '../format'
import { textTooltip } from '../HelpTip'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import { joinText, textParts, uiText } from '../../text'
import { TEXT_SIZE } from '../textSize'
import { present, slot } from '../slot'
import { FooterLine } from './FooterLine'
import { FOOTER_CONTROL, FOOTER_ROW, FooterStatus, updatedText } from './FooterStatus'
import type { UpdateState } from './FooterStatus'

export type LoadMoreProps = UpdateState & {
  /** 服务端还有没加载的行：滚到离最后一行 threshold 行以内时调 onLoadMore */
  hasMore: boolean
  /** 正在追加下一批：底栏出「加载中」，表格不进加载态，已加载的行照常滚动、点选 */
  loading?: boolean
  /** 上一批追加失败：不再自动追加，底栏出「加载失败」与重试 */
  failed?: boolean
  onLoadMore: () => void
  /** 离最后一行还剩几行就追加，默认 20（DataTable 的默认值） */
  threshold?: number
  /** 服务端的总条数；不知道总数时（模板 ignore_count）不给，底栏写「200+」，加载完了写「共 N 条」 */
  total?: number
  /**
   * 写不写计数。按顺序匹配的规则列表给 false：看的是先后，不是有多少条。没有计数时底栏平时整条不出，正在追加、加载失败、更新失败或有选择栏时才出
   * @default true
   */
  count?: boolean
}

/**
 * 滚动追加的表格底栏，一行注脚（桌面 28 高、上移 1pt 压住表格底边）：左侧是选择栏或更新状态，右侧是追加状态和计数。
 * 计数没加载完写「200 / 450」，加载完写「共 450 条」；完整说法与更新时间在悬停提示和读屏名里。
 * 有选择栏时追加状态只留图标，把宽度让给操作。
 * compact 给单列列表（SectionList）用：居中，字小一档，不写「更新中」
 */
export function LoadMoreBar(props: LoadMoreProps & { loaded: number; leading?: JSX.Element; compact?: boolean; testID: string }) {
  const leading = slot(() => props.leading)
  const compact = () => props.compact === true
  const partial = () => (props.total === undefined ? props.hasMore : props.loaded < props.total)
  const allText = () => uiText('ui.table.total_items', { value: formatCount(props.loaded) })
  const countText = () => {
    if (!partial()) return allText()
    return props.total === undefined ? `${formatCount(props.loaded)}+` : `${formatCount(props.loaded)} / ${formatCount(props.total)}`
  }
  const fullText = () => {
    if (!partial()) return allText()
    return props.total === undefined
      ? uiText('ui.table.loaded_count', { loaded: formatCount(props.loaded) })
      : uiText('ui.table.loaded_of_total', { loaded: formatCount(props.loaded), total: formatCount(props.total) })
  }
  const counted = () => props.count !== false
  const empty = () => !counted() && !props.loading && !props.failed && !props.updateFailed && !present(leading())
  const details = () => [fullText(), updatedText(props.updatedAt)]
  const status = () => <FooterStatus testID={props.testID} updatedAt={props.updatedAt} updating={props.updating && !compact()} updateFailed={props.updateFailed} />
  return (
    <If when={!empty()}>
    <View
      testID={`${props.testID}-load-more`}
      class={FOOTER_ROW}
      classList={{ '-mt-px pt-px gap-3': !compact(), 'shrink-0 justify-center gap-2 border-t border-border': compact() }}
    >
      <If when={!compact()}>
        <FooterLine />
      </If>
      <If when={!compact()} else={status()}>
        <View class="flex-1 min-w-0 flex-row items-center">
          <If when={present(leading())} else={status()}>
            {leading() as JSX.Element}
          </If>
        </View>
      </If>
      <If when={props.failed}>
        <View class="shrink-0 flex-row items-center gap-1">
          <If
            when={!present(leading())}
            else={<IconButton testID={`${props.testID}-load-more-retry`} icon="refresh" size={FOOTER_CONTROL} label={joinText([uiText('ui.retry.load_failed'), uiText('ui.retry.action')])} onPress={() => props.onLoadMore()} />}
          >
            <Text testID={`${props.testID}-load-more-failed`} accessibilityLiveRegion="polite" class={`${TEXT_SIZE.small} text-muted-foreground`}>
              {uiText('ui.retry.load_failed')}
            </Text>
            <Button testID={`${props.testID}-load-more-retry`} size={FOOTER_CONTROL} variant="ghost" icon="refresh" onPress={() => props.onLoadMore()}>
              {uiText('ui.retry.action')}
            </Button>
          </If>
        </View>
      </If>
      <If when={props.loading && !props.failed}>
        <View testID={`${props.testID}-loading-more`} class="shrink-0 flex-row items-center gap-1">
          <Icon name="loader" size={12} color="muted-foreground" />
          <If when={!present(leading())}>
            <Text accessibilityLiveRegion="polite" class={`${TEXT_SIZE.small} text-muted-foreground`}>{uiText('ui.panel_loading.label')}</Text>
          </If>
        </View>
      </If>
      {/* 一行都没有时不写「共 0 条」：表格里已经是骨架、空态或失败 */}
      <If when={counted() && props.loaded > 0}>
        <Text
          testID={`${props.testID}-loaded`}
          class={`shrink-0 text-right ${compact() ? TEXT_SIZE.caption : TEXT_SIZE.small} text-muted-foreground tabular-nums`}
          accessibilityLabel={joinText(details())}
          tooltip={textTooltip(textParts(details()).join('\n'), 'top')}
        >
          {countText()}
        </Text>
      </If>
    </View>
    </If>
  )
}
