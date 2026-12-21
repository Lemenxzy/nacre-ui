import { Text, View } from 'nsh'
import { SeparatedText, FLOAT_CLASS, FLOAT_INSET, OVERLAY_CLASS, TILE_CLASS, floatStyle, overlayStyle, tileShadow } from 'nacre-ui'
import { Section } from './Section'

function Label(props: { text: string }) {
  return <Text class="text-caption text-muted-foreground">{props.text}</Text>
}

/** 四档层级并排（ADR 0009）：plane 底上依次放 tile、float、overlay；浮层底下垫一条有字的带子，看玻璃透出来的样子 */
export function SurfaceSection() {
  return (
    <Section title="表面层级 plane → tile → float → overlay" testID="gallery-surface">
      <View class="flex-row flex-wrap gap-[21px] p-[21px] rounded-xl bg-plane">
        <View class="flex-1 gap-2">
          <Label text="tile：看板小卡" />
          <View testID="surface-tile" class={`h-[120px] p-[13px] ${TILE_CLASS}`} style={{ boxShadow: tileShadow() }}>
            <Text class="text-body text-foreground">小卡</Text>
          </View>
        </View>
        <View class="flex-1 gap-2">
          <Label text="tile：悬停浮起" />
          <View class={`h-[120px] p-[13px] -translate-y-px ${TILE_CLASS}`} style={{ boxShadow: tileShadow(true) }}>
            <Text class="text-body text-foreground">可点的小卡</Text>
          </View>
        </View>
        <View class="flex-1 gap-2">
          <Label text="float：菜单（玻璃：底下的字模糊透出）" />
          {/* 底下铺满三行字、菜单只盖中段：左右是清楚的原文，菜单下是同一行字被模糊，一眼看出是玻璃（原来垫的一条色块几乎被整块盖住，只露两边，像东西被挡了） */}
          <View class="relative h-[120px] overflow-hidden rounded-md">
            <View class="absolute inset-0 justify-center gap-3 px-1">
              {[['陈智源', '港股开户', '今天 14:02'], ['林嘉怡', '资金与出入金', '昨天'], ['Michael Wong', '二线支持', '夜班']].map((line) => (
                <SeparatedText class="text-body text-foreground truncate" parts={[...line, ...line]} />
              ))}
            </View>
            <View testID="surface-float" class={`absolute left-8 right-8 top-3 ${FLOAT_CLASS} ${FLOAT_INSET}`} style={floatStyle()}>
              <View class="h-8 px-2 rounded-md justify-center bg-accent">
                <Text class="text-body text-popover-foreground">导出 Excel</Text>
              </View>
              <View class="h-8 px-2 rounded-md justify-center">
                <Text class="text-body text-popover-foreground">导出 CSV</Text>
              </View>
            </View>
          </View>
        </View>
        <View class="flex-1 gap-2">
          <Label text="overlay：对话框" />
          <View testID="surface-overlay" class={`h-[120px] p-4 gap-2 ${OVERLAY_CLASS}`} style={overlayStyle()}>
            <Text class="text-title font-semibold text-popover-foreground">结束会话？</Text>
            <Text class="text-small text-muted-foreground">不透明，最远一档投影</Text>
          </View>
        </View>
      </View>
    </Section>
  )
}
