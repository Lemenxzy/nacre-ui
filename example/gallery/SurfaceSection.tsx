import { Text, View } from 'nsh'
import { SeparatedText, FLOAT_CLASS, FLOAT_INSET, OVERLAY_CLASS, TEXT_SIZE, TILE_CLASS, floatStyle, overlayStyle, tileShadow } from 'nacre-ui'
import { Section } from './Section'
import { tx } from '../../docs/i18n'

function Label(props: { text: string }) {
  return <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{props.text}</Text>
}

/** 四档层级并排（ADR 0009）：plane 底上依次放 tile、float、overlay；浮层底下垫三行字，看它盖住（手机上是透出）底下的样子。窄的时候往下折行 */
export function SurfaceSection() {
  return (
    <Section title={tx('从低到高：plane、tile、float、overlay', 'From low to high: plane, tile, float, overlay', '低い順に plane、tile、float、overlay', '從低到高：plane、tile、float、overlay')} testID="gallery-surface">
      <View class="flex-row flex-wrap gap-[21px] p-[21px] rounded-xl bg-plane">
        <View class="grow basis-[220px] min-w-0 gap-2">
          <Label text={tx('tile：看板小卡', 'tile: dashboard tile', 'tile：ダッシュボードのタイル', 'tile：看板小卡')} />
          <View testID="surface-tile" class={`h-[120px] p-[13px] ${TILE_CLASS}`} style={{ boxShadow: tileShadow() }}>
            <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('排队 12', '12 waiting', '待ち 12', '排隊 12')}</Text>
          </View>
        </View>
        <View class="grow basis-[220px] min-w-0 gap-2">
          <Label text={tx('tile：停上去浮起', 'tile: lifts on hover', 'tile：ホバーで浮く', 'tile：停上去浮起')} />
          <View class={`h-[120px] p-[13px] -translate-y-px ${TILE_CLASS}`} style={{ boxShadow: tileShadow(true) }}>
            <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('可以点的小卡', 'A tile you can press', '押せるタイル', '可以點的小卡')}</Text>
          </View>
        </View>
        <View class="grow basis-[220px] min-w-0 gap-2">
          <Label text={tx('float：菜单', 'float: menu', 'float：メニュー', 'float：選單')} />
          {/* 底下铺满三行字、菜单只盖中段：左右是清楚的原文，一眼看出菜单浮在上面。手机上菜单是玻璃，底下的字模糊地透出来 */}
          <View class="relative h-[120px] overflow-hidden rounded-md">
            <View class="absolute inset-0 justify-center gap-3 px-1">
              {[
                [tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陳智源'), tx('港股开户', 'Account opening', '口座開設', '港股開戶'), tx('今天 14:02', 'Today 14:02', '今日 14:02', '今天 14:02')],
                [tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡'), tx('资金与出入金', 'Deposits and withdrawals', '入出金', '資金與出入金'), tx('昨天', 'Yesterday', '昨日', '昨天')],
                ['Michael Wong', tx('二线支持', 'Tier 2 support', '二次サポート', '二線支援'), tx('夜班', 'Night shift', '夜勤', '夜班')],
              ].map((line) => (
                <SeparatedText class={`${TEXT_SIZE.body} text-foreground truncate`} parts={[...line, ...line]} />
              ))}
            </View>
            <View testID="surface-float" class={`absolute left-8 right-8 top-3 ${FLOAT_CLASS} ${FLOAT_INSET}`} style={floatStyle()}>
              <View class="h-8 px-2 rounded-md justify-center bg-accent">
                <Text class={`${TEXT_SIZE.body} text-popover-foreground`}>{tx('导出 Excel', 'Export Excel', 'Excel を書き出す', '匯出 Excel')}</Text>
              </View>
              <View class="h-8 px-2 rounded-md justify-center">
                <Text class={`${TEXT_SIZE.body} text-popover-foreground`}>{tx('导出 CSV', 'Export CSV', 'CSV を書き出す', '匯出 CSV')}</Text>
              </View>
            </View>
          </View>
        </View>
        <View class="grow basis-[220px] min-w-0 gap-2">
          <Label text={tx('overlay：对话框', 'overlay: dialog', 'overlay：ダイアログ', 'overlay：對話框')} />
          <View testID="surface-overlay" class={`h-[120px] p-4 gap-2 ${OVERLAY_CLASS}`} style={overlayStyle()}>
            <Text class={`${TEXT_SIZE.title} font-semibold text-popover-foreground`}>{tx('结束会话？', 'End chat?', '会話を終了しますか？', '結束會話？')}</Text>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('不透明，投影最远', 'Opaque, with the longest shadow', '不透明で、影が最も長い', '不透明，投影最遠')}</Text>
          </View>
        </View>
      </View>
    </Section>
  )
}
