import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'media-button',
  title: '媒体按钮 MediaButton',
  summary: '图片与视频的可点表面：消息里的图片、相册缩略图、视频封面、查看器缩略图条。悬停盖一层中间灰、里侧描一道细边，按下再深一档（手机只有按下），都不缩放；焦点环画在图片里面（双色，任何图上都看得见），选中有描边并读 selected。选中和焦点只裁掉画面的边，画面不缩放。',
  status: 'experimental',
  components: ['MediaButton'],
  usage: { fn: 'MediaButtonUsage', title: '用法', description: '媒体（Image / Video）作为 children 撑满表面，尺寸由布局用 width / height 给；视频封面给 play，正中叠一枚播放标记；其他居中的说明（过期）放 overlay，加载和失败用 loading、failed。整张卡才是按钮。accessibilityLabel 写文件名，没有就写类型。' },
  examples: [
    { fn: 'MediaButtonRetry', title: '上传失败，重试', description: 'failed 写原因：画面压深，中间写原因和「重试」，读屏名也带上这两句；整张图可点，按下走 onPress，由调用方重试。重试时换成 loading。' },
    { fn: 'MediaButtonStrip', title: '缩略图条（选中）', description: '在一组里切当前项时给 selected（boolean）：当前项 1.5pt 前景色内描边、读屏读 selected，其余和普通图片一样，不压暗。' },
    { fn: 'MediaButtonStates', title: '描边、加载、禁用', description: 'variant="framed" 给浅色图片加 1pt 描边，图不会被挤小；loading 盖一层浅底、中间转圈，读屏报忙，这时按下没有反应；disabled 不响应按下、不进 Tab 顺序，只有图压到 40%，overlay 里的原因照常清楚。overlay 里写字要自己垫一层 bg-foreground/65。' },
    { fn: 'MediaButtonTable', states: true, title: '全部状态', description: '4 种外观 × 48、72 两档 × 平常、选中、加载、失败、禁用、加载又禁用。宽不到 56 时，失败只放一枚重试图标。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '每张是一个停点；聚焦时图片内侧出现焦点环' },
    { keys: 'Space / Return', action: '按下：打开预览（onPress）' },
  ],
  a11y: [
    '读作按钮，读屏名是 accessibilityLabel；媒体、播放标记与 overlay 都是装饰，不单独读。',
    '焦点环画在图片里面：外 1.5pt ring 色、内 1pt 底色。环在外面会被气泡、滚动区裁掉；单色环落在同色图片上看不见，中间那圈底色保证和任何图片都有对比。',
    '选中不只靠透明度：当前项有 1.5pt 前景色描边，读屏读 selected；不在选择组里（不传 selected）时不报选中状态。',
    '一组图用方向键切换时，只让当前项占一个 Tab 停靠点：其余的给 focusable={false}，换了一项再用 viewRef 把焦点送过去。',
  ],
  dos: ['accessibilityLabel 写文件名，没有就写「图片」「视频」', '缩略图条里给每项 selected（boolean）', '浅色图片放在浅底上时给 variant="framed"'],
  donts: ['当图标按钮或文字按钮用（用 IconButton / Button）', '在 overlay 里再放可点的控件（整张卡已是按钮，嵌套按钮读屏和键盘都走不到）', '给媒体加按下缩放'],
  related: ['icon-button', 'motion'],
  en: {
    title: 'MediaButton',
    summary: 'The pressable surface for images and videos: images in messages, album thumbnails, video covers and the viewer’s filmstrip. Hovering lays a mid-gray wash and a thin inner edge over it and pressing deepens it (phones have press only); neither scales it; the focus ring is drawn inside the image (two-tone, visible on any picture), and the selected item is outlined and read as selected. Selection and focus only crop the image’s edge; the picture never scales.',
    examples: {
      MediaButtonRetry: { title: 'Retry failed upload', description: 'failed gives the reason: the picture darkens and the middle shows the reason and Retry, which the accessible name includes. The whole image is pressable and calls onPress, where the caller retries. Switch to loading while it does.' },
      MediaButtonUsage: { title: 'Usage', description: 'The media (Image / Video) fills the surface as children; the layout gives the size with width / height. A video cover takes play for a play mark in the middle; other centered notes (expired) go in overlay, while loading and failed cover those two states. The whole card is the button. accessibilityLabel is the file name, or the type when there is none.' },
      MediaButtonStrip: { title: 'Filmstrip (selection)', description: 'Pass selected (a boolean) when switching the current item in a set: the current one gets a 1.5pt foreground outline and is read as selected; the others look like any other picture.' },
      MediaButtonStates: { title: 'Framed, loading and disabled', description: 'variant="framed" adds a 1pt border around light images without shrinking them; loading lays a light wash with a spinner over the picture, reports busy and ignores presses; disabled ignores presses and leaves the Tab order, and only the picture drops to 40%, so the reason in overlay stays readable. Text in overlay needs its own bg-foreground/65 backing.' },
      MediaButtonTable: { title: 'All states', description: '4 looks × 48 and 72 × rest, selected, loading, failed, disabled, and loading while disabled. Below a width of 56, failed shows only a retry icon.' },
    },
    keyboard: [
      'Each item is one stop; the focus ring appears inside the image',
      'Press: open the preview (onPress)',
    ],
    a11y: [
      'Read as a button named by accessibilityLabel; the media, the play mark and the overlay are decorative and not read separately.',
      'The focus ring is drawn inside the image: 1.5pt in the ring color with a 1pt line of the background color inside it. A ring outside would be clipped by bubbles and scroll areas; a one-color ring vanishes on an image of the same color, and the line in between keeps contrast with any picture.',
      'Selection doesn’t rely on opacity alone: the current item has a 1.5pt foreground outline and is read as selected; outside a set (no selected) no selection state is reported.',
      'When arrow keys move through a set, only the current item is a Tab stop: pass focusable={false} to the others, and use viewRef to move the focus when the item changes.',
    ],
    dos: ['Use the file name as accessibilityLabel, or “Image” / “Video” when there is none', 'Pass selected (a boolean) to every item of a filmstrip', 'Pass variant="framed" for light images on light backgrounds'],
    donts: ['Use it as an icon or text button (use IconButton / Button)', 'Put pressable controls in overlay (the whole card is the button; nested buttons are unreachable by keyboard and screen readers)', 'Add a press scale to media'],
  },
}
