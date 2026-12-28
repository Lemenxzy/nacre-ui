import { colorScheme, context, token } from 'nsh'
import type { Tokens, ViewStyle } from 'nsh'
import { TOUCH } from './textSize'

/**
 * 当前内容是否铺在卡片色（`bg-card`）的面上：Card（outline、tile）和触控的卡片色面板提供 true。
 * 手机多行输入框默认是一块卡片（无边、`bg-card`，放在 plane 上和分组同色），放到卡片上就看不见了，
 * 读到 true 时退成和单行框一样的浅灰实底。容器自己画卡片底、又不用 Card 的（画廊示例的白卡）可以自己提供。
 */
export const CardSurface = context(false)

/** 当前内容铺在哪个颜色 token 的面上。`chrome` 是窗口的壳（图标栏、顶栏），`plane`、`grouped` 是看板和手机页面的底 */
export type SurfaceTone = 'background' | 'plane' | 'grouped' | 'chrome' | 'card' | 'popover' | 'secondary' | 'muted' | 'fill-subtle' | 'primary'
/**
 * 当前内容铺在哪种颜色的面上：Card、图标栏、对话框、抽屉、手机弹层和各种浮层各自提供，默认窗口底（手机是页面底 plane）。
 * 应用自己画了一块底（顶栏、换了底色的页面）时也用它报给里面的组件。
 * 要垫一块与下面同色的实底时读它：ListRow 悬停才显现的行尾操作、列表吸顶的组头、状态点的外圈、图表上空心点的里面（组件标准 5.6）
 */
export const SurfaceToneContext = context<SurfaceTone>(TOUCH ? 'plane' : 'background')

/**
 * 画出和这块面一模一样的实色，由下往上依次铺哪几个 token。`fill-subtle` 是半透明的，先垫窗口底；
 * 窗口的壳在应用里是系统材质叠一层半透明色，实际画出来的实色记在 `cutout`
 */
export const surfaceLayers = (surface: SurfaceTone): readonly (keyof Tokens)[] =>
  surface === 'fill-subtle' ? ['background', 'fill-subtle'] : [surface === 'chrome' ? 'cutout' : surface]

const SURFACE_OF_CLASS: Record<string, SurfaceTone> = { 'bg-background': 'background', 'bg-plane': 'plane', 'bg-grouped': 'grouped', 'bg-popover': 'popover' }
/** 弹层、分层面板的 `surfaceClass` 是哪块面；不在表里的按卡片算 */
export const surfaceOfClass = (surfaceClass: string): SurfaceTone => SURFACE_OF_CLASS[surfaceClass] ?? 'card'

/** 同上，写成视图的样式：垫在头像、图标、滚动内容上面，看着就是底 */
export function surfaceFill(surface: SurfaceTone): Record<string, string> {
  colorScheme()
  const [base, ...over] = surfaceLayers(surface).map((name) => token(name) as string)
  return { backgroundColor: base!, ...(over.length > 0 ? { backgroundImage: over.map((color) => `linear-gradient(${color}, ${color})`).join(', ') } : {}) }
}

/**
 * 窗口的壳底色会变时由应用给，比如图标栏在两种底色之间渐变：垫在壳上的那一小块实底（状态点、角标外面隔的一圈）
 * 改画这份样式，跟着底一起过渡。不给就按 `cutout` 画
 */
export const ChromeFillContext = context<(() => ViewStyle) | undefined>(undefined)

/** 叠在面上的一层状态底（悬停、按下、选中），写成和它一样的类。`surface` 是它叠在哪块面上 */
export type StateLayer = { surface: SurfaceTone; class: string; classList: () => Record<string, boolean> }
/**
 * 所在的行自己会变底时，把那一层报给里面：垫着行底色的小块实底（状态点外面隔的一圈、空心点里面）照着再叠一层，
 * 和行一起变、一起过渡（组件标准 5.6）。类里的组要带名字（`group-hover/row:`），中间夹着别的 `group` 也认得对
 */
export const StateLayerContext = context<StateLayer | undefined>(undefined)

/** 在组件函数里调一次；返回的函数给出一块实底的样式，不传 surface 就是组件所在的那块面 */
export function useSurfaceFill(): (surface?: SurfaceTone) => ViewStyle {
  const here = SurfaceToneContext()
  const chrome = ChromeFillContext()
  return (surface = here) => (surface === 'chrome' && chrome ? chrome() : surfaceFill(surface))
}
