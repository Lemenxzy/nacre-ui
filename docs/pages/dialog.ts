import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'dialog',
  title: '对话框 Dialog',
  summary: '要用户做决定或填一段表单时打断当前操作。居中卡片 + 遮罩；标题、说明、可滚动正文、底部按钮行。',
  status: 'stable',
  components: ['Dialog', 'DialogPanel', 'OverlayScope'],
  usage: { fn: 'DialogConfirm', title: '确认型', description: '结束、删除这类不可撤销的动作：alertdialog + 警示图标，确认按钮用 tone="destructive" 红底并写清后果。', touch: '手机上是 300 宽的居中提示框，标题与说明居中、不放图标，危险由红色确认按钮交代；按钮整宽竖排，确认在上。' },
  examples: [
    { fn: 'DialogForm', title: '表单型', description: '第一个字段 autoFocus，打开就能输入；提交按钮在必填项没填时禁用，原因写在 footerHint；提交中 dismissible=false，Esc 与遮罩都不关。', touch: '第一个字段自动聚焦并弹出键盘；必填项没填时提交按钮禁用，原因写在按钮上方；提交中点遮罩不关。' },
    { fn: 'DialogWithPresence', title: 'DialogPanel', description: '调用方自己用 Presence 挂载时用 DialogPanel：关闭动画期间说明里的值（这里是名字）还在。' },
    { fn: 'ConfirmDialogRequest', title: '要等接口的确认', description: 'confirmDialog 给 onConfirm：点确认后转圈，这期间取消、Esc、点遮罩都不生效，成功才关；抛错时留在原处，用 errorText 把错误换成看得懂的原因，可以重试或取消。checkbox 是正文下面的勾选项，确认时交回勾没勾。这里第一次会失败，再点一次就成功。', touch: '手机走系统确认框：没有转圈，失败后再弹一次写明原因；放不下勾选项，checked 一律是 false，要勾选就用底部弹层。' },
    { fn: 'ConfirmDialogAlternative', title: '保存、不保存、取消', description: 'alternative 是第三个按钮，放在最左，和取消、确认隔开，点了立即关、不等接口。给了 alternative 或 checkbox 时返回 { action, checked }，取消是 null；都没给时仍返回布尔值。', touch: '系统确认框里三个按钮依次排列，返回值和桌面一样。' },
  ],
  keyboard: [
    { keys: 'Tab / ⇧Tab', action: '焦点在对话框内循环，不会走到底层页面（平台模态层）' },
    { keys: 'Esc', action: '关闭（onClose("escape")），焦点在输入框里也一样；dismissible=false 时不关' },
  ],
  a11y: ['role 默认 dialog；确认、警示用 alertdialog，读屏会立刻读出标题与说明。', 'title 是读屏名，description 是读屏描述；自定义 header 时 title 仍要给。', '关闭后焦点回到打开前有焦点的控件；要还给别处时传 returnFocus。', '表单型给第一个字段 autoFocus；不给时打开后焦点在对话框上，按 Tab 进第一个控件。'],
  dos: ['按钮写动作与后果（「结束会话」而不是「确定」）', '危险动作用 destructive 主按钮', '长表单给 width="lg"，正文自己滚', '正文自带 ScrollArea 或虚拟列表时传 bodyScroll={false}，让它在页头和页脚之间独立滚动。', '只要确认 / 取消、又没有按钮可挂（菜单栏命令、快捷键触发）时用 confirmDialog({ title, description, confirmLabel, destructive })：返回 Promise<boolean>，桌面是应用内确认框，手机退回系统确认框；宿主随 ContextMenuHost 挂在应用根。有按钮可挂时用 ConfirmPopover。', '确认后要调接口时把请求放进 confirmDialog 的 onConfirm，不要等它返回 true 再发：失败时用户还在原处，可以直接重试。', '几条记录用同一句话问（「删除这一条？」）时给 key（如 rule:12:delete），或把名字写进标题：请求没结束前再问同一个操作会直接按取消返回，问话相同就会被当成同一个。', '多窗口应用在每个窗口的根包一层 OverlayScope，里面各放一个 ContextMenuHost：确认框显示在最近聚焦的窗口，窗口关闭时没回答的 resolve false。等完请求才问的，先用 useOverlayWindow()（组件体）或 activeOverlayWindow()（事件处理函数）拿到窗口，再传给 window；和触发窗口无关的（登录过期）传 window: \'main\'。'],
  donts: ['用对话框显示纯信息（用 toast 或页内提示）', '对话框里再开对话框', '提交中还允许关闭'],
  related: ['touch-sheet', 'button', 'field', 'toast'],
  en: {
    title: 'Dialog',
    summary: 'Interrupts the current task when the user has to decide or fill in a short form. A centered card over a scrim: title, description, scrolling body and a row of buttons.',
    examples: {
      DialogConfirm: { title: 'Confirmation', description: 'For actions that cannot be undone (ending, deleting): alertdialog with a warning icon, and a red tone="destructive" confirm button that names the outcome.', touch: 'On phones it is a centered 300-wide alert: title and description centered with no icon, the red confirm button carries the danger, and full-width buttons stack with confirm on top.' },
      DialogForm: { title: 'Form', description: 'The first field has autoFocus, so typing starts at once; the submit button is disabled until the required field is filled, with the reason in footerHint; while submitting dismissible is false, so neither Escape nor the scrim closes it.', touch: 'The first field takes focus and raises the keyboard; submit stays disabled until required fields are filled, with the reason shown above the buttons; while submitting, tapping the scrim does not close it.' },
      DialogWithPresence: { title: 'DialogPanel', description: 'When the caller mounts it with its own Presence, use DialogPanel: the value it shows (the name here) stays during the closing animation.' },
      ConfirmDialogRequest: { title: 'Waiting for a request', description: 'Give confirmDialog an onConfirm: the confirm button spins, and Cancel, Escape and the scrim do nothing until it settles. The dialog closes only on success. If it throws, the dialog stays and shows the reason errorText returns, so the user can retry or cancel. checkbox adds a checkbox under the text and reports its state on confirm. Here the first attempt fails and the second succeeds.', touch: 'Phones use the system alert: no spinner, and a failure shows the alert again with the reason. It has no room for a checkbox, so checked is always false; use a bottom sheet when you need one.' },
      ConfirmDialogAlternative: { title: 'Save, Don’t save, Cancel', description: 'alternative is a third button at the far left, apart from Cancel and Confirm. It closes at once without waiting. With alternative or checkbox the promise resolves to { action, checked }, or null when cancelled; without them it still resolves to a boolean.', touch: 'The system alert lists the three buttons in order and resolves to the same values as on desktop.' },
    },
    keyboard: ['Focus moves within the dialog and never reaches the page under it (the platform’s modal layer)', 'Close (onClose("escape")), from inside a text field too; not while dismissible is false'],
    a11y: [
      'role defaults to dialog; confirmations and warnings use alertdialog, which screen readers announce with its title and description at once.',
      'title is the accessible name and description the accessible description; with a custom header, still pass title.',
      'On close the focus goes back to the control focused before it opened; pass returnFocus to send it elsewhere.',
      'Give a form’s first field autoFocus; without it the focus starts on the dialog and Tab enters its first control.',
    ],
    dos: ['Name the action and its outcome on the button (“End chat”, not “OK”)', 'Use a destructive primary button for dangerous actions', 'Give long forms width="lg" and let the body scroll', 'Pass bodyScroll={false} when a ScrollArea or virtual list in the body handles scrolling between the fixed header and footer.', 'For a plain confirm or cancel with no button to anchor to (a menu bar command or a shortcut), call confirmDialog({ title, description, confirmLabel, destructive }): it returns Promise<boolean>, shows an in-app dialog on desktop and falls back to the system alert on phones; its host comes with ContextMenuHost at the app root. When there is a button, use ConfirmPopover.', 'Put the request in confirmDialog’s onConfirm rather than sending it after the promise resolves: when it fails the user is still there and can retry.', 'When several records share the same wording (“Delete this item?”), pass key (such as rule:12:delete) or put the name in the title. Until a request settles, asking for the same operation again resolves as cancelled, and identical wording counts as the same operation.', 'In an app with several windows, wrap the root of each window in OverlayScope with its own ContextMenuHost: confirmations show in the most recently focused window and resolve to false when that window closes. To ask after a request, get the window first with useOverlayWindow() (component body) or activeOverlayWindow() (event handler) and pass it as window; pass window: \'main\' for questions unrelated to the triggering window, such as an expired session.'],
    donts: ['Use a dialog for plain information (use a toast or an inline note)', 'Open a dialog from a dialog', 'Allow closing while submitting'],
  },
}
