import { Text, View, host, mount, platform, signal } from 'nsh'
import { Button, TouchPageSheet } from 'nacre-ui'
import type { TouchSheetPage } from 'nacre-ui'

// 推入页的返回：名字从哪来、按一下退几页、没有 onPop 时不给能按的返回
const { back, pops = true, dismissible = true } = host.params as { back?: string; pops?: boolean; dismissible?: boolean }
const open = signal(true)
const popped = signal(0)
/** 整层被要求关掉几次 */
const closed = signal(0)
const page = (key: string, title: string): TouchSheetPage => ({ key, title, testID: `page-${key}`, render: () => (
  <View class="flex-1">
    <Text testID={`${key}-body`}>{title}的内容</Text>
    {/* 右滑从这里起手：贴着屏幕左边的一条 */}
    <View testID={`${key}-edge`} class="absolute left-0 top-10 w-2 h-40" />
  </View>
) })
const pages = signal<TouchSheetPage[]>([page('detail', '备注'), page('edit', '编辑备注')])
mount(() => (
  <View class="p-4 gap-3 flex-1 bg-background">
    <Text testID="popped">{String(popped())}</Text>
    <Text testID="closed">{String(closed())}</Text>
    <Text testID="os">{platform.os}</Text>
    <TouchPageSheet
      open={open()}
      onOpenChange={(next) => { closed.update((n) => n + 1); open.set(next) }}
      dismissible={dismissible}
      title="资料"
      left={{ label: '取消', testID: 'cancel', onPress: () => open.set(false) }}
      detents={['large']}
      detent="large"
      pages={pages()}
      onPop={pops ? () => { popped.update((n) => n + 1); pages.update((list) => list.slice(0, -1)) } : undefined}
      back={back === undefined ? undefined : { label: back }}
    >
      <View class="flex-1 p-4">
        <Button testID="root" onPress={() => {}}>根页</Button>
        <View testID="root-edge" class="absolute left-0 top-24 w-2 h-40" />
      </View>
    </TouchPageSheet>
  </View>
))
