import { Text, View } from 'nsh'
import { Tooltip } from 'nsh/base'
import { TOOLTIP_CLASS, TOOLTIP_TEXT_CLASS, estimateTextWidth } from './HelpTip'
import type { TooltipContent, TooltipPlacement } from './HelpTip'
import { popupMotion } from './motion'
import { tipStyle } from './surface'
import { TEXT_SIZE, TOUCH } from './textSize'

/** 提示只过渡透明度与变换（类名的 transition 含阴影与颜色，写不了属性列表，FINDINGS 70） */
const TOOLTIP_TRANSITION_STYLE = { transitionProperty: 'opacity, transform' } as const
/** 文字一行能放的宽（气泡最宽 280 − 左右内边距 16） */
const TIP_LINE = 264
/** 提示文字按当前端的字号估宽：桌面 12、触屏 14（TOOLTIP_TEXT_CLASS 走 TEXT_SIZE.smallLoose） */
const TIP_FONT = TOUCH ? 14 : 12
const estimateWidth = (text: string) => estimateTextWidth(text, TIP_FONT)
/** 提示挂在截断的文字上时（`<Text class="truncate" tooltip=…>`），提示里的字会继承单行截断：写回「行数不限」 */
export const TIP_TEXT_STYLE = { numberOfLines: 0, textOverflow: 'clip' as const }

/**
 * 长文字自己折成多行（用 \n）：NSH 的提示气泡按单行量高，文字不会自动折行，限宽、定宽、numberOfLines 都只是裁掉
 * （评分系列 B 第四轮实测，FINDINGS 64）。按 264 的行宽粗估断行，已有的 \n 保留；用户数据在提示里能看全（component-standard.md §6）
 */
export function wrapTipText(text: string): string {
  return wrapToWidth(text, TIP_LINE)
}

const WIDE = /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/
/** 不放在行首的：空格、句读、后括号 */
const NOT_FIRST = /[\s，。、；：！？）」』】》〉”’…,.;:!?)\]}%]/
/** 不留在行尾的：前括号 */
const NOT_LAST = /[（「『【《〈“‘([{]/

/** 按能断行的地方切开：汉字之间、空格之后。西文的词和数字整个带走，句读跟着前一个字 */
function units(line: string): string[] {
  const out: string[] = []
  let prev = ''
  for (const ch of line) {
    const fits = prev !== '' && !NOT_FIRST.test(ch) && !NOT_LAST.test(prev) && (/\s/.test(prev) || WIDE.test(prev) || WIDE.test(ch))
    if (fits || prev === '') out.push(ch)
    else out[out.length - 1] += ch
    prev = ch
  }
  return out
}

function wrapToWidth(text: string, width: number): string {
  return text
    .split('\n')
    .map((line) => {
      const total = estimateWidth(line)
      if (total <= width) return line
      // 均衡断行（CSS text-balance）：先算要几行，再按平均行宽断，不让最后一行只剩一两个字
      const lines = Math.ceil(total / width)
      const target = Math.min(width, total / lines + 6)
      const out: string[] = []
      let cur = ''
      let w = 0
      const flush = () => {
        out.push(cur.trimEnd())
        cur = ''
        w = 0
      }
      for (const unit of units(line)) {
        const uw = estimateWidth(unit.trimEnd())
        // 到了平均行宽就断（最后一行吃剩下的）；任何一行都不超过气泡行宽，超了照断，免得被裁
        if (cur && ((w + uw > target && out.length < lines - 1) || w + uw > width)) flush()
        // 一个词比整行还长（网址、编号）：只好从中间断
        for (const piece of uw > width ? unit : [unit]) {
          const pw = estimateWidth(piece)
          if (cur && w + estimateWidth(piece.trimEnd()) > width) flush()
          cur += piece
          w += pw
        }
      }
      if (cur) flush()
      return out.join('\n')
    })
    .join('\n')
}

/** 文字提示的气泡，只给库内用、不从包入口导出。`open` 不给就由原生管开合；给了就照它，用在触发器自己收不到指针的地方（滑条的标记），`'now'` 是马上出、不播进场。`text` 变了只换字，气泡不重建也不关；`textTooltip` 收的是值，文字一变就是一个新气泡 */
export function TextHint(props: { text: TooltipContent; placement: TooltipPlacement; shortcut?: string | null; gap: number; open?: boolean | 'now' }) {
  const line = (label: string, key: string) => (
    <View class="flex-row items-center justify-between gap-2">
      <Text class={TOOLTIP_TEXT_CLASS} style={TIP_TEXT_STYLE}>{wrapToWidth(label, Math.max(12, TIP_LINE - 8 - estimateWidth(key)))}</Text>
      <Text class={`shrink-0 ${TEXT_SIZE.smallLoose} text-tooltip-foreground opacity-60 tabular-nums`}>{key}</Text>
    </View>
  )
  // 照 NSH 官方的 Tooltip（elements/tooltip）：开合全交给原生——指针停 500ms 出现，出现过一个之后 300ms 内移到下一个触发器立即出现
  // （一排图标逐个读过去），离开、按下收起，不接 Esc（同 AppKit 的 toolTip，Esc 留给输入框和浮层）；键盘走到时 macOS 上不出，和系统自己的提示一样，Windows、Linux、网页上立即出；提示从不接指针（关着、开着都不挡下面的单元格，FINDINGS 93）。
  // 原来受控 open + JS 定时器自己管延迟与「新的顶掉旧的」、delay 0、开着时可移入，每次悬停都要走一遍 JS（2026-12-02 对照官方改回）
  return (
    <Tooltip open={props.open === undefined ? undefined : props.open !== false} placement={props.placement} offset={(props.placement === 'left' || props.placement === 'right' ? 8 : 4) + props.gap} class={`${TOOLTIP_CLASS} ${popupMotion('hint', props.placement).transition}`}
      style={{ ...tipStyle(), ...TOOLTIP_TRANSITION_STYLE, pointerEvents: 'none' }}
      // 进出场：0.95 + 透明 ↔ 1，进 150ms、退 100ms，标准缓动，原点在挨着触发器的那一边
      startingClass={props.open === 'now' ? undefined : popupMotion('hint', props.placement).starting}
      endingClass={popupMotion('hint').ending}
    >
      <If when={typeof props.text === 'string'} else={<View>{(props.text as Exclude<TooltipContent, string>).map(({ label, shortcut: key }) => line(label, key))}</View>}>
        <If when={props.shortcut} else={<Text class={TOOLTIP_TEXT_CLASS} style={TIP_TEXT_STYLE}>{wrapTipText(props.text as string)}</Text>}>
          {(key) => line(props.text as string, key())}
        </If>
      </If>
    </Tooltip>
  )
}

/** 文字会变的提示：传函数，文字变了只换字 */
export const liveHint = (text: () => string) => <TextHint text={text()} placement="bottom" gap={0} />
