import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, Combobox, ConfirmPopover, FloatingLayer, HoverPreview, IconButton, Popover, Presence, SelectTrigger, TextField, TEXT_SIZE, SeparatedText, EMPTY_VALUE } from 'nacre-ui'
import { tx } from '../i18n'

export function FloatingAnchor() {
  const visible = signal(false)
  let anchor: ViewRef | undefined
  const cancel = () => {
    visible.set(false)
    anchor?.focus()
  }
  const label = tx('查看说明', 'Show details', '説明を表示', '查看說明')
  return (
    <View class="flex-row gap-2">
      <Button testID="demo-float-show" viewRef={(node) => (anchor = node)} expanded={visible()} onPress={() => visible.set(!visible())}>{label}</Button>
      <Presence when={visible() && anchor}>
        {(target, leave) => (
          <FloatingLayer testID="demo-float" position={{ anchor: target(), placement: 'top', offset: 8, margin: 8 }} leave={leave}
            class="p-3" onCancel={cancel} onPressOutside={() => visible.set(false)}>
            <Text class={`${TEXT_SIZE.small} text-popover-foreground`}>{tx('此说明跟随锚点。', 'This note follows its anchor.', 'アンカーに追従します。', '此說明跟隨錨點。')}</Text>
          </FloatingLayer>
        )}
      </Presence>
    </View>
  )
}

export function HoverPreviewUsage() {
  const label = tx('查看预览', 'Preview', 'プレビュー', '查看預覽')
  return (
    <HoverPreview
      accessibilityLabel={label}
      testID="demo-hover-preview"
      trigger={({ open, toggle, ref }) => <Button testID="demo-preview-trigger" viewRef={ref} expanded={open()} onPress={toggle}>{label}</Button>}
    >
      <Text class={`p-3 ${TEXT_SIZE.body} text-popover-foreground`}>{tx('附件预览', 'Attachment preview', '添付ファイルのプレビュー', '附件預覽')}</Text>
    </HoverPreview>
  )
}

