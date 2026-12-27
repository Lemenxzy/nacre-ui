import { View } from 'nsh'
import { densityStep, themedGap } from './controlMetrics'
import { LOOP_STYLE } from './motionTokens'
import { Skeleton, delayed as delayedFor } from './Skeleton'

export type SkeletonRowsShape = 'block' | 'media' | 'lines'

export type SkeletonRowsProps = {
  /**
   * 行的形状：
   * - block：等高的整块（卡片、记录项、候选项还没到），高度给 height
   * - media：前导图（头像、图标；头像是圆，用 circle，图标用 square）+ 一长一短两行字（通知、会话、通话分组）；leading="none" 只有两行字
   * - lines：一行标题 + 一行短的说明 + 一行正文（知识库条目）
   */
  shape: SkeletonRowsShape
  /** 几行，默认 3；0 不画 */
  count?: number
  /**
   * block：每块的高度（pt），默认 56；低于 48 用小圆角，和真实列表行一致。
   * media：给了就是固定行高、内容竖直居中、行间不留空（贴着排的列表行，和真实行同高）；不给按内容高，行间 16
   */
  height?: number
  /** block 的圆角，默认按高度：低于 48 是 md，否则 lg；真实卡片圆角不同时按它给 */
  radius?: 'md' | 'lg'
  /** 行间距（pt），默认 block 6、media 与 lines 16；真实列表的间距不同时按它给，数据到了不跳 */
  gap?: number
  /** media 的前导图：圆形头像、方形图标或没有，默认 circle */
  leading?: 'circle' | 'square' | 'none'
  /** media 前导图的边长（pt），默认 32 */
  leadingSize?: number
  /** 挂上后先透明 SKELETON_DELAY，接口很快返回时不闪 */
  delayed?: boolean
  class?: string
  testID?: string
}

const DEFAULT_GAP: Record<SkeletonRowsShape, number> = { block: 6, media: 16, lines: 16 }

/**
 * 一组同形状的加载占位行：整组一起脉动（一屏只跑一个动画）。形状只有三种，别的形状直接用 Skeleton 拼。
 * 行高、圆角按真实内容取，数据到了换成内容时不跳
 */
export function SkeletonRows(props: SkeletonRowsProps) {
  const shown = props.delayed ? delayedFor(() => true) : () => true
  const rows = () => Array.from({ length: Math.max(0, props.count ?? 3) }, (_, i) => i)
  const fixedRow = () => props.shape === 'media' && props.height !== undefined
  const gap = () => props.gap ?? (fixedRow() ? 0 : themedGap(DEFAULT_GAP[props.shape]))
  const blockHeight = () => props.height ?? 56 + 4 * densityStep()
  /** 行的 testID 是 `<testID>-row-<序号>`，media 的前导图再加 `-leading`，灰条加 `-line-<序号>` */
  const rowID = (i: number, part?: string) => (props.testID ? `${props.testID}-row-${i}${part ? `-${part}` : ''}` : undefined)
  const leading = () => props.leading ?? 'circle'
  const size = () => props.leadingSize ?? 32
  return (
    <View
      testID={props.testID}
      class={props.class}
      classList={{ 'motion-safe:animate-pulse': shown(), 'opacity-0': !shown() }}
      style={{ gap: gap(), ...LOOP_STYLE }}
    >
      <Each of={rows()} key={(i) => i}>
        {(i) => (
          <>
            <If when={props.shape === 'block'}>
              <Skeleton testID={rowID(i())} pulse={false} class={props.radius ? (props.radius === 'md' ? 'rounded-md' : 'rounded-lg') : (blockHeight() < 48 ? 'rounded-(--r-detail-md)' : 'rounded-(--r-detail-lg)')} style={{ height: blockHeight() }} />
            </If>
            <If when={props.shape === 'media'}>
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
            <If when={props.shape === 'lines'}>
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
