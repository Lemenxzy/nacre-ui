import { Canvas, Image, Text, View, signal, token } from 'nsh'
import { Avatar as BaseAvatar, Button as BaseButton } from 'nsh/base'
import type { ImageAsset, JSX } from 'nsh'
import type { ColorToken } from './Icon'
import { FOCUS_OUTLINE, POINTER } from './motion'
import { textTooltip } from './HelpTip'
import { PRESS_TRANSITION_STYLE, TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { present, slot } from './slot'
import { avatarBadgeInset, avatarRadius } from './avatarShape'
import { avatarToneAt, toneIndex } from './avatarTone'
import { usePressBlock } from './pressArea'

export type AvatarProps = {
  /** 没有图片时的首字取自它：中日韩名取第一个字，拉丁字母名取前两个字母（多词取前两个词的首字母，大写），size ≤ 20 只取一个 */
  name: string
  /** 图片地址。不给、没加载出来时露首字或人像剪影 */
  src?: string
  /**
   * 默认头像图：没给 `src`、没加载出来时露它，代替首字和人形。图自己带底色，按头像形状裁，不描边
   */
  placeholder?: ImageAsset
  /** 边长；桌面默认 28，手机 40 */
  size?: number
  /**
   * 默认 circle 正圆，用于列表和身份栏。展开查看大图可用 rounded 圆角方形，圆角随边长分档，最大 14 点。
   * 两种形状的角标都对位：圆上落在圆周 45° 处，圆角方形贴外框角
   */
  shape?: 'circle' | 'rounded'
  /** 当前坐席自己的头像：主色底（「我的」，ADR 0016 允许的品牌位置），和其他坐席的中性灰区分开 */
  self?: boolean
  /** 右下角的角标（在线点、渠道）：圆头像上中心落在圆周右下 45° 处，圆角方形贴右下角 */
  badge?: JSX.Element
  /** 右上角的角标，可与右下角 badge 同时显示（在线状态和来源渠道）：圆头像上中心落在圆周右上 45° 处，圆角方形贴右上角 */
  topBadge?: JSX.Element
  /**
   * 按人取色的种子：人的稳定 id（客户 member_id，坐席 `agent:<agent_id>`），经 toneIndex 取 letter-bg-N / letter-fg-N，
   * 同一个人各处同色，和消息里的人名色（authorColor）同一个号。不给或空串时是中性 avatar 色（self 是主色底）
   */
  colorSeed?: string
  /** 直接指定第几号色（覆盖 colorSeed 取到的号）：会话内两人撞色时顺延用，顺延由调用方算 */
  colorIndex?: number
  /** 直接给底色与前景色（优先于 colorSeed / colorIndex），一般不用 */
  colors?: readonly [ColorToken, ColorToken]
  /**
   * 旧名，改用 `colors`：别的组件里 tone 都是语义色。
   * @deprecated 用 `colors`
   */
  tone?: readonly [ColorToken, ColorToken]
  /**
   * 没有图片时总是露出实心人像剪影（还不知道是谁的占位，如未识别的来电）。不给时露首字，名字里一个字母数字都没有（空名、纯符号）
   * 才自动退成剪影，不露「?」。剪影是头 + 肩、贴底裁在头像的形状里（macOS 通讯录的占位头像），用前景色画
   */
  person?: boolean
  /**
   * 给了就是可点头像：整个头像是按钮，悬停、按下在脸上盖一层，照片盖中间灰，首字盖 hover-tint / selected-tint，
   * 自己的主色底换深一档；触屏只有按下，都不缩放（ADR 0020）。键盘可聚焦、画焦点环，Enter / 空格触发
   */
  onPress?: () => void
  /** 可点头像的读屏名，也是桌面端的悬停提示（「查看客户详情：黄诗涵」）。不给时读 name，不出提示。 */
  accessibilityLabel?: string
  /**
   * 旧名，改用 `accessibilityLabel`；两个都给时以 accessibilityLabel 为准。
   * @deprecated 用 `accessibilityLabel`
   */
  label?: string
  /** 由外部控制悬停的样子：头像和旁边的名字打开同一处、共用一个悬停态时给，名字被悬停时头像一起变。给了就不再跟头像自身的悬停 */
  hovered?: boolean
  /**
   * 旧写法，现在没有效果：悬停只在脸上盖一层，不再在头像外画环（和键盘焦点环分不开）。
   * @deprecated 去掉即可
   */
  ring?: boolean
  /**
   * 旧名，改用 `hovered`。
   * @deprecated 用 `hovered`
   */
  ringed?: boolean
  /** 可点头像打开的是可收起的面板时给：读屏读展开 / 收起 */
  expanded?: boolean
  /** 可点头像的打开态：它打开的浮层、面板开着时，脸上一直盖着一层 */
  pressed?: boolean
  /** 可点头像现在点不了：整个头像压到 40%，不响应按下、不进 Tab 顺序，读屏读 disabled。原因写在旁边 */
  disabled?: boolean
  /** 根节点的布局类（外边距、self），不改颜色和尺寸 */
  class?: string
  /** 测试用的标识 */
  testID?: string
  /** 图片加载失败时调用，参数是失败的地址：调用方可据此换一张备用图（如配置的头像失效时换回默认头像） */
  onImageError?: (src: string) => void
  /** 兜底图（人形或首字）自己的 testID；人形时里面的剪影另有 `<fallbackTestID>-person`，测试据此区分首字与人形 */
  fallbackTestID?: string
}

/**
 * 占位人像：头 + 肩的实心剪影，肩膀贴着底边被裁掉（macOS 通讯录、信息的占位头像），比细线人形图标在 20–48 的头像上饱满、不发虚。
 * 前景色按 55% 画在色底上，读成同色系深一档；颜色取 token，换主题、浅深色跟着变
 */
function PersonGlyph(props: { size: number; radius: number; color: ColorToken }) {
  return (
    <Canvas
      accessible={false}
      style={{ width: props.size, height: props.size }}
      draw={(cx) => {
        const s = props.size
        cx.beginPath()
        cx.roundRect(0, 0, s, s, props.radius)
        cx.clip()
        cx.globalAlpha = 0.55
        cx.fillStyle = token(props.color)
        cx.beginPath()
        cx.arc(s / 2, s * 0.4, s * 0.19, 0, Math.PI * 2)
        cx.fill()
        cx.beginPath()
        cx.ellipse(s / 2, s * 1.0, s * 0.36, s * 0.32, 0, 0, Math.PI * 2)
        cx.fill()
      }}
    />
  )
}

/** 按一个字取的文字：汉字（含扩展区，如「𠮷」）、假名、谚文、全角字符 */
const WIDE_CHAR = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Bopomofo}\u2e80-\u2fff\u3000-\u303f\uff00-\uffef]/u
const ONE_LETTER_MAX_SIZE = 20
const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u

