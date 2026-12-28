import { Text, View } from 'nsh'
import { raisedShadow } from './surface'
import { TEXT_SIZE } from './textSize'

/**
 * 快捷键键帽（ADR 0045，对齐网页版）：高 16、最小宽 16、圆角 4，1pt 发丝环、不铺底，12pt 常规字重、muted-foreground。
 * - `bare`：去掉环（放在已有边界的宿主里，如搜索框右端）
 * - `surface="inverse"`：压在实底按钮上，前景色 15% 的底、字跟按钮前景
 * - `surface="raised"`：浮起的键帽，高 24、圆角 8、卡片底 + 发丝环与近影（如搜索框右端的 ⌘K），
 *   放在半透明填充的宿主里（CommandTrigger），和宿主的底分开
 */
export function Kbd(props: { children: string; testID?: string; bare?: boolean; surface?: 'default' | 'inverse' | 'raised' }) {
  const inverse = () => props.surface === 'inverse'
  const raised = () => props.surface === 'raised'
  return (
    <View
      testID={props.testID}
      class="items-center justify-center"
      classList={{
        'h-4 min-w-4 px-1 rounded-xs': !raised(),
        'h-6 min-w-6 px-1.5 rounded-md bg-card': raised(),
        'ring-1 ring-inset ring-border': !props.bare && !inverse() && !raised(),
        'bg-primary-foreground/15': inverse(),
      }}
      style={raised() ? { boxShadow: raisedShadow() } : undefined}
    >
      <Text class={raised() ? TEXT_SIZE.caption : TEXT_SIZE.small} classList={{ 'text-muted-foreground': !inverse(), 'text-primary-foreground': inverse(), 'font-medium': raised() }}>
        {props.children}
      </Text>
    </View>
  )
}
