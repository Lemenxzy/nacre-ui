import { View } from 'nsh'
import { uiText } from '../text'
import { densityStep, themedGap, tileRadius } from './controlMetrics'
import { LOOP_STYLE } from './motionTokens'
import { Skeleton, delayed as delayedFor } from './Skeleton'

export type SkeletonRowsVariant = 'block' | 'media' | 'lines'
/** 用 `SkeletonRowsVariant` */
export type SkeletonRowsShape = SkeletonRowsVariant

export type SkeletonRowsProps = {
  /**
   * 行的样子：
   * - block（默认）：等高的整块（卡片、记录项、候选项还没到），高度给 height
   * - media：前导图（头像、图标；头像是圆，用 circle，图标用 square）+ 一长一短两行字（通知、会话、通话分组）；leadingShape="none" 只有两行字
   * - lines：一行标题 + 一行短的说明 + 一行正文（知识库条目）
   */
  variant?: SkeletonRowsVariant
  /** @deprecated 用 `variant` */
  shape?: SkeletonRowsVariant
  /** 几行，默认 3；0 不画 */
  count?: number
  /**
   * block：每块的高度（pt），默认 56。
   * media：给了就是固定行高、内容竖直居中、行间不留空（贴着排的列表行，和真实行同高）；不给按内容高，行间 16
   */
  height?: number
  /** block 的圆角：md 8（列表行）、lg 10（小块）、xl 和 Card 一样（桌面 14、手机 18）。默认按高度：56 起 xl，48 起 lg，更矮 md；和真实内容不同时按它给 */
  radius?: 'md' | 'lg' | 'xl'
  /** 行间距（pt），默认 block 6、media 与 lines 16；真实列表的间距不同时按它给，数据到了不跳 */
  gap?: number
  /** media 的前导图：圆形头像、方形图标或没有，默认 circle */
  leadingShape?: 'circle' | 'square' | 'none'
  /** @deprecated 用 `leadingShape`：别处的 leading 是插槽 */
  leading?: 'circle' | 'square' | 'none'
  /** media 前导图的边长（pt），默认 32 */
  leadingSize?: number
  /** 挂上后先透明 SKELETON_DELAY，接口很快返回时不闪 */
  delayed?: boolean
  /** 读屏名，默认「加载中…」；说得出在加载什么时给全（「加载会话」） */
  accessibilityLabel?: string
  /** 补充布局类（外边距、限宽） */
  class?: string
  /** 测试用的标识；每行是 `<testID>-row-<序号>` */
  testID?: string
}

const DEFAULT_GAP: Record<SkeletonRowsVariant, number> = { block: 6, media: 16, lines: 16 }

/**
 * 一组同形状的加载占位行：整组一起脉动（一屏只跑一个动画）。形状只有三种，别的形状直接用 Skeleton 拼。
 * 行高、圆角按真实内容取，数据到了换成内容时不跳。读屏把整组读成一项「加载中…」，报忙
 */
export function SkeletonRows(props: SkeletonRowsProps) {
  const shown = props.delayed ? delayedFor(() => true) : () => true
  const rows = () => Array.from({ length: Math.max(0, props.count ?? 3) }, (_, i) => i)
  const variant = (): SkeletonRowsVariant => props.variant ?? props.shape ?? 'block'
  const fixedRow = () => variant() === 'media' && props.height !== undefined
  const gap = () => props.gap ?? (fixedRow() ? 0 : themedGap(DEFAULT_GAP[variant()]))
  const blockHeight = () => props.height ?? 56 + 4 * densityStep()
  const radius = () => props.radius ?? (blockHeight() >= 56 ? 'xl' : blockHeight() >= 48 ? 'lg' : 'md')
  /** 卡片的圆角随主题算，写在 style 里；另两档是主题的圆角类 */
  const blockClass = () => (radius() === 'xl' ? '' : props.radius ? (radius() === 'md' ? 'rounded-md' : 'rounded-lg') : radius() === 'md' ? 'rounded-(--r-detail-md)' : 'rounded-(--r-detail-lg)')
  /** 行的 testID 是 `<testID>-row-<序号>`，media 的前导图再加 `-leading`，灰条加 `-line-<序号>` */
  const rowID = (i: number, part?: string) => (props.testID ? `${props.testID}-row-${i}${part ? `-${part}` : ''}` : undefined)
  const leading = () => props.leadingShape ?? props.leading ?? 'circle'
  const size = () => props.leadingSize ?? 32
  return (
    <View
      testID={props.testID}
      accessible={rows().length > 0}
      accessibilityLabel={rows().length > 0 ? props.accessibilityLabel || uiText('ui.panel_loading.label') : undefined}
      accessibilityState={{ busy: rows().length > 0 }}
      class={props.class}
      classList={{ 'motion-safe:animate-pulse': shown(), 'opacity-0': !shown() }}
      style={{ gap: gap(), ...LOOP_STYLE }}
    >
      <Each of={rows()} key={(i) => i}>
        {(i) => (
          <>
            <If when={variant() === 'block'}>
              <Skeleton testID={rowID(i())} pulse={false} class={blockClass()} style={{ height: blockHeight(), ...(radius() === 'xl' ? { borderRadius: tileRadius() } : {}) }} />
            </If>
            <If when={variant() === 'media'}>
              <View testID={rowID(i())} class="flex-row gap-3" classList={{ 'items-center': fixedRow() }} style={fixedRow() ? { height: props.height } : undefined}>
                <If when={leading() !== 'none'}>
                  <Skeleton testID={rowID(i(), 'leading')} pulse={false} class={leading() === 'circle' ? 'rounded-full' : 'rounded-(--r-detail-md)'} style={{ width: size(), height: size() }} />
                </If>
                {/* 前导图比两行字高：不定行高时字往下让 4，和图标的视觉中线对齐；没有前导图时两行是一段正文，行距 6 */}
                <View class="flex-1" classList={{ 'gap-2': leading() !== 'none', 'gap-(--control-gap-sm)': leading() === 'none', 'pt-1': !fixedRow() && leading() !== 'none' }}>
                  <Skeleton testID={rowID(i(), 'line-0')} pulse={false} class="h-3 w-1/2" />
                  <Skeleton testID={rowID(i(), 'line-1')} pulse={false} class="h-3 w-4/5" />
                </View>
              </View>
            </If>
            <If when={variant() === 'lines'}>
              <View testID={rowID(i())} class="gap-(--control-gap-sm)">
                <Skeleton testID={rowID(i(), 'line-0')} pulse={false} class="h-4 w-3/5" />
                <Skeleton testID={rowID(i(), 'line-1')} pulse={false} class="h-3 w-2/5" />
                <Skeleton testID={rowID(i(), 'line-2')} pulse={false} class="h-3 w-full" />
              </View>
            </If>
          </>
        )}
      </Each>
    </View>
  )
}
