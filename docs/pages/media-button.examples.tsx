import { Text, View, signal } from 'nsh'
import { MediaButton, TEXT_SIZE } from 'nacre-ui'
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
          label={tx('产品截图.png', 'product-shot.png', '製品画像.png', '產品截圖.png')}
          width={200}
          height={140}
          onPress={() => opened.set(tx('图片', 'Image', '画像', '圖片'))}
        >
          {/* 和焦点环同色：Tab 到这张，看双色环在同色图上也分得出来 */}
          <View class="w-full h-full bg-ring" />
        </MediaButton>
        <MediaButton
          testID="media-usage-video"
          label={tx('操作录屏.mp4', 'walkthrough.mp4', '操作録画.mp4', '操作錄屏.mp4')}
          width={240}
          height={135}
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
    <View class="flex-row flex-wrap items-center gap-2 p-3 rounded-lg bg-background">
      <Each of={SWATCHES} key={(s) => s}>
        {(swatch, i) => (
          <MediaButton
            testID={`media-strip-${i()}`}
            label={`${tx('图片', 'Image', '画像', '圖片')} ${i() + 1}`}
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
      <MediaButton testID="media-framed" label={tx('白底截图', 'Screenshot on white', '白背景のスクショ', '白底截圖')} framed width={96} height={96} onPress={() => {}}>
        <View class="w-full h-full bg-background" />
      </MediaButton>
      <MediaButton
        testID="media-disabled"
        label={tx('已过期的图片', 'Expired image', '期限切れの画像', '已過期的圖片')}
        disabled
        width={96}
        height={96}
        overlay={<Text class={`${TEXT_SIZE.caption} text-foreground`}>{tx('已过期', 'Expired', '期限切れ', '已過期')}</Text>}
      >
        <View class="w-full h-full bg-chart-1" />
      </MediaButton>
    </View>
  )
}

export function MediaButtonRetry() {
  const retried = signal(false)
  return <View class="gap-2">
    <MediaButton testID="media-retry" label={tx('重试', 'Retry', '再試行', '重試')} width={64} height={64} onPress={() => retried.set(true)}
      overlay={<View class="absolute inset-0 bg-foreground/45 items-center justify-center gap-0.5"><Text class={`${TEXT_SIZE.caption} text-background`}>{tx('上传失败', 'Upload failed', 'アップロード失敗', '上傳失敗')}</Text><Text class={`${TEXT_SIZE.caption} text-background underline`}>{tx('重试', 'Retry', '再試行', '重試')}</Text></View>}>
      <View class="w-full h-full bg-chart-1" />
    </MediaButton>
    <Text testID="media-retried">{retried() ? tx('已重试', 'Retried', '再試行済み', '已重試') : ''}</Text>
  </View>
}