export function PopoverUsage() {
  const open = signal(false)
  const reason = signal('')
  return (
    <View class="flex-row items-center gap-3">
      <Popover
        open={open()}
        onOpenChange={(next, why) => {
          open.set(next)
          if (!next) reason.set(why)
        }}
        testID="demo-popover"
        accessibilityLabel={tx('客户等级说明', 'Customer tier notes', '顧客ランクの説明', '客戶等級說明')}
        width={280}
        trigger={({ open, ref }) => (
          <IconButton
            testID="demo-popover-trigger"
            icon="info"
            label={tx('客户等级说明', 'Customer tier notes', '顧客ランクの説明', '客戶等級說明')}
            pressed={open()}
            expanded={open()}
            tooltip={open() ? null : undefined}
            viewRef={ref}
          />
        )}
      >
        <View class="gap-1">
          <Text class={`${TEXT_SIZE.body} font-medium text-popover-foreground`}>{tx('客户等级', 'Customer tier', '顧客ランク', '客戶等級')}</Text>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>
            {tx('按近 90 天资产与交易量评定，每月 1 日更新。', 'Rated by assets and trading volume over the last 90 days; updated on the 1st of each month.', '直近 90 日の資産と取引量で判定し、毎月 1 日に更新します。', '按近 90 天資產與交易量評定，每月 1 日更新。')}
          </Text>
        </View>
      </Popover>
      <Text testID="demo-popover-reason" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('上次关闭原因：', 'Last close reason: ', '前回閉じた理由：', '上次關閉原因：')}${reason() || EMPTY_VALUE}`}</Text>
    </View>
  )
}

export function PopoverMenu() {
  const open = signal(false)
  const value = signal('online')
  const options = [
    { value: 'online', label: tx('在线', 'Online', 'オンライン', '在線') },
    { value: 'busy', label: tx('忙碌', 'Busy', '取り込み中', '忙碌') },
    { value: 'away', label: tx('离开', 'Away', '離席中', '離開') },
  ]
  const label = () => options.find((o) => o.value === value())?.label ?? ''
  return (
    <Popover
      surface="menu"
      flush
      open={open()}
      onOpenChange={(next) => open.set(next)}
      testID="demo-popover-menu"
      trigger={({ open, ref }) => (
        <SelectTrigger
          testID="demo-popover-menu-trigger"
          accessibilityLabel={tx('接待状态', 'Status', '対応状態', '接待狀態')}
          value={label()}
          expanded={open()}
          viewRef={ref}
        />
      )}
    >
      <Combobox
        testID="demo-popover-menu-list"
        accessibilityLabel={tx('接待状态', 'Status', '対応状態', '接待狀態')}
        options={options}
        value={[value()]}
        minWidth={160}
        onChange={(values) => {
          if (values[0]) value.set(values[0])
        }}
        onDone={() => open.set(false)}
      />
    </Popover>
  )
}

export function PopoverCard() {
  const open = signal(false)
  return (
    <Popover
      flush
      open={open()}
      onOpenChange={(next) => open.set(next)}
      align="end"
      width={300}
      testID="demo-popover-card"
      accessibilityLabel={tx('下载中心', 'Downloads', 'ダウンロード', '下載中心')}
      trigger={({ open, ref }) => (
        <IconButton icon="download" label={tx('下载中心', 'Downloads', 'ダウンロード', '下載中心')} pressed={open()} expanded={open()} viewRef={ref} />
      )}
    >
      {/* 带标题栏的面板：flush 后自己排内边距，分隔线通栏 */}
      <View class="flex-row items-center h-10 px-3 border-b border-border">
        <Text class={`flex-1 ${TEXT_SIZE.body} font-medium text-popover-foreground`}>{tx('下载中心', 'Downloads', 'ダウンロード', '下載中心')}</Text>
        <IconButton icon="close" size="xs" label={tx('关闭', 'Close', '閉じる', '關閉')} onPress={() => open.set(false)} />
      </View>
      <View class="p-3 gap-1">
        <Text class={`${TEXT_SIZE.body} text-popover-foreground`}>{tx('会话记录_1125.xlsx', 'chats_1125.xlsx', 'チャット記録_1125.xlsx', '會話記錄_1125.xlsx')}</Text>
        <SeparatedText parts={[tx('已完成', 'Done', '完了', '已完成'), '128 KB']} class={`${TEXT_SIZE.small} text-muted-foreground`} />
      </View>
    </Popover>
  )
}

export function PopoverControlled() {
  const open = signal(false)
  const note = signal('')
  const saved = signal('')
  return (
    <View class="flex-row items-center gap-3">
      <Popover
        open={open()}
        // 只认 Esc 与触发器：点外面不关，免得写了一半的备注丢掉
        onOpenChange={(next, why) => {
          if (why !== 'pressOutside') open.set(next)
        }}
        width={280}
        testID="demo-popover-note"
        trigger={({ open, ref }) => (
          <Button testID="demo-popover-note-trigger" variant="outline" icon="pencil" expanded={open()} pressed={open()} viewRef={ref}>
            {tx('备注', 'Note', 'メモ', '備註')}
          </Button>
        )}
      >
        <View class="gap-3">
          <TextField
            testID="demo-popover-note-field"
            size="sm"
            accessibilityLabel={tx('备注', 'Note', 'メモ', '備註')}
            placeholder={tx('写给同事看的备注', 'A note for teammates', '同僚向けのメモ', '寫給同事看的備註')}
            value={note()}
            onChange={(v) => note.set(v)}
          />
          <View class="flex-row justify-end gap-2">
            <Button size="sm" variant="ghost" onPress={() => open.set(false)}>{tx('取消', 'Cancel', 'キャンセル', '取消')}</Button>
            <Button
              testID="demo-popover-note-save"
              size="sm"
              variant="primary"
              onPress={() => {
                saved.set(note())
                open.set(false)
              }}
            >
              {tx('保存', 'Save', '保存', '儲存')}
            </Button>
          </View>
        </View>
      </Popover>
      <Text testID="demo-popover-note-saved" class={`${TEXT_SIZE.small} text-muted-foreground`}>{saved() || EMPTY_VALUE}</Text>
    </View>
  )
}

export function PopoverFocusInside() {
  const open = signal(false)
  const picked = signal('')
  let first: ViewRef | undefined
  const pick = (value: string) => {
    picked.set(value)
    open.set(false)
  }
  return (
    <View class="flex-row items-center gap-3">
      <Popover
        open={open()}
        onOpenChange={(next) => open.set(next)}
        // 打开后焦点移到第一项：旁边有吃 ⏎ 的编辑器时，⏎ 落在浮层里
        onOpen={() => first?.focus()}
        testID="demo-popover-focus"
        accessibilityLabel={tx('插入', 'Insert', '挿入', '插入')}
        trigger={({ open, ref }) => (
          <Button testID="demo-popover-focus-trigger" variant="outline" icon="plus" expanded={open()} pressed={open()} viewRef={ref}>
            {tx('插入', 'Insert', '挿入', '插入')}
          </Button>
        )}
      >
        <View class="flex-row gap-2">
          <Button testID="demo-popover-focus-first" size="sm" viewRef={(node) => (first = node)} onPress={() => pick(tx('链接', 'Link', 'リンク', '連結'))}>
            {tx('链接', 'Link', 'リンク', '連結')}
          </Button>
          <Button size="sm" onPress={() => pick(tx('图片', 'Image', '画像', '圖片'))}>
            {tx('图片', 'Image', '画像', '圖片')}
          </Button>
        </View>
      </Popover>
      <Text testID="demo-popover-focus-picked" class={`${TEXT_SIZE.small} text-muted-foreground`}>{picked() || EMPTY_VALUE}</Text>
    </View>
  )
}

/** 子菜单接管时隐藏面，内容仍挂载；恢复后不用重建表单。 */
export function PopoverObscured() {
  const open = signal(false)
  const obscured = signal(false)
  return <View class="flex-row gap-3">
    <Popover testID="obscured-panel" open={open()} onOpenChange={(next, reason) => { if (reason !== 'pressOutside') open.set(next) }} obscured={obscured()}
      trigger={(state) => <Button testID="obscured-trigger" expanded={state.open()} viewRef={state.ref}>{tx('打开面板', 'Open panel', 'パネルを開く', '打開面板')}</Button>}>
      <TextField testID="obscured-input" accessibilityLabel={tx('备注', 'Note', 'メモ', '備註')} />
    </Popover>
    <Button testID="obscured-toggle" onPress={() => obscured.set(!obscured())}>{tx('切换遮挡', 'Toggle obscured', '表示を切替', '切換遮擋')}</Button>
  </View>
}

export function ConfirmPopoverDelete() {
  const deleted = signal(0)
  return (
    <View class="flex-row items-center gap-3">
      <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('您好，开户审核一般 1 个工作日内完成。', 'Account review usually takes one business day.', '口座審査は通常 1 営業日です。', '您好，開戶審核一般 1 個工作日內完成。')}</Text>
      <ConfirmPopover
        testID="demo-confirm-delete"
        title={tx('确定要删除这条快捷语吗？', 'Delete this quick reply?', 'このクイック返信を削除しますか？', '確定要刪除這條快捷語嗎？')}
        onConfirm={() => deleted.set(deleted() + 1)}
        trigger={{ icon: 'trash', testID: 'demo-confirm-delete-trigger', label: tx('删除', 'Delete', '削除', '刪除') }}
      />
      <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{String(deleted())}</Text>
    </View>
  )
}

export function ConfirmPopoverRequest() {
  const deleted = signal(0)
  let attempts = 0
  // 演示用的接口：第一次失败，重试成功
  const remove = () => new Promise<void>((resolve, reject) => {
    attempts += 1
    const failed = attempts % 2 === 1
    setTimeout(() => {
      if (failed) return reject(new Error(tx('这条快捷语正在被别人编辑', 'Someone else is editing this reply', 'ほかの人が編集中です', '這條快捷語正在被別人編輯')))
      deleted.set(deleted() + 1)
      resolve()
    }, 900)
  })
  return (
    <View class="flex-row items-center gap-3">
      <ConfirmPopover
        testID="demo-confirm-retry"
        title={tx('删除这条快捷语？', 'Delete this quick reply?', 'この定型文を削除しますか？', '刪除這條快捷語？')}
        onConfirm={remove}
        errorText={(error) => (error as Error).message}
        trigger={{ icon: 'trash', testID: 'demo-confirm-retry-trigger', label: tx('删除', 'Delete', '削除', '刪除') }}
      />
      <Text testID="demo-confirm-retry-count" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('已删除：', 'Deleted: ', '削除済み：', '已刪除：')}${deleted()}`}</Text>
    </View>
  )
}
