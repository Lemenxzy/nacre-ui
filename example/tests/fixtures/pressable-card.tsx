import { Text, View, host, mount, signal } from 'nsh'
import { Card, Icon, IconButton, Popover, StatCard, StatCardGroup, Switch, TEXT_SIZE } from 'nacre-ui'

/** 整张可按的卡片：按下、双击、右键、角上的操作、选中、气泡触发、虚线新建卡 */
mount(() => {
  const log = signal<string[]>([])
  const add = (what: string) => log.set([...log(), what])
  const picked = signal(false)
  const open = signal(false)
  const on = signal(false)
  const off = signal(host.params.disabled === true)
  const alarm = signal(false)
  if (host.params.stats === true) return (
    <View class="flex-1 bg-background p-6 gap-4">
      <View class="flex-row gap-3">
        <StatCard testID="waiting" title="排队人数" value="12" attention="超过上限 10 个" onPress={() => {}} />
        <StatCard testID="picked" title="未回复" value="3" attention="最久等了 8 分钟" selected onPress={() => {}} />
        <StatCard testID="calm" title="满意度" value="96.2%" onPress={() => {}} />
      </View>
      <View class="flex-row gap-3">
        <StatCard variant="tray" testID="tray" title="排队人数" value="12" attention="超过上限 10 个" extra={[{ label: '最长等待', value: '2 分' }]} />
        <StatCard variant="tray" title="满意度" value="96.2%" extra={[{ label: '评价数', value: '128' }]} />
      </View>
      <StatCardGroup joined>
        <StatCard variant="tray" testID="joined" title="排队人数" value="12" attention="超过上限 10 个" extra={[{ label: '最长等待', value: '2 分' }]} />
        <StatCard variant="tray" title="满意度" value="96.2%" extra={[{ label: '评价数', value: '128' }]} />
      </StatCardGroup>
    </View>
  )
  const name = (text: string) => <Text class={`truncate ${TEXT_SIZE.body} font-medium text-foreground`}>{text}</Text>
  const note = (text: string) => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{text}</Text>
  return (
    <View class="flex-1 bg-background p-6 gap-4">
      <Text testID="log" class={`${TEXT_SIZE.small} text-foreground`}>{log().join(' ') || '-'}</Text>
      <View class="flex-row gap-3">
        <Card testID="space" variant="tile" size="sm" class="w-56" height={104} contentClass="justify-between" accessibilityLabel="售后知识库，12 篇文章" disabled={off()}
          onPress={() => add('open')} onContextMenu={() => add('menu')} onFocusIn={() => add('in')} onFocusOut={() => add('out')}
          header={name('售后知识库，名称特别特别长的时候在更多前面截断')}
          actions={<IconButton testID="space-more" icon="more" size="sm" label="更多" onPress={() => add('more')} />}>
          {note('12 篇文章')}
        </Card>
        <Card testID="ability" variant="tile" size="sm" class="w-56" height={104} contentClass="justify-between" accessibilityLabel="自动小结，已开启" onPress={() => add('ability')} header={name('自动小结')}
          actions={<Switch testID="ability-on" accessibilityLabel="自动小结" checked={on()} onChange={(value) => { on.set(value); add('switch') }} />}>
          {note('通话结束后生成')}
        </Card>
        <Card testID="metric" variant="tile" size="sm" class="w-56" height={104} selected={picked()} accessibilityLabel="接通率" onPress={() => picked.set(!picked())}>{name('接通率')}{note('接通数除以呼入数')}</Card>
      </View>
      <View class="flex-row gap-3">
        <Card testID="time" size="sm" class="w-56" accessibilityLabel="工作日排班" onDoublePress={() => add('edit')} onFocus={() => add('focus')}>{name('工作日排班')}{note('双击编辑')}</Card>
        <Popover testID="agent-pop" accessibilityLabel="全部数据" open={open()} onOpenChange={(value) => open.set(value)}
          trigger={({ open: shown, ref, press }) => (
            <Card testID="agent" variant="tile" size="sm" class="w-56" onPress={press} expanded={shown()} viewRef={ref} accessibilityLabel="小林，接待中" actions={<IconButton testID="agent-actions" icon="more" size="xs" label="更多" onPress={() => add('agent-more')} />}>{name('小林')}{note('接待中')}</Card>
          )}>
          <Text testID="agent-more" class={`${TEXT_SIZE.body} text-popover-foreground`}>全部数据</Text>
        </Popover>
        <Card testID="session" variant="tile" size="sm" class="w-56" borderTone="destructive" accessibilityLabel="会话 1024，严重" onPress={() => add('session')}>{name('会话 1024')}{note('严重：承诺收益')}</Card>
      </View>
      <View class="flex-row gap-3">
        <Card testID="create" variant="dashed" class="w-56" height={104} contentClass="flex-row" gap={6} accessibilityLabel="新建知识库" onPress={() => add('create')}><Icon name="plus" size={16} color="muted-foreground" />{note('新建知识库')}</Card>
        <Card testID="plain" variant="tile" size="sm" class="w-56">{name('静态卡片')}{note('不能按')}</Card>
        <Card testID="alert" variant="tile" size="sm" class="w-56" borderTone="warning">{name('静态卡片')}{note('提醒：快到期')}</Card>
      </View>
      <View class="flex-row gap-3">
        <Card testID="soft" variant="muted" size="sm" class="w-56" borderTone={alarm() ? 'warning' : undefined} accessibilityLabel="浅底卡片" onPress={() => { alarm.set(!alarm()); add('soft') }}>{name('浅底卡片')}<Text testID="soft-text" class={`${TEXT_SIZE.small} text-muted-foreground`}>按一下变成提醒</Text></Card>
        <Card testID="flush" variant="tile" flush actionsInset={16} class="w-56" accessibilityLabel="通栏卡片" onPress={() => add('flush')} actions={<Switch testID="flush-on" accessibilityLabel="通栏卡片" checked={on()} onChange={(value) => on.set(value)} />}>
          <View class="p-4 gap-2"><Text testID="flush-title" class={`${TEXT_SIZE.body} font-medium text-foreground`}>通栏卡片</Text>{note('内容自己排内边距')}</View>
        </Card>
        <Card testID="menu-only" size="sm" class="w-56" accessibilityLabel="只有右键" onContextMenu={() => add('menu-only')}>{name('只有右键')}{note('没有整张按下')}</Card>
      </View>
    </View>
  )
})
