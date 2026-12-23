import { Text, View, signal, token } from 'nsh'
import { Avatar, AvatarCropper, Badge, Button, PresenceDot, TEXT_SIZE, TOUCH, authorColor, renderCrop, toneIndex, joinText } from 'nacre-ui'
import { tx } from '../i18n'

export function AvatarUsage() {
  return (
    <View class="flex-row items-center gap-2">
      <Avatar name={tx("陈智源", "Chen Zhiyuan", "Chen Zhiyuan", "陈智源")} />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陈智源')}</Text>
    </View>
  )
}

export function AvatarSizes() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name={tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陈智源')} size={24} />
      <Avatar name={tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陈智源')} size={28} />
      <Avatar testID="avatar-36" name={tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陈智源')} size={36} />
      <If when={!TOUCH}>
        <Avatar testID="avatar-portrait" fallbackTestID="avatar-portrait-initials" name="Morgan White" size={96} shape="rounded" />
      </If>
    </View>
  )
}

export function AvatarFallback() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')} size={36} />
      <Avatar name="Tencent" size={36} fallbackTestID="avatar-latin" />
      <Avatar name="Berkshire Hathaway" size={28} fallbackTestID="avatar-latin-words" />
      <Avatar name="Tencent" size={20} fallbackTestID="avatar-latin-small" />
      <Avatar name={tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陳智源')} size={36} tone={['secondary', 'foreground']} fallbackTestID="avatar-initial" />
      <Avatar name="" size={36} tone={['secondary', 'foreground']} fallbackTestID="avatar-empty" />
      <Avatar name="***" size={36} fallbackTestID="avatar-symbols" />
      <Avatar name={tx('未知来电', 'Unknown caller', '不明な着信', '未知來電')} person size={36} fallbackTestID="avatar-person" />
    </View>
  )
}

export function AvatarShapes() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar testID="avatar-shape-circle" name={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')} size={36} badge={<PresenceDot testID="avatar-shape-circle-dot" ring kind="online" label={tx('在线', 'Online', 'オンライン', '在線')} />} />
      <Avatar testID="avatar-shape-rounded" name={tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陈智源')} size={36} shape="rounded" badge={<PresenceDot testID="avatar-shape-rounded-dot" ring kind="online" label={tx('在线', 'Online', 'オンライン', '在線')} />} />
      <Avatar name={tx('客户', 'Customer', '顧客', '客戶')} size={36} shape="rounded" person tone={['secondary', 'foreground']} />
      <Avatar testID="avatar-shape-small" name="Wen Mo" size={24} self badge={<PresenceDot testID="avatar-shape-small-dot" ring size="sm" kind="online" label={tx('在线', 'Online', 'オンライン', '在線')} />} />
    </View>
  )
}

export function AvatarColors() {
  const people = [
    { seed: 'mid-101', name: tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陳智源') },
    { seed: 'mid-102', name: tx('黄诗涵', 'Wong Sze Ham', 'Wong Sze Ham', '黃詩涵') },
    { seed: 'mid-103', name: 'Michael Wong' },
    { seed: 'agent:2001', name: tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡') },
  ]
  return (
    <View class="gap-3">
      <View class="flex-row items-center gap-3">
        <Each of={people}>
          {(p) => (
            <View class="items-center gap-1">
              <Avatar testID={`avatar-seed-${p().seed}`} name={p().name} colorSeed={p().seed} size={36} />
              <Text class={`${TEXT_SIZE.caption} font-medium`} style={{ color: token(authorColor(p().seed)) as string }}>{p().name}</Text>
            </View>
          )}
        </Each>
      </View>
      <View class="flex-row items-center gap-3">
        <Avatar testID="avatar-index-override" name={tx('黄诗涵', 'Wong Sze Ham', 'Wong Sze Ham', '黃詩涵')} colorSeed="mid-102" colorIndex={toneIndex('mid-102') + 1} size={36} />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('colorIndex 顺延一号', 'colorIndex shifted by one', 'colorIndex を 1 つずらす', 'colorIndex 順延一號')}</Text>
      </View>
    </View>
  )
}

export function AvatarSelf() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')} size={36} />
      <Avatar name={tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陈智源')} size={36} self />
    </View>
  )
}

export function AvatarWithPresence() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')} size={36} badge={<PresenceDot ring kind="online" label={tx('在线', 'Online', 'オンライン', '在線')} />} />
      <Avatar name={tx('王思敏', 'Wang Simin', 'Wang Simin', '王思敏')} size={36} badge={<PresenceDot ring kind="offline" label={tx('离线', 'Offline', 'オフライン', '離線')} />} />
      <Avatar
        testID="avatar-two-badges"
        name={tx('客户', 'Customer', '顧客', '客戶')}
        size={40}
        topBadge={<PresenceDot testID="avatar-top-status" ring kind="online" label={tx('在线', 'Online', 'オンライン', '在線')} />}
        badge={<Badge testID="avatar-bottom-alert" dot ring label={tx('有新消息', 'New messages', '新着メッセージ', '有新訊息')} />}
      />
    </View>
  )
}

