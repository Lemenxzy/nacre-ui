import { Text, View, cleanup, signal } from 'nsh'
import { MediaButton, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

/** 演示用的「图片」：画廊里没有照片资源，用色块代替 */
const SWATCHES = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5']

export function MediaButtonUsage() {
  const opened = signal('')
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-start gap-3">
        <MediaButton
          testID="media-usage-image"
          accessibilityLabel={tx('产品截图.png', 'product-shot.png', '製品画像.png', '產品截圖.png')}
          width={TOUCH ? 152 : 240}
          height={TOUCH ? 86 : 135}
          onPress={() => opened.set(tx('图片', 'Image', '画像', '圖片'))}
        >
          <View class="w-full h-full bg-chart-1" />
        </MediaButton>
        <MediaButton
          testID="media-usage-video"
          accessibilityLabel={tx('操作录屏.mp4', 'walkthrough.mp4', '操作録画.mp4', '操作錄屏.mp4')}
          width={TOUCH ? 152 : 240}
          height={TOUCH ? 86 : 135}
          onPress={() => opened.set(tx('视频', 'Video', '動画', '影片'))}
          play
        >
          <View class="w-full h-full bg-chart-4" />
        </MediaButton>
      </View>
      <Text testID="media-usage-opened" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {opened() ? `${tx('已打开：', 'Opened: ', '開きました：', '已打開：')}${opened()}` : tx('点一张打开预览', 'Press one to open the preview', 'クリックしてプレビュー', '點一張打開預覽')}
      </Text>
    </View>
  )
}

export function MediaButtonStrip() {
  const index = signal(1)
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Each of={SWATCHES} key={(s) => s}>
        {(swatch, i) => (
          <MediaButton
            testID={`media-strip-${i()}`}
            accessibilityLabel={`${tx('图片', 'Image', '画像', '圖片')} ${i() + 1}`}
            radius="md"
            width={48}
            height={48}
            selected={i() === index()}
            onPress={() => index.set(i())}
          >
            <View class={`w-full h-full ${swatch()}`} />
          </MediaButton>
        )}
      </Each>
    </View>
  )
}

export function MediaButtonStates() {
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <MediaButton testID="media-framed" accessibilityLabel={tx('白底截图', 'Screenshot on white', '白背景のスクショ', '白底截圖')} variant="framed" width={96} height={96} onPress={() => {}}>
        <View class="w-full h-full bg-background" />
      </MediaButton>
      <MediaButton testID="media-loading" accessibilityLabel={tx('合同.png', 'contract.png', '契約書.png', '合約.png')} loading width={96} height={96} onPress={() => {}}>
        <View class="w-full h-full bg-chart-2" />
      </MediaButton>
      <MediaButton
        testID="media-disabled"
        accessibilityLabel={tx('已过期的图片', 'Expired image', '期限切れの画像', '已過期的圖片')}
        disabled
        width={96}
        height={96}
        overlay={
          <View class="absolute inset-0 items-center justify-center bg-foreground/65">
            <Text class={`${TEXT_SIZE.caption} text-background`}>{tx('已过期', 'Expired', '期限切れ', '已過期')}</Text>
          </View>
        }
      >
        <View class="w-full h-full bg-chart-1" />
      </MediaButton>
    </View>
  )
}

export function MediaButtonRetry() {
  const state = signal<'failed' | 'uploading' | 'done'>('failed')
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const retry = () => {
    if (state() !== 'failed') return
    state.set('uploading')
    timer = setTimeout(() => state.set('done'), 1000)
  }
  return (
    <View class="gap-2">
      <MediaButton
        testID="media-retry"
        accessibilityLabel={tx('回单.png', 'receipt.png', '控え.png', '回單.png')}
        width={96}
        height={96}
        failed={state() === 'failed' ? tx('上传失败', 'Upload failed', 'アップロード失敗', '上傳失敗') : undefined}
        loading={state() === 'uploading'}
        onPress={retry}
      >
        <View class="w-full h-full bg-chart-1" />
      </MediaButton>
      <Text testID="media-retried" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {state() === 'done' ? tx('已重新上传', 'Uploaded again', '再アップロードしました', '已重新上傳') : state() === 'uploading' ? tx('正在上传', 'Uploading', 'アップロード中', '正在上傳') : tx('按下重试', 'Press to retry', '押して再試行', '按下重試')}
      </Text>
    </View>
  )
}

export function MediaButtonTable() {
  const name = tx('图片', 'Image', '画像', '圖片')
  const failed = tx('上传失败', 'Upload failed', 'アップロード失敗', '上傳失敗')
  const looks = [
    { label: 'plain', props: {} },
    { label: 'variant="framed"', props: { variant: 'framed' as const } },
    { label: 'play', props: { play: true } },
    { label: 'radius="none"', props: { radius: 'none' as const } },
  ]
  const states = [
    { label: tx('平常', 'Rest', '通常', '平常'), props: {} },
    { label: tx('选中', 'Selected', '選択中', '選中'), props: { selected: true } },
    { label: tx('加载', 'Loading', '読み込み中', '載入'), props: { loading: true } },
    { label: tx('失败', 'Failed', '失敗', '失敗'), props: { failed } },
    { label: tx('禁用', 'Disabled', '無効', '停用'), props: { disabled: true } },
    { label: tx('加载又禁用', 'Loading and disabled', '読み込み中かつ無効', '載入又停用'), props: { loading: true, disabled: true } },
  ]
  return (
    <View class="gap-6">
      <Each of={[48, 72]}>
        {(size) => (
          <StateGrid labelWidth={128} cellWidth={80} columns={[String(size()), ...states.slice(1).map((state) => state.label)]}
            rows={looks.map((look, row) => ({
              label: look.label,
              cells: states.map((state) => () => (
                <MediaButton accessibilityLabel={`${name} ${look.label} ${state.label} ${size()}`} width={size()} height={size()} {...look.props} {...state.props}>
                  <View class={`w-full h-full ${SWATCHES[row]}`} />
                </MediaButton>
              )),
            }))} />
        )}
      </Each>
    </View>
  )
}
