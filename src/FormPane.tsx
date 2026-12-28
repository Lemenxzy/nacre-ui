import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { useDrawerLock } from './Drawer'
import { TRANSITION } from './motion'
import { ScrollArea } from './ScrollArea'
import { present, slot } from './slot'
import { TEXT_SIZE } from './textSize'

export type FormPaneVariant = 'drawer' | 'page'

export type FormPaneProps = {
  /**
   * drawer：抽屉里的表单，字段靠左、间距紧；page：整页表单，字段与按钮行收成同一列居中
   * @default 'page'
   */
  variant?: FormPaneVariant
  /** 固定在正文上面，不跟着滚：抽屉放 DrawerHeader，整页放页头 */
  header?: JSX.Element
  /** 固定在底部的操作行，放 FormActions（size="md"）；只读时放一个关闭按钮，或不给就没有这一行 */
  footer?: JSX.Element
  /** 操作行上面的一句话：保存前要知道的后果（「保存后立即对所有会话生效」） */
  note?: string
  /** 正在保存：放在 Drawer 里时，这期间 Esc、点外面、头部的返回和关闭都不生效 */
  busy?: boolean
  /** 前缀：生成 `-scroll`、`-bar`、`-note` */
  testID?: string
  /** 表单的字段 */
  children?: JSX.Element
}

/**
 * 表单的版面：正文滚动，操作行固定在底部；下面还有内容没露出来时，操作行上缘出一条分隔线。
 * 抽屉表单与整页表单共用；铺满父容器，放进分栏时只占这一栏。提交、校验、离开前的确认由调用方管
 */
export function FormPane(props: FormPaneProps) {
  const page = () => props.variant !== 'drawer'
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined)
  const footer = slot(() => props.footer)
  const viewport = signal(0)
  const content = signal(0)
  const offset = signal(0)
  const more = () => viewport() > 0 && offset() + viewport() < content() - 1
  useDrawerLock(() => props.busy === true)
  return (
    <View testID={props.testID} class="flex-1 min-w-0 min-h-0">
      {props.header}
      <ScrollArea testID={id('scroll')} class="flex-1" onLayout={(e) => viewport.set(e.bounds.size.height)} onScroll={(e) => offset.set(e.offset.y)}>
        <View class="px-(--space-panel)" classList={{ 'pt-6 pb-8': page(), 'py-(--space-panel)': !page() }} onLayout={(e) => content.set(e.bounds.size.height)}>
          <View class="max-w-xl" classList={{ 'w-full self-center gap-8': page(), 'gap-3': !page() }}>{props.children}</View>
        </View>
      </ScrollArea>
      <If when={present(footer())}>
        {/* 边线一直占着 1pt，出现和消失时按钮不跳 */}
        <View testID={id('bar')} class={`shrink-0 border-t px-(--space-panel) py-3 ${TRANSITION.color}`} classList={{ 'border-border': more(), 'border-transparent': !more() }}>
          <View class="gap-2" classList={{ 'w-full max-w-xl self-center': page() }}>
            <If when={props.note}>{(note) => <Text testID={id('note')} class={`${TEXT_SIZE.small} text-muted-foreground`}>{note()}</Text>}</If>
            {footer() as JSX.Element}
          </View>
        </View>
      </If>
    </View>
  )
}