/**
 * 没图时露出的首字：中日韩名（汉字含扩展区，如「𠮷田」→「𠮷」）取第一个字；拉丁字母名多词取前两个词的首字母，单词取前两个字母，大写（Tencent → TE，Berkshire Hathaway → BH）；
 * 头像边长 ≤ 20 放不下两个字母，只取第一个；标点、符号不算（「(HK) Tencent」→ HT），一个字母数字都没有是 ?（Avatar 这时露人形剪影，不显示「?」）
 */
export function avatarInitials(name: string, size = 28): string {
  const words = name.split(/\s+/).map((word) => Array.from(word).filter((char) => LETTER_OR_DIGIT.test(char))).filter((word) => word.length > 0)
  const first = words[0]?.[0]
  if (!first) return '?'
  if (WIDE_CHAR.test(first) || size <= ONE_LETTER_MAX_SIZE) return first.toUpperCase()
  const letters = words.length > 1 ? first + words[1]![0]! : words[0]!.slice(0, 2).join('')
  return letters.toUpperCase()
}

type FaceReaction = { rest: string; hover: string; open: string; groupHover: string; groupPress: string }
/** 首字、人形：和行、按钮一样的淡底 */
const TINT_FACE: FaceReaction = { rest: '', hover: 'bg-hover-tint', open: 'bg-selected-tint', groupHover: 'group-hover:bg-hover-tint', groupPress: 'group-active:bg-selected-tint' }
/** 照片：黑的白的都有，淡底在上面看不见，盖中间灰，两档和 MediaButton 一样（组件标准 3B）；打开着会一直盖着，停在浅的那档 */
const PHOTO_FACE: FaceReaction = { rest: '', hover: 'bg-muted-foreground/35', open: 'bg-muted-foreground/35', groupHover: 'group-hover:bg-muted-foreground/35', groupPress: 'group-active:bg-muted-foreground/60' }
/** 自己的首字：主色实底，和主按钮一样换底色 */
const SELF_FACE: FaceReaction = TOUCH
  ? { rest: 'bg-primary-solid', hover: '', open: 'bg-primary-solid-pressed', groupHover: '', groupPress: 'group-active:bg-primary-solid-pressed' }
  : { rest: 'bg-primary', hover: 'bg-primary-hover', open: 'bg-primary-pressed', groupHover: 'group-hover:bg-primary-hover', groupPress: 'group-active:bg-primary-pressed' }

