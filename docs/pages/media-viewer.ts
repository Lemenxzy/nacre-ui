import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'media-viewer',
  title: '媒体查看器 MediaViewer',
  summary: '一组图片与视频的全屏查看器：盖住整个窗口，左右切换、缩放、对当前项执行操作。桌面参照 macOS Quick Look：顶栏标题与缩放、两侧切换钮、底部缩略图条；手机参照微信：黑底全屏、滑动翻页、双击缩放、单击或下拉关闭、长按弹操作表。',
  status: 'experimental',
  components: ['MediaViewer'],
  usage: {
    fn: 'MediaViewerUsage',
    title: '用法',
    description: 'items 给整组媒体，index 为 null 时关着；点缩略图把 index 设成那一项打开，onIndexChange / onClose 回写。actions 是对当前项的操作：桌面排在顶栏关闭钮前，手机长按图片从底部操作表选。src 还没就绪（签名地址在换）时给空串，舞台先空着。',
    touch: '黑底全屏：左右滑翻页，双指或双击缩放，单击图片或往下拖关闭，长按图片弹 actions 的操作表；多张时底部显示「2/5」，视频页左上角有关闭钮。',
  },
  examples: [],
  keyboard: [
    { keys: '← / →', action: '上一项 / 下一项' },
    { keys: '⌘= / ⌘- / ⌘0', action: '放大 / 缩小 / 适合窗口（图片）' },
    { keys: 'Esc / Space', action: '关闭' },
    { keys: '鼠标拖动', action: '放大后平移图片（桌面）；点图片以外的空白关闭' },
  ],
  a11y: [
    '查看器整体读作「图片与视频」；顶栏标题读当前项的 title，缩略图条每项读作按钮、当前项读 selected。',
    '桌面缩放、切换、关闭都是带读屏名和快捷键提示的图标钮；手机的图片页不是按钮，读屏用 escape 动作关闭，视频页另有关闭钮。',
    '底色固定：桌面顶栏是跟随浅深色的不透明 background，图片舞台与缩略图条是它的半透明遮罩，能隐约看到后面的窗口；手机浅深色都是 media-backdrop 纯黑，上面的文字用 media-foreground。',
  ],
  dos: ['把一个会话（一组附件）的媒体整组交给它，按时间排', 'title 写文件名，subtitle 写发送人和时间', '在浏览器中打开、保存这类动作放 actions'],
  donts: ['只看一张图也自己拼 Overlay（同样用它，items 给一项）', '在 actions 里放删除这类破坏性操作（查看器不做二次确认）', '桌面在顶栏外再叠自己的关闭钮'],
  related: ['media-button', 'motion'],
  en: {
    title: 'MediaViewer',
    summary: 'A full-window viewer for a set of images and videos: switch between them, zoom, and act on the current one. On desktop it follows macOS Quick Look: a top bar with the title and zoom, side buttons and a filmstrip. On phones it follows WeChat: black full screen, swipe to page, double-tap to zoom, tap or drag down to close, long-press for an action sheet.',
    examples: {
      MediaViewerUsage: {
        title: 'Usage',
        description: 'Pass the whole set as items; a null index keeps it closed. Pressing a thumbnail sets index to open it; onIndexChange / onClose write back. actions act on the current item: on desktop they sit before the close button, on phones a long press on the image lists them in an action sheet. Pass an empty src while the address is still resolving; the stage stays empty.',
        touch: 'Black full screen: swipe to page, pinch or double-tap to zoom, tap the image or drag it down to close, long-press for the actions sheet; with several items a “2/5” count shows at the bottom, and video pages have a close button at the top left.',
      },
    },
    keyboard: ['Previous / next item', 'Zoom in / out / fit to window (images)', 'Close', 'Pan a zoomed image (desktop); click the empty area around the image to close'],
    a11y: [
      'The viewer is read as “Photos and videos”; the title reads the current item’s title, and each filmstrip item is a button with the current one selected.',
      'On desktop zoom, paging and close are icon buttons with names and shortcut hints; on phones the image page is not a button — screen readers close it with the escape action, and video pages have a close button.',
      'The backdrop is fixed: on desktop the top bar is opaque background (light or dark) and the stage and filmstrip sit on a translucent veil of it so the window behind shows faintly; phones use media-backdrop (black in both) with media-foreground text on it.',
    ],
    dos: ['Hand it the whole set of a conversation (or attachment list), in time order', 'Use the file name as title and the sender and time as subtitle', 'Put open-in-browser and save in actions'],
    donts: ['Build your own Overlay for a single image (use it with one item)', 'Put destructive actions such as delete in actions (the viewer does not confirm)', 'Add another close button beside the top bar on desktop'],
  },
}
