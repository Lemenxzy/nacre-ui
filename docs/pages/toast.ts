import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'toast',
  title: '通知 Toast',
  summary: '操作结果与错误的轻提示，不打断操作：任何地方调 toast.show({ tone, message, … }) 弹出，应用根上挂一次 <ToastHost /> 负责画（窗口顶部居中，宽 356，带动作按钮的在 1440 及以上宽的窗口里按内容加宽，最多 480；最多叠 3 条，默认停 3 秒，错误与带动作的停 10 秒，悬停或键盘焦点在里面时暂停计时）。手机端换一套规则：success 默认不弹（结果在界面上看不出来的传 essential: true 才弹，画成状态栏下的胶囊、停 2 秒）；destructive / warning 是常驻横幅，不计时，手动关闭或被同 key 替换。',
  touchSummary: '操作结果与错误的轻提示：手机上成功提示默认不弹（看不出结果的传 essential），警告和错误是导航栏下方的横幅。',
  status: 'stable',
  components: ['ToastHost'],
  usage: { fn: 'ToastUsage', title: '用法', description: 'toast.show 弹一条；tone 默认 info（旧参数 kind 仍可用，error 对应 destructive）。ToastHost 在应用根上挂一次（本页所在的应用已经挂好）。' },
  examples: [
    { fn: 'ToastTones', title: '四种语气', description: 'info / success / warning / destructive：图标与颜色区分，错误是圆圈叉、警告是三角；警告与错误带关闭键。' },
    { fn: 'ToastRetry', title: '带动作', description: 'action 给一个按钮（「重试」），点了执行并收起；带动作的提示可以手动关闭。' },
    { fn: 'ToastKeyed', title: '说明与去重', description: 'description 是第二行说明（最多 3 行）；同 key 的提示还在时替换它而不是再叠一条，适合同类请求错误；问题解决后用 toast.dismiss(key) 收起，也可以传 toast.show 弹出的那条的 id；duration 改停留时间。' },
  ],
  a11y: [
    '错误、警告是 role="alert"，出现时读屏立即播报；成功与普通提示礼貌播报（polite），不打断正在读的内容。',
    '错误、警告与带动作的提示有关闭按钮；动作是普通按钮，Tab 可达。',
    '鼠标停在提示上时暂停计时，离开后按剩余时间继续（至少再停 1 秒）。',
    '手机端的失败横幅不自动消失，关闭键 40pt；轻提示胶囊点一下就收起。',
  ],
  dos: ['先问界面上看不看得出结果：看得出就不弹（行移走、计数变就是反馈）', '复制到剪贴板、要等对方确认这类看不出结果的成功传 essential: true', '错误给重试动作', '同类请求错误用 key 去重', '文案写结果（「已转接给陈智源」），不写「操作成功」', 'ToastHost 只在应用根上挂一次；多窗口应用在每个窗口的 OverlayScope 里各挂一次，提示显示在最近聚焦的窗口，窗口关闭时移到主窗口'],
  donts: ['为已经看得到的结果再弹一条「操作成功」', '表单校验错误只放在提示里（贴在字段旁边）', '用来要用户做决定（用对话框）', '把必须看到的信息只放在提示里（几秒就消失）', '同一时刻连弹多条同类提示'],
  related: ['dialog', 'empty-state'],
  en: {
    title: 'Toast',
    summary: 'A light notice for action results and errors that doesn’t interrupt work: call toast.show({ tone, message, … }) from anywhere, and mount <ToastHost /> once at the app root to draw it (top center of the window, 356 wide, or up to 480 to fit its content when it has an action and the window is at least 1440 wide; up to 3 stacked, 3 seconds by default and 10 for errors or toasts with an action, timer paused on hover or while keyboard focus is inside). Touch devices follow other rules: success is not shown by default (pass essential: true when the result can’t be seen on screen; it becomes a pill under the status bar for 2 seconds), and destructive / warning become sticky banners with no timer, closed by hand or replaced by the same key.',
    touchSummary: 'Light feedback for results and errors: on phones success toasts are skipped unless essential, and warnings and errors appear as a banner below the navigation bar.',
    examples: {
      ToastUsage: { title: 'Usage', description: 'toast.show shows one toast; tone defaults to info (the old kind parameter still works, with error meaning destructive). Mount ToastHost once at the app root (the app this page runs in already has it).' },
      ToastTones: { title: 'Four tones', description: 'info / success / warning / destructive, told apart by icon and color: error is a circled X, warning a triangle; warnings and errors have a close button.' },
      ToastRetry: { title: 'With an action', description: 'action adds a button (“Retry”) that runs and dismisses the toast; toasts with an action can be closed manually.' },
      ToastKeyed: { title: 'Description and deduplication', description: 'description is a second line (up to 3 lines); a toast with the same key replaces the one still showing instead of stacking another, which suits repeated request errors; call toast.dismiss(key) (or pass a toast id) to dismiss it once the problem is solved; duration changes how long it stays.' },
    },
    a11y: [
      'Errors and warnings are role="alert" and announced immediately; success and info toasts are announced politely without interrupting.',
      'Error, warning and action toasts have a close button; the action is an ordinary button reachable with Tab.',
      'The timer pauses while the pointer is over a toast and resumes with the remaining time when it leaves (at least 1 more second).',
      'On touch devices failure banners never dismiss themselves and have a 40pt close button; a notice pill collapses on tap.',
    ],
    dos: ['First ask whether the result shows on screen: if it does, don’t toast (a row leaving, a count changing is the feedback)', 'Pass essential: true for successes the screen can’t show, such as copying to the clipboard or waiting for the other side to confirm', 'Give errors a retry action', 'Deduplicate repeated request errors with key', 'Write the result (“Transferred to Chen Zhiyuan”), not “Success”', 'Mount ToastHost only once, at the app root; in an app with several windows, mount one inside each window’s OverlayScope: toasts show in the most recently focused window and move to the main window when it closes'],
    donts: ['Add a “Success” toast for a result already visible', 'Put form validation errors only in a toast (show them next to the field)', 'Ask the user to make a decision (use a dialog)', 'Put must-see information only in a toast (it disappears in seconds)', 'Fire several similar toasts at once'],
  },
}