export function AvatarPressable() {
  const open = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Avatar
        testID="avatar-pressable"
        name={tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陳智源')}
        size={36}
        tone={['secondary', 'foreground']}
        label={tx('查看客户信息', 'View customer info', '顧客情報を表示', '查看客戶資訊')}
        expanded={open()}
        onPress={() => open.update((v) => !v)}
      />
      <Text testID="avatar-pressable-state" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {open() ? tx('客户栏已打开', 'Customer panel open', '顧客パネルを表示中', '客戶欄已打開') : tx('点头像打开客户栏', 'Click the avatar to open the customer panel', 'アバターをクリックして顧客パネルを開く', '點頭像打開客戶欄')}
      </Text>
    </View>
  )
}

export function AvatarRing() {
  return (
    <View class="flex-row items-center gap-6 p-2">
      <Avatar
        testID="avatar-ring"
        name={tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陳智源')}
        size={36}
        colorSeed="mid-101"
        label={tx('查看客户详情：陈智源', 'View customer details: Chen Zhiyuan', '顧客詳細を表示：Chen Zhiyuan', '查看客戶詳情：陳智源')}
        ring
        onPress={() => {}}
      />
      <Avatar
        testID="avatar-no-ring"
        name={tx('黄诗涵', 'Huang Shihan', 'Huang Shihan', '黃詩涵')}
        size={36}
        colorSeed="mid-102"
        label={tx('查看客户详情：黄诗涵', 'View customer details: Huang Shihan', '顧客詳細を表示：Huang Shihan', '查看客戶詳情：黃詩涵')}
        onPress={() => {}}
      />
    </View>
  )
}

/** 演示用的「照片」：画廊没有照片资源，用彩色 SVG 拼一张横图 */
const PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f8cff"/><stop offset="1" stop-color="#8be3d2"/></linearGradient></defs><rect width="1200" height="800" fill="url(#g)"/><circle cx="600" cy="330" r="150" fill="#fff" fill-opacity="0.85"/><path d="M0 800 L420 440 L720 640 L960 500 L1200 800 Z" fill="#000" fill-opacity="0.25"/></svg>',
)}`

export function AvatarCropperExample() {
  const src = signal<string | null>(null)
  const result = signal<string | null>(null)
  const busy = signal(false)
  const fellBack = signal(false)
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')} src={result() ?? undefined} size={40} self />
      <Button size="md" testID="avatar-crop-open" onPress={() => src.set(PHOTO)}>
        {tx('更换头像', 'Change avatar', 'アバターを変更', '更換頭像')}
      </Button>
      <Text testID="avatar-crop-state" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {fellBack() ? tx('画不了离屏画布，用原图', 'No offscreen canvas, using the original', 'オフスクリーン描画不可、元画像を使用', '畫不了離屏畫布，用原圖') : result() ? tx('已出图 600×600 PNG', 'Rendered a 600×600 PNG', '600×600 の PNG を出力しました', '已出圖 600×600 PNG') : tx('选好图先裁再上传', 'Crop before uploading', 'アップロード前に切り抜く', '選好圖先裁再上傳')}
      </Text>
      <AvatarCropper
        testID="avatar-crop"
        src={src()}
        title={tx('裁剪头像', 'Crop avatar', 'アバターを切り抜く', '裁剪頭像')}
        confirmLabel={tx('使用', 'Use photo', '使用', '使用')}
        cancelLabel={tx('取消', 'Cancel', 'キャンセル', '取消')}
        zoomLabel={tx('缩放', 'Zoom', 'ズーム', '縮放')}
        areaLabel={tx('拖动调整位置', 'Drag to reposition', 'ドラッグして位置を調整', '拖動調整位置')}
        hint={joinText(['PNG/JPG', tx('≤ 2MB', '≤ 2 MB', '2MB 以下', '≤ 2MB'), tx('推荐 600×600', '600×600 recommended', '推奨 600×600', '推薦 600×600')])}
        busy={busy()}
        onCancel={() => src.set(null)}
        onConfirm={async (crop) => {
          busy.set(true)
          try {
            // 调用方拿正方形出图再上传；平台画不了离屏画布时退回原图
            const blob = await renderCrop(PHOTO, crop, 600)
            fellBack.set(false)
            result.set(URL.createObjectURL(blob))
          } catch {
            fellBack.set(true)
            result.set(PHOTO)
          } finally {
            busy.set(false)
            src.set(null)
          }
        }}
      />
    </View>
  )
}