export function Avatar(props: AvatarProps) {
  // 默认尺寸按端：桌面 28（reui 列表密度），手机 40（Ionic iOS 列表头像、antd-mobile List 的 40–44）
  const size = () => props.size ?? (TOUCH ? 40 : 28)
  /** 手机两字母首字的字号：本档（≤ 24 → 12、≤ 32 → 14、≤ 40 → 16）放不下时按 0.4 倍头像宽收；单字不收 */
  const touchInitialsSize = () => {
    if (!TOUCH || avatarInitials(props.name, size()).length < 2) return undefined
    const scale = size() <= 24 ? 12 : size() <= 32 ? 14 : size() <= 40 ? 16 : 20
    const fit = Math.floor(size() * 0.4)
    return fit < scale ? fit : undefined
  }
  // 桌面头像大图里，首字和人形一样随边长放大，给两个宽字母留出空间。
  const large = () => !TOUCH && size() >= 64
  const initialsSize = () => large() ? Math.round(size() / 3) : touchInitialsSize()
  const shape = () => props.shape ?? 'circle'
  const radius = () => avatarRadius(size(), shape()).class
  // 圆头像的角标锚在圆周 45° 处（离外框边 inset），角标自身居中在锚点上：不管角标多大都压在圆边上
  const inset = () => avatarBadgeInset(size())
  // 按人取色：colors 直接给的优先，再 colorIndex（顺延后的号）、colorSeed 取的号；都没有是中性色，自己的头像是主色底（「我的」，ADR 0016）
  const tone = (): readonly [ColorToken, ColorToken] | undefined =>
    props.colors ?? props.tone ?? (props.colorIndex !== undefined ? avatarToneAt(props.colorIndex) : props.colorSeed ? avatarToneAt(toneIndex(props.colorSeed)) : undefined)
  const fg = (): ColorToken => tone()?.[1] ?? (props.self === true ? (TOUCH ? 'primary-solid-foreground' : 'primary-foreground') : 'avatar-foreground')
  const pressable = () => props.onPress !== undefined
  const block = usePressBlock(() => pressable() && props.disabled === true)
  /** 外部给的悬停态；undefined 时跟头像自己的 */
  const shared = () => props.hovered ?? props.ringed
  // 露出来的是照片，还是首字、人形（没给图、还没到、没打开）
  const photo = signal(false)
  const solid = () => props.self === true && !tone()
  /** 三种脸各自的悬停、按下、打开着；打开着不再挂悬停（NSH 的悬停是替换底色，挂着反而变浅） */
  const reaction = (look: FaceReaction): string => {
    if (!pressable() || props.disabled) return look.rest
    if (props.pressed) return look.open
    const hover = TOUCH ? '' : shared() === undefined ? look.groupHover : shared() ? look.hover : ''
    return `${look.rest} ${hover} ${look.groupPress}`
  }
  const name = () => props.accessibilityLabel ?? props.label
  // 角标只建一份；可点与否、形状换了外壳时重建一份，不把同一棵子树挪到新外壳里
  const badge = slot(() => (pressable(), shape(), props.badge))
  const topBadge = slot(() => (pressable(), shape(), props.topBadge))
  // 图片与兜底用 NSH 官方的 Avatar（nsh/base）：加载、失败退回兜底由原生按图片自己的加载 / 出错事件处理，换了地址自己重载；
  // 兜底（首字或人形）、底色、尺寸是我们的。不可点的头像读屏跳过（旁边多半就有名字）；可点的整个头像是一颗 Button
  const picture = () => (
    <>
      <BaseAvatar
        testID={props.testID ? `${props.testID}-img` : undefined}
        src={props.src ?? ''}
        name={props.name}
        accessibilityLabel=""
        // 有图片时兜底等 300ms 再出：重新挂上的头像（点开账号菜单时菜单里那一份）图片多半已在缓存里，马上就到，
        // 不先闪一下首字再换成照片（2026-12-02 用户：头像点击会闪烁一下）；没有图片时立即显示首字
        fallbackDelay={props.src ? 300 : 0}
        onStatusChange={(event) => {
          photo.set(event.status === 'loaded')
          if (event.status === 'error' && props.src) props.onImageError?.(props.src)
        }}
        class="w-full h-full"
        imageClass={radius()}
        fallbackClass={`items-center justify-center ${radius()} ${tone() ? '' : solid() ? `${TRANSITION.color} ${reaction(SELF_FACE)}` : 'bg-avatar'}`}
        fallbackStyle={tone() ? { backgroundColor: token(tone()![0]) as string } : undefined}
        fallback={
          <If when={!props.placeholder} else={<View testID={props.fallbackTestID}><Image testID={props.fallbackTestID ? `${props.fallbackTestID}-placeholder` : undefined} src={props.placeholder!} accessible={false} class={radius()} style={{ width: size(), height: size() }} /></View>}>
          <If
            when={props.person || avatarInitials(props.name, size()) === '?'}
            else={
              <Text
                testID={props.fallbackTestID}
                class="font-semibold"
                style={{ color: token(fg()) as string, ...(initialsSize() ? { fontSize: initialsSize() } : {}) }}
                // 常规首字随头像分档。大图字号由边长决定，不带常规标题的行高。
                classList={{ [TEXT_SIZE.avatarInitial]: size() <= 24, [TEXT_SIZE.small]: size() > 24 && size() <= 32, [TEXT_SIZE.body]: size() > 32 && size() <= 40, [TEXT_SIZE.title]: size() > 40 && !large() }}
              >
                {avatarInitials(props.name, size())}
              </Text>
            }
          >
            <View testID={props.fallbackTestID}>
              <View testID={props.fallbackTestID ? `${props.fallbackTestID}-person` : undefined}>
                <PersonGlyph size={size()} radius={avatarRadius(size(), shape()).px} color={fg()} />
              </View>
            </View>
          </If>
          </If>
        }
      />
      {/* 1pt 内描边给照片和中性灰底：浅色照片落在白底或选中行底上要有边缘，灰底落在亮着的行上几乎同色。
          按人取的色底自己就看得清，再描一圈读成脏灰边 */}
      <If when={props.src || (!props.placeholder && !tone() && props.self !== true)}>
        <View class={`absolute inset-0 ${radius()} border`} classList={{ 'border-foreground/10': !!props.src, 'border-border': !props.src }} style={{ pointerEvents: 'none' }} />
      </If>
      {/* 可点头像的悬停、按下：脸上盖一层，角标画在它上面不被压暗 */}
      <If when={pressable() && (photo() || !solid())}>
        <View class={`absolute inset-0 ${radius()} ${TRANSITION.color} ${reaction(photo() ? PHOTO_FACE : TINT_FACE)}`} style={{ pointerEvents: 'none' }} />
      </If>
      {/* 圆头像的角标不按外框角放：零尺寸锚点钉在圆周 45° 处，角标居中在它上面（一半在圆里、一半在外，贴着圆边，不悬空、不压脸）。
          形状画在图片与兜底上、不裁头像，角标在边上才完整（官方 Avatar 的做法） */}
      <If when={present(topBadge())}>
        <If when={shape() === 'circle'} else={<View class="absolute right-0 top-0">{topBadge() as JSX.Element}</View>}>
          <View class="absolute items-center justify-center" style={{ right: inset(), top: inset(), width: 0, height: 0 }}>{topBadge() as JSX.Element}</View>
        </If>
      </If>
      <If when={present(badge())}>
        <If
          when={shape() === 'circle'}
          else={
            // 圆角方形上小头像（≤ 24）的角标往外挪 3：12 的状态点带 2 的描边，贴角放会盖住首字
            <View class="absolute" classList={{ 'right-0 bottom-0': size() > 24, '-right-0.75 -bottom-0.75': size() <= 24 }}>{badge() as JSX.Element}</View>
          }
        >
          <View class="absolute items-center justify-center" style={{ right: inset(), bottom: inset(), width: 0, height: 0 }}>{badge() as JSX.Element}</View>
        </If>
      </If>
    </>
  )
  return (
    <If
      when={pressable()}
      else={
        <View testID={props.testID} class={`relative ${props.class ?? ''}`} style={{ width: size(), height: size() }}>
          {picture()}
        </View>
      }
    >
      {/* 可点头像：悬停、按下叠 tint 遮罩，不缩放（ADR 0020）；键盘可聚焦、画焦点环 */}
      <BaseButton
        ref={block}
        testID={props.testID}
        accessibilityLabel={name() ?? props.name}
        tooltip={TOUCH ? undefined : textTooltip(name(), 'top')}
        accessibilityState={{ disabled: props.disabled === true, ...(props.expanded === undefined ? {} : { expanded: props.expanded }) }}
        disabled={props.disabled}
        hitSlop={TOUCH ? Math.max(0, Math.ceil((44 - size()) / 2)) : undefined}
        onPress={() => props.onPress?.()}
        class={`group relative ${radius()} ${TRANSITION.press} disabled:opacity-40 ${FOCUS_OUTLINE} ${props.class ?? ''} ${POINTER}`}
        style={{ width: size(), height: size(), ...PRESS_TRANSITION_STYLE }}
      >
        {picture()}
      </BaseButton>
    </If>
  )
}
