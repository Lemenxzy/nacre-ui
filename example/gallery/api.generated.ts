// 由 scripts/ui-api.ts 生成，不要手改：改组件的 props 或 JSDoc 后跑 node scripts/ui-api.ts
export type ApiProp = { name: string; type: string; required: boolean; default?: string; doc?: string; deprecated?: true; use?: string }

export const API: Record<string, ApiProp[]> = {
  "AiMark": [
    {
      "name": "state",
      "type": "'rest' | 'think' | 'search' | 'write' | 'done' | 'fail'",
      "required": false,
      "default": "'rest'",
      "doc": "rest 静止；think 思考、search 查资料、write 输出，循环播放；done 拼成对勾、fail 拼成叉，播一次停住"
    },
    {
      "name": "size",
      "type": "number",
      "required": false,
      "default": "16",
      "doc": "同 `Icon` 的 size"
    },
    {
      "name": "color",
      "type": "ColorToken",
      "required": false,
      "default": "'muted-foreground'",
      "doc": "rest 与 fail 的颜色 token；其余状态固定用 ai 与 ai-dot"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距、self）；不改颜色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试标识；画布另带一个写明状态的 `${testID}-playing`、`-still`、`-rest`、`-done`、`-fail`"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "图标单独表达含义时给，才会进读屏树；工作中同时报忙碌"
    }
  ],
  "Alert": [
    {
      "name": "tone",
      "type": "AlertTone",
      "required": false,
      "default": "'neutral'",
      "doc": "语气，按严重程度选，不同程度别都用 warning"
    },
    {
      "name": "title",
      "type": "string",
      "required": false,
      "doc": "一行粗体标题；有标题时正文降为次要色，操作放在正文下面"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "正文：一句话文案，或自己排的文字节点；长了换行"
    },
    {
      "name": "icon",
      "type": "IconName",
      "required": false,
      "doc": "行首图标，默认按语气取（同 StatusIcon）：说明是 i，成功是勾，警告是三角，出错是圆圈感叹号"
    },
    {
      "name": "actions",
      "type": "JSX.Element",
      "required": false,
      "doc": "操作按钮（库的 Button，sm 用 xs、md 用 sm）：没有标题时在右侧，有标题时在正文下面；手机上默认在正文下面"
    },
    {
      "name": "variant",
      "type": "'default' | 'inline'",
      "required": false,
      "default": "'default'",
      "doc": "操作的排法：default 桌面放在正文右侧、手机放在正文下面；inline 手机上也放在正文右侧、整条一行：一句短文案配一个短按钮（吸顶区的状态横幅）， 文案长了照常换行，按钮垂直居中。桌面两者相同；有 title 时操作总在正文下面"
    },
    {
      "name": "inline",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，改用 `variant=\"inline\"`（component-standard §1：显示形态不用布尔值，改用 variant 或专门的枚举名）；两者都给时以 variant 为准。",
      "deprecated": true,
      "use": "variant=\"inline\""
    },
    {
      "name": "dismissible",
      "type": "boolean",
      "required": false,
      "default": "false",
      "doc": "行尾给一个关闭钮，点了调 onDismiss；提示条显不显示由调用方决定"
    },
    {
      "name": "onDismiss",
      "type": "() => void",
      "required": false,
      "doc": "点了关闭钮"
    },
    {
      "name": "dismissLabel",
      "type": "string",
      "required": false,
      "doc": "关闭钮的读屏名，默认「关闭」"
    },
    {
      "name": "returnFocus",
      "type": "() => { focus(): void } | undefined",
      "required": false,
      "doc": "用键盘按了关闭钮或操作按钮、提示条跟着收掉时，焦点交给谁：接着要用的那个控件。不给的话焦点没了着落，下一次 Tab 从窗口开头走起"
    },
    {
      "name": "announce",
      "type": "AlertAnnounce",
      "required": false,
      "doc": "出现与内容变化时读屏怎么宣读；默认 destructive 是 assertive，其余 polite"
    },
    {
      "name": "size",
      "type": "'xs' | 'sm' | 'md'",
      "required": false,
      "default": "'md'",
      "doc": "xs 嵌入卡内，无底色和内边距；sm 用在窄栏，md 为页面级"
    },
    {
      "name": "surface",
      "type": "'default' | 'inverse'",
      "required": false,
      "default": "'default'",
      "doc": "inverse 放在主色实底上，图标、文字与关闭钮统一使用对应的前景色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识；标题是 `${testID}-title`，正文 `${testID}-text`，关闭钮 `${testID}-dismiss`"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距、宽度）"
    }
  ],
  "Avatar": [
    {
      "name": "name",
      "type": "string",
      "required": true,
      "doc": "没有图片时的首字取自它：中日韩名取第一个字，拉丁字母名取前两个字母（多词取前两个词的首字母，大写），size ≤ 20 只取一个"
    },
    {
      "name": "src",
      "type": "string",
      "required": false,
      "doc": "图片地址。不给、没加载出来时露首字或人像剪影"
    },
    {
      "name": "placeholder",
      "type": "ImageAsset",
      "required": false,
      "doc": "默认头像图：没给 `src`、没加载出来时露它，代替首字和人形。图自己带底色，按头像形状裁，不描边"
    },
    {
      "name": "size",
      "type": "number",
      "required": false,
      "doc": "边长；桌面默认 28，手机 40"
    },
    {
      "name": "shape",
      "type": "'circle' | 'rounded'",
      "required": false,
      "doc": "默认 circle 正圆，用于列表和身份栏。展开查看大图可用 rounded 圆角方形，圆角随边长分档，最大 14 点。 两种形状的角标都对位：圆上落在圆周 45° 处，圆角方形贴外框角"
    },
    {
      "name": "self",
      "type": "boolean",
      "required": false,
      "doc": "当前坐席自己的头像：主色底（「我的」，ADR 0016 允许的品牌位置），和其他坐席的中性灰区分开"
    },
    {
      "name": "badge",
      "type": "JSX.Element",
      "required": false,
      "doc": "右下角的角标（在线点、渠道）：圆头像上中心落在圆周右下 45° 处，圆角方形贴右下角"
    },
    {
      "name": "topBadge",
      "type": "JSX.Element",
      "required": false,
      "doc": "右上角的角标，可与右下角 badge 同时显示（在线状态和来源渠道）：圆头像上中心落在圆周右上 45° 处，圆角方形贴右上角"
    },
    {
      "name": "colorSeed",
      "type": "string",
      "required": false,
      "doc": "按人取色的种子：人的稳定 id（客户 member_id，坐席 `agent:<agent_id>`），经 toneIndex 取 letter-bg-N / letter-fg-N， 同一个人各处同色，和消息里的人名色（authorColor）同一个号。不给或空串时是中性 avatar 色（self 是主色底）"
    },
    {
      "name": "colorIndex",
      "type": "number",
      "required": false,
      "doc": "直接指定第几号色（覆盖 colorSeed 取到的号）：会话内两人撞色时顺延用，顺延由调用方算"
    },
    {
      "name": "colors",
      "type": "readonly [ColorToken, ColorToken]",
      "required": false,
      "doc": "直接给底色与前景色（优先于 colorSeed / colorIndex），一般不用"
    },
    {
      "name": "tone",
      "type": "readonly [ColorToken, ColorToken]",
      "required": false,
      "doc": "旧名，改用 `colors`：别的组件里 tone 都是语义色。",
      "deprecated": true,
      "use": "colors"
    },
    {
      "name": "person",
      "type": "boolean",
      "required": false,
      "doc": "没有图片时总是露出实心人像剪影（还不知道是谁的占位，如未识别的来电）。不给时露首字，名字里一个字母数字都没有（空名、纯符号） 才自动退成剪影，不露「?」。剪影是头 + 肩、贴底裁在头像的形状里（macOS 通讯录的占位头像），用前景色画"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "给了就是可点头像：整个头像是按钮，悬停、按下在脸上盖一层，照片盖中间灰，首字盖 hover-tint / selected-tint， 自己的主色底换深一档；触屏只有按下，都不缩放（ADR 0020）。键盘可聚焦、画焦点环，Enter / 空格触发"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "可点头像的读屏名，也是桌面端的悬停提示（「查看客户详情：黄诗涵」）。不给时读 name，不出提示。"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "旧名，改用 `accessibilityLabel`；两个都给时以 accessibilityLabel 为准。",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "hovered",
      "type": "boolean",
      "required": false,
      "doc": "由外部控制悬停的样子：头像和旁边的名字打开同一处、共用一个悬停态时给，名字被悬停时头像一起变。给了就不再跟头像自身的悬停"
    },
    {
      "name": "ring",
      "type": "boolean",
      "required": false,
      "doc": "旧写法，现在没有效果：悬停只在脸上盖一层，不再在头像外画环（和键盘焦点环分不开）。 已弃用，去掉即可",
      "deprecated": true
    },
    {
      "name": "ringed",
      "type": "boolean",
      "required": false,
      "doc": "旧名，改用 `hovered`。",
      "deprecated": true,
      "use": "hovered"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "doc": "可点头像打开的是可收起的面板时给：读屏读展开 / 收起"
    },
    {
      "name": "pressed",
      "type": "boolean",
      "required": false,
      "doc": "可点头像的打开态：它打开的浮层、面板开着时，脸上一直盖着一层"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "可点头像现在点不了：整个头像压到 40%，不响应按下、不进 Tab 顺序，读屏读 disabled。原因写在旁边"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距、self），不改颜色和尺寸"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "onImageError",
      "type": "(src: string) => void",
      "required": false,
      "doc": "图片加载失败时调用，参数是失败的地址：调用方可据此换一张备用图（如配置的头像失效时换回默认头像）"
    },
    {
      "name": "fallbackTestID",
      "type": "string",
      "required": false,
      "doc": "兜底图（人形或首字）自己的 testID；人形时里面的剪影另有 `<fallbackTestID>-person`，测试据此区分首字与人形"
    }
  ],
  "AvatarCropper": [
    {
      "name": "src",
      "type": "string | null",
      "required": true,
      "doc": "要裁的图（`URL.createObjectURL(file)` 或网址）；null 时对话框关着"
    },
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "对话框标题。这里的文案都由调用方给，库不碰 i18n"
    },
    {
      "name": "confirmLabel",
      "type": "string",
      "required": true,
      "doc": "确认按钮的字（「使用」）"
    },
    {
      "name": "cancelLabel",
      "type": "string",
      "required": true,
      "doc": "取消按钮的字"
    },
    {
      "name": "zoomLabel",
      "type": "string",
      "required": true,
      "doc": "缩放滑条的读屏名（「缩放」）"
    },
    {
      "name": "areaLabel",
      "type": "string",
      "required": true,
      "doc": "裁剪区的读屏名（「拖动调整位置」）"
    },
    {
      "name": "hint",
      "type": "string",
      "required": false,
      "doc": "标题下的一行说明（格式、大小）"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "确认后调用方在上传：确认钮转圈，图不再跟着动。取消、Esc、点外面照常能用，都走 onCancel，由调用方中断上传"
    },
    {
      "name": "busy",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 loading",
      "deprecated": true,
      "use": "loading"
    },
    {
      "name": "onCancel",
      "type": "() => void",
      "required": true,
      "doc": "要关掉（取消、Esc、点外面）。上传中也会来：中断上传，再把 src 设成 null"
    },
    {
      "name": "onConfirm",
      "type": "(crop: CropRect) => void",
      "required": true,
      "doc": "按了确认：给原图像素里的正方形，交给 `renderCrop` 出图"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在对话框上；里面是 `${testID}-area`、`-zoom`、`-confirm`、`-cancel`、`-broken`"
    }
  ],
  "Badge": [
    {
      "name": "count",
      "type": "number",
      "required": false,
      "doc": "计数；0 不显示。`dot` 不看它；`overlay` 给了就在大于 0 时亮，读屏念条数，不给由调用方控制显隐",
      "default": "0"
    },
    {
      "name": "variant",
      "type": "BadgeVariant",
      "required": false,
      "default": "'soft'",
      "doc": "计数的样子，或者换成一个圆点。放进收起的侧栏时自动变成 `overlay`"
    },
    {
      "name": "tone",
      "type": "BadgeTone | BadgeDotTone",
      "required": false,
      "default": "'brand'",
      "doc": "色调。只靠颜色分不清两种圆点，旁边要有字（`success` 只给圆点用，计数写它按 brand 画）"
    },
    {
      "name": "size",
      "type": "'xs' | 'sm'",
      "required": false,
      "default": "'sm'",
      "doc": "圆点的大小：sm 是 8pt 提醒点；xs 是 6pt，放在计时、状态文字旁边。计数不看它"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏念的完整说法（「3 条待处理留言」）。计数不给就只念数字；圆点单独出现时必须给，旁边已经写着同样的字就不给，免得念两遍"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "旧写法，效果一样 已弃用，用 `accessibilityLabel`",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "dot",
      "type": "boolean",
      "required": false,
      "doc": "旧写法，效果和 `variant=\"dot\"` 一样；和 `ring` 一起给等于没给条数的 `variant=\"overlay\"` 已弃用，用 `variant=\"dot\"`",
      "deprecated": true,
      "use": "variant=\"dot\""
    },
    {
      "name": "ring",
      "type": "boolean",
      "required": false,
      "doc": "旧写法，效果和 `variant=\"overlay\"` 一样 已弃用，用 `variant=\"overlay\"`",
      "deprecated": true,
      "use": "variant=\"overlay\""
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的 testID；圆点另有 `${testID}-fill`，叠角时外圈是 `${testID}-ring`"
    }
  ],
  "BarList": [
    {
      "name": "items",
      "type": "readonly BarListItem[]",
      "required": true,
      "doc": "各行，从上到下"
    },
    {
      "name": "labelWidth",
      "type": "number",
      "required": false,
      "default": "96",
      "doc": "名称列的宽（pt）；名称放不下截断，悬停看全名"
    },
    {
      "name": "onActiveChange",
      "type": "(index: number | null) => void",
      "required": false,
      "doc": "指向的行变了（移出为 null）：图上方有读数行时据此换字"
    },
    {
      "name": "onOpen",
      "type": "(key: string) => void",
      "required": false,
      "doc": "点一行，或聚焦后按回车；给了它每行就是一个按钮"
    },
    {
      "name": "target",
      "type": "BarTarget",
      "required": false,
      "doc": "目标线：一条竖虚线贯穿全部行，牌子在上方。没达标的行条换警示色、数值前加记号（只想标数值给 missed: 'value'），默认色是品牌色； 数值单独一列、右对齐，items 换了顺序时整行滑到新位置"
    },
    {
      "name": "legend",
      "type": "boolean",
      "required": false,
      "default": "true",
      "doc": "有目标线时上方的图例；页面别处已经说清楚就关掉"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（宽度、外边距），默认撑满父容器"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识"
    }
  ],
  "Button": [
    {
      "name": "variant",
      "type": "ButtonVariant",
      "required": false,
      "doc": "按钮外观，默认 secondary，主要操作用 primary。",
      "default": "'secondary'"
    },
    {
      "name": "size",
      "type": "ButtonSize",
      "required": false,
      "doc": "尺寸档，默认 sm；inline 用来嵌在一行文字内。",
      "default": "'sm'"
    },
    {
      "name": "tone",
      "type": "ButtonTone",
      "required": false,
      "doc": "语义色调，只改颜色、不改形状；只认语义，不开放任意颜色类"
    },
    {
      "name": "ink",
      "type": "'brand'",
      "required": false,
      "doc": "主色字，只配 ghost：表格、列表行尾的文字操作（查看、编辑）。平常只有字，停上去出一层淡底和一圈主色边，按下边再深一档，和危险色的 ghost 同一套。和 `tone` 一起给时按 `tone`"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "禁用后停止响应按压，并向读屏报告禁用状态。"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "提交中：转圈盖在字上，有图标的换掉图标；期间不可再点，宽度不变"
    },
    {
      "name": "done",
      "type": "boolean | number",
      "required": false,
      "doc": "操作后留在原处、没有别的成功提示时用。每次开始前设回 false，这次成功才设为 true，失败照常显示错误。 按一下当场就做完、中间没有 loading 的，给成功了几次：每加一次打一回勾（同一下里先设 false 再设 true，等于没变）。 等 loading 结束才打勾、读出「完成」，1.5 秒后恢复。按钮文字和读屏名不变",
      "default": "0"
    },
    {
      "name": "loadingIcon",
      "type": "IconRender",
      "required": false,
      "doc": "loading 时替换转圈的图标，拿到尺寸与颜色。不传就是转圈"
    },
    {
      "name": "onPress",
      "type": "(event: PressEvent) => void",
      "required": false,
      "doc": "带按下事件（读修饰键：⌥ 点击）"
    },
    {
      "name": "round",
      "type": "boolean",
      "required": false,
      "doc": "胶囊（全圆角）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "按钮根节点的测试标识。"
    },
    {
      "name": "labelTestID",
      "type": "string",
      "required": false,
      "doc": "文字自己的 testID（测试读按钮上的动态文字）"
    },
    {
      "name": "labelClass",
      "type": "string",
      "required": false,
      "doc": "文字自己的字号与颜色类（字号带行高），给标题式按钮（TitleSelect）用：字号要落在文字这一层， 子元素再套一层大字号的 Text 会被外层的行高夹住、下伸部（g、y）被裁掉"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "辅助技术读出的动作名称。"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "补充宽度、伸缩等布局类。"
    },
    {
      "name": "align",
      "type": "'center' | 'start'",
      "required": false,
      "doc": "内容怎么排：center（默认）；start 靠左，给被 class 撑宽（flex-1）、文字是一句话的按钮（话后小记倒计时），居中会让文字随长度左右漂"
    },
    {
      "name": "icon",
      "type": "IconName | IconRender",
      "required": false,
      "doc": "文字前的图标：库图标名，或自带图标的渲染函数（应用自己的图标集，拿到尺寸与前景色）；提交中换成 loader"
    },
    {
      "name": "trailingIcon",
      "type": "IconName",
      "required": false,
      "doc": "文字后的图标（展开的 chevron 等）"
    },
    {
      "name": "iconColor",
      "type": "ColorToken",
      "required": false,
      "doc": "图标颜色，默认跟变体的前景色"
    },
    {
      "name": "tooltip",
      "type": "TooltipContent | null",
      "required": false,
      "doc": "悬停提示，被禁用时写原因。不给时，按钮的字放不下、出了省略号，悬停显示全文；传 null 一律不显示"
    },
    {
      "name": "shortcut",
      "type": "string | null",
      "required": false,
      "doc": "快捷键，排在提示右侧"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "doc": "控制展开的按钮（展开 / 收起）报给读屏的展开态"
    },
    {
      "name": "autoFocus",
      "type": "boolean",
      "required": false,
      "doc": "所在的对话框打开时，焦点先落在它上面：给危险确认里的「取消」，回车不会误执行。里面有输入框时还是先进输入框"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "根节点（交还焦点用）"
    },
    {
      "name": "returnFocus",
      "type": "() => { focus(): void } | undefined",
      "required": false,
      "doc": "按完自己就收走的（删掉一行、清空、换层）：收走那一刻键盘焦点还在它上面，就交给这个，例如顶上来的那一行的删除钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起。鼠标按的不动焦点"
    },
    {
      "name": "pressed",
      "type": "boolean",
      "required": false,
      "doc": "打开 / 按下态：它打开的菜单开着时，停在按下那一档的底色；没有底的 subtle 换成正文色（component-standard.md §3 打开）"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "按钮中展示的文字或自定义内容。"
    }
  ],
  "CallPanelHeader": [
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "表头的标题：来电状态，或拨号用的热线"
    },
    {
      "name": "subtitle",
      "type": "string",
      "required": false,
      "doc": "标题下面一行小字：外显号码"
    },
    {
      "name": "meta",
      "type": "string",
      "required": false,
      "doc": "行尾的小字：来电打的是哪条热线。最多占表头的六成，长了自己省略"
    },
    {
      "name": "icon",
      "type": "IconName | IconRender",
      "required": false,
      "doc": "标题前的图标，14，成功色。给图标名；应用自己的 SVG 传函数，按收到的大小和颜色画"
    },
    {
      "name": "actions",
      "type": "JSX.Element",
      "required": false,
      "doc": "行尾的操作（关闭、收起）。给了表头就从 40 加高到 48"
    },
    {
      "name": "returnFocus",
      "type": "() => { focus(): void } | undefined",
      "required": false,
      "doc": "用键盘按了表头里的操作、面板跟着收起时，焦点交给谁：打开面板的那颗按钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "表头根节点的标识"
    },
    {
      "name": "subtitleTestID",
      "type": "string",
      "required": false,
      "doc": "小字那一行的标识"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "只放布局：外边距、伸缩"
    }
  ],
  "Card": [
    {
      "name": "variant",
      "type": "CardVariant",
      "required": false,
      "default": "'outline'",
      "doc": "`tile`：`plane` 上的看板小卡，桌面带细描边，手机带投影。 `outline`：白底上的同层分组，带描边。 `muted`：说明和空数据框，浅灰底、没有边。 `dashed`：「新建」那张：虚线框、没有底色，内容居中，和其他卡排在一起。 圆角桌面都是 14；手机 tile、muted、dashed 18，outline 24"
    },
    {
      "name": "size",
      "type": "CardSize",
      "required": false,
      "default": "'md'",
      "doc": "内边距：桌面 `md` 21、`sm` 16、`xs` 12 × 8；手机 16、12、8 × 4，手机 md 可用 m-card-inset 调整。`xs` 给一两行字的紧凑状态卡"
    },
    {
      "name": "tone",
      "type": "'neutral' | 'success'",
      "required": false,
      "default": "'neutral'",
      "doc": "outline 的描边与底色；success 标出需要关注的状态"
    },
    {
      "name": "surface",
      "type": "'default' | 'secondary' | 'inverse'",
      "required": false,
      "default": "'default'",
      "doc": "outline 默认随语气染底，secondary 用中性底强调描边，inverse 用主色实底"
    },
    {
      "name": "selected",
      "type": "boolean",
      "required": false,
      "default": "false",
      "doc": "当前项（打开着的那张、正在播的录音、定位到的那条记录）：整张再铺一层淡底，边和内容不动。可按的卡片读屏念「已选中」"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "给有名称的分组（例如热线）标注读屏名，子控件保留各自的角色。可按的卡片一定要给：名称、状态和关键数字连成一句"
    },
    {
      "name": "gap",
      "type": "number",
      "required": false,
      "doc": "子元素之间的间距，md 默认桌面 13、触控 12，sm 8、xs 2，flush 时 0"
    },
    {
      "name": "flush",
      "type": "boolean",
      "required": false,
      "default": "false",
      "doc": "不加内边距：内容自带行内边距时用（折叠行 DisclosureRow、列表行、通栏分隔的行），只要外框、底色与圆角。 行要裁进圆角时再加 `class=\"overflow-hidden\"`"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "外框的布局类（宽度、外边距、flex），不改颜色。可按的卡片里内容怎么排写 contentClass"
    },
    {
      "name": "contentClass",
      "type": "string",
      "required": false,
      "doc": "内容怎么排，例如 `justify-between`、`flex-row items-center`。不可按的卡片写在 class 里也一样"
    },
    {
      "name": "height",
      "type": "number",
      "required": false,
      "doc": "固定高：同一排、同一片的卡片一样高。不给就随内容"
    },
    {
      "name": "borderTone",
      "type": "'success' | 'warning' | 'destructive'",
      "required": false,
      "doc": "只换描边的颜色，标出要处理的那张（严重、提醒）；选中、悬停时照样画，加上、去掉时内容不挪位置。只靠颜色看不出来，卡片里还要有文字或图标"
    },
    {
      "name": "classList",
      "type": "Record<string, boolean | null | undefined>",
      "required": false,
      "doc": "随状态切换的布局类；标出当前项用 `selected`，不在这里换底色"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "整张可按：悬停、按下有底色，Tab 能停，回车和空格执行。内容里放库的控件各管各的，按它们不会触发这里，禁用、加载中也一样； 自己写的 `View disabled` 不在此列（按下会落到卡片上），改用库的控件或放进 actions。 点卡片弹气泡：放进 `Popover` 的 trigger，把它给的 `press` 传进来"
    },
    {
      "name": "onDoublePress",
      "type": "() => void",
      "required": false,
      "doc": "双击才打开的卡片（单击只把焦点移过来），键盘回车照样执行；手机没有双击，点一下就执行。和 onPress 一起给时，单击走 onPress"
    },
    {
      "name": "role",
      "type": "'button' | 'link'",
      "required": false,
      "default": "'button'",
      "doc": "可按时的角色：button（默认）/ link（打开外部页面）"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "default": "false",
      "doc": "卡片弹出的内容开着（`Popover` 的 `open()`）：底色停在按下那一档，读屏念「已展开」"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "default": "false",
      "doc": "不能按：内容 40%，不响应按下和 Tab。为什么不能按写在卡里。actions 和右键照常，要一起停用就给 actions 里的控件也传 disabled"
    },
    {
      "name": "onContextMenu",
      "type": "(e: ContextMenuEvent) => void",
      "required": false,
      "doc": "右键：在 `e.pagePosition` 弹菜单，落在 actions 上、卡片不能按时也一样。网页、Windows、Linux、Android 上焦点在卡片时按 Shift+F10 也会来， macOS 没有这个键；只给它、没给 onPress 的卡片 Tab 停不上去。所以菜单里的操作在 actions 里也要有入口（「更多」）"
    },
    {
      "name": "actions",
      "type": "JSX.Element",
      "required": false,
      "doc": "右上角的独立操作（「更多」、开关）：和内容的第一行对齐，按它不触发整张卡，读屏和 Tab 里是单独一项。 第一行会被它压住，把第一行写进 header，右边会自动让出位置"
    },
    {
      "name": "actionsInset",
      "type": "number",
      "required": false,
      "doc": "actions 离上边和右边多远。不给时等于卡片的内边距，flush 是 8；flush 时内容自己排内边距，这里给同一个数，操作才和内容对齐"
    },
    {
      "name": "header",
      "type": "JSX.Element",
      "required": false,
      "doc": "内容的第一行（名称、状态），右边让出 actions 的宽；没有 actions 时和写在 children 最前面一样"
    },
    {
      "name": "tooltip",
      "type": "string",
      "required": false,
      "doc": "悬停提示：点了会发生什么，或者点不了的原因。手机没有悬停，原因还要写在卡里"
    },
    {
      "name": "onFocus",
      "type": "() => void",
      "required": false,
      "doc": "主按压区拿到焦点"
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false,
      "doc": "主按压区失去焦点"
    },
    {
      "name": "onFocusIn",
      "type": "() => void",
      "required": false,
      "doc": "焦点进到卡片里：主按压区、内容里的控件、角上的操作都算，在它们之间移动不重复触发"
    },
    {
      "name": "onFocusOut",
      "type": "() => void",
      "required": false,
      "doc": "焦点离开整张卡片"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "拿外框节点：滚动到可见（reveal）、量位置。可按的卡片给的是主按压区，可以让它获得焦点"
    },
    {
      "name": "onLayout",
      "type": "(event: { bounds: Bounds }) => void",
      "required": false,
      "doc": "外框尺寸变化：按卡宽决定内容排法（图表刻度、放不下时换下拉）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识。可按的卡片给主按压区（按下、读屏、焦点都在它上面），外框是 `${testID}-frame`"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "卡里的内容，竖排"
    }
  ],
  "Cascader": [
    {
      "name": "testID",
      "type": "string",
      "required": true,
      "doc": "触发器的测试标识；浮层、搜索框、列表、清除钮在它后面加 `-popup`、`-search`、`-list`、`-clear`"
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "字段名：无障碍名、面包屑根（「‹ 分类」）"
    },
    {
      "name": "tree",
      "type": "readonly CascaderNode[]",
      "required": true,
      "doc": "分类树，一项的 children 为空就是叶子"
    },
    {
      "name": "value",
      "type": "readonly string[]",
      "required": true,
      "doc": "已选叶子的完整路径（从根到叶的 value）"
    },
    {
      "name": "onChange",
      "type": "(path: string[]) => void",
      "required": true,
      "doc": "只在选中叶子时回调；clearable 时清除回调 []"
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": false,
      "doc": "没选时显示的占位文字，默认用字段名"
    },
    {
      "name": "searchPlaceholder",
      "type": "string",
      "required": false,
      "doc": "浮层里搜索框的提示文字，默认「输入关键字搜索」"
    },
    {
      "name": "emptyText",
      "type": "string",
      "required": false,
      "doc": "树为空时的提示"
    },
    {
      "name": "invalid",
      "type": "boolean",
      "required": false,
      "doc": "出错：触发器画红边，并报给读屏；错误文字由 Field 给"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "禁用：点了不弹出，照常显示已选的路径"
    },
    {
      "name": "clearable",
      "type": "boolean",
      "required": false,
      "doc": "选了值以后可清空：箭头换成清除钮"
    },
    {
      "name": "variant",
      "type": "'field' | 'ghost'",
      "required": false,
      "doc": "`field`（默认）：表单里的选择框，撑满所在行。`ghost`：没有底，悬停才有，按内容收缩（描述列表里就地改值）"
    }
  ],
  "ChartFrame": [
    {
      "name": "state",
      "type": "ChartState",
      "required": true,
      "doc": "只有 ready 才建里面的图。换筛选、刷新时已经有图，保持 ready，图会从旧数据变到新数据"
    },
    {
      "name": "onRetry",
      "type": "() => void",
      "required": false,
      "doc": "重试，error 时显示按钮；不给就没有按钮"
    },
    {
      "name": "retrying",
      "type": "boolean",
      "required": false,
      "doc": "重试正在进行"
    },
    {
      "name": "title",
      "type": "string",
      "required": false,
      "doc": "这个状态的标题，默认库内文案"
    },
    {
      "name": "description",
      "type": "string",
      "required": false,
      "doc": "标题下的一句说明，例如什么时候能看到；用于 empty、pending"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "高度要由外面给定（类或父容器），各个状态占同一块地方，切换时页面不跳；默认 flex-1",
      "default": "'flex-1'"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识；各个状态是 `${testID}-loading`、`-error`、`-empty`、`-pending`"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true,
      "doc": "图本身，只在 ready 时建"
    }
  ],
  "ChartLegend": [
    {
      "name": "items",
      "type": "readonly ChartLegendItem[]",
      "required": true,
      "doc": "各类，一类一行，顺序同图上的段"
    },
    {
      "name": "active",
      "type": "string | null",
      "required": false,
      "doc": "亮着的那一行的 key，null 是没有。和图用同一个值，指着哪边两边都亮"
    },
    {
      "name": "onActiveChange",
      "type": "(key: string | null) => void",
      "required": false,
      "doc": "指向、点或聚焦的行变了；手机上靠点，要同时给 onOpen 才点得了。移出后回到键盘停着的那一行，没有就是 null；失焦、或者这一行从数据里撤走时也是 null。只撤图例自己选的：外面改选过的 active 不动；报过、外面还没照做的，撤的时候把外面亮着的那一项报回来，值和 active 一样也会报这一次，回调里有请求或埋点的先比一下"
    },
    {
      "name": "onOpen",
      "type": "(key: string) => void",
      "required": false,
      "doc": "点一行，或聚焦后按回车"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类。给了高度（h-60、flex-1）就能滚动：亮着的那一行会滚进来，行少时上下居中"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识"
    }
  ],
  "ChatBubble": [
    {
      "name": "side",
      "type": "ChatSide",
      "required": true,
      "doc": "哪一方的消息：incoming 对方，outgoing 我方；决定底色、字色和收角的一侧"
    },
    {
      "name": "first",
      "type": "boolean",
      "required": false,
      "doc": "一组的第一条：气泡外上方写组头（名字，时间按 timePlacement），组内其余气泡不写。 相邻消息靠发送人的角收小。first、last 都不给时是独立的一条，四角完整，也写组头"
    },
    {
      "name": "last",
      "type": "boolean",
      "required": false,
      "doc": "一组的最后一条：下面靠发送人的角恢复完整"
    },
    {
      "name": "variant",
      "type": "'filled' | 'attachment' | 'compact' | 'media'",
      "required": false,
      "doc": "filled（默认）是左右气泡：对方用中性底 bubble-other，我方用皮肤的浅色或深色 bubble-self；消息流不铺底色； attachment 放文件行、音视频、卡片消息：同 filled 的底与内边距，内容直接就是气泡内容（不再嵌一层卡片）； compact 缩小纵向内边距并保留 1pt 描边；media 的单张图片铺到气泡边缘，和正文共用成组圆角",
      "default": "'filled'"
    },
    {
      "name": "tone",
      "type": "ChatBubbleTone",
      "required": false,
      "default": "'neutral'",
      "doc": "描边的语气：沿气泡边描一圈，不占位，不改气泡尺寸，结果晚到也不重排（compact 本来就有描边，只换颜色）。 颜色之外还要有文字说明是什么（质检标签放 ChatMessage 的 footer）"
    },
    {
      "name": "author",
      "type": "string",
      "required": false,
      "doc": "组头里的名字（正文色、中等字重），在气泡外上方；只在组首给。自己发的由应用写「我」"
    },
    {
      "name": "authorTestID",
      "type": "string",
      "required": false,
      "doc": "组头里名字的 testID"
    },
    {
      "name": "authorTag",
      "type": "string",
      "required": false,
      "doc": "名字后的发送方角色，名字与角色之间画分隔圆点（名字、圆点、AI）：只给靠位置分不出来的角色（AI、系统这类和坐席同在我方一侧、不是真人坐席的）， 客户、坐席由位置区分。只跟着 author 显示；角色由应用按发送方枚举给，不按名字推断"
    },
    {
      "name": "authorTagTestID",
      "type": "string",
      "required": false,
      "doc": "角色的 testID"
    },
    {
      "name": "quote",
      "type": "JSX.Element",
      "required": false,
      "doc": "引用块（ChatReplyReference）：在正文之上，单独占一行、撑满气泡的内容宽。没有引用时不给（给了就留出与正文的间距）"
    },
    {
      "name": "selected",
      "type": "boolean",
      "required": false,
      "doc": "选中（通话转写里正播到的一句、定位到的一句）：底色加深一档，描一圈控件边。会切换的气泡一直给布尔值，描边的位置先留好，切换时不挪字"
    },
    {
      "name": "current",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `selected`",
      "deprecated": true,
      "use": "selected"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "给了气泡就是按钮：悬停、按下变深，鼠标、Return、Space 都能激活"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名；给了 onPress 时写清是哪一句，不给时读里面的文字"
    },
    {
      "name": "tooltip",
      "type": "string",
      "required": false,
      "doc": "气泡的悬停提示；不给时，没写出时间的气泡提示 `timeTooltip`"
    },
    {
      "name": "borderClass",
      "type": "string",
      "required": false,
      "doc": "已弃用，用 `tone`：不再收颜色类",
      "deprecated": true,
      "use": "tone"
    },
    {
      "name": "time",
      "type": "string",
      "required": false,
      "doc": "时间（应用格式化，如「18:06」），写在哪由 timePlacement 定"
    },
    {
      "name": "timePlacement",
      "type": "'header' | 'beside'",
      "required": false,
      "doc": "header（默认）写在组头里，只有组首显示，组内其余气泡悬停看 timeTooltip； beside 每条都写在气泡外、朝消息区中间的一侧，对着气泡最后一行，我方排在送达状态外侧（「18:06 ✓✓ 气泡」），组头只留名字"
    },
    {
      "name": "timeTooltip",
      "type": "string",
      "required": false,
      "doc": "完整时间（含秒）：时间的悬停提示；气泡没有写出时间时，悬停气泡本身就提示它"
    },
    {
      "name": "timeTestID",
      "type": "string",
      "required": false,
      "doc": "时间的 testID"
    },
    {
      "name": "status",
      "type": "JSX.Element",
      "required": false,
      "doc": "送达状态（ChatDeliveryIndicator size=\"sm\"），在气泡外朝消息区中间的一侧、对着气泡最后一行，只给我方消息"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "最外层的布局类（外边距、self），不改颜色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "气泡面的 testID；组头是 `${testID}-header`，描边是 `${testID}-ring`"
    },
    {
      "name": "wrapSurface",
      "type": "(surface: JSX.Element, layoutClass: string) => JSX.Element",
      "required": false,
      "doc": "包住气泡面（不含组头、气泡旁的时间和送达状态）的一层，给长按菜单这类要以气泡本身为对象的包装用：iOS 系统上下文菜单只浮起气泡、按气泡的圆角裁剪，名字和时间不跟着浮起。 包装要把收到的 class（气泡面在行里的伸缩约束）放到自己最外层"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true,
      "doc": "正文、图片或附件；文字颜色用 `chatTextClass(side, selected)`"
    }
  ],
  "ChatCollapsibleMessage": [
    {
      "name": "open",
      "type": "boolean",
      "required": true,
      "doc": "是否展开（受控：应用按消息 key 记住，列表复用格子时不丢）"
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "required": true,
      "doc": "点了展开、收起：把新值写回 `open`"
    },
    {
      "name": "maxHeight",
      "type": "number",
      "required": false,
      "doc": "收起时最多露出的高度（pt），默认 240（约 12 行正文）；内容不超过它就不出「展开」",
      "default": "240"
    },
    {
      "name": "showMoreLabel",
      "type": "string",
      "required": true,
      "doc": "「展开全文」"
    },
    {
      "name": "showLessLabel",
      "type": "string",
      "required": true,
      "doc": "「收起」"
    },
    {
      "name": "side",
      "type": "ChatSide",
      "required": false,
      "doc": "所在气泡的一侧：outgoing（我方实色气泡）时切换钮跟气泡前景色，说明色在实色底上读不清；不在气泡里不传"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距、self），不改颜色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点；切换钮是 `${testID}-toggle`"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true,
      "doc": "正文（纯文本或 Markdown 视图）；不放图片与附件"
    }
  ],
  "ChatDatePill": [
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "日期文字，由应用按时区和语言写好：「今天」「11-23」"
    },
    {
      "name": "inset",
      "type": "number",
      "required": false,
      "doc": "左右内边距，和消息行的 `inset` 一致；手机居中摆，不用给"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距），不改颜色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "整行的 testID"
    }
  ],
  "ChatDeliveryIndicator": [
    {
      "name": "status",
      "type": "ChatDeliveryStatus",
      "required": true,
      "doc": "送达状态，一种一个图形：sending 转圈，sent 单勾，delivered 双勾，read 实心圆里一个勾，failed 红色感叹号"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "状态说明，当读屏名和悬停提示：「发送中」「已发送」「已读」；失败时写原因"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "已弃用，用 `accessibilityLabel`：这段字看不见，只给读屏和悬停提示",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "onRetry",
      "type": "() => void",
      "required": false,
      "doc": "失败时点了重发：给了才是按钮，不给就是一枚图标"
    },
    {
      "name": "retryDisabled",
      "type": "boolean",
      "required": false,
      "doc": "失败但这次不能重发（消息已过期、没有权限）：画成图标，不能点，原因写在 `accessibilityLabel`"
    },
    {
      "name": "retryLabel",
      "type": "string",
      "required": false,
      "doc": "能重发时的读屏名，如「重试」；不给时读 `accessibilityLabel`"
    },
    {
      "name": "size",
      "type": "'sm' | 'md'",
      "required": false,
      "default": "'md'",
      "doc": "sm 用在气泡旁（ChatBubble 的 status，图标 14，占 16 见方，手机 20）；md 单独用（图标 16，占 20 见方）。换状态时尺寸不变"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距、self），不改颜色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的 testID"
    }
  ],
  "ChatJumpToLatestButton": [
    {
      "name": "visible",
      "type": "boolean",
      "required": true,
      "doc": "离开底部时给 true，出没都淡入淡出"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "按钮上的字：「3 条新消息」；不给时是一颗只有箭头的圆钮"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "按钮做什么：「回到底部」，当读屏名和悬停提示；有 `label` 时读「3 条新消息，回到底部」。 不给时按旧写法认：`label` 是读屏名，`text` 是按钮上的字"
    },
    {
      "name": "text",
      "type": "string",
      "required": false,
      "doc": "已弃用，用 `label`，同时把原来的 `label` 改到 `accessibilityLabel`",
      "deprecated": true,
      "use": "label"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true,
      "doc": "点了：要不要先加载最新一页，由应用在这里决定，再滚到底"
    },
    {
      "name": "returnFocus",
      "type": "() => { focus(): void } | undefined",
      "required": false,
      "doc": "用键盘按了、按钮淡出以后，焦点交给谁：最后一条消息，或者输入框。不给的话焦点没了着落，下一次 Tab 从窗口开头走起"
    },
    {
      "name": "bottomOffset",
      "type": "number",
      "required": false,
      "default": "12",
      "doc": "离消息流底边的距离；输入区浮在消息流上时让出它的高度"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "外层定位容器的布局类（外边距），不改颜色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "按钮的 testID"
    },
    {
      "name": "labelTestID",
      "type": "string",
      "required": false,
      "doc": "按钮上的字的 testID"
    }
  ],
  "ChatMessage": [
    {
      "name": "side",
      "type": "ChatSide",
      "required": true,
      "doc": "哪一方的消息：incoming 对方在左，outgoing 我方在右"
    },
    {
      "name": "first",
      "type": "boolean",
      "required": false,
      "doc": "一组的第一条：上方留组间距 16，头像画在这条旁、与组头顶对齐；组内后续消息只隔 4"
    },
    {
      "name": "last",
      "type": "boolean",
      "required": false,
      "doc": "一组的最后一条。把同样的 first 和 last 传给 ChatBubble，控制相邻处的圆角"
    },
    {
      "name": "afterSeparator",
      "type": "boolean",
      "required": false,
      "doc": "紧跟在分隔（日期、未读提示、居中的系统行）之后：分隔自带上方留白，这里只补 6，不再叠组间距"
    },
    {
      "name": "avatar",
      "type": "JSX.Element",
      "required": false,
      "doc": "头像（只在 first 时画）：对方在左、我方在右，顶边与组头（名字、时间那一行）对齐（GoMyDesk）。 组内每条都按头像列宽留出同样的边距，气泡外缘对齐。桌面和手机两侧都画，自己的就是自己的头像"
    },
    {
      "name": "avatarSize",
      "type": "number",
      "required": false,
      "doc": "头像列宽，默认 32；0 不留头像列（只读的窄消息流），气泡贴内边距",
      "default": "32"
    },
    {
      "name": "actions",
      "type": "JSX.Element",
      "required": false,
      "doc": "悬停工具条里的操作（xs IconButton，只放图标钮：时间在组头或气泡旁、送达状态在气泡旁，不进工具条）：贴在气泡外侧（对方在右、我方在左），贴气泡底、对着气泡最后一行，排在气泡旁的时间和送达状态外侧（「工具条 18:06 ✓✓ 气泡」一条）； 浮在气泡外侧的空白里，不占位、不挪动任何东西。只在 actionsVisible 时挂载，挂上后量一次：消息区太窄、外侧放不下就不出（操作走右键菜单）"
    },
    {
      "name": "actionsVisible",
      "type": "boolean",
      "required": false,
      "doc": "工具条是否显示（悬停、键盘聚焦、翻译进行中），由应用决定"
    },
    {
      "name": "actionsTestID",
      "type": "string",
      "required": false,
      "doc": "悬停工具条的 testID"
    },
    {
      "name": "compact",
      "type": "boolean",
      "required": false,
      "doc": "窄消息流（右栏服务记录）：不出工具条（操作走右键菜单），气泡旁的时间和送达状态放进对侧留白，不挤窄气泡"
    },
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false,
      "doc": "气泡左侧的附加内容（一颗 xs 图标钮、一个勾选框），与最后一行居中对齐；对方的气泡往右让一格，下面的译文和页脚跟着让。送达、失败与重试统一用 ChatBubble 的 status"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true,
      "doc": "气泡（ChatBubble）或撤回占位这类替代内容"
    },
    {
      "name": "below",
      "type": "JSX.Element",
      "required": false,
      "doc": "气泡下方、页脚上方（译文、发送失败说明）"
    },
    {
      "name": "footer",
      "type": "JSX.Element",
      "required": false,
      "doc": "最下一行（质检标签这类挂在消息上的标记）"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "发送中：读屏报忙碌，长相由气泡旁的 ChatDeliveryIndicator 给"
    },
    {
      "name": "pending",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `loading`",
      "deprecated": true,
      "use": "loading"
    },
    {
      "name": "highlighted",
      "type": "'flash' | 'current' | 'hit' | null",
      "required": false,
      "doc": "定位（flash）：贴着气泡外沿画一圈淡入淡出的品牌描边；搜索当前命中（current）、其余命中（hit）：整行底色"
    },
    {
      "name": "animate",
      "type": "boolean",
      "required": false,
      "doc": "新到的消息播一次入场（MOTION.bubble），历史、补页、格子复用都传 false。只在挂载时读一次"
    },
    {
      "name": "inset",
      "type": "number",
      "required": false,
      "doc": "左右内边距，默认 16（与输入区对齐时由应用给）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距），不改颜色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "整行的 testID；定位时那圈描边是 `${testID}-locate`"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "整行可聚焦时的读屏名（如「林嘉怡 的消息」）"
    },
    {
      "name": "focusable",
      "type": "boolean",
      "required": false,
      "doc": "整行能不能用键盘停上去（停上去才出工具条、才能用快捷键）；同时给 `accessibilityLabel`"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "整行的视图：定位消息、交还焦点时用"
    },
    {
      "name": "bubbleRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "触控端：气泡那一块的视图（不含整行留白与头像），长按菜单按它留亮、贴着它弹出；桌面不给"
    },
    {
      "name": "onHoverChange",
      "type": "(hovered: boolean) => void",
      "required": false,
      "doc": "指针进出气泡和工具条这一块：应用据此决定 `actionsVisible`"
    },
    {
      "name": "onContextMenu",
      "type": "(e: ContextMenuEvent) => void",
      "required": false,
      "doc": "右键：应用在 `e.pagePosition` 弹这条消息的菜单"
    },
    {
      "name": "onLongPress",
      "type": "() => void",
      "required": false,
      "doc": "触控端长按（消息菜单的操作表）；桌面不给"
    },
    {
      "name": "onFocus",
      "type": "() => void",
      "required": false,
      "doc": "整行拿到键盘焦点"
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false,
      "doc": "整行失去键盘焦点"
    }
  ],
  "ChatReplyReference": [
    {
      "name": "variant",
      "type": "'message' | 'composer'",
      "required": false,
      "doc": "message：气泡里的原消息摘要，激活时调用 onPress； composer：输入区上方「回复 某人：…」条，带取消"
    },
    {
      "name": "author",
      "type": "string",
      "required": false,
      "doc": "原消息作者"
    },
    {
      "name": "side",
      "type": "ChatSide",
      "required": false,
      "doc": "引用所在气泡的一侧，未传 color 时决定竖线颜色",
      "default": "'incoming'"
    },
    {
      "name": "color",
      "type": "ColorToken",
      "required": false,
      "doc": "message 变体左侧竖线的颜色，通常取原作者的头像色号。作者和摘要使用中性文字色"
    },
    {
      "name": "preview",
      "type": "string",
      "required": false,
      "doc": "原消息摘要（文字、文件名）；图片等用 leading 放缩略图，可不给"
    },
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false,
      "doc": "摘要前的缩略图或类型图标（message 变体）"
    },
    {
      "name": "prefix",
      "type": "string",
      "required": false,
      "doc": "composer 变体作者前的动词，如「回复」"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "message 变体的原消息不可查看时禁用点击，桌面用 disabledHint 提示原因"
    },
    {
      "name": "disabledHint",
      "type": "string",
      "required": false,
      "doc": "不可查看的原因：「原消息已过期」；disabled 时当悬停提示，也进读屏名"
    },
    {
      "name": "openHint",
      "type": "string",
      "required": false,
      "doc": "message 变体的跳转操作说明，用于悬停提示和默认读屏名"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "点了引用：定位到原消息。message 不给时是一段不能点的文字，composer 不给时只显示不能点"
    },
    {
      "name": "onDismiss",
      "type": "() => void",
      "required": false,
      "doc": "composer 变体的取消；不给就没有取消钮"
    },
    {
      "name": "dismissLabel",
      "type": "string",
      "required": false,
      "doc": "取消钮的读屏名，默认「取消回复」"
    },
    {
      "name": "returnFocus",
      "type": "() => { focus(): void } | undefined",
      "required": false,
      "doc": "composer 变体用键盘取消以后，焦点交给谁：一般是输入框。不给的话焦点没了着落，下一次 Tab 从窗口开头走起"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "整块的读屏名；不给时读作者、摘要和 `openHint`（composer 读「回复 某人」）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "message 的操作在根节点，竖线为 `${testID}-mark`。composer 的可点区为 `${testID}-open`、取消钮为 `${testID}-dismiss`。摘要为 `${testID}-text`"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距），不改颜色"
    }
  ],
  "ChatSystemLine": [
    {
      "name": "continued",
      "type": "boolean",
      "required": false,
      "doc": "紧跟同类系统记录，收紧两行之间的留白。各行仍能独立搜索与定位。"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true,
      "doc": "行里的内容（时间、文字、译文、「重新编辑」这类行内操作），由应用排"
    },
    {
      "name": "highlighted",
      "type": "'flash' | 'current' | 'hit' | null",
      "required": false,
      "doc": "定位（flash）：文字外画一圈品牌描边；搜索命中（current、hit）：整行底色，同 ChatMessage"
    },
    {
      "name": "onContextMenu",
      "type": "(e: ContextMenuEvent) => void",
      "required": false,
      "doc": "右键菜单：整行都是锚点（复制、翻译这类菜单项由应用给）"
    },
    {
      "name": "onLongPress",
      "type": "() => void",
      "required": false,
      "doc": "触控端长按（菜单的操作表）；桌面不给"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名；不给时读里面的文字"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距、self），不改颜色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "整行的 testID；定位时那圈描边是 `${testID}-locate`"
    }
  ],
  "ChatSystemPill": [
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "提示文字，可以多行：「已创建工单」"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距）；和上下消息的间距由时间线决定，不改颜色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "整块的 testID"
    }
  ],
  "ChatTimelineSkeleton": [
    {
      "name": "variant",
      "type": "'initial' | 'earlier'",
      "required": false,
      "doc": "初次加载显示三条交错消息，加载更早记录时只占一行。"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距），不改颜色"
    },
    {
      "name": "style",
      "type": "StyleProp<ViewStyle>",
      "required": false,
      "doc": "给浮动的标题栏或输入框留出间距。"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "占位区的 testID；里面几块是 `${testID}-first`、`-outgoing`、`-last`，头像再加 `-avatar`，组头再加 `-header`"
    }
  ],
  "ChatUnreadDivider": [
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "分界上的字：「以下为新消息」"
    },
    {
      "name": "inset",
      "type": "number",
      "required": false,
      "doc": "左右内边距，和消息行的 `inset` 一致"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距），不改颜色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "整行的 testID"
    }
  ],
  "CheckBox": [
    {
      "name": "checked",
      "type": "boolean",
      "required": true,
      "doc": "勾上没有，由调用方保管"
    },
    {
      "name": "mixed",
      "type": "boolean",
      "required": false,
      "doc": "半选（全选列表头、树的父节点）：画横杠，读屏报 mixed；点一下的去向由 onChange 决定"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不能点：整体降到 40%，不进 Tab 顺序，悬停、按下没有反应"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名。框旁边没有看得见的字，必须给；一列里的几个写清是哪一行（「选择第 2 行」）"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "旧名，改用 `accessibilityLabel`；两个都给时以 accessibilityLabel 为准。",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "onChange",
      "type": "(checked: boolean) => void",
      "required": true,
      "doc": "回调与勾选家族一致：拿到点击后应有的新值（!checked；半选时为 true）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（外边距、自身对齐）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在点击区上；看得见的框是 `${testID}-box`"
    }
  ],
  "CheckMark": [
    {
      "name": "checked",
      "type": "boolean",
      "required": true,
      "doc": "勾上：填主色，中间画勾"
    },
    {
      "name": "mixed",
      "type": "boolean",
      "required": false,
      "doc": "半选：填主色，中间画横杠；和 checked 一起给时画横杠"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在框上"
    }
  ],
  "CheckRow": [
    {
      "name": "checked",
      "type": "boolean",
      "required": true,
      "doc": "勾上没有，由调用方保管"
    },
    {
      "name": "mixed",
      "type": "boolean",
      "required": false,
      "doc": "半选（父项部分子项勾选）：画横杠，读屏报 mixed"
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "框后面看得见的字，也是读屏名；给了 children 就只当读屏名"
    },
    {
      "name": "onChange",
      "type": "(checked: boolean) => void",
      "required": true,
      "doc": "点一下、按空格时调用，拿到应有的新值（!checked；半选时为 true）"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不能点：整行降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在整行上"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（宽、外边距、flex）。浅底左右各伸出 6，用外边距收回，框和上面的标签照样左对齐；几项横排时间距至少 12，两块点击区才不重叠"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "代替 label 摆在框后面的内容（名称加说明、标签）；不给就显示 label"
    }
  ],
  "Chevron": [
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "doc": "展开着。收起、展开各朝哪边由 `rest` 定"
    },
    {
      "name": "open",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `expanded`",
      "deprecated": true,
      "use": "expanded",
      "default": "false"
    },
    {
      "name": "size",
      "type": "number",
      "required": false,
      "default": "12",
      "doc": "图标尺寸，按图标的档位取"
    },
    {
      "name": "color",
      "type": "ColorToken",
      "required": false,
      "default": "'muted-foreground'",
      "doc": "颜色 token 名"
    },
    {
      "name": "rest",
      "type": "'right' | 'down'",
      "required": false,
      "default": "'right'",
      "doc": "收起时朝哪边：`right` 朝右，展开转 90° 朝下（内容接在这一行下面）；`down` 朝下，展开转 180° 朝上（按钮上的「更多」「收起」）"
    }
  ],
  "ChoiceChip": [
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "芯片上的字，也是读屏名"
    },
    {
      "name": "checked",
      "type": "boolean",
      "required": true,
      "doc": "选中没有，由调用方保管"
    },
    {
      "name": "onChange",
      "type": "(checked: boolean) => void",
      "required": true,
      "doc": "拿到点击后应有的新值（!checked），与 CheckBox / CheckRow 一致"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不能点：整枚降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在这组旁边"
    },
    {
      "name": "size",
      "type": "'xs' | 'sm'",
      "required": false,
      "default": "'sm'",
      "doc": "高：xs 24，放在表单里的一组原因、标签；sm 28，独立成行。手机 28、32"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（外边距、限宽、自身对齐）；放不下时文字省略"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在整枚芯片上"
    }
  ],
  "ChoiceList": [
    {
      "name": "options",
      "type": "readonly ChoiceListOption[]",
      "required": true,
      "doc": "候选，按给的顺序排"
    },
    {
      "name": "value",
      "type": "readonly string[]",
      "required": true,
      "doc": "已选的值，由调用方保管；单选也用数组，最多一个"
    },
    {
      "name": "onChange",
      "type": "(value: string[]) => void",
      "required": true,
      "doc": "点一项、移除一个标签时调用，拿到新的整组值"
    },
    {
      "name": "mode",
      "type": "'single' | 'multiple' | 'tags'",
      "required": false,
      "default": "'single'",
      "doc": "single：点一行就换成它。multiple：逐行增减，左边有勾选框。tags：每行一个勾选框，已选的在下面排成能移除的标签"
    },
    {
      "name": "fallbackNames",
      "type": "Readonly<Record<string, string>>",
      "required": false,
      "doc": "已选、但不在 options 里的值叫什么（离职的坐席），键是 value；都没有时显示 value"
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": true,
      "doc": "搜索框里的灰字，写搜什么（「搜索坐席」）"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "搜索框的读屏名。不给时读外面 `Field` 的标签，都没有就是「搜索」（placeholder 不算名字）"
    },
    {
      "name": "emptyText",
      "type": "string",
      "required": true,
      "doc": "一项都没有、搜不到时显示的一句话"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "候选还没取回来：画几行灰条，读屏报忙；已经有候选时照常显示"
    },
    {
      "name": "loadingText",
      "type": "string",
      "required": false,
      "doc": "旧名，改用 `loading`；给了非空的字就当成正在加载，只念给读屏听。两个都给时以 loading 为准。",
      "deprecated": true,
      "use": "loading"
    },
    {
      "name": "disabledText",
      "type": "string",
      "required": false,
      "doc": "不能选的行在行尾写的原因（「已在列表」），两三个字；tags 模式不显示"
    },
    {
      "name": "heading",
      "type": "string",
      "required": false,
      "doc": "搜索框和列表之间的一行小字（「全部坐席」）"
    },
    {
      "name": "invalid",
      "type": "boolean",
      "required": false,
      "doc": "没选对：外框换红色。怎么改写在外面 `Field` 的 error 里；不传时跟着那个字段，有 error 就红"
    },
    {
      "name": "height",
      "type": "number",
      "required": false,
      "default": "220",
      "doc": "列表的高（pt），不算搜索框和标签"
    },
    {
      "name": "limit",
      "type": "number",
      "required": false,
      "doc": "最多列几项，多的靠搜索找；不给就全列"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（宽、外边距、flex）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在最外层；带描边的那层是 `${testID}-frame`，搜索框是 `${testID}-search`，行是 `${testID}-item-值`，tags 模式是 `${testID}-option-值`、`${testID}-tag-值`，灰条是 `${testID}-loading`"
    }
  ],
  "Collapse": [
    {
      "name": "open",
      "type": "boolean",
      "required": true,
      "doc": "开着没有，由调用方存"
    },
    {
      "name": "header",
      "type": "JSX.Element",
      "required": false,
      "doc": "一直显示的那一行（标题、记录行），排在内容上面；不给就只有内容"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "开合的内容：第一次展开才挂载，收起后留着，再展开时是最新的。收起后里面的快捷键、计时跟着停，和切走的页面一样"
    },
    {
      "name": "returnFocus",
      "type": "() => ViewRef | undefined",
      "required": false,
      "doc": "收起时焦点还在内容里，就交给它：通常是标题那颗按钮。不给，下一次 Tab 从窗口开头走起"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "最外层的布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在最外层"
    }
  ],
  "ColumnChart": [
    {
      "name": "data",
      "type": "readonly ColumnDatum[]",
      "required": true,
      "doc": "各格的数据，按时间从左到右"
    },
    {
      "name": "max",
      "type": "number",
      "required": false,
      "doc": "满格的值；默认取数据里的最大值"
    },
    {
      "name": "describe",
      "type": "(datum: ColumnDatum) => string",
      "required": true,
      "doc": "读屏里每一格的说法（「14:00，27 个会话」）；整张图读成「名称：第一格；第二格…」"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "图的名称，只给读屏"
    },
    {
      "name": "onActiveChange",
      "type": "(index: number | null) => void",
      "required": false,
      "doc": "指向或触摸的格变了，移出或收起时为 null。可据此自绘固定高度的读数行，手机上不给时用横轴那一行显示 describe"
    },
    {
      "name": "emphasis",
      "type": "'elapsed' | 'current' | 'all'",
      "required": false,
      "default": "'elapsed'",
      "doc": "柱子的颜色，整张图只用主题色的深浅：elapsed（默认）到当前格为止是实色、当前格之后（还没到的）淡一档加同色细边，没有当前格时全部实色 （已发生的实、未到的淡）；current 只有当前格实色、其余淡；all 全部实色"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "default": "'flex-1'",
      "doc": "布局类（高度、flex），默认撑满父容器"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识；第几格是 `${testID}-column-0`（柱子再加 `-bar`），横轴标签是 `${testID}-label-0`"
    }
  ],
  "ColumnSettingsButton": [
    {
      "name": "columns",
      "type": "readonly ColumnInfo[]",
      "required": true,
      "doc": "全部列，按表格的默认顺序；列名就是清单里的字"
    },
    {
      "name": "value",
      "type": "ColumnSettings",
      "required": true,
      "doc": "各列藏没藏、排在第几，由调用方保存"
    },
    {
      "name": "locked",
      "type": "readonly string[]",
      "required": false,
      "doc": "不能藏的列键：清单里带锁，取消不掉"
    },
    {
      "name": "onChange",
      "type": "(next: ColumnSettings) => void",
      "required": true,
      "doc": "勾选变了就调，给出新的整份设置，即时生效"
    },
    {
      "name": "onReset",
      "type": "() => void",
      "required": true,
      "doc": "按「重置」时调，恢复成什么由调用方定"
    },
    {
      "name": "variant",
      "type": "'default' | 'icon'",
      "required": false,
      "default": "'default'",
      "doc": "default 图标加「列」字，放在工具行里；icon 只有图标，放在表头右端（QueryTable 的 headerAccessory），悬停提示和读屏名是「列」"
    },
    {
      "name": "iconOnly",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，改用 `variant=\"icon\"`；两个都给时以 variant 为准。",
      "deprecated": true,
      "use": "variant=\"icon\""
    },
    {
      "name": "density",
      "type": "TableDensity | Signal<TableDensity>",
      "required": false,
      "doc": "现在的行高。给了就在脚部上方出「行高」切换（标准、紧凑），存在哪由调用方定。传 Signal 是旧写法，仍可用"
    },
    {
      "name": "onDensityChange",
      "type": "(next: TableDensityValue) => void",
      "required": false,
      "doc": "切换行高时调，只给 default 或 compact"
    },
    {
      "name": "onDensity",
      "type": "(next: TableDensityValue) => void",
      "required": false,
      "doc": "已弃用，改用 `onDensityChange`；两个都给时只调 onDensityChange。",
      "deprecated": true,
      "use": "onDensityChange"
    },
    {
      "name": "open",
      "type": "boolean | Signal<boolean>",
      "required": false,
      "doc": "浮层开没开，由调用方持有时给：别处（表头右键菜单）也能打开同一个浮层，浮层仍锚在这颗按钮上。不给时自己管。传 Signal 是旧写法，仍可用"
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "required": false,
      "doc": "浮层开合时调"
    }
  ],
  "Combobox": [
    {
      "name": "testID",
      "type": "string",
      "required": true,
      "doc": "列表的测试标识；多选的「清空」「应用」在它后面加 `-clear`、`-apply`"
    },
    {
      "name": "options",
      "type": "readonly ComboboxOption[]",
      "required": true,
      "doc": "按显示顺序排列的备选项"
    },
    {
      "name": "value",
      "type": "readonly string[]",
      "required": true,
      "doc": "已选项的值，单选也传数组"
    },
    {
      "name": "multiple",
      "type": "boolean",
      "required": false,
      "doc": "多选：点一项打勾，浮层不关"
    },
    {
      "name": "live",
      "type": "boolean",
      "required": false,
      "doc": "多选即时生效（筛选条件）：每勾一项就交一次，不出底部「清空 / 应用」，浮层不关；onChange 返回 false 时这一下不算（如超出上限）。 默认多选先落草稿、点「应用」才交（表单里的多选，改完一起提交）"
    },
    {
      "name": "onChange",
      "type": "(values: string[]) => boolean | void",
      "required": true,
      "doc": "单选点一项即交；多选点「应用」才交（live 时每勾一项就交）。返回 false 时留在浮层（如超出上限）"
    },
    {
      "name": "onDone",
      "type": "(reason: 'select' | 'cancel' | 'tab') => void",
      "required": true,
      "doc": "Tab 离开时保留正常焦点顺序，确认或取消时可把焦点交还给入口"
    },
    {
      "name": "searchPlaceholder",
      "type": "string",
      "required": false,
      "doc": "搜索框的提示文字，默认「输入关键字搜索」"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "字段名，读屏念列表和搜索框时用"
    },
    {
      "name": "anchorWidth",
      "type": "number",
      "required": false,
      "doc": "触发器的宽。没给 minWidth 时和内容要的宽取大：选项读得全，最宽到窗口两边各留 8（远程搜索、加载中、没有选项时至少 220）"
    },
    {
      "name": "minWidth",
      "type": "number",
      "required": false,
      "doc": "调用方定好的宽：给了就不再按内容加宽，只和 anchorWidth 取大（那时最大 320）"
    },
    {
      "name": "matchAnchor",
      "type": "boolean",
      "required": false,
      "doc": "和触发器同宽，有选项读不全才加宽；同时给了 minWidth 时它是下限"
    },
    {
      "name": "searchable",
      "type": "boolean",
      "required": false,
      "doc": "控制搜索行是否可见，默认在选项多于十个时显示（小时、页大小这类纯数字列表传 false）"
    },
    {
      "name": "leading",
      "type": "(value: string) => JSX.Element",
      "required": false,
      "doc": "行内 label 左侧（在线点、头像）；宽度由调用方给"
    },
    {
      "name": "leadingWidth",
      "type": "(value: string) => number",
      "required": false,
      "default": "24",
      "doc": "每行 leading 占的宽（含与文字的间距 8；该行不画 leading 时 0）：判断选项文字会不会被截断（截断才出全文提示）与估内容宽时用。 各行不同（按层级缩进的分类）时要给，不给时有 leading 的每行按 24（16 图标 + 8）算"
    },
    {
      "name": "suffix",
      "type": "(value: string) => JSX.Element",
      "required": false,
      "doc": "紧跟在 label 文字后面的附加元素（不是状态点：状态点用选项的 tone，画在文字前面）；宽度由调用方给"
    },
    {
      "name": "trailing",
      "type": "(value: string) => JSX.Element",
      "required": false,
      "doc": "行内 label 右侧，单选时在行尾勾的左边（接待量、已满）；固定宽度 lane 由调用方给。里面的文字加 `MENU_CURRENT_TEXT`，当前行使用同一正文色"
    },
    {
      "name": "onSearch",
      "type": "(query: string) => void",
      "required": false,
      "doc": "异步搜索（服务端答）：给了就总出搜索行、不在本地过滤，每次输入回调（防抖由调用方做），结果换进 `options`。 打字的那一刻就把 `loading` 设成 true，别等防抖过了才设：中间这段时间，回车会选到上一次搜索的第一个"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "选项还在路上：搜索行尾转圈，读屏报忙，不写「暂无选项」；一项都没有、也没给 status 时先画几行灰条。 远程搜索时上一次的选项留着，变淡、选不中，结果回来才换掉"
    },
    {
      "name": "status",
      "type": "ComboboxStatus",
      "required": false,
      "doc": "列表顶上的一行提示；给了 `action` 时可用 ↑↓ 落上去、⏎ 执行（重试），`loading` 时按不动"
    },
    {
      "name": "renderOption",
      "type": "(option: ComboboxOption, state: ComboboxOptionState) => JSX.Element",
      "required": false,
      "doc": "自定义行内容，替换 leading / label / trailing；行高（至少 32）、内边距、当前行淡底和勾选的标记仍由组合框给，行内文字加 `MENU_CURRENT_TEXT`"
    },
    {
      "name": "rowHeight",
      "type": "(option: ComboboxOption) => number",
      "required": false,
      "default": "32",
      "doc": "自定义行的估高（pt），异步模式用来算列表会不会滚"
    },
    {
      "name": "focusRef",
      "type": "(focus: () => void) => void",
      "required": false,
      "doc": "拿到「把键盘焦点放回列表（有搜索行时放回搜索行）」的函数：ComboboxPopover 键盘选中先把焦点交还触发器、onChange 不收（返回 false）时用它还回来"
    }
  ],
  "ComboboxPopover": [
    {
      "name": "testID",
      "type": "string",
      "required": true,
      "doc": "列表的测试标识；多选的「清空」「应用」在它后面加 `-clear`、`-apply`"
    },
    {
      "name": "options",
      "type": "readonly ComboboxOption[]",
      "required": true,
      "doc": "按显示顺序排列的备选项"
    },
    {
      "name": "value",
      "type": "readonly string[]",
      "required": true,
      "doc": "已选项的值，单选也传数组"
    },
    {
      "name": "multiple",
      "type": "boolean",
      "required": false,
      "doc": "多选：点一项打勾，浮层不关"
    },
    {
      "name": "live",
      "type": "boolean",
      "required": false,
      "doc": "多选即时生效（筛选条件）：每勾一项就交一次，不出底部「清空 / 应用」，浮层不关；onChange 返回 false 时这一下不算（如超出上限）。 默认多选先落草稿、点「应用」才交（表单里的多选，改完一起提交）"
    },
    {
      "name": "onChange",
      "type": "(values: string[]) => boolean | void",
      "required": true,
      "doc": "单选点一项即交；多选点「应用」才交（live 时每勾一项就交）。返回 false 时留在浮层（如超出上限）"
    },
    {
      "name": "searchPlaceholder",
      "type": "string",
      "required": false,
      "doc": "搜索框的提示文字，默认「输入关键字搜索」"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "字段名，读屏念列表和搜索框时用"
    },
    {
      "name": "searchable",
      "type": "boolean",
      "required": false,
      "doc": "控制搜索行是否可见，默认在选项多于十个时显示（小时、页大小这类纯数字列表传 false）"
    },
    {
      "name": "leading",
      "type": "(value: string) => JSX.Element",
      "required": false,
      "doc": "行内 label 左侧（在线点、头像）；宽度由调用方给"
    },
    {
      "name": "leadingWidth",
      "type": "(value: string) => number",
      "required": false,
      "default": "24",
      "doc": "每行 leading 占的宽（含与文字的间距 8；该行不画 leading 时 0）：判断选项文字会不会被截断（截断才出全文提示）与估内容宽时用。 各行不同（按层级缩进的分类）时要给，不给时有 leading 的每行按 24（16 图标 + 8）算"
    },
    {
      "name": "suffix",
      "type": "(value: string) => JSX.Element",
      "required": false,
      "doc": "紧跟在 label 文字后面的附加元素（不是状态点：状态点用选项的 tone，画在文字前面）；宽度由调用方给"
    },
    {
      "name": "trailing",
      "type": "(value: string) => JSX.Element",
      "required": false,
      "doc": "行内 label 右侧，单选时在行尾勾的左边（接待量、已满）；固定宽度 lane 由调用方给。里面的文字加 `MENU_CURRENT_TEXT`，当前行使用同一正文色"
    },
    {
      "name": "onSearch",
      "type": "(query: string) => void",
      "required": false,
      "doc": "异步搜索（服务端答）：给了就总出搜索行、不在本地过滤，每次输入回调（防抖由调用方做），结果换进 `options`。 打字的那一刻就把 `loading` 设成 true，别等防抖过了才设：中间这段时间，回车会选到上一次搜索的第一个"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "选项还在路上：搜索行尾转圈，读屏报忙，不写「暂无选项」；一项都没有、也没给 status 时先画几行灰条。 远程搜索时上一次的选项留着，变淡、选不中，结果回来才换掉"
    },
    {
      "name": "status",
      "type": "ComboboxStatus",
      "required": false,
      "doc": "列表顶上的一行提示；给了 `action` 时可用 ↑↓ 落上去、⏎ 执行（重试），`loading` 时按不动"
    },
    {
      "name": "renderOption",
      "type": "(option: ComboboxOption, state: ComboboxOptionState) => JSX.Element",
      "required": false,
      "doc": "自定义行内容，替换 leading / label / trailing；行高（至少 32）、内边距、当前行淡底和勾选的标记仍由组合框给，行内文字加 `MENU_CURRENT_TEXT`"
    },
    {
      "name": "rowHeight",
      "type": "(option: ComboboxOption) => number",
      "required": false,
      "default": "32",
      "doc": "自定义行的估高（pt），异步模式用来算列表会不会滚"
    },
    {
      "name": "focusRef",
      "type": "(focus: () => void) => void",
      "required": false,
      "doc": "拿到「把键盘焦点放回列表（有搜索行时放回搜索行）」的函数：ComboboxPopover 键盘选中先把焦点交还触发器、onChange 不收（返回 false）时用它还回来"
    },
    {
      "name": "trigger",
      "type": "JSX.Element | ((open: () => boolean) => JSX.Element)",
      "required": true,
      "doc": "触发器（芯片、按钮、SelectTrigger）；按下开合。要跟着开合变（SelectTrigger 的 `expanded`）就传函数，收到开合状态"
    },
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "触控端面板标题：字段名"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "禁用时不弹出（触发器自己负责禁用样式）"
    },
    {
      "name": "block",
      "type": "boolean",
      "required": false,
      "doc": "触发器是整行（列表行、设置项）：触控端触发器撑满所在行，不按内容收窄；桌面 Popover 宿主本来就撑开"
    },
    {
      "name": "defaultOpen",
      "type": "boolean",
      "required": false,
      "doc": "挂上就展开（面板里唯一的必填选择，如转接对象）；桌面先量触发器再开，第一帧就是最终位置与宽度"
    }
  ],
  "ComboChart": [
    {
      "name": "labels",
      "type": "readonly string[]",
      "required": true,
      "doc": "横轴每一格的标签"
    },
    {
      "name": "series",
      "type": "readonly ComboSeries[]",
      "required": true,
      "doc": "各个系列，图例、读数、并排的柱都按这个顺序"
    },
    {
      "name": "left",
      "type": "ComboAxis",
      "required": false,
      "doc": "左边的纵轴，柱都读它：单位、上限、数值写法"
    },
    {
      "name": "right",
      "type": "ComboAxis",
      "required": false,
      "doc": "第二根纵轴：只在逐格对照两种单位时用，柱读左轴、折线读右轴"
    },
    {
      "name": "references",
      "type": "readonly ComboReference[]",
      "required": false,
      "doc": "参考线：目标、上限。没达标的数据跟着标出来"
    },
    {
      "name": "stacked",
      "type": "boolean",
      "required": false,
      "doc": "柱堆成一摞：只用于同单位、可以相加的系列。正数从 0 往上叠，负数从 0 往下叠，合计是相抵后的数"
    },
    {
      "name": "valueLabels",
      "type": "'key' | 'all' | 'none'",
      "required": false,
      "default": "'key'",
      "doc": "图上常驻的数值：key 只标最高、最低和最新（柱只在有负数时标最低）；all 每个都标，挤不下的自动不写；none 不标"
    },
    {
      "name": "current",
      "type": "number",
      "required": false,
      "doc": "没指着图时看的是哪一格（「现在」、播放到的那一格）：底色停在这里，横轴上的字加粗，key 只写这一格的数值，挤不下的不写，图下方的读数也写它。 指着别的格时先看那一格，移开后回来。越界就当没给"
    },
    {
      "name": "readout",
      "type": "'auto' | 'dock' | 'none'",
      "required": false,
      "default": "'auto'",
      "doc": "读数放哪：auto 放得下就跟着指针，手机或放不下时固定在图下方；dock 总在图下方；none 不写，由页面按 onActiveChange 自己写。读屏都念得到"
    },
    {
      "name": "tickCount",
      "type": "number",
      "required": false,
      "doc": "纵轴写几个刻度，0 也算（5 就是 0、50、100、150、200），两根轴一样多；有负数时是大约，图矮得放不下时少写几个。不给就按高度取 3–6 个"
    },
    {
      "name": "slotLabel",
      "type": "(index: number) => string",
      "required": false,
      "doc": "读数的标题，例如「12:00–13:00」；默认同横轴标签"
    },
    {
      "name": "compareLabel",
      "type": "string",
      "required": false,
      "doc": "compare 是哪一期：「上周同期」"
    },
    {
      "name": "legend",
      "type": "boolean",
      "required": false,
      "doc": "图例，默认有多个系列、双轴或参考线时显示。点一下显示或隐藏一个系列，刻度按还在的重算"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "图的名称，只给读屏"
    },
    {
      "name": "onActiveChange",
      "type": "(index: number | null) => void",
      "required": false,
      "doc": "正在看的格变了。指针移出后回到方向键选的那一格，没有就是 null。手机点同一格或图外收起时回传 null"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（高度、flex），默认 flex-1。图例、图和窄图的读数都在这个高度里，建议不低于 220"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识"
    }
  ],
  "CommandPalette": [
    {
      "name": "open",
      "type": "boolean",
      "required": true,
      "doc": "开着吗（受控）：面板随组件挂上后常驻、平时隐藏，开关只切换可见性"
    },
    {
      "name": "query",
      "type": "string",
      "required": false,
      "doc": "搜索词（受控）；不给时面板自己管，每次打开都是空的"
    },
    {
      "name": "onQueryChange",
      "type": "(query: string) => void",
      "required": false,
      "doc": "输入或 Esc 清空搜索词时回调；受控时在这里改 `query`"
    },
    {
      "name": "items",
      "type": "readonly T[]",
      "required": true,
      "doc": "全部可选项，按显示顺序；面板按标签与 keywords 过滤（不分大小写），没有命中的组整组不显示"
    },
    {
      "name": "shouldFilter",
      "type": "boolean",
      "required": false,
      "doc": "false：按调用方给的顺序展示全部结果，不再按搜索词过滤"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "正在等结果：搜索框末尾转圈，上一次的结果留着；还没有结果时，列表的位置写「加载中…」"
    },
    {
      "name": "renderItem",
      "type": "(item: T) => JSX.Element | null",
      "required": false,
      "doc": "自定义行内容；返回 null 时仍用默认的标签、快捷键"
    },
    {
      "name": "renderPreview",
      "type": "(item: T, select: () => void) => JSX.Element | null",
      "required": false,
      "doc": "高亮项的预览。调用 select 与选中该行执行相同的动作，返回 null 时不占用预览面。"
    },
    {
      "name": "resolveSelection",
      "type": "(item: T) => T | null | Promise<T | null>",
      "required": false,
      "doc": "执行前决定最终选项；返回 null 保持打开。换词、另选或关闭会作废先前的等待"
    },
    {
      "name": "onSelect",
      "type": "(item: T) => void",
      "required": true,
      "doc": "选了一项（回车、点按）：回传 `items` 里的那一项本身（应用可以在项上带执行函数）。 面板在当拍取出这一项，再收起（`onClose`）、焦点归位，最后回调：命令自己挪焦点不会被抢回去，应用也不必在面板卸载后再查条目"
    },
    {
      "name": "onClose",
      "type": "() => void",
      "required": true,
      "doc": "要关：Esc（搜索词为空时；有词时 Esc 先清空）、点面板外、选完"
    },
    {
      "name": "returnFocus",
      "type": "() => ViewRef | undefined",
      "required": false,
      "doc": "收起后把键盘焦点交给谁，一般是打开它的按钮。不给时只有一种接得回来：打开前正在库的输入框里打字，就还给那个输入框"
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": false,
      "doc": "搜索框的占位"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏对面板（也是对搜索框）的称呼"
    },
    {
      "name": "emptyText",
      "type": "string",
      "required": false,
      "doc": "没有命中时的一句话，默认「没有匹配的结果」"
    },
    {
      "name": "width",
      "type": "number",
      "required": false,
      "doc": "宽度（pt），默认 620"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "面板的 testID（`app.type` 打字落到面板里的搜索框）"
    }
  ],
  "CommandTrigger": [
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "框里的字（「全局搜索」），放不下时省略，悬停看全文"
    },
    {
      "name": "shortcut",
      "type": "string",
      "required": false,
      "doc": "右侧键帽显示的快捷键，按 keymap 的写法（`\"mod+k\"`）"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true,
      "doc": "按下（点按、空格、回车）：打开命令面板"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "default": "false",
      "doc": "命令面板开着吗：开着时底和按下时一样深，读屏报展开。传 CommandPalette 的 `open`"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "default": "false",
      "doc": "暂时不能搜（还没登录、没有权限）"
    },
    {
      "name": "width",
      "type": "number",
      "required": false,
      "default": "264",
      "doc": "宽度（pt）。窗口窄时自己收窄，最窄 128"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "default": "label",
      "doc": "读屏名，要包含看得见的字，例如「全局搜索，打开命令面板」"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "按钮的标识"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "关闭命令面板后焦点要回到这里时，把 ref 交给 CommandPalette 的 returnFocus"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "只放布局：外边距、伸缩"
    }
  ],
  "ComposerFrame": [
    {
      "name": "focused",
      "type": "boolean",
      "required": false,
      "doc": "自带编辑器时，编辑器或框里的按钮有没有焦点：有就换聚焦的描边和光晕。用内置输入框时不用给"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "输入区禁用：底换 secondary、去掉描边，内置输入框不可编辑、引用不能删、内置发送不可点。整体不变淡， leading / trailing / footer 里应用自己的按钮不受影响（会话已结束时的「发起会话」）"
    },
    {
      "name": "readOnly",
      "type": "boolean",
      "required": false,
      "doc": "只读，内容照样看得清、能选能复制，只是现在不能改（消息正在发）：去掉底、描边和占位字，引用没有删除钮，内置发送不可点； 没有内容时写「未填写」。自带编辑器的，编辑器也要自己锁住"
    },
    {
      "name": "invalid",
      "type": "boolean",
      "required": false,
      "doc": "出错（超出字数、发送失败）：描边换红色，聚焦时光晕也是红的，读屏报「无效」。旁边再写一句怎么改，放进 `Field` 就用它的 error"
    },
    {
      "name": "orientation",
      "type": "'horizontal' | 'vertical'",
      "required": false,
      "default": "'horizontal'",
      "doc": "排法。horizontal 一行：leading、输入、trailing、内置发送；vertical 上下排：引用、header、输入、footer， 不显示 leading、trailing 和内置发送，自带编辑器和工具栏的会话输入区用它"
    },
    {
      "name": "stacked",
      "type": "boolean",
      "required": false,
      "doc": "旧写法，改用 `orientation=\"vertical\"`；两个都给时以 orientation 为准。",
      "deprecated": true,
      "use": "orientation=\"vertical\""
    },
    {
      "name": "align",
      "type": "'end' | 'center'",
      "required": false,
      "default": "'end'",
      "doc": "横排时一行里各件的上下对齐：end 输入长高时按钮留在末行；center 给固定一行高的收起态，上下不留内边距"
    },
    {
      "name": "overlay",
      "type": "JSX.Element",
      "required": false,
      "doc": "叠在框上的浮层锚点（联想、写作助手）；放在最前，不占排版"
    },
    {
      "name": "chips",
      "type": "readonly ComposerChip[]",
      "required": false,
      "doc": "可删的引用，排在输入上方"
    },
    {
      "name": "onRemoveChip",
      "type": "(id: string) => void",
      "required": false,
      "doc": "按引用上的删除钮时调用，拿到那一枚的 id"
    },
    {
      "name": "removeChipLabel",
      "type": "string",
      "required": false,
      "doc": "引用删除钮的读屏名，不给时是「移除」"
    },
    {
      "name": "header",
      "type": "JSX.Element",
      "required": false,
      "doc": "引用下方、输入上方的自由内容（引用条、待发附件）"
    },
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false,
      "doc": "横排时输入前（选图 +）"
    },
    {
      "name": "trailing",
      "type": "JSX.Element",
      "required": false,
      "doc": "横排时输入后、内置发送钮前（快捷键提示、应用自己的发送）"
    },
    {
      "name": "footer",
      "type": "JSX.Element",
      "required": false,
      "doc": "竖排时的底部一行（工具栏、发送提示、发送）"
    },
    {
      "name": "onFooterWidth",
      "type": "(width: number) => void",
      "required": false,
      "doc": "底部一行的宽变了时调用（窄时应用可以藏掉发送提示）"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "点框里的空白处：应用把焦点交给编辑器"
    },
    {
      "name": "value",
      "type": "string",
      "required": false,
      "doc": "内置输入框的值，由调用方保管；给了 children 时不用"
    },
    {
      "name": "onChange",
      "type": "(value: string) => void",
      "required": false,
      "doc": "内置输入框的内容变了时调用"
    },
    {
      "name": "onSubmit",
      "type": "() => void",
      "required": false,
      "doc": "在内置输入框里按 Return 时调用（Shift+Return 换行）；能不能发由应用判断"
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": false,
      "doc": "内置输入框没有内容时的灰字，写该填什么；不算读屏名，另外给 accessibilityLabel"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "内置输入框的读屏名（「消息内容」）。放在 `Field` 里时读它的标签，可以不给"
    },
    {
      "name": "inputRef",
      "type": "(node: InputRef) => void",
      "required": false,
      "doc": "拿到内置输入框，用来交还焦点"
    },
    {
      "name": "maxHeight",
      "type": "number",
      "required": false,
      "default": "108",
      "doc": "内置输入框随内容长高的上限（pt），超过后在里面滚动"
    },
    {
      "name": "onSend",
      "type": "() => void",
      "required": false,
      "doc": "按内置发送钮时调用；给了才有这颗主色圆钮"
    },
    {
      "name": "sendLabel",
      "type": "string",
      "required": false,
      "doc": "发送钮读屏名，不给时是「发送」"
    },
    {
      "name": "sendIcon",
      "type": "IconName",
      "required": false,
      "default": "'send'",
      "doc": "发送钮图标"
    },
    {
      "name": "canSend",
      "type": "boolean",
      "required": false,
      "default": "true",
      "doc": "能不能发（有内容、身份就绪）；false 时发送钮禁用"
    },
    {
      "name": "streaming",
      "type": "boolean",
      "required": false,
      "doc": "生成中：有 onStop 时行尾换成停止钮"
    },
    {
      "name": "onStop",
      "type": "() => void",
      "required": false,
      "doc": "按停止钮时调用"
    },
    {
      "name": "stopLabel",
      "type": "string",
      "required": false,
      "doc": "停止钮读屏名，不给时是「停止」"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距、flex），不改颜色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点；输入 `${testID}-input`、发送 `${testID}-send`、停止 `${testID}-stop`、引用区 `${testID}-chips`、每枚引用 `${testID}-chip`、删除 `${testID}-chip-remove`"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "自带的编辑器（富文本）；不给时用内置的多行输入框"
    }
  ],
  "ConfirmPopover": [
    {
      "name": "trigger",
      "type": "Pick<IconButtonProps, 'icon' | 'label' | 'size' | 'disabled' | 'testID'> | ((state: PopoverTriggerState) => JSX.Element)",
      "required": true,
      "doc": "图标触发器传 icon、无障碍名 label；自定义触发器拿到 { open, ref }，同 Popover"
    },
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "一句问话（「确定要删除这条快捷语吗？」）"
    },
    {
      "name": "description",
      "type": "string",
      "required": false,
      "doc": "补一句后果（「删除后不可恢复」），可省"
    },
    {
      "name": "confirmLabel",
      "type": "string",
      "required": false,
      "doc": "确认钮文字，默认「删除」"
    },
    {
      "name": "cancelLabel",
      "type": "string",
      "required": false,
      "doc": "取消钮文字，默认「取消」"
    },
    {
      "name": "destructive",
      "type": "boolean",
      "required": false,
      "doc": "确认是危险操作（默认 true）：确认钮用 destructive"
    },
    {
      "name": "onConfirm",
      "type": "(checked: boolean) => unknown",
      "required": true,
      "doc": "点确认：返回 Promise 时确认钮转圈，这期间取消、Esc、点外面都不生效，完成后收起；参数是勾选项的状态，没有勾选项时是 false。 抛错时，给了 errorText 就留在原处显示原因，没给照样收起（错误由调用方提示）"
    },
    {
      "name": "errorText",
      "type": "(error: unknown) => string",
      "required": false,
      "doc": "把 onConfirm 抛的错换成给用户看的原因；给了它，失败就留在原处，可以重试或取消"
    },
    {
      "name": "alternative",
      "type": "ConfirmAlternative & { onPress: (checked: boolean) => void }",
      "required": false,
      "doc": "第三个按钮（保存、不保存、取消里的「不保存」），点了执行 onPress 并立即收起"
    },
    {
      "name": "checkbox",
      "type": "ConfirmCheckbox",
      "required": false,
      "doc": "正文下面的勾选项，确认时经 onConfirm 的参数交回"
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "required": false,
      "doc": "开合变化：触发器在悬停才显现的行操作里时，调用方据此在开着时保持显现（ListRow revealActions）"
    },
    {
      "name": "placement",
      "type": "PopoverPlacement",
      "required": false,
      "doc": "落在触发器哪一侧，默认下；放不下换到对面"
    },
    {
      "name": "align",
      "type": "'start' | 'center' | 'end'",
      "required": false,
      "doc": "沿那一侧怎么对齐，默认 end（行尾的删除钮，气泡往行内展开）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "面的 testID；两个钮是 `${testID}-cancel` / `${testID}-confirm`"
    },
    {
      "name": "anchor",
      "type": "ViewRef",
      "required": false,
      "doc": "按另一个视图定位，默认贴着触发器"
    },
    {
      "name": "defaultOpen",
      "type": "boolean",
      "required": false,
      "doc": "一挂上就打开（confirmAt 用：右键菜单里选了删除，气泡在原处弹出）"
    },
    {
      "name": "skip",
      "type": "() => boolean",
      "required": false,
      "doc": "这次不用确认（表单还空着、没有别的未保存编辑）：点触发器直接执行 onConfirm，不弹气泡"
    }
  ],
  "ContentSwap": [
    {
      "name": "value",
      "type": "T",
      "required": true,
      "doc": "当前内容"
    },
    {
      "name": "keyOf",
      "type": "(value: T) => unknown",
      "required": false,
      "doc": "内容身份；不给时用 value 本身"
    },
    {
      "name": "effect",
      "type": "'fade' | 'blur'",
      "required": false,
      "default": "'fade'",
      "doc": "换的时候加不加 4pt 模糊；平台不支持时自动只淡"
    },
    {
      "name": "surface",
      "type": "MotionSurface",
      "required": false,
      "doc": "放在玻璃面上时给 `glass`：不做模糊"
    },
    {
      "name": "instant",
      "type": "(from: T, to: T) => boolean",
      "required": false,
      "doc": "这一次要不要直接换、不播：换的是另一个对象（切到别的会话）时返回 true"
    },
    {
      "name": "onSwap",
      "type": "(value: T) => void",
      "required": false,
      "doc": "换上新内容的那一刻调用；直接换的也调"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "children",
      "type": "(shown: Accessor<T>) => JSX.Element",
      "required": true,
      "doc": "画内容：收到正在显示的那一份（离场期间还是旧的）"
    }
  ],
  "ContextMenuHost": [],
  "CopyButton": [
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "写进剪贴板的值；空串时按钮是禁用的"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "读屏名与悬停提示，默认「复制」；一屏有几个时写清复制什么（「复制会话编号」）"
    },
    {
      "name": "copiedLabel",
      "type": "string",
      "required": false,
      "doc": "复制成功后 1.5 秒内的读屏名，也是桌面播报、手机提示的话；默认「已复制」"
    },
    {
      "name": "onError",
      "type": "(error: unknown) => void",
      "required": false,
      "doc": "没复制成时调用，由调用方告诉用户；不给时组件自己提示「复制失败」"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在按钮上"
    },
    {
      "name": "size",
      "type": "'2xs' | 'sm'",
      "required": false,
      "doc": "2xs（默认）嵌在一行小字里；sm 与工具栏、页签行里的 IconButton 并排时用，悬停底与它一致。手机同样按这里取，2xs 的点击区由 hitSlop 补足 44",
      "default": "'2xs'"
    },
    {
      "name": "reveal",
      "type": "boolean",
      "required": false,
      "doc": "桌面端所在 `group` 悬停或自己聚焦时出现；复制后的对勾保持可见。手机一直显示"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距、self），不改颜色"
    }
  ],
  "CopyText": [
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "写进剪贴板的值；空串时只显示内容、不可点"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true,
      "doc": "显示的内容（通常是一段 Text）；字号、颜色、截断由调用方给"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "这个值是什么（「客户 ID」），不用写「复制」：读屏念「客户 ID 1000000001，复制」。显示的字和 `value` 不一样时，把看得见的那串也写上。 已经写了 `value`、写了「复制」的不再念一遍；不给时念「1000000001，复制」"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "旧名，改用 `accessibilityLabel`；两个都给时以 `accessibilityLabel` 为准",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "copiedLabel",
      "type": "string",
      "required": false,
      "doc": "复制成功后 1.5 秒内的读屏名，也是桌面播报、手机提示的话；默认「已复制」"
    },
    {
      "name": "onError",
      "type": "(error: unknown) => void",
      "required": false,
      "doc": "没复制成时调用，由调用方告诉用户；不给时组件自己提示「复制失败」"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "挂在能点的整段上；没有值、不能点的时候不挂"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（flex、宽、外边距），不改颜色"
    },
    {
      "name": "iconSide",
      "type": "'start' | 'end'",
      "required": false,
      "default": "'end'",
      "doc": "复制图标在文字前还是后。值靠右对齐时放 `start`，图标不把值从右缘推开"
    }
  ],
  "DateRangeEditor": [
    {
      "name": "testID",
      "type": "string",
      "required": true,
      "doc": "根节点的测试标识；两个端点是 `${testID}-start`、`${testID}-end`，时间框再加 `-time`，按钮是 `${testID}-clear`、`${testID}-apply`，快捷区间是 `${testID}-${id}`"
    },
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "`start,end`：日期 `YYYY-MM-DD`，带时间时 `YYYY-MM-DD HH:mm`；没选是空串。日历先显示开始日那个月"
    },
    {
      "name": "withTime",
      "type": "boolean",
      "required": false,
      "doc": "两端各带一个时间"
    },
    {
      "name": "granularity",
      "type": "'minute' | 'hour'",
      "required": false,
      "doc": "带时间时的粒度：`hour` 只取整点（`HH:00`），结束默认 23:00"
    },
    {
      "name": "maxDate",
      "type": "string",
      "required": false,
      "doc": "最晚可选的日期 `YYYY-MM-DD`，之后的日子置灰"
    },
    {
      "name": "isValid",
      "type": "(draft: string) => boolean",
      "required": false,
      "doc": "草稿（同 `value` 的格式）不合法时「应用」置灰。结束早于开始不用在这里判断，组件自己拦下并写明原因"
    },
    {
      "name": "presets",
      "type": "readonly DatePreset[]",
      "required": true,
      "doc": "快捷区间，点一下直接生效；空数组时不出这一行"
    },
    {
      "name": "onApply",
      "type": "(value: string | undefined) => void",
      "required": true,
      "doc": "按「应用」或点快捷区间时调；按「清空」给 undefined"
    },
    {
      "name": "footnote",
      "type": "JSX.Element",
      "required": false,
      "doc": "日历和底部按钮之间的一句说明（「最多查 90 天」）"
    },
    {
      "name": "clearable",
      "type": "boolean",
      "required": false,
      "default": "true",
      "doc": "有没有「清空」；必填的条件给 false"
    }
  ],
  "DescriptionItem": [
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "标签：这个值是什么（「会话编号」），淡灰字"
    },
    {
      "name": "value",
      "type": "string",
      "required": false,
      "doc": "纯文字的值：12pt、数字等宽，可折行；空串 / undefined 显示 emptyText（写了这个属性就按文字值排，哪怕值是 undefined）。和 children 二选一"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "自定义的值（标签、链接、多段），横排可折行；给了 value 时不渲染"
    },
    {
      "name": "copyValue",
      "type": "string",
      "required": false,
      "doc": "点着值就复制的内容：值后面跟复制图标，复制后换成对勾 1.5 秒（见 CopyText）。读屏念「客户 ID 1000000001，复制」。空串不能点"
    },
    {
      "name": "copyLabel",
      "type": "string",
      "required": false,
      "doc": "旧名：读屏名默认是「标签 值，复制」，不用再写。给了就代替标签（「复制号码 +852 9123 4567」） 已弃用，默认的读屏名已经写全",
      "deprecated": true
    },
    {
      "name": "emptyText",
      "type": "string",
      "required": false,
      "doc": "空值占位，默认 `EMPTY_VALUE`（「--」，淡色）"
    },
    {
      "name": "masked",
      "type": "boolean",
      "required": false,
      "doc": "值已脱敏（含 `*`）：不出复制钮，读屏名补「已脱敏」"
    },
    {
      "name": "truncate",
      "type": "boolean",
      "required": false,
      "doc": "value 单行截断、悬停看全文（编号、号码这类不该折行的值）"
    },
    {
      "name": "labelWidth",
      "type": "number",
      "required": false,
      "doc": "只这一行改标签宽（一般在 DescriptionList 上统一给）"
    },
    {
      "name": "icon",
      "type": "IconName",
      "required": false,
      "doc": "标签前的图标（14，比标签再淡一档）：spread 布局里每行一个，帮着扫读；rows、tiles 不画"
    },
    {
      "name": "detail",
      "type": "string",
      "required": false,
      "doc": "rows、spread 文字值后的次要说明（排队时长、单位等）。窄栏中优先整段换行，不参与复制。空值不显示说明。"
    },
    {
      "name": "span",
      "type": "1 | 2",
      "required": false,
      "doc": "tiles 布局里占几列：1（默认）半行，2 占满一行（长值：邮箱、标签）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "值的 testID：value 时在文字上，children 时在值容器上"
    },
    {
      "name": "copyTestID",
      "type": "string",
      "required": false,
      "doc": "挂在能点着复制的那一段上；不能复制的时候没有"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "整行的布局类（外边距、self），不改颜色"
    }
  ],
  "DescriptionList": [
    {
      "name": "labelWidth",
      "type": "number",
      "required": false,
      "doc": "标签列宽（pt），默认 72；中文四字标签 64–72，英文长标签放宽到 96 或用 truncateLabel"
    },
    {
      "name": "density",
      "type": "'default' | 'compact' | 'comfortable'",
      "required": false,
      "default": "'default'",
      "doc": "default（默认）行高 20（文字行与带 `sm` 标签的行一样高）、行间 6，右栏与详情；compact 行高 18、行间 2，预览块、卡片里的几行纯文字（有 Tag 的行用默认）， 有能点着复制的行时行间也是 6，上下两行的命中区才不叠。手机两档行高 24、20。 `'comfortable'` 是 default 的旧名（已弃用，改用 default），仍可用、效果相同"
    },
    {
      "name": "truncateLabel",
      "type": "boolean",
      "required": false,
      "doc": "标签单行截断、悬停看全文；默认放不下时折行（英文长标签不被截掉）"
    },
    {
      "name": "layout",
      "type": "'rows' | 'tiles' | 'spread'",
      "required": false,
      "doc": "rows（默认）：标签列定宽在左、值在右，一行一项。 tiles：两列浅灰小块，标签（12 淡灰）在上、值（13 中等字重）在下，同一行的块等高；`span={2}` 的项占满一行。 用在右栏头部这类「几个关键事实」：比一长串 label / value 行松，扫一眼就找到（如注册时间、当地时间）。 spread：属性行，图标 + 淡灰标签靠左、值（12 中等字重）靠右端，值长时在右侧折行（如会话的状态、来源）； 用在右栏分区里的元信息，标签不用定宽，窄栏里也不会被值挤成两截",
      "default": "'rows'"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "挂在整个列表上"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（宽、外边距、flex），不改颜色"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "各行 DescriptionItem；有条件的行直接用 If 包"
    }
  ],
  "Dialog": [
    {
      "name": "open",
      "type": "boolean",
      "required": true,
      "doc": "开着吗（受控）。关闭时先播退场，播完才卸载"
    },
    {
      "name": "onClose",
      "type": "(reason: DialogCloseReason) => void",
      "required": true,
      "doc": "用户想关：按了 Esc（`escape`）或点了遮罩（`backdrop`）。提交中也会来，中断这次提交再关"
    },
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "标题，也是读屏名；给了 `header` 也要写"
    },
    {
      "name": "description",
      "type": "string",
      "required": false,
      "doc": "标题下一行说明，也是读屏的描述"
    },
    {
      "name": "icon",
      "type": "IconName",
      "required": false,
      "doc": "标题前的图标。对话框标题前不放图标（ADR 0121）：危险由红色的确认按钮交代，出错和提醒用正文里的 `Alert`，它自带状态图标； 标题旁真要放东西（对方头像、标签）时用 `header` 已弃用，直接去掉",
      "deprecated": true
    },
    {
      "name": "tone",
      "type": "'neutral' | 'warning' | 'destructive' | 'default'",
      "required": false,
      "default": "'neutral'",
      "doc": "只给 `icon` 上色，跟着弃用 已弃用，直接去掉；危险的确认按钮自己写 `variant=\"primary\" tone=\"destructive\"`",
      "deprecated": true
    },
    {
      "name": "width",
      "type": "'sm' | 'md' | 'lg' | number",
      "required": false,
      "default": "'md'",
      "doc": "宽：sm 420（确认）、md 480（短表单）、lg 640（长表单、列表），或点数。窗口窄时留出两侧 16 再收窄"
    },
    {
      "name": "dismissible",
      "type": "boolean",
      "required": false,
      "default": "true",
      "doc": "Esc 与点遮罩能不能关。只有发出去就停不下来的提交才给 false，这时取消按钮也一起禁掉"
    },
    {
      "name": "role",
      "type": "'dialog' | 'alertdialog'",
      "required": false,
      "default": "'dialog'",
      "doc": "确认、警示类用 alertdialog，读屏会立刻读出标题与说明"
    },
    {
      "name": "header",
      "type": "JSX.Element",
      "required": false,
      "doc": "换掉默认的标题行（图标、标题、说明）：标题旁要放标签、翻页、倒计时，或关于面板这种居中排版时用"
    },
    {
      "name": "returnFocus",
      "type": "() => ViewRef | undefined",
      "required": false,
      "doc": "关闭后把键盘焦点还给谁；不给时还给打开前有焦点的控件"
    },
    {
      "name": "footer",
      "type": "JSX.Element",
      "required": false,
      "doc": "底部按钮行，靠右排；先写取消，再写确认。不给就没有按钮行"
    },
    {
      "name": "footerHint",
      "type": "string",
      "required": false,
      "doc": "按钮行左侧的一句话，写「确认」为什么点不了：禁用的按钮不响应悬停，提示出不来，所以写在这里"
    },
    {
      "name": "bodyScroll",
      "type": "boolean",
      "required": false,
      "default": "true",
      "doc": "正文是否由对话框滚动。正文已经有自己的滚动容器时给 false，标题与按钮仍固定"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "卡片的标识；报给读屏的那一层（对话框的角色在它上面）是 `<testID>-layer`，遮罩是 `<testID>-backdrop`，标题是 `<testID>-title`，按钮行左侧那句是 `<testID>-hint`"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "正文。窗口矮时只有它滚，标题与按钮行不动，还有内容的一边淡出"
    }
  ],
  "DialogPanel": [
    {
      "name": "onClose",
      "type": "(reason: DialogCloseReason) => void",
      "required": true,
      "doc": "用户想关：按了 Esc（`escape`）或点了遮罩（`backdrop`）。提交中也会来，中断这次提交再关"
    },
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "标题，也是读屏名；给了 `header` 也要写"
    },
    {
      "name": "description",
      "type": "string",
      "required": false,
      "doc": "标题下一行说明，也是读屏的描述"
    },
    {
      "name": "icon",
      "type": "IconName",
      "required": false,
      "doc": "标题前的图标。对话框标题前不放图标（ADR 0121）：危险由红色的确认按钮交代，出错和提醒用正文里的 `Alert`，它自带状态图标； 标题旁真要放东西（对方头像、标签）时用 `header` 已弃用，直接去掉",
      "deprecated": true
    },
    {
      "name": "tone",
      "type": "'neutral' | 'warning' | 'destructive' | 'default'",
      "required": false,
      "default": "'neutral'",
      "doc": "只给 `icon` 上色，跟着弃用 已弃用，直接去掉；危险的确认按钮自己写 `variant=\"primary\" tone=\"destructive\"`",
      "deprecated": true
    },
    {
      "name": "width",
      "type": "'sm' | 'md' | 'lg' | number",
      "required": false,
      "default": "'md'",
      "doc": "宽：sm 420（确认）、md 480（短表单）、lg 640（长表单、列表），或点数。窗口窄时留出两侧 16 再收窄"
    },
    {
      "name": "dismissible",
      "type": "boolean",
      "required": false,
      "default": "true",
      "doc": "Esc 与点遮罩能不能关。只有发出去就停不下来的提交才给 false，这时取消按钮也一起禁掉"
    },
    {
      "name": "role",
      "type": "'dialog' | 'alertdialog'",
      "required": false,
      "default": "'dialog'",
      "doc": "确认、警示类用 alertdialog，读屏会立刻读出标题与说明"
    },
    {
      "name": "header",
      "type": "JSX.Element",
      "required": false,
      "doc": "换掉默认的标题行（图标、标题、说明）：标题旁要放标签、翻页、倒计时，或关于面板这种居中排版时用"
    },
    {
      "name": "returnFocus",
      "type": "() => ViewRef | undefined",
      "required": false,
      "doc": "关闭后把键盘焦点还给谁；不给时还给打开前有焦点的控件"
    },
    {
      "name": "footer",
      "type": "JSX.Element",
      "required": false,
      "doc": "底部按钮行，靠右排；先写取消，再写确认。不给就没有按钮行"
    },
    {
      "name": "footerHint",
      "type": "string",
      "required": false,
      "doc": "按钮行左侧的一句话，写「确认」为什么点不了：禁用的按钮不响应悬停，提示出不来，所以写在这里"
    },
    {
      "name": "bodyScroll",
      "type": "boolean",
      "required": false,
      "default": "true",
      "doc": "正文是否由对话框滚动。正文已经有自己的滚动容器时给 false，标题与按钮仍固定"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "卡片的标识；报给读屏的那一层（对话框的角色在它上面）是 `<testID>-layer`，遮罩是 `<testID>-backdrop`，标题是 `<testID>-title`，按钮行左侧那句是 `<testID>-hint`"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "正文。窗口矮时只有它滚，标题与按钮行不动，还有内容的一边淡出"
    },
    {
      "name": "leave",
      "type": "Leave",
      "required": false,
      "doc": "外层 `Presence` 给的退场句柄，关闭时播完退场再卸载"
    }
  ],
  "Digits": [
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "显示的字，已经排好格式（「1,286」「3 / 12」「第 9 页」「99+」）"
    },
    {
      "name": "up",
      "type": "boolean",
      "required": false,
      "doc": "朝哪边滚：增加从下往上，减少从上往下。不给时按那一段数字自己变大还是变小；倒计时这类看着变大、其实在减的才要给"
    },
    {
      "name": "textClass",
      "type": "string",
      "required": false,
      "doc": "文字的类：字号、字重、颜色。数字要等宽，组件自己加 `tabular-nums`"
    },
    {
      "name": "textClassList",
      "type": "Record<string, boolean | undefined>",
      "required": false,
      "doc": "按条件加的文字类"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "最外层的布局类"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名；不给时读显示的字"
    },
    {
      "name": "accessibilityHint",
      "type": "string",
      "required": false,
      "doc": "读屏名后面的补充"
    },
    {
      "name": "accessibilityLiveRegion",
      "type": "'none' | 'polite' | 'assertive'",
      "required": false,
      "doc": "换了以后读屏要不要念"
    },
    {
      "name": "tooltip",
      "type": "JSX.Element",
      "required": false,
      "doc": "悬停提示"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在文字上，读到的始终是整段；正在滚的每一位是 `${testID}-roll`。滚的那三百毫秒里，按字找会多找到叠着的那几层"
    }
  ],
  "Disclosure": [
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "分组标题，单行截断；截断了才悬停看全文"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": true,
      "doc": "现在是不是展开着；由调用方存"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "展开后的内容。给了它，开合、缩进和标题下的间距都由组件管：从标题下面撑开，下面的内容跟着让位，收起时原路合上；第一次展开才挂载，收起后留着。 不给时组件只画标题这一行，内容由调用方接在下面，用 `DisclosureContent` 的 `open` 开合、对齐"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true,
      "doc": "按下标题时调用，在这里切换 `expanded`"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不能展开：淡到 40%，按下没有反应，不进 Tab 顺序；原因写在旁边"
    },
    {
      "name": "variant",
      "type": "DisclosureVariant",
      "required": false,
      "doc": "外观，默认 `default`",
      "default": "'default'"
    },
    {
      "name": "size",
      "type": "DisclosureSize",
      "required": false,
      "doc": "桌面标题行的定高与左右内边距，高度取同名控件高度 token（默认 xs 24 / sm 28 / md 32 / lg 36），lg 内边距 12，其余 8。 不给时行高随内容、内边距由 `class` 定；手机不受影响（点击区另按 hitSlop 补足）"
    },
    {
      "name": "chevron",
      "type": "'start' | 'end'",
      "required": false,
      "doc": "箭头在行首（访达的展开三角，默认）还是行尾（附加说明行、面板分区头）"
    },
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false,
      "doc": "标题前的图标或任意节点（图标 14，`muted-foreground`）"
    },
    {
      "name": "count",
      "type": "number",
      "required": false,
      "doc": "标题后的条数（等宽数字、说明色，读屏名带上它）：`group` 前面画一个分隔圆点，与标题同字同色， 其余变体只写数字（12pt）。数变了，新数字从变化的方向滑入，和 Badge 一样，手机上直接换。不给不显示；要藏掉 0 由调用方传 undefined。testID 是 `<testID>-count`"
    },
    {
      "name": "suffix",
      "type": "JSX.Element",
      "required": false,
      "doc": "紧跟标题的其他小字（徽标、状态）；条数用 `count`"
    },
    {
      "name": "trailing",
      "type": "JSX.Element",
      "required": false,
      "doc": "行尾右对齐的附加：状态图标、元信息文字；窄时先收缩它，在行尾箭头左边"
    },
    {
      "name": "actions",
      "type": "JSX.Element",
      "required": false,
      "doc": "与标题同一行、在展开按钮之外的独立操作（清空、新建）：点它不切换展开"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名；不给时读标题"
    },
    {
      "name": "tooltip",
      "type": "string",
      "required": false,
      "doc": "悬停展开按钮时的提示（如「收起」/「展开」）；标题文字截断时仍悬停看全文"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "拿到标题这颗按钮的节点。`actions` 里的「清空」按完自己收走时，键盘焦点交给它：`returnFocus={() => header}`"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距、宽度）"
    }
  ],
  "DisclosureContent": [
    {
      "name": "open",
      "type": "boolean",
      "required": false,
      "doc": "开着没有，和标题的 `expanded` 写同一个值：撑开、合上都有动画，收起后内容留着。不给就一直显示，挂不挂由外面定。 收起时这一块高是 0、仍在布局里：和标题的间距写成这里的 `pt-*`，不要靠外层的 `gap-*`，不然收起后会多出一份"
    },
    {
      "name": "variant",
      "type": "DisclosureVariant",
      "required": false,
      "doc": "和上面 Disclosure 的 variant 一致，默认 `default`",
      "default": "'default'"
    },
    {
      "name": "size",
      "type": "DisclosureSize",
      "required": false,
      "doc": "上面 Disclosure 给了 size 时传同一个：定高的行自己有左右内边距，内容要跟着缩"
    },
    {
      "name": "chevron",
      "type": "'start' | 'end'",
      "required": false,
      "doc": "和上面 Disclosure 的 chevron 一致，默认 `start`",
      "default": "'start'"
    },
    {
      "name": "leading",
      "type": "number",
      "required": false,
      "doc": "上面 Disclosure 有 leading 时传它的宽（图标传图标尺寸，手机按 `iconSize(n)`）；量不到宽的任意节点不要用这里对齐"
    },
    {
      "name": "returnFocus",
      "type": "() => ViewRef | undefined",
      "required": false,
      "doc": "给了 `open` 时用：收起那一刻焦点还在内容里，就交给它，通常是标题那颗按钮（`viewRef` 拿到的）。不给，下一次 Tab 从窗口开头走起"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（间距、宽度）；左缩进由组件算，不要再写"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "展开后的内容"
    }
  ],
  "DisclosureRow": [
    {
      "name": "expanded",
      "type": "boolean",
      "required": true,
      "doc": "现在是不是展开着；由调用方存"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true,
      "doc": "按下这一行时调用，在这里切换 `expanded`"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不能展开：淡到 40%，按下没有反应，不进 Tab 顺序"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "展开的内容还在取：向读屏报忙，仍然可以按（再按一下收起）"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名；不给时读屏念行内文字"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "拿到这一行的节点：展开内容收起时，焦点从里面交回给它（`Collapse` 的 `returnFocus`）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "行的内容（时间、标签、状态、摘要），由调用方排；展开后的详情放在行外"
    }
  ],
  "Divider": [
    {
      "name": "vertical",
      "type": "boolean",
      "required": false,
      "doc": "画竖线，隔开一行里的几组；不给是横线，撑满父容器的宽"
    },
    {
      "name": "length",
      "type": "'sm' | 'md'",
      "required": false,
      "doc": "竖线的定长：`sm` 12（小字的元信息行）、`md` 16（按钮行），在父行里垂直居中；不给就撑满父行的高"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（外边距、self），不改颜色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在线上"
    }
  ],
  "Dock": [
    {
      "name": "layout",
      "type": "DockAreaProps['layout']",
      "required": false,
      "doc": "受控布局：`onLayoutChange` 报回的整份布局原样传回来，id 也要留着"
    },
    {
      "name": "defaultLayout",
      "type": "DockAreaProps['defaultLayout']",
      "required": false,
      "doc": "不受控时的初始布局"
    },
    {
      "name": "onLayoutChange",
      "type": "DockAreaProps['onLayoutChange']",
      "required": false,
      "doc": "拖拽、点页签、拖分隔条或调 ref 方法后报出整份新布局"
    },
    {
      "name": "panels",
      "type": "DockAreaProps['panels']",
      "required": false,
      "doc": "每个面板能否关闭、缩放、显示，按面板 id；`visible: false` 的面板隐藏页签、保留位置"
    },
    {
      "name": "renderPanel",
      "type": "DockAreaProps['renderPanel']",
      "required": false,
      "doc": "面板内容，按面板 id 画；面板在组之间移动时保留状态"
    },
    {
      "name": "renderTab",
      "type": "DockAreaProps['renderTab']",
      "required": false,
      "doc": "页签内容，放 `DockIconTab`"
    },
    {
      "name": "renderToolbar",
      "type": "(tab: DockTab, group: DockGroupSize) => JSX.Element",
      "required": false,
      "doc": "页签栏末尾的工具栏，贴页签栏右端，不跟着页签走。第二个参数用来调这个组的大小：分隔条只能拖， 组的菜单里放「加宽、变窄」，只用键盘的人才调得了"
    },
    {
      "name": "renderTabBarPrefix",
      "type": "DockAreaProps['renderTabBarPrefix']",
      "required": false,
      "doc": "页签栏开头、页签之前的内容，不随页签滚动"
    },
    {
      "name": "renderDragPreview",
      "type": "DockAreaProps['renderDragPreview']",
      "required": false,
      "doc": "拖动页签时跟着指针的预览，放 `DockDragPreview`"
    },
    {
      "name": "renderEmpty",
      "type": "DockAreaProps['renderEmpty']",
      "required": false,
      "doc": "中心区域空了时显示的内容"
    },
    {
      "name": "variant",
      "type": "'auto' | 'split' | 'single'",
      "required": false,
      "default": "'auto'",
      "doc": "怎么摆：split 一直分栏；single 不分栏，各组的页签并成一排，一次看一个面板；auto 自身宽度不足 600 时按 single 摆，宽了再分栏。 工作台传 split"
    },
    {
      "name": "compact",
      "type": "DockAreaProps['compact']",
      "required": false,
      "doc": "已弃用，用 `variant`：true 是 single，false 是 split。两个都给时以 `variant` 为准",
      "deprecated": true,
      "use": "variant"
    },
    {
      "name": "locked",
      "type": "boolean",
      "required": false,
      "doc": "不能拖动、放置和关闭"
    },
    {
      "name": "handleAccessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "分隔条的读屏名：写拖它调整的是什么"
    },
    {
      "name": "onDropTarget",
      "type": "(target: DockDropTarget | null) => void",
      "required": false,
      "doc": "拖动中放置提示换了落点时报给调用方（拆到哪个组的哪一侧）；页签栏上的插入线不报"
    },
    {
      "name": "onPanelActiveChange",
      "type": "DockAreaProps['onPanelActiveChange']",
      "required": false,
      "doc": "某个面板成为或不再是所在组的当前面板"
    },
    {
      "name": "onPanelDropOutside",
      "type": "DockAreaProps['onPanelDropOutside']",
      "required": false,
      "doc": "页签被拖出窗口后松手；布局不变"
    },
    {
      "name": "ref",
      "type": "DockAreaProps['ref']",
      "required": false,
      "doc": "`DockArea` 的 ref：`splitAt`、`movePanel`、`selectPanel`、`groupOf`、`layout` 等方法"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类，一般是 `flex-1`"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的 testID"
    }
  ],
  "DockDragPreview": [
    {
      "name": "icon",
      "type": "IconName | ImageAsset",
      "required": true,
      "doc": "面板图标：图标名或应用自己的 SVG 资源"
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "面板全称，写在图标后面"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的 testID，默认 `dock-drag-preview`",
      "default": "'dock-drag-preview'"
    }
  ],
  "DockDropIndicator": [
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类，默认撑满落点（`flex-1`）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的 testID，默认 `dock-drop-indicator`",
      "default": "'dock-drop-indicator'"
    }
  ],
  "DockIconTab": [
    {
      "name": "icon",
      "type": "IconName | ImageAsset",
      "required": true,
      "doc": "图标名或应用自己的 SVG 资源（按 token 着色）"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "面板全称：读屏名与悬停提示"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "已弃用，用 `accessibilityLabel`；两个都给时以 `accessibilityLabel` 为准",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "selected",
      "type": "boolean",
      "required": true,
      "doc": "所在组正在显示它（`DockTab.active`）"
    },
    {
      "name": "badge",
      "type": "TabBadge",
      "required": false,
      "doc": "有事要看：图标右上角亮一个点，提示的是什么跟在读屏名和悬停提示后面"
    },
    {
      "name": "onContextMenu",
      "type": "(event: ContextMenuEvent) => void",
      "required": false,
      "doc": "页签的右键菜单"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的 testID"
    }
  ],
  "DockTabs": [
    {
      "name": "entries",
      "type": "readonly (readonly DockTabItem<T>[])[]",
      "required": true,
      "doc": "每个条目自上而下的面板；一个是独立页签，多个是连体条目"
    },
    {
      "name": "value",
      "type": "T | null",
      "required": true,
      "doc": "当前条目里的任一面板；null 没有当前条目"
    },
    {
      "name": "onChange",
      "type": "(value: T) => void",
      "required": true,
      "doc": "点条目或 ←→ 走到条目，报条目第一个面板"
    },
    {
      "name": "onDetach",
      "type": "(value: T, before: T | null) => void",
      "required": true,
      "doc": "面板拖到页签栏上：before 是要插到其前的面板，不会是被拖的面板自己，null 放末尾"
    },
    {
      "name": "onItemContextMenu",
      "type": "(value: T, event: ContextMenuEvent) => void",
      "required": false,
      "doc": "右键某枚图标，报它的面板"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "整条页签栏的读屏名"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "页签栏的 testID"
    },
    {
      "name": "itemTestID",
      "type": "(value: T) => string",
      "required": false,
      "doc": "每枚图标的 testID，参数是它的面板"
    },
    {
      "name": "groupTestID",
      "type": "(first: T) => string",
      "required": false,
      "doc": "连体条目的 testID，参数是第一个面板"
    },
    {
      "name": "more",
      "type": "DockTabsMore",
      "required": false,
      "doc": "放不下时，靠后的条目整个收进末尾的「更多」，不切一半；当前条目一直露着，收起来的有提示时点亮在「更多」上。 不给就横向滚动"
    },
    {
      "name": "handle",
      "type": "(handle: DockTabsHandle) => void",
      "required": false,
      "doc": "创建时给一次。`focus()` 把焦点交给当前条目的页签，没有当前条目时不动；用快捷键跳到这一栏时用"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局用，已含 flex-1 min-w-0"
    }
  ],
  "DonutChart": [
    {
      "name": "segments",
      "type": "readonly DonutSegment[]",
      "required": true,
      "doc": "按显示顺序（从 12 点钟方向顺时针）排的各段；值为 0 的段不画"
    },
    {
      "name": "size",
      "type": "number",
      "required": false,
      "default": "120",
      "doc": "直径，标准密度为 120，随密度变化。传入数值可固定直径。"
    },
    {
      "name": "thickness",
      "type": "number",
      "required": false,
      "default": "12",
      "doc": "环的粗细，标准密度为 12，随密度变化。传入数值可固定线宽。"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "圆心里的内容（总数、占比），调用方排版。能指向或给了 labels 时可以不给，默认写合计，指着一段时换成它的占比"
    },
    {
      "name": "describe",
      "type": "(segment: DonutSegment) => string",
      "required": false,
      "doc": "读屏里每一段的说法，默认「名称 值」；整张图读成「名称：第一段；第二段…」"
    },
    {
      "name": "active",
      "type": "string | null",
      "required": false,
      "doc": "亮着的那一段的 key，null 是没有。和旁边的清单用同一个值，指着哪边两边都亮。不给就由图自己记"
    },
    {
      "name": "onActiveChange",
      "type": "(key: string | null) => void",
      "required": false,
      "doc": "指向的段变了（指针或方向键）。移出后回到方向键选的那一段，没有就是 null；失焦、按 Esc、或者这一段从数据里撤走时也是 null。只撤图自己选的：外面改选过的 active 不动；报过、外面还没照做的，撤的时候把外面亮着的那一项报回来，值和 active 一样也会报这一次，回调里有请求或埋点的先比一下。给了它、active 或 onOpen，各段就能指向：指着的抬起，其余变淡"
    },
    {
      "name": "onOpen",
      "type": "(key: string) => void",
      "required": false,
      "doc": "点一段，或用方向键选中后按回车"
    },
    {
      "name": "labels",
      "type": "'auto' | 'list'",
      "required": false,
      "doc": "图上写出每一段的名称和占比，图占满容器（size 不再起作用）。auto 写在环外、用线连过去，小于 4% 的不写； 超过 8 段或放不下时改成旁边的清单，窄时清单在环下面。list 总用清单"
    },
    {
      "name": "unit",
      "type": "string",
      "required": false,
      "doc": "单位，写进圆心、清单和读屏：「个」"
    },
    {
      "name": "formatValue",
      "type": "(value: number) => string",
      "required": false,
      "doc": "数值怎么写；给了就不再自动加单位"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "图的名称，只给读屏"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距、flex）。给了 labels 时图占满容器，默认 `flex-1`；没给时尺寸用 size"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识"
    }
  ],
  "Drawer": [
    {
      "name": "width",
      "type": "number",
      "required": true,
      "doc": "想要的宽度；放不下时先压到 `room - pageMin`，最小 `minWidth`，任何时候不超过 `room`"
    },
    {
      "name": "room",
      "type": "number",
      "required": false,
      "default": "0",
      "doc": "所在区域的宽度，调用方量好传进来；0 表示还没量到"
    },
    {
      "name": "onWidthChange",
      "type": "(width: number) => void",
      "required": false,
      "doc": "用户改了宽度：拖左缘松手时，或焦点停在左缘按左右方向键（每次 16）。把新宽度存下来，再从 `width` 传回来。 不给就不能改宽，左缘没有把手"
    },
    {
      "name": "minWidth",
      "type": "number",
      "required": false,
      "default": "480",
      "doc": "最窄多少"
    },
    {
      "name": "pageMin",
      "type": "number",
      "required": false,
      "default": "360",
      "doc": "左侧至少给页面留的宽度"
    },
    {
      "name": "handleAccessibilityLabel",
      "type": "string",
      "required": false,
      "default": "'调整宽度'",
      "doc": "拖宽把手的读屏名"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏对这块面的称呼。不给时用里面 DrawerHeader 的标题"
    },
    {
      "name": "autoFocus",
      "type": "boolean",
      "required": false,
      "default": "true",
      "doc": "打开时把键盘焦点移进抽屉：里面有输入框进第一个输入框，没有就落在抽屉这块面上。页面一进来就开着的抽屉给 false"
    },
    {
      "name": "returnFocus",
      "type": "() => ViewRef | undefined",
      "required": false,
      "doc": "收起时焦点还在抽屉里，或者点在空白处、谁也没拿着（窗口的根要有 `OverlayScope` 才分得出），就交给谁：打开它的那个按钮或那一行。 点空白处收起时，它已经滚出画面就不还，免得页面跟着滚回去。NSH 查不到打开前焦点在哪，不给就留在窗口上。 按里面的按钮要把焦点送去别处再收起（比如送进输入框），让它返回那个控件；只在按钮里调 `focus()`，会被这里交还的盖掉"
    },
    {
      "name": "level",
      "type": "number",
      "required": false,
      "doc": "现在是第几层，从 1 数。进下一层、返回上一层时焦点重新交给抽屉，读屏读新一层的标题；只有一层时不用给"
    },
    {
      "name": "leave",
      "type": "Leave",
      "required": false,
      "doc": "外面 `Presence` 给的退场句柄：给了，收起时先滑出再卸载"
    },
    {
      "name": "surfaceRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "抽屉面板的节点，要量它、往里滚动时用"
    },
    {
      "name": "onDismiss",
      "type": "(reason: 'cancel' | 'pressOutside', at?: Point) => void",
      "required": false,
      "doc": "要收起：Esc（`cancel`）或在抽屉外按下（`pressOutside`，带落点的窗口坐标，调用方可再按区域筛）。 落在抽屉上的按下不报；库里有对话框、浮层开着时 Esc 与按下都不报（这一下只关它）。 里面的表单正在保存（FormPane busy、useDrawerLock）时也不报。 不给就不监听：同一窗口叠着几块时只给当前那块"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的标识；拖宽把手是 `<testID>-grip`"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "抽屉里的内容：DrawerHeader，加一块自己滚动的正文"
    }
  ],
  "DrawerHeader": [
    {
      "name": "title",
      "type": "PartedText",
      "required": true,
      "doc": "标题；几段时传数组（「会话详情」「#9002」「昵称」），段间画分隔圆点。返回上一层的标签、窗口标题这类纯文字处用 joinText 连"
    },
    {
      "name": "detail",
      "type": "PartedText",
      "required": false,
      "doc": "标题后一段次要信息（客户抽屉身份区滚出视野后的账户号），muted、等宽数字，空间不够先截断它；几段时传数组"
    },
    {
      "name": "copy",
      "type": "PaneHeaderCopy",
      "required": false,
      "doc": "标题可复制（同 PaneHeader copy）：悬停露出复制图标，点标题复制编号"
    },
    {
      "name": "back",
      "type": "{ label: string; onPress: () => void }",
      "required": false,
      "doc": "第 2 层及以上是「返回 上一层」，第 1 层可以是跨页的「返回 来源页」"
    },
    {
      "name": "actions",
      "type": "JSX.Element",
      "required": false,
      "doc": "翻页和关闭之前的操作，按 sm 档放 Button、IconButton"
    },
    {
      "name": "stepper",
      "type": "DrawerStepper",
      "required": false,
      "doc": "上一条、下一条两个箭头，悬停提示里写 ⌥↑、⌥↓，按键由调用方绑"
    },
    {
      "name": "closeLabel",
      "type": "string",
      "required": true,
      "doc": "关闭钮的读屏名与悬停提示"
    },
    {
      "name": "onClose",
      "type": "() => void",
      "required": true,
      "doc": "按了关闭：收起整个抽屉，多级时整栈一起收"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "前缀：生成 `-return`、`-title`、`-prev`、`-next`、`-close`"
    }
  ],
  "DropdownMenu": [
    {
      "name": "trigger",
      "type": "JSX.Element | ((open: () => boolean) => JSX.Element)",
      "required": true,
      "doc": "触发器（一般是一枚 IconButton），按下开合。写成函数时拿到「菜单开着吗」：开着时把触发器的悬停提示收起 （NSH 不会替你收，提示会压在菜单第一行上，FINDINGS 49）。只调用一次，open 是读值函数，不会因开合重建触发器"
    },
    {
      "name": "items",
      "type": "() => readonly DropdownEntry[]",
      "required": true,
      "doc": "菜单项，每次打开时取值；`{ type: 'separator' }` 是分隔线，`{ type: 'heading' }` 是组标题；没有 onSelect 的普通项是禁用行"
    },
    {
      "name": "placement",
      "type": "'top' | 'bottom' | 'left' | 'right'",
      "required": false,
      "doc": "弹层落在触发器哪一侧，默认下"
    },
    {
      "name": "align",
      "type": "'start' | 'center' | 'end'",
      "required": false,
      "doc": "与触发器对齐，默认 end：这类菜单多在窗口右侧，靠右不出界；触发器在左边时给 start"
    },
    {
      "name": "offset",
      "type": "number",
      "required": false,
      "doc": "菜单离触发器多远，默认 4（手机 6）"
    },
    {
      "name": "openOnHover",
      "type": "boolean",
      "required": false,
      "doc": "指针停在触发器上 150ms 也展开（表格行尾「更多」）；悬停开着时再点触发器不收起"
    },
    {
      "name": "selectLike",
      "type": "boolean",
      "required": false,
      "doc": "触发器显示当前值、选中写回这个值（顶栏在线状态）时给，让菜单按钮表现得像选择框：按下拉对齐铁规摆——浮层左沿贴触发器左沿，选项从菜单左边排（不为对齐值加缩进）； 浮层按内容定宽（不窄于触发器），不为贴住触发器把选项收窄截断：右边放不下整宽就改右沿对齐（dropdownFit.ts），这时 align 不再起作用。 触发器写成函数、里面是一枚 Button（它报上自己的位置与宽，并按最长的可选项留宽；字段式按钮的行尾勾对着上下箭头）。纯动作菜单（更多、导出）不给。 只承诺 Button 的 xs–lg 尺寸、非 inline、非 accent；inline / accent 开发期提示并退回 align。 只在桌面生效：触控端是锚在触发器旁的触控菜单，行高 44"
    },
    {
      "name": "valueFontSize",
      "type": "number",
      "required": false,
      "default": "13",
      "doc": "触发器里当前值的字号，按它估最长可选项的宽来给触发器留宽（selectLike 时，只在桌面生效）。触发器文字不是 13 号时给（TitleSelect 的 panel 档 16）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "菜单行是 `${testID}-item-${n}`（只数可选的行），行区是 `${testID}-list`；触控端同名"
    }
  ],
  "EmptyState": [
    {
      "name": "variant",
      "type": "'block' | 'inline'",
      "required": false,
      "default": "'block'",
      "doc": "`block`：一整块，图标或插画、标题、说明、动作；`inline`：只有一行小字的标题，用在旁边还有别的内容的分区里"
    },
    {
      "name": "icon",
      "type": "IconName | ImageAsset",
      "required": false,
      "doc": "库图标名，或应用自己的图标资源（单色 SVG，按次要色着色）"
    },
    {
      "name": "iconSize",
      "type": "number",
      "required": false,
      "doc": "图标边长，缺省 20；触屏随 size，sm 28、md 40"
    },
    {
      "name": "illustration",
      "type": "JSX.Element",
      "required": false,
      "doc": "插画：代替图标放在标题上方（会话区欢迎页那种整块示意图）。插画是装饰，留在应用里画，库只管位置与间距； 给了就不画 icon"
    },
    {
      "name": "illustrationAsArt",
      "type": "boolean",
      "required": false,
      "default": "false",
      "doc": "`illustration` 是和库内 md 插画一样大（192 × 112）的整页大图时打开：标题字号和间距跟传 `art` 时一样"
    },
    {
      "name": "art",
      "type": "EmptyArt",
      "required": false,
      "doc": "库内插画，代替图标放在标题上方；不传或 false 不画。md 画 192 × 112、跟主题色的彩色图，给整块只有它的地方； sm 画 128 × 75 的灰色图，给旁边还有别的内容的地方（表格、右栏、浮层、列表）。给了 illustration 时不画"
    },
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "什么空了（「暂无会话」）；`inline` 只显示它"
    },
    {
      "name": "description",
      "type": "string",
      "required": false,
      "doc": "标题下面一句：下一步做什么，或什么时候会有内容"
    },
    {
      "name": "action",
      "type": "JSX.Element",
      "required": false,
      "doc": "说明下面的动作，一颗按钮（「清空筛选」「重试」）"
    },
    {
      "name": "returnFocus",
      "type": "() => { focus(): void } | undefined",
      "required": false,
      "doc": "用键盘按了动作、按钮跟着换走时，焦点交给谁：换上来的内容，或者「筛选」钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识；图标、插画是 `${testID}-icon`、`${testID}-art`、`${testID}-illustration`"
    },
    {
      "name": "size",
      "type": "'sm' | 'md' | 'inline'",
      "required": false,
      "default": "'md'",
      "doc": "`md` 撑满父容器、上下等距居中，给整页和主内容区；`sm` 不撑满、边距小一档，给右栏分区、浮层、列表。 `inline` 是旧写法，改用 `variant=\"inline\"`"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距、伸缩）"
    }
  ],
  "Enter": [
    {
      "name": "spec",
      "type": "MotionSpec",
      "required": true,
      "doc": "挂载时播的那一段，取 `MOTION` 里的配方"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "跟着这一段入场的内容"
    }
  ],
  "Field": [
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "可见标签；TextField 自动继承，其余控件的 accessibilityLabel 用同一句。"
    },
    {
      "name": "required",
      "type": "boolean",
      "required": false,
      "doc": "必填：标签前一个红星（与网页版一致）"
    },
    {
      "name": "description",
      "type": "string",
      "required": false,
      "doc": "标签下的说明；有错误时被错误替换"
    },
    {
      "name": "error",
      "type": "string | null",
      "required": false,
      "doc": "错误文字，写清哪里不对、怎么改；空串 / undefined 不显示。里面的输入框、搜索框、时间框和选择框没写 `invalid` 时跟着描红边， 并向读屏报「无效」和这句话；一个字段里有几个控件、只错了一个时，对的那个写 `invalid={false}`"
    },
    {
      "name": "labelAccessory",
      "type": "JSX.Element",
      "required": false,
      "doc": "紧跟标签文字之后的小标记（「AI 已填」这类，不是操作）"
    },
    {
      "name": "action",
      "type": "JSX.Element",
      "required": false,
      "doc": "标签行右侧的字段级操作（「AI 填写」、计数）；只在竖排时显示"
    },
    {
      "name": "orientation",
      "type": "'vertical' | 'horizontal'",
      "required": false,
      "doc": "vertical（默认）：标签在上，表单与右栏 horizontal：标签在左定宽（默认 96）。窄到标签旁边放不下 160 宽的控件时，标签自动移到上方"
    },
    {
      "name": "labelWidth",
      "type": "number | 'flex'",
      "required": false,
      "doc": "horizontal 时标签列宽；flex 是设置行：标签与说明占左边剩余宽度（说明、错误在标签下面），控件贴右。"
    },
    {
      "name": "alignTop",
      "type": "boolean",
      "required": false,
      "doc": "horizontal 时标签与控件首行对齐（多行控件），默认整行垂直居中"
    },
    {
      "name": "size",
      "type": "'sm' | 'md'",
      "required": false,
      "doc": "标签字号。sm：右栏、浮层里，桌面 12；md（默认）：对话框、设置页，桌面 13"
    },
    {
      "name": "labelWeight",
      "type": "'medium' | 'normal'",
      "required": false,
      "doc": "标签字重：medium（默认）；normal 给设置行这类标签与控件并排、整页都是标签的场景"
    },
    {
      "name": "errorTestID",
      "type": "string",
      "required": false,
      "doc": "错误文字的 testID（容器不挂 testID：和里面控件的 testID 撞名）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（宽、外边距、flex）"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "控件，只放一个。TextField、SelectTrigger 这些会自己取标签、说明、错误给读屏"
    }
  ],
  "FilterBar": [
    {
      "name": "fields",
      "type": "FilterField[]",
      "required": true,
      "doc": "能筛的字段，按顺序排；text、int 并进关键词框（`chip: true` 的除外），其余各一枚芯片"
    },
    {
      "name": "values",
      "type": "FilterValues",
      "required": true,
      "doc": "生效的条件：字段 key 到字符串值，多选逗号拼接，区间写 `start,end`；没有的键就是没筛"
    },
    {
      "name": "onChange",
      "type": "(values: FilterValues) => void",
      "required": true,
      "doc": "任何一个条件变了就调，给出整份新的 values"
    },
    {
      "name": "variant",
      "type": "'inline' | 'collapsed'",
      "required": false,
      "doc": "inline（默认）平铺字段，放不下的芯片收进「更多」；collapsed 用两步选择器添加条件，只显示生效的条件。 两种都可以带关键词搜索。创建时读一次"
    },
    {
      "name": "mode",
      "type": "'inline' | 'collapsed'",
      "required": false,
      "doc": "已弃用，改用 `variant`；两个都给时以 variant 为准。",
      "deprecated": true,
      "use": "variant"
    },
    {
      "name": "sidebar",
      "type": "{ searchField: string; placeholder: string; summaryField?: string }",
      "required": false,
      "doc": "收起档用于列表侧栏时，字段搜索、筛选和 controls 排成一行，生效条件在筛选浮层内管理。"
    },
    {
      "name": "inset",
      "type": "boolean",
      "required": false,
      "doc": "收起档带上页面的版面内边距（左右 --space-panel、上下 10，同 inline 档）：记录页这类整页筛选栏；卡片、抽屉里的收起档不给"
    },
    {
      "name": "keywordField",
      "type": "string",
      "required": false,
      "doc": "关键词框选中的字段，由调用方保存。collapsed 还需提供 onKeywordField 才显示关键词框。"
    },
    {
      "name": "onKeywordField",
      "type": "(key: string) => void",
      "required": false,
      "doc": "换了搜哪个字段时调"
    },
    {
      "name": "keywordRef",
      "type": "(node: InputRef) => void",
      "required": false,
      "doc": "拿到关键词输入框（⌘F 把焦点放进去用）"
    },
    {
      "name": "memoryKey",
      "type": "string",
      "required": false,
      "doc": "「更多」展开态在本次运行内按它记忆（每页一个），不进 Storage"
    },
    {
      "name": "onRefresh",
      "type": "() => void",
      "required": false,
      "doc": "给了就出刷新按钮"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "正在刷新：刷新按钮转圈、按了没反应"
    },
    {
      "name": "refreshing",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，改用 `loading`；两个都给时以 loading 为准。",
      "deprecated": true,
      "use": "loading"
    },
    {
      "name": "onClear",
      "type": "() => void",
      "required": false,
      "doc": "给了就出「清空筛选」（平铺时是行尾的重置钮），回到哪组默认值由调用方定"
    },
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false,
      "doc": "最左边的内容（分段、标题），在关键词框前面"
    },
    {
      "name": "controls",
      "type": "JSX.Element",
      "required": false,
      "doc": "收起档：紧跟「筛选」按钮的视图控件（排序、列），带文字的按钮，读得出当前状态（ADR 0036）"
    },
    {
      "name": "tools",
      "type": "JSX.Element",
      "required": false,
      "doc": "刷新与清空之间的工具位（常用筛选）"
    },
    {
      "name": "trailing",
      "type": "JSX.Element",
      "required": false,
      "doc": "右侧：表格设置、导出等"
    }
  ],
  "FilterChip": [
    {
      "name": "field",
      "type": "FilterField",
      "required": true,
      "doc": "筛哪个字段、怎么选：类型定编辑器，options 给选项"
    },
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "字段值（同 FilterBar 的 values）：多选 / 树形是逗号拼接，区间与日期是 `start,end`"
    },
    {
      "name": "open",
      "type": "boolean",
      "required": true,
      "doc": "编辑器浮层是否开着，由调用方管：一排芯片同时只开一个"
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "required": true,
      "doc": "点芯片、点外面、按 Esc 时调"
    },
    {
      "name": "onChange",
      "type": "(value: string | undefined) => void",
      "required": true,
      "doc": "编辑器里改了值就调；清空成没有值时给 undefined"
    },
    {
      "name": "onRemove",
      "type": "() => void",
      "required": true,
      "doc": "点 ×、焦点在芯片上按 Backspace / Delete 时调"
    },
    {
      "name": "size",
      "type": "'xs' | 'sm'",
      "required": false,
      "doc": "sm 28（默认，筛选栏）/ xs 20（嵌在面板、卡片的一行小字里：右栏记录筛选），内边距与圆角读 xs 结构 token",
      "default": "'sm'"
    },
    {
      "name": "clearOnReselect",
      "type": "boolean",
      "required": false,
      "doc": "单选（select）再点已选项清空（onChange(undefined)）；默认再点保持不变"
    },
    {
      "name": "disabledReason",
      "type": "string",
      "required": false,
      "doc": "禁用（field.disabled）时悬停芯片看到的原因：「先清掉会话状态」这类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "芯片的 testID，默认 `filter-chip-${field.key}`；给了时编辑器是 `${testID}-options`"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "芯片本体的 ref：调用方要把键盘焦点交回它时用（旁边一枚收走后）"
    }
  ],
  "FixedTextField": [
    {
      "name": "fixedText",
      "type": "string",
      "required": true,
      "doc": "夹在中间、用户改不了也删不掉的字"
    },
    {
      "name": "value",
      "type": "FixedTextValue",
      "required": false,
      "doc": "固定文字前后的两段字；不受控时用 defaultValue"
    },
    {
      "name": "defaultValue",
      "type": "FixedTextValue",
      "required": false,
      "doc": "不受控时的初值"
    },
    {
      "name": "onChange",
      "type": "(value: FixedTextValue) => void",
      "required": false,
      "doc": "前后两段的字变了时调用"
    },
    {
      "name": "onSubmit",
      "type": "(value: FixedTextValue) => void",
      "required": false,
      "doc": "按回车"
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": false,
      "doc": "两段都空时跟在固定文字后面的提示；不算读屏名"
    },
    {
      "name": "maxLength",
      "type": "number",
      "required": false,
      "doc": "前后两段合计的字数上限，不含固定文字；打字和粘贴只收得下的部分"
    },
    {
      "name": "counter",
      "type": "boolean",
      "required": false,
      "doc": "行尾显示「已输入 / 上限」（配 maxLength）"
    },
    {
      "name": "counterWarnAt",
      "type": "number",
      "required": false,
      "doc": "计数达到此字数时换警示色，不影响输入与校验"
    },
    {
      "name": "readOnly",
      "type": "boolean",
      "required": false,
      "doc": "只读，和 TextField 一样：去掉描边、填写底和占位字，字不变淡，仍可选中和复制整句；两段都空时写「未填写」"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "现在还不能填：整个框降到 40%，不进 Tab 顺序。原因写在旁边"
    },
    {
      "name": "invalid",
      "type": "boolean",
      "required": false,
      "doc": "填错了：描边换红色，读屏报「无效」。怎么改写在外面 `Field` 的 error 里；不写时跟着那条 error，同一个字段里没错的那个写 false"
    },
    {
      "name": "autoFocus",
      "type": "boolean",
      "required": false,
      "doc": "出现时就把光标放进来"
    },
    {
      "name": "size",
      "type": "'xs' | 'sm' | 'md' | 'lg'",
      "required": false,
      "doc": "同 TextField：xs 24 / sm 28（默认）/ md 32 / lg 36；写满一行后换行、框跟着长高",
      "default": "'sm'"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "框的宽度、外边距等"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在编辑区上；外框是 `${testID}-box`，固定文字是 `${testID}-fixed`"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名。放在 `Field` 里时读它的标签，可以不给；两样都没有时开发环境会在控制台提醒"
    },
    {
      "name": "onFocus",
      "type": "() => void",
      "required": false,
      "doc": "得到焦点时调用"
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false,
      "doc": "失去焦点时调用，适合在这时校验"
    }
  ],
  "FloatingLayer": [
    {
      "name": "position",
      "type": "FloatingPosition",
      "required": true,
      "doc": "原生选区、点或视图锚点（自动避边），或距窗口左、下缘的停靠位置"
    },
    {
      "name": "variant",
      "type": "FloatingLayerVariant",
      "required": false,
      "default": "'glass'",
      "doc": "面的结构：glass 通知卡（桌面实底、手机玻璃）；panel 不透明的操作面板，圆角和投影同对话框；compact 单个选区操作，小圆角，只淡入淡出。"
    },
    {
      "name": "surface",
      "type": "FloatingLayerVariant",
      "required": false,
      "doc": "旧名，改用 `variant`；两个都给时以 variant 为准。",
      "deprecated": true,
      "use": "variant",
      "default": "'glass'"
    },
    {
      "name": "leave",
      "type": "Leave",
      "required": true,
      "doc": "外层 `Presence` 给的退场句柄：播完退场才卸载"
    },
    {
      "name": "onCancel",
      "type": "() => void",
      "required": false,
      "doc": "按了 Esc。只在传入时监听；来电卡不接管 Esc 或点外事件"
    },
    {
      "name": "onPressOutside",
      "type": "(event: { pagePosition: Point }) => void",
      "required": false,
      "doc": "点了浮层外面。只在传入时监听"
    },
    {
      "name": "returnFocus",
      "type": "() => ViewRef | undefined",
      "required": false,
      "doc": "收起时键盘焦点还在浮层里，就交给它返回的视图。不给时交还给锚点；锚点是选区或点、停靠在窗口边缘时没有可交的，要自己给。 点外面收起的，点的是输入框，焦点归它；点的是空白处才交还（窗口的根要有 `OverlayScope` 才分得出）；要交还的视图已经滚出画面就不还，免得页面跟着滚回去。按里面的按钮要把焦点送去别处再收起，也让它返回那个控件，不要只在按钮里调 `focus()`"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏对浮层的称呼"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（内边距、宽度）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true,
      "doc": "浮层里的内容"
    }
  ],
  "FocusRegion": [
    {
      "name": "id",
      "type": "string",
      "required": true,
      "doc": "区域的名字，同时显示着的区域之间不能重名；保活隐藏的页面里可以有同名的"
    },
    {
      "name": "order",
      "type": "number",
      "required": true,
      "doc": "F6 走到它的先后，小的在前；可以写小数，插在两个区域中间"
    },
    {
      "name": "entry",
      "type": "FocusEntry",
      "required": true,
      "doc": "按 F6 进来时焦点落在哪：返回一个把焦点送过去的函数（当前页的导航项、选中的分段）；现在没有可落的地方就返回 null，F6 跳过它"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的 testID"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true,
      "doc": "这个区域的内容"
    }
  ],
  "FormActions": [
    {
      "name": "onSubmit",
      "type": "() => void",
      "required": true,
      "doc": "提交：保存、创建、转接、应用……写在这里，按钮文案用 submitLabel"
    },
    {
      "name": "submitLabel",
      "type": "string",
      "required": false,
      "doc": "提交按钮文案，默认「保存」"
    },
    {
      "name": "submitTestID",
      "type": "string",
      "required": false,
      "doc": "提交按钮的测试标识"
    },
    {
      "name": "submitTooltip",
      "type": "string",
      "required": false,
      "doc": "提交按钮的悬停提示：按键（「⌘↵」），或禁用的原因。按钮上的字不用再写。手机没有悬停，不显示"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "提交中：提交按钮转圈、忽略按下，焦点留在原处。取消照常能点，按下走 onCancel，由调用方停下这次提交；停不下来的给 cancelDisabled"
    },
    {
      "name": "submitDisabled",
      "type": "boolean",
      "required": false,
      "doc": "只禁提交（必填没填、没有改动）；取消仍可点"
    },
    {
      "name": "busy",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 loading",
      "deprecated": true,
      "use": "loading"
    },
    {
      "name": "quietWhenDisabled",
      "type": "boolean",
      "required": false,
      "doc": "提交不可点时用 secondary 外观、可点时才是主色（嵌在输入框底栏里的表单：空着或没改动时不抢眼）"
    },
    {
      "name": "tone",
      "type": "'destructive'",
      "required": false,
      "doc": "提交是删除、驳回这类不可逆动作：浅红底红字"
    },
    {
      "name": "destructive",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 tone=\"destructive\"",
      "deprecated": true,
      "use": "tone=\"destructive\""
    },
    {
      "name": "onCancel",
      "type": "() => void",
      "required": false,
      "doc": "不给就没有取消（新建表单常驻在页面里，没什么可取消）"
    },
    {
      "name": "cancelLabel",
      "type": "string",
      "required": false,
      "doc": "取消按钮文案，默认「取消」"
    },
    {
      "name": "cancelTestID",
      "type": "string",
      "required": false,
      "doc": "取消按钮的测试标识"
    },
    {
      "name": "cancelDisabled",
      "type": "boolean",
      "required": false,
      "doc": "只禁取消：没有改动时取消无意义；或者提交发出去就停不下来，放开会让人以为取消成功了"
    },
    {
      "name": "hint",
      "type": "string",
      "required": false,
      "doc": "按钮左边的一句提示：「有未保存的修改」。空间不够先截断它，按钮不动"
    },
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false,
      "doc": "按钮左边：出错提示、「重新生成」这类次要动作；按钮始终靠右"
    },
    {
      "name": "size",
      "type": "'sm' | 'md'",
      "required": false,
      "doc": "默认 sm（右栏、浮层里的内联表单）；整页设置用 md。手机端给了就用，不给是 md",
      "default": "'sm'"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（外边距、宽）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在整行上"
    }
  ],
  "FormGroup": [
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在整组上；卡是 `${testID}-card`"
    },
    {
      "name": "title",
      "type": "string",
      "required": false,
      "doc": "卡上面的小标题，写这一组管的事（「通知」）"
    },
    {
      "name": "hint",
      "type": "string",
      "required": false,
      "doc": "卡下面的一句说明，说整组都适用的事（「改了即生效」）；只说一行的写在那一行的 description"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "一行一个 `FormRow`，行间的细线自动画，末行没有"
    }
  ],
  "FormPane": [
    {
      "name": "variant",
      "type": "FormPaneVariant",
      "required": false,
      "default": "'page'",
      "doc": "drawer：抽屉里的表单，字段靠左、间距紧；page：整页表单，字段与按钮行收成同一列居中"
    },
    {
      "name": "header",
      "type": "JSX.Element",
      "required": false,
      "doc": "固定在正文上面，不跟着滚：抽屉放 DrawerHeader，整页放页头"
    },
    {
      "name": "footer",
      "type": "JSX.Element",
      "required": false,
      "doc": "固定在底部的操作行，放 FormActions（size=\"md\"）；只读时放一个关闭按钮，或不给就没有这一行"
    },
    {
      "name": "note",
      "type": "string",
      "required": false,
      "doc": "操作行上面的一句话：保存前要知道的后果（「保存后立即对所有会话生效」）"
    },
    {
      "name": "busy",
      "type": "boolean",
      "required": false,
      "doc": "正在保存：放在 Drawer 里时，这期间 Esc、点外面、头部的返回和关闭都不生效"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "前缀：生成 `-scroll`、`-bar`、`-note`"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "表单的字段"
    }
  ],
  "FormRow": [
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在整行上；行下的线是 `${testID}-line`，高亮层是 `${testID}-highlight`"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "左边的标签（设置项的名字）。行尾控件的读屏名写同一句，TextField 自动读它"
    },
    {
      "name": "description",
      "type": "string",
      "required": false,
      "doc": "标签下面的灰字说明；有 error 时让给 error"
    },
    {
      "name": "detail",
      "type": "string",
      "required": false,
      "doc": "控件左边的只读值（「agent@example.com」），也可以单独用"
    },
    {
      "name": "trailing",
      "type": "JSX.Element",
      "required": false,
      "doc": "行尾的控件：开关、选择框、输入框、按钮。放两个以上时自己包一行，间距 12"
    },
    {
      "name": "content",
      "type": "JSX.Element",
      "required": false,
      "doc": "占满整行的内容（预览卡、色点），画在标签和说明下面；给了它，detail、trailing、error 不显示"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "只有 content、没有 label 时必须给：这块内容的读屏名"
    },
    {
      "name": "error",
      "type": "string | null",
      "required": false,
      "doc": "错误文字，换掉 description 的位置；行尾的输入框、选择框没写 `invalid` 时跟着描红边"
    },
    {
      "name": "errorTestID",
      "type": "string",
      "required": false,
      "doc": "错误文字的 testID"
    },
    {
      "name": "required",
      "type": "boolean",
      "required": false,
      "doc": "必填：标签前一个红星"
    },
    {
      "name": "highlighted",
      "type": "boolean",
      "required": false,
      "doc": "叠一层高亮底，用来指给人看「就是这一项」（从别处跳过来时）；何时去掉由调用方定"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "拿到这一行的视图，用来滚动到它"
    }
  ],
  "GrowMenu": [
    {
      "name": "open",
      "type": "boolean",
      "required": true,
      "doc": "菜单开着没有"
    },
    {
      "name": "onClose",
      "type": "() => void",
      "required": true,
      "doc": "收起菜单：选了一项、点外面、按 Esc 或 Tab"
    },
    {
      "name": "items",
      "type": "readonly GrowMenuEntry[]",
      "required": true,
      "doc": "菜单的内容。带 `submenu` 的在桌面从右侧弹出，手机上原地展开；组标题写 `type: 'heading'`，分隔线写 `type: 'separator'`"
    },
    {
      "name": "footer",
      "type": "JSX.Element",
      "required": false,
      "doc": "面板底部那一行，用 `GrowMenuFooter` 或 `GrowMenuTrigger` 的 `variant=\"footer\"`：和触发行同位同内容，按下收起。向下展开时不给"
    },
    {
      "name": "left",
      "type": "number",
      "required": false,
      "doc": "面板左缘离窗口左边的距离。向上长时和 `bottom` 一起给，底边对齐触发行"
    },
    {
      "name": "bottom",
      "type": "number",
      "required": false,
      "doc": "面板底边离窗口底的距离"
    },
    {
      "name": "top",
      "type": "number",
      "required": false,
      "doc": "面板顶边离窗口顶的距离。向下展开时和 `right` 一起给，子菜单改从左侧弹出"
    },
    {
      "name": "right",
      "type": "number",
      "required": false,
      "doc": "面板右缘离窗口右边的距离"
    },
    {
      "name": "width",
      "type": "number",
      "required": true,
      "doc": "面板的宽"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "面板的 testID；内容区是 `${testID}-content`，滚动区是 `${testID}-scroll`，侧边子菜单是 `${testID}-submenu`"
    },
    {
      "name": "returnFocus",
      "type": "() => ViewRef | undefined",
      "required": false,
      "doc": "收起后把键盘焦点还给谁，一般是触发行（WCAG 2.4.3）。点外面收起的，点的是输入框就归它，点的是空白处才还（窗口的根要有 `OverlayScope` 才分得出）；它已经滚出画面就不还，免得页面跟着滚回去。 收起时焦点早就在外面别处的，留在那里"
    },
    {
      "name": "focusFirst",
      "type": "boolean",
      "required": false,
      "default": "false",
      "doc": "打开后把焦点放到第一个能选的行上。键盘打开时（`PressEvent.clickCount === 0`）给 true；指针打开时不给，菜单先不亮哪一行"
    }
  ],
  "GrowMenuFooter": [
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": true,
      "doc": "行首，和触发行同一个头像或图标，28 以内；中心和上面各行的图标在同一条竖线上"
    },
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "名字"
    },
    {
      "name": "subtitle",
      "type": "PartedText",
      "required": false,
      "doc": "名字下面一行（状态与时长）；几段时传数组，段间画分隔圆点"
    },
    {
      "name": "subtitleTone",
      "type": "'neutral' | 'warning' | 'muted'",
      "required": false,
      "default": "'neutral'",
      "doc": "那一行的语气，`warning` 是连接中断这类要留意的。`muted` 是 neutral 的旧名"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true,
      "doc": "按下：收起菜单"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名，要带上看得见的名字；不给用 `title` 和下面那一行"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "整行的 testID；悬停和焦点的那块底是 `${testID}-feedback`"
    }
  ],
  "GrowMenuTrigger": [
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名，必须给；要带上看得见的字（「切换状态，在线」）"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "已弃用，用 `accessibilityLabel`：这个名字看不见，只给读屏",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "doc": "它打开的菜单开着没有：开着时按下的底一直亮着"
    },
    {
      "name": "variant",
      "type": "'default' | 'footer'",
      "required": false,
      "default": "'default'",
      "doc": "`footer` 是放在 `GrowMenu` 底部的收起行：左内缩 12，不带自己的圆角底，焦点提示四边内缩 4"
    },
    {
      "name": "footer",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `variant=\"footer\"`",
      "deprecated": true,
      "use": "variant=\"footer\""
    },
    {
      "name": "inset",
      "type": "number",
      "required": false,
      "doc": "内容的左内缩。触发行默认 4，收起行默认 12；原地展开时传触发内容的实际偏移，打开时字不挪位"
    },
    {
      "name": "size",
      "type": "'sm' | 'md' | 'lg'",
      "required": false,
      "default": "'sm'",
      "doc": "sm 28 紧凑的入口、md 32 侧栏行、lg 36 图标栏的格；手机上都是 44"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "按不动：整行变淡，读屏报不可用"
    },
    {
      "name": "onPress",
      "type": "(event: PressEvent) => void",
      "required": true,
      "doc": "按下。`event.clickCount === 0` 是键盘按的，这时给菜单 `focusFirst`"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "拿到触发行：量位置、收起后归还焦点"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "触发行的 testID；`variant=\"footer\"` 时那块底是 `${testID}-feedback`"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "状态点、文字、计时和箭头，横向排开；触发行和收起行给同一份"
    }
  ],
  "HelpTip": [
    {
      "name": "text",
      "type": "string",
      "required": true,
      "doc": "说明文字，也是读屏名"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（外边距），不改颜色和尺寸"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    }
  ],
  "Highlight": [
    {
      "name": "text",
      "type": "string",
      "required": true,
      "doc": "原文，照原样显示，大小写不变"
    },
    {
      "name": "keyword",
      "type": "string",
      "required": false,
      "doc": "要找的字，直接接搜索框的值：不分大小写，每一处命中都高亮；空串或不给时整行没有高亮"
    },
    {
      "name": "lines",
      "type": "1 | 2",
      "required": false,
      "default": "1",
      "doc": "最多显示几行"
    },
    {
      "name": "showFullText",
      "type": "boolean",
      "required": false,
      "default": "true",
      "doc": "文字截断时，悬停显示全文。所在的行自己会弹出整条预览时传 false。"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "整行文字的类：字号、颜色、字重和布局。命中段的颜色、字重由组件定，字重按这里写的加一档"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在整行文字上"
    }
  ],
  "HoverPreview": [
    {
      "name": "trigger",
      "type": "(state: HoverPreviewTrigger) => JSX.Element",
      "required": true,
      "doc": "悬停区域；把 ref / toggle 交给独立预览按钮的 viewRef / onPress。按钮主动打开后，移开指针不关闭；预览里的动作跳走时调 close"
    },
    {
      "name": "placement",
      "type": "PopoverPlacement",
      "required": false,
      "default": "'bottom'",
      "doc": "开在触发区的哪一边"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "预览的读屏名（「客户资料预览」）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "预览的内容，只给看，不放要填的东西"
    }
  ],
  "Icon": [
    {
      "name": "name",
      "type": "IconName",
      "required": true,
      "doc": "图标名"
    },
    {
      "name": "size",
      "type": "number",
      "required": false,
      "default": "16",
      "doc": "边长。手机上小图标画大一档：10 画成 12，12 画成 14，13 到 16 画成 16，更大的不变"
    },
    {
      "name": "color",
      "type": "ColorToken",
      "required": false,
      "doc": "SVG 用 tintColor 着色，`text-*` 类管不到图片，所以颜色走 token 名",
      "default": "'foreground'"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（外边距）；颜色用 `color`"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名。图标旁边已经有同样意思的字就不给，读屏会跳过它"
    }
  ],
  "IconBadge": [
    {
      "name": "icon",
      "type": "IconName | IconRender",
      "required": true,
      "doc": "图标名；库里没有的图标给一个函数，它拿到该用的尺寸和颜色"
    },
    {
      "name": "tone",
      "type": "IconBadgeTone",
      "required": false,
      "default": "'neutral'",
      "doc": "颜色只表达状态：中性灰底，或成功、警告、危险的淡底。`brand` 是主色淡底，给系统自己发的消息"
    },
    {
      "name": "size",
      "type": "'xs' | 'md' | 'lg' | 'sm'",
      "required": false,
      "default": "'md'",
      "doc": "按控件档位命名（component-standard §2）：xs 是 24pt 底座和 14pt 图标，md（默认）/ lg 分别是 32 / 36pt 底座与 16pt 图标。 `'sm'` 是 xs 的旧名（已弃用，改用 xs），仍可用、效果相同"
    },
    {
      "name": "round",
      "type": "boolean",
      "required": false,
      "doc": "圆形底座（来电、系统消息的头像位）；不给是圆角方块"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名。和文字并排时是装饰，不用给；图标单独表达意思时才给"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "已弃用，改用 `accessibilityLabel`（component-standard §1：`label` 只叫看得见的字）；两个都给时以 `accessibilityLabel` 为准",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距、定位），不改颜色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识"
    }
  ],
  "IconButton": [
    {
      "name": "icon",
      "type": "IconName | IconRender",
      "required": true,
      "doc": "库图标名，或自带图标的渲染函数（应用自己的图标集，拿到尺寸与颜色）"
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "读屏名称，也是桌面端默认的悬停提示。"
    },
    {
      "name": "tooltip",
      "type": "TooltipContent | null",
      "required": false,
      "doc": "自定义悬停提示（禁用原因、补充说明）。传 null 关闭提示，例如按钮打开的菜单正在显示时。"
    },
    {
      "name": "shortcut",
      "type": "string | null",
      "required": false,
      "doc": "快捷键（`⌃⌘S`），在悬停提示里排在文案右侧、淡一档；不要拼进 label / tooltip"
    },
    {
      "name": "pressed",
      "type": "boolean",
      "required": false,
      "doc": "开着时底色常亮。图标换了由 IconSwap 交接，没换才播 MOTION.toggle，控制面板开合时不弹"
    },
    {
      "name": "pressedIcon",
      "type": "IconName",
      "required": false,
      "doc": "开态换的图标（收藏 `star` → `star-filled`、置顶）：开关类图标钮开态用实心，不只靠换色（component-standard §15 D9）"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "doc": "控制展开的按钮（侧栏开合、右栏开合）报给读屏的展开态"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不能按：淡到 40%，按下没有反应，不进 Tab 顺序；原因写进 `tooltip`"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "进行中：图标换成转圈，不可再点（刷新）"
    },
    {
      "name": "loadingIcon",
      "type": "IconRender",
      "required": false,
      "doc": "loading 时替换转圈的图标，拿到尺寸与颜色。不传就是转圈"
    },
    {
      "name": "iconColor",
      "type": "ColorToken",
      "required": false,
      "doc": "图标的颜色，给了就一直是它；不给时跟着 `variant` 和按下状态走"
    },
    {
      "name": "onPress",
      "type": "(event: PressEvent) => void",
      "required": false,
      "doc": "带按下事件（读修饰键：⌥ 点击）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "dot",
      "type": "boolean",
      "required": false,
      "doc": "右上角 6pt 的提示点（有新结果待看，如导出完成），和图标隔一圈钮自己的底；`2xs` 上 4pt。不带数字，数字用 Badge"
    },
    {
      "name": "size",
      "type": "'2xs' | 'xs' | 'sm' | 'md' | 'lg'",
      "required": false,
      "doc": "2xs / xs / sm（默认）/ md / lg：桌面 16 / 24 / 28 / 32 / 36，手机 20 / 28 / 36 / 44 / 50。手机小图标按钮向外补足 44pt 点击区",
      "default": "'sm'"
    },
    {
      "name": "focusable",
      "type": "boolean",
      "required": false,
      "doc": "给 false 就不进 Tab 顺序：工具栏里由方向键走的项、悬停才出现的钮"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "拿到这个按钮的节点，用来把焦点交还给它"
    },
    {
      "name": "returnFocus",
      "type": "() => { focus(): void } | undefined",
      "required": false,
      "doc": "按完自己就收走的（删掉一行、清空、换层）：收走那一刻键盘焦点还在它上面，就交给这个，例如顶上来的那一行的删除钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起。鼠标按的不动焦点"
    },
    {
      "name": "onFocus",
      "type": "() => void",
      "required": false,
      "doc": "得到焦点时调用"
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false,
      "doc": "失去焦点时调用"
    },
    {
      "name": "variant",
      "type": "'ghost' | 'primary' | 'secondary' | 'float'",
      "required": false,
      "doc": "ghost 无底（默认）；primary 主色实底（发送）；secondary 浅灰实底；float 浮在内容上（图片两侧切换），不透明底 + 浮层投影",
      "default": "'ghost'"
    },
    {
      "name": "round",
      "type": "boolean",
      "required": false,
      "doc": "圆形（输入区的 +、Copilot 发送），默认圆角方形"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距、self），不改颜色"
    },
    {
      "name": "surface",
      "type": "'card' | 'chrome' | 'inverse' | 'media'",
      "required": false,
      "doc": "放在哪一层（只对 ghost 生效）：card 白卡与浮层（hover-tint / selected-tint，默认）；chrome 窗口材质上（标题栏，chrome-*）； inverse 主色实底上（提醒气泡），图标与焦点环取 primary-foreground； media 叠在任意图片上（缩略图的移除钮），圆形半透明深底压住各种图，深色模式反过来"
    }
  ],
  "IconSwap": [
    {
      "name": "size",
      "type": "number",
      "required": false,
      "default": "16",
      "doc": "边长。手机上小图标画大一档：10 画成 12，12 画成 14，13 到 16 画成 16，更大的不变"
    },
    {
      "name": "color",
      "type": "ColorToken",
      "required": false,
      "doc": "SVG 用 tintColor 着色，`text-*` 类管不到图片，所以颜色走 token 名"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（外边距）；颜色用 `color`"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名。图标旁边已经有同样意思的字就不给，读屏会跳过它"
    },
    {
      "name": "name",
      "type": "IconName",
      "required": false,
      "doc": "图标名；不给就空着，旧的照样退场，位置留着"
    },
    {
      "name": "appear",
      "type": "boolean",
      "required": false,
      "default": "false",
      "doc": "挂上来的第一枚也播进场：这一枚是用户刚按出来的（按钮上的转圈）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识：换过以后挂在外面这一层，里面每一枚是 `${testID}-${图标名}`。没换过时只有一个图标，没有这一层"
    }
  ],
  "InlineAction": [
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名。不给就读里面的字；给的话要包含看得见的字，同一组里不要重名"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "旧写法，效果一样 已弃用，用 `accessibilityLabel`",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "tooltip",
      "type": "string",
      "required": false,
      "doc": "悬停时的说明；键盘走到时，macOS 上不出，别的平台也出"
    },
    {
      "name": "tone",
      "type": "'neutral' | 'quiet' | 'brand'",
      "required": false,
      "default": "'neutral'",
      "doc": "字色，悬停加下划线，按下换一档。neutral 是正文色，quiet 是次要色，brand 是品牌链接色。 里面的文字不要再写颜色类：自己写了颜色的字，按下时不会跟着变"
    },
    {
      "name": "padded",
      "type": "boolean",
      "required": false,
      "doc": "默认左右各 6pt 点击区、向外挂出（文字与上下文字对齐）；整块自己排版时关闭"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不能用：整体淡到 40%，按下没有反应；原因写在旁边"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "按下时调用"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类；里面有图标时用它排成一行"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "拿到这个按钮的节点，用来把焦点交给它"
    },
    {
      "name": "returnFocus",
      "type": "() => { focus(): void } | undefined",
      "required": false,
      "doc": "按完自己就收走的（删掉一行、清空、换层）：收走那一刻键盘焦点还在它上面，就交给这个，例如顶上来的那一行的删除钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起。鼠标按的不动焦点"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "可按的内容：文字，可以带图标"
    }
  ],
  "InlineLink": [
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "显示的文字；可短于完整地址"
    },
    {
      "name": "href",
      "type": "string",
      "required": true,
      "doc": "完整目的地，由调用方打开；独立链接以此命名，macOS 段内链接读可见文字"
    },
    {
      "name": "onOpen",
      "type": "(href: string) => void",
      "required": true,
      "doc": "按下时调用，参数是 `href`；在这里打开浏览器或应用里的页面"
    },
    {
      "name": "tone",
      "type": "'brand' | 'neutral' | 'inverse'",
      "required": false,
      "default": "'brand'",
      "doc": "字色。brand 是品牌链接色；次要资料用 neutral。都带下划线，悬停时字色换成正文色 （`'inverse'` 是旧写法，已弃用，改用 `surface=\"inverse\"`，效果一样）"
    },
    {
      "name": "surface",
      "type": "'default' | 'inverse'",
      "required": false,
      "default": "'default'",
      "doc": "放在哪种底上。`inverse` 是主色底（`bg-primary`）：字用 `primary-foreground`，悬停时下划线加粗，按下时底色深一档"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "字号和布局类；颜色用 `tone`、`surface` 选"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    }
  ],
  "Kbd": [
    {
      "name": "children",
      "type": "string",
      "required": true,
      "doc": "键名，用 macOS 符号；一个组合写在一枚键帽里（⇧⌘E）"
    },
    {
      "name": "variant",
      "type": "KbdVariant",
      "required": false,
      "default": "'outlined'",
      "doc": "`outlined` 是 1pt 细边。`plain` 没有边，放在自己已经有边界的控件里（搜索框右端）"
    },
    {
      "name": "surface",
      "type": "'default' | 'inverse' | 'raised' | 'chrome'",
      "required": false,
      "default": "'default'",
      "doc": "放在哪种底上。`default` 是页面、卡片和浮层。`inverse` 是主色实底，边和字用按钮的前景色，不铺底。 `raised` 是浮起的键帽，高 24，自己带卡片底和近影。`chrome` 用在铺着半透明底、悬停和按下还会再加深的控件里 （CommandTrigger），字深一档，底最深时也读得清"
    },
    {
      "name": "bare",
      "type": "boolean",
      "required": false,
      "doc": "旧写法，效果和 `variant=\"plain\"` 一样 已弃用，用 `variant=\"plain\"`",
      "deprecated": true,
      "use": "variant=\"plain\""
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在键帽上"
    }
  ],
  "KeywordSearch": [
    {
      "name": "fields",
      "type": "FilterField[]",
      "required": true,
      "doc": "文本类字段（text / int）"
    },
    {
      "name": "field",
      "type": "string",
      "required": true,
      "doc": "选中的字段 key，空时取第一个；由调用方持久化"
    },
    {
      "name": "onField",
      "type": "(key: string) => void",
      "required": true,
      "doc": "换了搜哪个字段时调；焦点随后回到输入框"
    },
    {
      "name": "values",
      "type": "FilterValues",
      "required": true,
      "doc": "生效的条件，同 FilterBar 的 values；选中字段的值显示在框里"
    },
    {
      "name": "onSearch",
      "type": "(values: FilterValues) => void",
      "required": true,
      "doc": "回车、清空时调，给出整份新的 values：文本字段只保留选中的那一个"
    },
    {
      "name": "inputRef",
      "type": "(node: InputRef) => void",
      "required": false,
      "doc": "拿到输入框（⌘F 把焦点放进去用）"
    },
    {
      "name": "compact",
      "type": "{ searchField: string; placeholder: string }",
      "required": false,
      "doc": "侧栏把字段选择收进搜索框尾部。指定字段显示短提示，其余字段读出名称。"
    }
  ],
  "LanguagePicker": [
    {
      "name": "options",
      "type": "readonly LanguageOption<T>[]",
      "required": true,
      "doc": "可选的语言，按显示顺序。放得下就横排，每张至少 128 宽；放不下排成两列"
    },
    {
      "name": "value",
      "type": "T",
      "required": true,
      "doc": "选中的语言，由调用方保管"
    },
    {
      "name": "onChange",
      "type": "(value: T) => void",
      "required": true,
      "doc": "选中另一张卡时调用；换界面语言由调用方做"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "整组的读屏名（「界面语言」）"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "整组不能选：降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（宽、外边距），默认撑满"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在组上；每张卡是 `${testID}-${value}`"
    }
  ],
  "LineChart": [
    {
      "name": "labels",
      "type": "readonly string[]",
      "required": true,
      "doc": "横轴每一格的标签（「14:00」「11-28」），格数即点数"
    },
    {
      "name": "series",
      "type": "readonly LineSeries[]",
      "required": true,
      "doc": "几条线，按顺序画、按顺序列进图例"
    },
    {
      "name": "area",
      "type": "boolean",
      "required": false,
      "doc": "线下铺一层同色淡底（面积图）；多条线时只建议给一条"
    },
    {
      "name": "smooth",
      "type": "boolean",
      "required": false,
      "doc": "平滑曲线（单调插值，不画出比实际更高的峰），默认 true；离散的读数传 false 画折线"
    },
    {
      "name": "max",
      "type": "number",
      "required": false,
      "doc": "纵轴上限；默认取数据最大值向上取整到 1 / 2 / 2.5 / 5 × 10ⁿ"
    },
    {
      "name": "current",
      "type": "number",
      "required": false,
      "doc": "当前这一格（这个小时、今天）：线上画一个点、标签加粗，且标签总显示"
    },
    {
      "name": "formatValue",
      "type": "(value: number) => string",
      "required": false,
      "doc": "纵轴刻度与读屏的数值写法；默认原样"
    },
    {
      "name": "yAxis",
      "type": "boolean",
      "required": false,
      "doc": "左侧纵轴刻度，默认显示；放进小卡、只看走势时传 false"
    },
    {
      "name": "legend",
      "type": "boolean",
      "required": false,
      "doc": "图例（色点 + 名称），默认多于一条线时显示"
    },
    {
      "name": "describe",
      "type": "(index: number) => string",
      "required": true,
      "doc": "读屏里每一格的说法；整张图读成「名称：第一格；第二格…」。从画图的同一份数据取，空的说「还没有数据」"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "图的名称，只给读屏"
    },
    {
      "name": "onActiveChange",
      "type": "(index: number | null) => void",
      "required": false,
      "doc": "指向或触摸的格变了，移出或收起时为 null。可据此自绘固定高度的读数行，手机上不给时用横轴那一行显示 describe"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（高度、flex）；默认 flex-1"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识；绘图区是 `${testID}-plot`，横轴标签是 `${testID}-label-0`"
    }
  ],
  "LinkedText": [
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "段落的内容：文字和 `InlineLink` 混着写"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "段落的字号、颜色和布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    }
  ],
  "ListActionRow": [
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "标题，单行；放不下时截断，悬停看全文"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true,
      "doc": "点整行、在行上按空格或回车（行尾操作除外）"
    },
    {
      "name": "action",
      "type": "JSX.Element",
      "required": true,
      "doc": "行尾的独立操作（删除、移除）：一般是 `IconButton size=\"xs\"`，读屏名带上是哪一行（「删除 有效会话」）；和行本体并排，不套在行按钮里"
    },
    {
      "name": "size",
      "type": "'sm' | 'lg' | 'md'",
      "required": false,
      "default": "'sm'",
      "doc": "按控件档位命名（component-standard §2）：sm 28、12pt（浮层里的紧凑列表，默认）；lg 36、13pt（同 ListRow 单行）。 `'md'` 是 lg 的旧名（已弃用，改用 lg），仍可用、效果相同"
    },
    {
      "name": "selected",
      "type": "boolean",
      "required": false,
      "doc": "现在用着的这一项：铺 selected-tint 底，读屏念「已选中」"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不能点：标题降到 40%，不进 Tab 序列；行尾操作按它自己的 disabled"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名；不给时读标题"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "给行本体（按下、读屏、焦点都在它上面）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "整行外层的布局类，不改颜色"
    }
  ],
  "ListBox": [
    {
      "name": "variant",
      "type": "'plain' | 'framed'",
      "required": false,
      "default": "'plain'",
      "doc": "plain 不画框，放在侧栏、浮层、滚动区里；framed 画 1pt 的边，圆角和卡片一样，行和框的圆角同心"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "外层的布局类（宽、外边距）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "外层的测试标识"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "一组 ListRow 或 ListActionRow"
    }
  ],
  "ListPreview": [
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "首行标题（客户、发件人、工单标题）：大一号正文 600，单行截断，截断时悬停看全文"
    },
    {
      "name": "marks",
      "type": "JSX.Element",
      "required": false,
      "doc": "标题后的标记（重大、无效、未读）：一般是 `Tag`，紧跟标题、不被挤掉"
    },
    {
      "name": "time",
      "type": "string",
      "required": false,
      "doc": "首行行尾的时间，调用方按分组格式化好（已按天分组时只写时分）。行尾操作浮出来时它淡掉，不和按钮叠在一起"
    },
    {
      "name": "timeTooltip",
      "type": "string",
      "required": false,
      "doc": "时间的悬停提示：完整日期时间"
    },
    {
      "name": "subject",
      "type": "string",
      "required": false,
      "doc": "第二行主题（分类、邮件主题）：正文字号 500、前景色，单行截断，截断时悬停看全文"
    },
    {
      "name": "status",
      "type": "JSX.Element",
      "required": false,
      "doc": "主题行行尾的状态：一般是 `Tag variant=\"dot\"`；没有 subject 时自成一行，靠右"
    },
    {
      "name": "excerpt",
      "type": "string",
      "required": false,
      "doc": "摘要（诉求、留言正文）：小号宽松行高、说明色，最多 excerptLines 行，截断时悬停看全文"
    },
    {
      "name": "excerptLines",
      "type": "1 | 2",
      "required": false,
      "default": "2",
      "doc": "摘要最多几行"
    },
    {
      "name": "details",
      "type": "readonly ListPreviewDetail[]",
      "required": false,
      "doc": "末尾的信息行，一项一行：文字或分段数组画成圆点分隔的一行小字（说明色、等宽数字，悬停看全文）；元素原样放进一行"
    },
    {
      "name": "keyword",
      "type": "string",
      "required": false,
      "doc": "搜索关键词：标题、主题、摘要里命中的部分加亮"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "子部件：`-title` `-time` `-subject` `-excerpt` `-detail-<i>`（从 0 起；文字信息行的文字是 `-detail-<i>-text`，圆点同 SeparatedText）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局逃生口（宽、外边距、flex），不改颜色"
    }
  ],
  "ListRow": [
    {
      "name": "title",
      "type": "string",
      "required": false,
      "doc": "标题模式：单行标题（与 content 二选一）"
    },
    {
      "name": "subtitle",
      "type": "string",
      "required": false,
      "doc": "第二行（分组、说明）。默认双行桌面 52、手机至少 64，单行桌面 36、手机至少 48"
    },
    {
      "name": "content",
      "type": "JSX.Element",
      "required": false,
      "doc": "复合模式：任意内容（多行标题 + 摘要 + 标签），替代 title / subtitle；字色字号由内容自己定，底色、焦点环、按下态仍由行管。 直接写在属性里（`content={<ListPreview … />}`）：内容在行里建，读得到行的选中态（Highlight 的命中段在选中底上换色）； 先存进变量再传进来的元素已经建好，读不到"
    },
    {
      "name": "footer",
      "type": "JSX.Element",
      "required": false,
      "doc": "自适应高度的复合行底部信息，例如标签、快捷键，离上面的内容 4。行尾操作与它的最后一行并排，悬停和聚焦都不会改变上方正文的可用宽度"
    },
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false,
      "doc": "头像、状态点、图标。标题模式按整行垂直居中；复合模式（content）贴顶，和首行对齐"
    },
    {
      "name": "trailing",
      "type": "JSX.Element",
      "required": false,
      "doc": "计数、状态：固定宽的 lane，不随内容挤动文字；在主点击区之内。只能选一个的勾用 `checked`"
    },
    {
      "name": "trailingWidth",
      "type": "number",
      "required": false,
      "default": "16",
      "doc": "trailing 那条 lane 的宽"
    },
    {
      "name": "checked",
      "type": "boolean",
      "required": false,
      "doc": "只能选一个的列表：选中的那行给 true，行尾打勾（14，占 16 宽的一列，在 trailing 右边）；其余行给 false，这一列照样留着，换选时文字不挪。 要铺底再给 `selected`。能选几个的不用它，把 `CheckMark` 放进 leading"
    },
    {
      "name": "actions",
      "type": "JSX.Element",
      "required": false,
      "doc": "独立操作（编辑、删除、排序）：一般是 `IconButton`，读屏名带上是哪一行（「删除 有效会话」）。渲染在主点击区之外、同一行的右端，按下不触发行的 onPress， 各自是 Tab 停靠点；默认悬停或行内有焦点时才显现（revealActions）。悬停才显现时浮在内容上、垫与行同色的底（底色取容器的 SurfaceToneContext），内容不让位、不重排； 常显（always、手机）时主点击区给它让出宽度，文字不钻到按钮底下。行禁用时它们不跟着变淡，要一起停用就各自给 `disabled`"
    },
    {
      "name": "handle",
      "type": "JSX.Element",
      "required": false,
      "doc": "行首的排序抓手，放 `ReorderHandle`，外面包 `ReorderRow`：和 actions 一样在主点击区之外，按它不触发行；内容排在它右边"
    },
    {
      "name": "revealActions",
      "type": "'hover' | 'always'",
      "required": false,
      "default": "'hover'",
      "doc": "桌面端操作何时显现：hover 是悬停或行内有焦点时，always 一直在；手机一直在"
    },
    {
      "name": "size",
      "type": "'lg' | 'md' | 'sm'",
      "required": false,
      "default": "'lg'",
      "doc": "按控件档位命名（component-standard §2）：lg 默认，标题模式桌面单行 36（随内容撑高，双行 52），手机至少 48 / 64； md 紧凑行定高，桌面 32、手机 44。 `'sm'` 是 md 的旧名（已弃用，改用 md），仍可用、效果相同；旧的 `'md'`（36）已改名 lg"
    },
    {
      "name": "height",
      "type": "number",
      "required": false,
      "doc": "固定行高（用于虚拟列表的等高行）：不再按内容撑高、不加上下内边距，内容与 leading 垂直居中；显式给了就以它为准，任何 size 都一样"
    },
    {
      "name": "selected",
      "type": "boolean",
      "required": false,
      "doc": "持久选中（多选、当前打开的项）：铺一层淡底，颜色由 `selectedTone` 定，读屏念「已选中」"
    },
    {
      "name": "selectedTone",
      "type": "'neutral' | 'accent'",
      "required": false,
      "default": "'neutral'",
      "doc": "选中底的颜色。neutral 灰的淡底；accent 主色的淡底，只给主栏里「现在打开的是哪一条」用（会话列表、邮件列表），一屏只有一处， 菜单、多选、表格的行不用"
    },
    {
      "name": "variant",
      "type": "'inset' | 'flush'",
      "required": false,
      "default": "'inset'",
      "doc": "inset 是圆角行，放在 ListBox 里；flush 整行贴边：无圆角，左右内边 16，行间分隔由调用方画， 不加左缘竖条（ADR 0035）"
    },
    {
      "name": "flush",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，改用 `variant=\"flush\"`（component-standard §1：显示形态不用布尔值）；两个都给时以 variant 为准",
      "deprecated": true,
      "use": "variant=\"flush\""
    },
    {
      "name": "current",
      "type": "boolean",
      "required": false,
      "doc": "临时高亮（业务定位、键盘在建议列表里移到的当前项）：读屏念「当前项」；样子看 currentTone"
    },
    {
      "name": "currentTone",
      "type": "'subtle' | 'strong'",
      "required": false,
      "default": "'subtle'",
      "doc": "current 的样子。subtle：highlight 淡底，只做业务定位，和 selected 同时给时按 selected 画。 strong：menu-current 淡品牌底（不加内环，同菜单当前行），行是建议列表里唯一的键盘当前项指示时用（行不拿焦点、没有焦点环可依靠）； 不被 selected 盖住，标题与副文案换 menu-current-foreground，复合模式（content）里的文字与图标由调用方按 current 换成 menu-current-foreground。 同一时刻只亮一行：这样的行没有悬停底，在 onPointerMove 里把 current 挪到指针指着的那行"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不能点：内容降到 40%，不进 Tab 序列；行尾的操作按它们自己的 disabled"
    },
    {
      "name": "focusable",
      "type": "boolean",
      "required": false,
      "doc": "没有 onPress 也要进 Tab 序列时给 true；给了 onPress 默认就是停靠点"
    },
    {
      "name": "role",
      "type": "'button' | 'link'",
      "required": false,
      "default": "'button'",
      "doc": "有 onPress 时的读屏角色：button，或 link（打开外部页面）"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "点整行、在行上按空格或回车。不给就只是一行文字，没有悬停底"
    },
    {
      "name": "selectOnPress",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，传不传都一样：按下底和选中底现在是同一层、同一个颜色，松手变成选中时不会闪（component-standard §3B） 已弃用，不用传",
      "deprecated": true
    },
    {
      "name": "onContextMenu",
      "type": "(e: ContextMenuEvent) => void",
      "required": false,
      "doc": "右键 / Shift+F10：在 e.pagePosition 弹菜单；落在 actions 上的右键不会到这里"
    },
    {
      "name": "onHoverChange",
      "type": "(hovered: boolean) => void",
      "required": false,
      "doc": "悬停进出整行（含 actions）：content 里只在悬停时显现的次要控件用它；行尾独立操作直接放 actions"
    },
    {
      "name": "onPointerMove",
      "type": "() => void",
      "required": false,
      "doc": "指针在行上真的移动时调用。滚动、换数据会把行挪到不动的指针下面，那时只报 onHoverChange，不报它： 让当前项跟着指针走的建议列表用它，方向键把列表滚起来以后，当前项不会被停着的指针抢走"
    },
    {
      "name": "onFocus",
      "type": "() => void",
      "required": false,
      "doc": "主点击区拿到键盘焦点"
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false,
      "doc": "主点击区失去键盘焦点"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "主点击区的 ref（滚到可见、程序聚焦）"
    },
    {
      "name": "tooltip",
      "type": "string",
      "required": false,
      "doc": "悬停提示（复合模式用；标题模式自动给标题提示）"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名；不给时读屏念行内文字"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "给主点击区（按下、读屏、焦点都在它上面）；行尾的 trailing 是 `${testID}-trailing`，勾是 `${testID}-check`"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "整行外层的布局类（外边距、flex），不改颜色"
    }
  ],
  "LoadMore": [
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "按钮文字。缺省时显示当前语言的「加载更多」；要带剩余条数时传完整文字。"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "下一页正在加载：按钮转圈，再按不重复触发；失败行的重试按钮同样。"
    },
    {
      "name": "failed",
      "type": "boolean",
      "required": false,
      "doc": "上一次加载失败：原位换成 RetryRow，重试仍调 onLoad。"
    },
    {
      "name": "message",
      "type": "string",
      "required": false,
      "doc": "失败原因。缺省时显示「加载失败」。"
    },
    {
      "name": "onLoad",
      "type": "() => void",
      "required": true,
      "doc": "用户点「加载更多」或「重试」时调用。"
    },
    {
      "name": "returnFocus",
      "type": "() => { focus(): void } | undefined",
      "required": false,
      "doc": "全部加载完、按钮收走那一刻键盘焦点还在上面，交给它：新加载出来的第一行。不给的话焦点没了着落，下一次 Tab 从窗口开头走起。鼠标按的不动焦点"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "按钮的 testID；失败行用同一名称加 -failed，其重试按钮再加 -retry。"
    }
  ],
  "LongPressMenu": [
    {
      "name": "items",
      "type": "() => readonly DropdownEntry[]",
      "required": true,
      "doc": "菜单项，每次长按时取值；全是假值（没有可选项）时长按不响应"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "外层的布局类：依赖兄弟顺序的样式（`border-b last:border-b-0` 这类分隔线）写在这里，不写在 children 上"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "包着内容的那一层的 testID；菜单是 `touch-menu`，菜单外面点了收起的那层是 `touch-menu-scrim`"
    },
    {
      "name": "placement",
      "type": "'top' | 'bottom'",
      "required": false,
      "doc": "菜单落在内容哪一侧，默认下（放不下换到上）",
      "default": "'bottom'"
    },
    {
      "name": "variant",
      "type": "'dimmed' | 'inverse'",
      "required": false,
      "default": "'dimmed'",
      "doc": "外观： `dimmed` 压暗内容以外的屏幕，菜单是玻璃面； `inverse` 不压暗，菜单反色（浅色模式深底白字、深色模式浅底黑字），用在聊天消息这类整屏都是内容的地方，靠反色和背景拉开。 两种都是点外面收起"
    },
    {
      "name": "scrim",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `variant`：`scrim={false} inverse` 就是 `variant=\"inverse\"`",
      "deprecated": true,
      "use": "variant",
      "default": "true"
    },
    {
      "name": "inverse",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `variant=\"inverse\"`",
      "deprecated": true,
      "use": "variant=\"inverse\""
    },
    {
      "name": "anchor",
      "type": "() => ViewRef | undefined",
      "required": false,
      "doc": "留亮与定位的锚点：默认是整个内容；给了就按这个视图量位置（聊天消息只亮气泡，不亮整行留白，iOS 上下文菜单的样子）。 长按仍由外层整块接，锚点只决定亮哪一块、菜单贴着谁"
    },
    {
      "name": "anchorRadius",
      "type": "number | CornerRadii",
      "required": false,
      "doc": "留亮那块的圆角（压暗层在它四角绕开），默认 0；气泡这类四角不一的给四个角（nacre-ui/chat 的 bubbleRadii）"
    },
    {
      "name": "anchorDecor",
      "type": "() => JSX.Element | undefined",
      "required": false,
      "doc": "叠在蒙层上、与锚点同位同大的装饰（伸出锚点框外、本该一起亮的部分，如角标），长按时取值"
    },
    {
      "name": "align",
      "type": "'start' | 'end'",
      "required": false,
      "doc": "菜单与锚点哪条竖边对齐，默认 start（左沿）；右侧的内容（我方消息）给 end",
      "default": "'start'"
    },
    {
      "name": "children",
      "type": "JSX.Element | ((openMenu: () => void) => JSX.Element)",
      "required": true,
      "doc": "内容。内容里有自己接点按的视图（行点了进详情）时写成函数，把拿到的 `openMenu` 交给那个视图的 `onLongPress`： 长按只派给最里层接按压的视图，外层收不到；交给它后长按归菜单，松手也不再算一次点按"
    }
  ],
  "MediaButton": [
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名：文件名，没有就写类型（「图片」「视频」）"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "旧名，改用 `accessibilityLabel`；两个都给时以 accessibilityLabel 为准。",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "按下时调用：打开大图或播放；`failed` 时由调用方重试"
    },
    {
      "name": "selected",
      "type": "boolean",
      "required": false,
      "doc": "在一组可选项里（查看器底部的缩略图条）时给 boolean：当前项画 1.5pt 前景色内描边，里面一道 1pt 底色细缝、读屏读 selected； 其余项和普通图片一样，不压暗（压暗留给禁用）。不传表示不在选择组里（消息里的图片）"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不可点：不响应按下、不进 Tab 顺序，读屏读 disabled；图片压到 40%，`overlay` 里的说明不跟着变淡"
    },
    {
      "name": "focusable",
      "type": "boolean",
      "required": false,
      "doc": "给 false 就不进 Tab 顺序：一组图里由方向键走的那几张"
    },
    {
      "name": "radius",
      "type": "MediaButtonRadius",
      "required": false,
      "default": "r-control-md",
      "doc": "省略时跟随 r-control-md，桌面默认 10。显式传 lg / md 固定为 10 / 8，贴着气泡裁切边的图片给 none。"
    },
    {
      "name": "variant",
      "type": "MediaButtonVariant",
      "required": false,
      "default": "'plain'",
      "doc": "有没有边：plain 没有；framed 1pt 描边框住图片。"
    },
    {
      "name": "framed",
      "type": "boolean",
      "required": false,
      "doc": "旧写法，改用 `variant=\"framed\"`；两个都给时以 variant 为准。",
      "deprecated": true,
      "use": "variant=\"framed\""
    },
    {
      "name": "width",
      "type": "number",
      "required": false,
      "doc": "宽与高：表面不会自己量媒体，尺寸由布局给（也可以用 class 撑开）"
    },
    {
      "name": "height",
      "type": "number",
      "required": false,
      "doc": "高，见 `width`"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（外边距、绝对定位、flex）"
    },
    {
      "name": "play",
      "type": "boolean",
      "required": false,
      "doc": "视频封面：媒体正中叠一枚圆形播放标记（不透明浮标面 + 播放图标）。只是装饰，整张卡才是按钮；与 overlay 二选一"
    },
    {
      "name": "overlay",
      "type": "JSX.Element",
      "required": false,
      "doc": "叠在媒体上、居中的其他内容（过期提示）。只是装饰，整张卡才是按钮；播放标记用 play，失败用 failed。写字时自己垫一层 `bg-foreground/65`，不然落在什么图上看不清由图决定"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "图还没到，或者正在上传：盖一层浅底、中间转圈，读屏报忙；这时按下没有反应，也没有悬停。没有图可盖时是一块灰色占位"
    },
    {
      "name": "failed",
      "type": "string",
      "required": false,
      "doc": "没传上去、打不开时写原因（「上传失败」）：画面压深，中间写这句话和「重试」，读屏名也带上；按下走 onPress，由调用方重试。给了它就不画 play、overlay 和 loading。宽不到 56 时只放一枚重试图标"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "媒体本身：Image / Video，撑满（`class=\"w-full h-full\"` 或 `absolute inset-0`）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "拿到这个按钮的节点，用来把焦点交还给它"
    }
  ],
  "MediaViewer": [
    {
      "name": "items",
      "type": "readonly MediaViewerItem[]",
      "required": true,
      "doc": "浏览的全部图片与视频，按顺序左右切换"
    },
    {
      "name": "index",
      "type": "number | null",
      "required": true,
      "doc": "当前项下标；null 关着"
    },
    {
      "name": "onIndexChange",
      "type": "(index: number) => void",
      "required": true,
      "doc": "切到另一项（按钮、方向键、缩略图条、手机滑动）"
    },
    {
      "name": "onClose",
      "type": "() => void",
      "required": true,
      "doc": "用户想关（关闭钮、Esc、空格、点遮罩；手机单击、下拉），把 index 改成 null"
    },
    {
      "name": "actions",
      "type": "readonly MediaViewerAction[]",
      "required": false,
      "doc": "针对当前项的操作（在浏览器中打开、保存）：桌面排在顶栏关闭钮前，手机长按图片从底部操作表选"
    },
    {
      "name": "onRetry",
      "type": "(item: MediaViewerItem) => void",
      "required": false,
      "doc": "按下「重试」时调用，用来重新换地址；不给也会按原地址再加载一次"
    },
    {
      "name": "presentation",
      "type": "'panel' | 'window'",
      "required": false,
      "default": "'panel'",
      "doc": "桌面的两种形态。`panel` 盖在页面上：居中的面板按图定大小，后面是遮罩。`window` 铺满所在的窗口，用在专门开来看图的窗口里： 没有遮罩和关闭钮，顶栏能拖动窗口；窗口多大由调用方定"
    },
    {
      "name": "originOf",
      "type": "(item: MediaViewerItem) => MediaArea | null | Promise<MediaArea | null>",
      "required": false,
      "doc": "桌面：这一项的缩略图现在在哪（查看器所在窗口的坐标）。给了就从缩略图展开、收回到缩略图；返回 null（滚出去了、还没加载）时原地淡入淡出"
    },
    {
      "name": "onEntered",
      "type": "() => void",
      "required": false,
      "doc": "桌面：展开完了，能操作了"
    },
    {
      "name": "onExited",
      "type": "() => void",
      "required": false,
      "doc": "桌面：收起的动画放完了。`window` 形态在这时关窗"
    },
    {
      "name": "chromeInset",
      "type": "{ height: number; left: number; right?: number }",
      "required": false,
      "doc": "桌面：顶栏让出窗口的系统标题栏，height 是顶栏高，left、right 是两侧留白（macOS 红绿灯在左，Windows 的按钮在右）。默认 44 / 0 / 0"
    }
  ],
  "MenuContent": [
    {
      "name": "entries",
      "type": "readonly MenuContentEntry[]",
      "required": true,
      "doc": "项：普通项、组标题、分隔线、勾选项"
    },
    {
      "name": "onSelect",
      "type": "(item: MenuContentItem) => void",
      "required": false,
      "doc": "选了一项（项自己的 `onSelect` 先跑）"
    },
    {
      "name": "closeOnSelect",
      "type": "boolean",
      "required": false,
      "doc": "选完要不要收起，默认 true：选完调 `onClose`。外观、主题色这类「连着试几个」的菜单传 false，选了只换勾、菜单留着， Esc、点外面、再点触发器才收起（由外面的 Popover 负责）"
    },
    {
      "name": "onClose",
      "type": "() => void",
      "required": false,
      "doc": "选完收起（`closeOnSelect` 为 true 时）：一般是把外面 Popover 的 `open` 设成 false，焦点由 Popover 交回触发器"
    },
    {
      "name": "value",
      "type": "string | readonly string[]",
      "required": false,
      "doc": "勾选值：单选给一个值，多选给数组；项的 `value` 命中就打勾"
    },
    {
      "name": "width",
      "type": "number",
      "required": false,
      "doc": "宽度（pt）；不给时随外面的面"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "菜单的 testID；行是 `${testID}-item-${序号}`，项自己写了 `testID` 就用它（序号按 entries 里滤掉假值后的位置数，分隔线、组标题也占号）"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏对这个菜单的称呼"
    }
  ],
  "MenuMark": [
    {
      "name": "item",
      "type": "MarkedItem",
      "required": true,
      "doc": "菜单项：按 `presence`、`icon`、`swatch`、`mark` 画标识，`checked`、`destructive` 决定颜色"
    }
  ],
  "MultiEditor": [
    {
      "name": "field",
      "type": "FilterField",
      "required": true,
      "doc": "筛哪个字段：名字、选项、上限都从它取"
    },
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "字段值，写法同 FilterBar 的 values"
    },
    {
      "name": "onChange",
      "type": "(value: string | undefined) => void",
      "required": true,
      "doc": "值生效时调：多选、树形勾一下就调，文本和区间在提交时调；没有值时给 undefined"
    },
    {
      "name": "onDone",
      "type": "() => void",
      "required": true,
      "doc": "选完、提交或取消，该收起浮层了"
    },
    {
      "name": "anchorWidth",
      "type": "number",
      "required": false,
      "doc": "触发器的外宽；只有单选、多选用它定宽，不在芯片里时不用给"
    },
    {
      "name": "width",
      "type": "number",
      "required": false,
      "doc": "浮层定下的宽（右边放不下时收窄过，dropdownFit）；单选 / 多选按它定宽，不给时（不在芯片里）按 anchorWidth 与选项读得全取大；树形不给时 280"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "编辑器根节点的 testID，默认 `filter-editor-${field.key}`；多选的「应用」「清空」在它后面加 `-apply` / `-clear`"
    },
    {
      "name": "autoFocus",
      "type": "boolean",
      "required": false,
      "doc": "挂上就把键盘焦点放进来，默认 true；直接摆在页面上（不在浮层里）时传 false。MultiEditor 用的是 Combobox，总会拿焦点"
    }
  ],
  "OverlayScope": [
    {
      "name": "main",
      "type": "boolean",
      "required": false,
      "doc": "主窗口的根用它，默认 false。主窗口的宿主一直在，只是登记指针进出"
    },
    {
      "name": "focused",
      "type": "() => boolean",
      "required": false,
      "doc": "本窗口是否有键盘焦点（`() => win.state()?.focused !== false`），确认框和提示据此选窗口；不传时沿用外层已提供的"
    },
    {
      "name": "onFocusRequest",
      "type": "() => void",
      "required": false,
      "doc": "右键没聚焦的窗口时调用，让这个窗口聚焦（`win.focus()`），菜单才收得到键盘"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类，不给时是 `flex-1`",
      "default": "'flex-1'"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "窗口的内容；同时放一个 `ContextMenuHost`，要在本窗口出提示再放一个 `ToastHost`"
    }
  ],
  "PageIntro": [
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "页面大标题（「下午好，林嘉怡」）"
    },
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false,
      "doc": "标题前的头像（看板问候前的坐席头像，28 = 标题行高），和标题行垂直居中"
    },
    {
      "name": "detail",
      "type": "PartedText",
      "required": false,
      "doc": "标题后淡一档的一句（日期、分组）；几段时传数组，段间画分隔圆点。放不下先截断它，标题不截。和标题按基线对齐，所以只收文字"
    },
    {
      "name": "detailTooltip",
      "type": "string",
      "required": false,
      "doc": "detail 截断后悬停看全文（分组标签很多时）"
    },
    {
      "name": "aside",
      "type": "JSX.Element",
      "required": false,
      "doc": "标题行右端（数据新鲜度、一个页面级动作）；标题行放不下时整块落到标题下面一行、左对齐，不和标题叠在一起。 是一行小字时落在标题的基线上，是按钮、分段这类控件时和标题按中线对齐"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "标题下面的一行（当天的几个数、一句说明）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识；标题是 `${testID}-title`，次要信息 `-detail`，右端 `-aside`"
    }
  ],
  "Pager": [
    {
      "name": "updatedAt",
      "type": "number | null",
      "required": false,
      "doc": "上次加载成功的时间（毫秒）：平时在计数的悬停提示里，超过 5 分钟才写在底栏左侧"
    },
    {
      "name": "updating",
      "type": "boolean",
      "required": false,
      "doc": "正在重查：底栏左侧「更新中…」"
    },
    {
      "name": "updateFailed",
      "type": "boolean",
      "required": false,
      "doc": "上一次重查失败、表里还是旧数据：底栏左侧「更新失败」"
    },
    {
      "name": "page",
      "type": "number",
      "required": true,
      "doc": "现在是第几页，从 1 数"
    },
    {
      "name": "pageSize",
      "type": "number",
      "required": true,
      "doc": "每页几条"
    },
    {
      "name": "pageSizes",
      "type": "readonly number[]",
      "required": false,
      "doc": "每页条数能换成哪几档；至少两档、又给了 onPageSize 时才出每页条数的下拉"
    },
    {
      "name": "total",
      "type": "number",
      "required": false,
      "doc": "总条数；不知道时不给，用 hasNext 推有没有下一页",
      "default": "0"
    },
    {
      "name": "hasNext",
      "type": "boolean",
      "required": false,
      "doc": "还有没有下一页，不知道总数时给"
    },
    {
      "name": "onPage",
      "type": "(page: number) => void",
      "required": true,
      "doc": "按上一页、下一页时调，给出要去的页"
    },
    {
      "name": "onPageSize",
      "type": "(size: number) => void",
      "required": false,
      "doc": "换每页条数时调；要不要回到第一页由调用方定"
    },
    {
      "name": "variant",
      "type": "'default' | 'minimal'",
      "required": false,
      "default": "'default'",
      "doc": "default 完整形态：每页条数、范围与总数、上一页「N / M」下一页，窄于 600 时自动折成 minimal； minimal 不论宽窄只留上一页 / 页码 / 下一页（右栏这类窄处）"
    },
    {
      "name": "compact",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，改用 `variant=\"minimal\"`（component-standard §1：显示形态不用布尔值，改用 variant 或专门的枚举名）；两者都给时以 variant 为准。",
      "deprecated": true,
      "use": "variant=\"minimal\""
    },
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false,
      "doc": "底栏左侧（勾选后的批量条）；不给时左侧是更新状态，数据新鲜时空着"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "默认 `record`；底栏是 `${testID}-pager`，上一页、下一页是 `${testID}-prev`、`${testID}-next`，每页条数是 `${testID}-page-size`",
      "default": "'record'"
    }
  ],
  "PaneHeader": [
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false,
      "doc": "标题区左侧的独立控件，例如栏的展开或收起按钮。返回上一层使用 back。"
    },
    {
      "name": "title",
      "type": "PartedText",
      "required": false,
      "doc": "标题；几段时传数组（「会话详情」「#9002」「昵称」），段间画分隔圆点。不给时由 children 占标题区（会话头的身份、列表栏的搜索框）"
    },
    {
      "name": "size",
      "type": "PaneHeaderSize",
      "required": false,
      "default": "'pane'",
      "doc": "标题字号：pane 13（布局里的一栏）、panel 16（浮层与抽屉）"
    },
    {
      "name": "detail",
      "type": "PartedText | number | JSX.Element",
      "required": false,
      "doc": "标题后的次要信息：文字、数字或分段数组 muted、等宽，空间不够先截断它；也可以放计数等小元素（同样可收缩）"
    },
    {
      "name": "copy",
      "type": "PaneHeaderCopy",
      "required": false,
      "doc": "标题可复制：悬停在标题后露出复制图标，点标题复制 value（如编号），label 说明复制的是什么"
    },
    {
      "name": "back",
      "type": "PaneHeaderBack",
      "required": false,
      "doc": "返回上一层；不给就没有返回钮"
    },
    {
      "name": "actions",
      "type": "JSX.Element",
      "required": false,
      "doc": "右侧动作，按 sm 档放 Button / IconButton；关闭钮用 close，不放这里"
    },
    {
      "name": "close",
      "type": "{ label: string; shortcut?: string; disabled?: boolean; onPress: () => void; viewRef?: (node: ViewRef) => void; returnFocus?: () => { focus(): void } | undefined }",
      "required": false,
      "doc": "最右的关闭钮，右内边收到 8。shortcut 在悬停提示里显示，按键由所属面板绑定。按完面板就收走的，用 returnFocus 把键盘焦点交给当初打开它的控件"
    },
    {
      "name": "divider",
      "type": "boolean",
      "required": false,
      "default": "true",
      "doc": "底部 1pt 分隔线；浮层里紧接着页签或内容自带上边线时关掉"
    },
    {
      "name": "level",
      "type": "number",
      "required": false,
      "default": "2",
      "doc": "读屏标题层级：页面 1、栏 2、区块 3"
    },
    {
      "name": "titleSelect",
      "type": "TitleSelectProps<string>",
      "required": false,
      "doc": "标题即切换：给了就用 TitleSelect 代替 title（「在线留言 ⌄」），换的是整份数据；detail 照常跟在后面。 只有一项可选时别给，用 title"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "自定义标题区，替换 title 与 detail"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "前缀：生成 `-bar`（整行）、`-return`、`-title`、`-detail`、`-close`；给了 titleSelect 时读屏标题是 `-heading`"
    }
  ],
  "PanelLoading": [
    {
      "name": "shape",
      "type": "PanelLoadingShape",
      "required": false,
      "doc": "桌面骨架的形态，选最接近真实内容的一种，缺省 detail；触控端不看它",
      "default": "'detail'"
    },
    {
      "name": "count",
      "type": "number",
      "required": false,
      "doc": "几行或几块，缺省 detail 4、list 与 cards 3"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "读屏名，缺省为当前语言的「加载中…」；桌面不显示成文字，触控端是 loader 旁的小字"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识；骨架是 `<testID>-skeleton`，每行 `<testID>-skeleton-row-<序号>`"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "补充布局类。"
    }
  ],
  "PaneStack": [
    {
      "name": "value",
      "type": "T | null | undefined",
      "required": true,
      "doc": "推上来的那一层的值；null / undefined 是只剩底层"
    },
    {
      "name": "base",
      "type": "JSX.Element",
      "required": true,
      "doc": "底层（列表）：一直挂着，推上去时只是藏起来，返回不用重建"
    },
    {
      "name": "children",
      "type": "(value: Accessor<T>, settled: Accessor<boolean>) => JSX.Element",
      "required": true,
      "doc": "上层（详情），按 value 画；返回时退场动画播完才卸载。 settled 在推入播完后变 true：重的内容（长正文、Markdown）等它再挂，滑入那一帧只建骨架"
    },
    {
      "name": "surfaceClass",
      "type": "string",
      "required": false,
      "default": "'bg-popover'",
      "doc": "上层的底色：放在浮层里用默认的，放在内容区时给 bg-background"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类：两层都是绝对定位、不撑高，高度由这里给（flex-1、h-N）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识"
    }
  ],
  "Pill": [
    {
      "name": "kind",
      "type": "PresenceKind",
      "required": false,
      "doc": "字前面的状态点，取值同 `PresenceDot`；不给就没有点"
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "胶囊里的字，单行，放不下时截断、悬停看全文"
    },
    {
      "name": "surface",
      "type": "'default' | 'inverse'",
      "required": false,
      "default": "'default'",
      "doc": "放在哪种底上。`default` 是页面和卡片。`inverse` 是主色实底：不铺底，描 1pt 边，字用前景色"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    }
  ],
  "PopLayer": [
    {
      "name": "leave",
      "type": "Leave",
      "required": true,
      "doc": "外层 `Presence` 给的离场信号"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类和表面类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "浮层里的内容"
    }
  ],
  "Popover": [
    {
      "name": "open",
      "type": "boolean",
      "required": true,
      "doc": "开着吗（受控）：在 `onOpenChange` 里改它"
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean, reason: OpenChangeReason) => void",
      "required": true,
      "doc": "要开 / 要关，带原因（nsh/base 的 `OpenChangeReason`）：`triggerPress` 点触发器、`pressOutside` 点外面、`cancel` Esc 或用 Tab 走出浮层。 内容里自己关（选完、点「取消」）直接把 `open` 设成 false，不经这里"
    },
    {
      "name": "trigger",
      "type": "JSX.Element | ((state: PopoverTriggerState) => JSX.Element)",
      "required": true,
      "doc": "触发器，按下开合。写成函数时拿到 `{ open, ref, press }`：`open()` 交给 `expanded`（读屏「已展开」）与 `pressed`； `press` 只给可按的 `Card` 的 `onPress`。只调用一次。关闭后焦点回到触发器自己，两种写法都一样；要回到它里面的某一块（可按的 `Card`、一行里的某颗按钮），或者最外层是条件渲染时， 把 `ref` 交给那一块的 `viewRef`（Button / IconButton / SelectTrigger / Tag / Card 都有）"
    },
    {
      "name": "placement",
      "type": "PopoverPlacement",
      "required": false,
      "doc": "落在触发器哪一侧，默认下；放不下时换到对面",
      "default": "'bottom'"
    },
    {
      "name": "align",
      "type": "'start' | 'center' | 'end'",
      "required": false,
      "doc": "沿那一侧怎么对齐，默认 start",
      "default": "'start'"
    },
    {
      "name": "offset",
      "type": "number",
      "required": false,
      "doc": "与触发器的间距，默认 4",
      "default": "4"
    },
    {
      "name": "anchor",
      "type": "ViewRef",
      "required": false,
      "doc": "按另一个视图定位（只管位置，按下开合、关闭后归焦仍是触发器）：触发器只是外框里的一段时（条件胶囊的「字段 值」，× 在同一个描边框里）， 交外框，浮层外缘贴着外框外缘。不给时贴着触发器"
    },
    {
      "name": "surface",
      "type": "'menu' | 'card'",
      "required": false,
      "default": "'card'",
      "doc": "面的种类，决定进退场（`popupMotion`）与内缩： `menu` 一列可选的行（选值、筛选、选项列表）：直接出现、淡出，内缩桌面 4、手机 6； `card` 内容卡（表单、日历、说明、面板）：从触发器那一侧浮出来，内缩 12。"
    },
    {
      "name": "flush",
      "type": "boolean",
      "required": false,
      "doc": "内容自己排内边距（带标题栏、分隔线通栏的面板；自带内缩的列表）：面不再内缩"
    },
    {
      "name": "solid",
      "type": "boolean",
      "required": false,
      "doc": "只管手机：手机上的浮层是玻璃，大块内容（日历）浮在密集文字上时给 true 换成不透明面，免得底下的字透成重影。桌面的浮层本来就不透明"
    },
    {
      "name": "obscured",
      "type": "boolean",
      "required": false,
      "doc": "子菜单接管显示时暂时隐藏整张面，保留挂载与定位（避免半透明面叠影）"
    },
    {
      "name": "width",
      "type": "number",
      "required": false,
      "doc": "面的宽度（pt）；不给时随内容"
    },
    {
      "name": "returnFocus",
      "type": "boolean",
      "required": false,
      "doc": "关闭后焦点回到触发器，默认 true。点外面关的，点的是输入框就归它，点的是空白处照样回（窗口的根要有 `OverlayScope` 才分得出）；触发器已经滚出画面就不回，免得页面跟着滚回去。 关闭时焦点早就在外面别处的，留在那里。关闭的同时把焦点送去了别处的，不会抢回来； 接了 `ref` 的分不出这一种，照样回到触发器，要送去别处时给 false",
      "default": "true"
    },
    {
      "name": "dismissible",
      "type": "boolean",
      "required": false,
      "doc": "默认 true；等接口时给 false：Esc、点外面、再点触发器都不关，也不调 onOpenChange。里面的 `ConfirmPopover` 在等接口、`FormPane` 在保存时不用给，自动这样"
    },
    {
      "name": "onPosition",
      "type": "(position: PopoverPosition) => void",
      "required": false,
      "doc": "每次定位后回调（打开、窗口缩放）：内容按 `available.height` 限高、超出内部滚动时用"
    },
    {
      "name": "onOpen",
      "type": "() => void",
      "required": false,
      "doc": "打开且内容已渲染后回调：要把焦点交给某一项时在这里 `focus()` 它（拿内容里的 `viewRef`）。 不给时，菜单、日期范围、树形选项由它们自己挑；`card` 面里别的内容进第一个输入框（手机上不进，免得顶起键盘），没有输入框就停在浮层上，下一次 Tab 到第一项"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "面的 testID"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏对浮层的称呼（「转接给…」「自定义时间」）；不给时用触发器的名字"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "内容，每次打开时创建，收起到一半又打开的也重新创建"
    }
  ],
  "Presence": [
    {
      "name": "when",
      "type": "T | null | undefined | false",
      "required": true,
      "doc": "有值就挂上，变空就播退场再卸载"
    },
    {
      "name": "children",
      "type": "(value: Accessor<NonNullable<T>>, leave: Leave) => JSX.Element",
      "required": true,
      "doc": "画内容：收到当前的值，和离场信号"
    }
  ],
  "PresenceDot": [
    {
      "name": "kind",
      "type": "PresenceKind",
      "required": true,
      "doc": "状态：`online` 实心、`break` 半实心、`offline` 空心圈、`neutral` 灰点（旁边要有字）、`error` 红点带一道横杠"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名（「在线」）。点单独出现、叠在头像上时必须给；旁边已经写着同样的字就不给，免得念两遍"
    },
    {
      "name": "variant",
      "type": "'plain' | 'overlay'",
      "required": false,
      "default": "'plain'",
      "doc": "`plain` 是文字旁的 8pt 点。`overlay` 叠在头像上：点大一号，外面隔一圈和它所在的面同色的底"
    },
    {
      "name": "size",
      "type": "'sm' | 'md'",
      "required": false,
      "default": "'md'",
      "doc": "叠在头像上时点的大小，跟着头像走（约头像直径的 1/3，同 macOS、Slack）： md 是 12 点 + 2 环，给 32 以上的头像；sm 是 8 点 + 1.5 环，给 24 及以下的头像（图标栏的自己）。`plain` 恒为 8"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "旧写法，效果一样 已弃用，用 `accessibilityLabel`",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "ring",
      "type": "boolean",
      "required": false,
      "doc": "旧写法，效果和 `variant=\"overlay\"` 一样 已弃用，用 `variant=\"overlay\"`",
      "deprecated": true,
      "use": "variant=\"overlay\""
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    }
  ],
  "Progress": [
    {
      "name": "value",
      "type": "number",
      "required": true,
      "doc": "已完成的量，0..max；超出两端按两端算"
    },
    {
      "name": "max",
      "type": "number",
      "required": false,
      "default": "100",
      "doc": "总量"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "在做什么（「环境自检」），只给读屏，读屏同时念进度值；看得见的说明写在进度条上面"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "旧写法，效果一样；两个都给时以 accessibilityLabel 为准 已弃用，用 `accessibilityLabel`",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "indeterminate",
      "type": "boolean",
      "required": false,
      "doc": "不知道总量（等服务端、排队中）：整条缓慢呼吸，不画具体进度；减少动态效果时静止"
    },
    {
      "name": "size",
      "type": "ProgressSize",
      "required": false,
      "default": "'sm'",
      "doc": "轨道的粗细：sm 2，放在对话框、卡片里一行文字下面；md 4，单独一块的上传、导出。手机上各粗 2"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（宽度、外边距）；默认横向撑满父容器"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识；填充是 `${testID}-fill`"
    }
  ],
  "ProgressRing": [
    {
      "name": "value",
      "type": "number",
      "required": true,
      "doc": "0 到 1；超出的截掉"
    },
    {
      "name": "tone",
      "type": "ChartTone",
      "required": false,
      "default": "'brand'",
      "doc": "语义色：没达标给 `warning`，超了给 `destructive`"
    },
    {
      "name": "series",
      "type": "ChartSeries",
      "required": false,
      "doc": "几个环并排、各说一类时用第几个系列色；给了就不看 tone"
    },
    {
      "name": "size",
      "type": "number",
      "required": false,
      "default": "40",
      "doc": "直径，标准密度为 40，随密度变化。传入数值可固定直径。"
    },
    {
      "name": "thickness",
      "type": "number",
      "required": false,
      "default": "4",
      "doc": "环的粗细，标准密度为 4，随密度变化。传入数值可固定线宽。"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "圆心里的内容（百分比），调用方排版；小环一般不放，名称和数值写在旁边"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "读屏名，连数值一起说（「解决率 82%」）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距、flex），尺寸用 size"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识"
    }
  ],
  "QueryTable": [
    {
      "name": "columns",
      "type": "QueryColumn<Row>[]",
      "required": true,
      "doc": "列定义，按顺序从左到右"
    },
    {
      "name": "rows",
      "type": "Row[]",
      "required": true,
      "doc": "这一页的行。换成新数组时勾选清空；只在后面追加时不清"
    },
    {
      "name": "rowKey",
      "type": "(row: Row) => string | number",
      "required": false,
      "doc": "一条记录的标识：后台刷新换了新的行对象时，凭它认出还是同一条，当前行跟着它走，执行中的操作不会被再点一次，开着的确认也接着用。 不给时用行的 id 字段；也没有 id 就按对象认，刷新后就没有当前行了。同一张表会换着放不同种类的记录时，标识里要带上种类，免得两种记录的 id 碰上。 只在这张表还挂着时认得出：表格卸载后重新加载的数据算新的记录"
    },
    {
      "name": "state",
      "type": "QueryTableState",
      "required": false,
      "doc": "当前行、勾选、滚动位置（createTableState()）。放在表格外面，切走再回来不丢；不给时表格自己记"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "正在加载。没有行时出骨架；有行时旧结果原样留着，提示写在底栏，没有底栏的写在表头下沿。这段时间点击、勾选、排序都不响应"
    },
    {
      "name": "replacing",
      "type": "boolean",
      "required": false,
      "doc": "这次加载的是另一份结果（换了分段、筛选、翻页、排序），旧行不再有看的意义：加载一开始行区就盖上骨架， 新行换完再淡出。不给（或原页重查）时旧结果原样留着，看得见、滚得动"
    },
    {
      "name": "density",
      "type": "'default' | 'compact' | 'dense'",
      "required": false,
      "doc": "default 表头 36 / 行 44；compact 32 / 32。`'dense'` 是 compact 的旧名（已弃用，改用 compact），仍可用、效果相同"
    },
    {
      "name": "arrowKeys",
      "type": "'focus' | 'page'",
      "required": false,
      "doc": "↑↓ 选行、⏎ 打开什么时候生效：`focus`（默认）只在焦点在表格里时，不抢页面上别的控件的方向键； `page` 整页都归表格（记录页：表格是页面的主体，进页就能 ↑↓）。整页键盘模型第二期接上区域后，`page` 改为「表格所在区域有焦点」"
    },
    {
      "name": "verticalScrollbar",
      "type": "boolean",
      "required": false,
      "doc": "竖向滚动条，默认显示；所在分栏做宽度动画时关掉，免得它跟着表格右缘横扫过去"
    },
    {
      "name": "sort",
      "type": "QuerySort | null",
      "required": false,
      "doc": "现在按哪一列排；null 是没排序"
    },
    {
      "name": "onSortChange",
      "type": "(sort: QuerySort | null) => void",
      "required": false,
      "doc": "按下可排序的表头时调：没排 → 升序 → 降序 → 没排（null）。取数和换 sort 由调用方做"
    },
    {
      "name": "onColumnMove",
      "type": "(order: string[]) => void",
      "required": false,
      "doc": "拖动表头换了列的顺序，给出全部列键的新顺序；不给时顺序不保存"
    },
    {
      "name": "onColumnResize",
      "type": "(key: string, width: number) => void",
      "required": false,
      "doc": "给了就能拖列右缘调宽（拖动中每步回调，松手不重复，双击适应内容也回调）；列宽由调用方存、再经 columns[].width 传回（受控）"
    },
    {
      "name": "onOpen",
      "type": "(row: Row, index: number) => void",
      "required": false,
      "doc": "单击或回车打开一行（⌘ / ⇧ 点多选时只改选择；openOnPress=false 时单击只选中，双击或回车打开）；详情并排开着时换行即换详情"
    },
    {
      "name": "openOnPress",
      "type": "boolean",
      "required": false,
      "doc": "为 false 时单击只选中、不打开，双击或回车才打开；默认 true"
    },
    {
      "name": "opened",
      "type": "number | null",
      "required": false,
      "doc": "打开详情的那一行：整行淡底常亮，和键盘当前行、勾选分开；非空时 ↑↓ 换行也换详情"
    },
    {
      "name": "rowActions",
      "type": "(row: Row, index: number) => RowAction[]",
      "required": false,
      "doc": "「操作」列，固定在最右"
    },
    {
      "name": "rowLabel",
      "type": "(row: Row, index: number) => string",
      "required": false,
      "doc": "读屏怎么称呼一行（「T001」「林嘉怡」）：每行的操作都带上它，听得出是哪一行的「详情」。 不给时用首个数据列显示的文字；那一列是自绘的、又没给 `fitText`，就用行号"
    },
    {
      "name": "inlineActions",
      "type": "number",
      "required": false,
      "doc": "直接显示几个操作，其余收进「…」；只多出一个时怎么放看 actionsOverflow。默认 3"
    },
    {
      "name": "actionsOverflow",
      "type": "ActionsOverflow",
      "required": false,
      "default": "'absorb'",
      "doc": "只多出一个操作时怎么放：absorb 也直接显示；strict 照样收进「…」。各行操作个数不同、又要行尾一致时用 strict"
    },
    {
      "name": "expanded",
      "type": "number | null",
      "required": false,
      "doc": "行内展开的那一行（受控）与它下方的内容：内容铺满表格可视宽、不随列横向滚动，高度取整到行高的倍数，多出来的平分到上下。 只在 `sizing=\"content\"` 时生效（表内不竖向滚动）；开合由调用方接在行操作或 onOpen 上",
      "default": "-1"
    },
    {
      "name": "renderExpanded",
      "type": "(row: Row, index: number) => JSX.Element",
      "required": false,
      "doc": "展开行下面的内容，见 expanded"
    },
    {
      "name": "footer",
      "type": "(key: string) => JSX.Element | string | undefined",
      "required": false,
      "doc": "表尾合计行：排在最后一行数据之后，按列键给内容（字符串按列的对齐排成 500 字重；不给的列留空）。 列与表体对齐、随表横向滚动；不可选、不进勾选与行操作，悬停不变色。没有数据时不画"
    },
    {
      "name": "selection",
      "type": "{ actions: (rows: Row[]) => RowAction[]; canSelect?: (row: Row) => boolean }",
      "required": false,
      "doc": "给了就有勾选列与底部批量条"
    },
    {
      "name": "onRowContextMenu",
      "type": "(row: Row, index: number, at: MenuPoint) => void",
      "required": false,
      "doc": "右键一行：这一行先成为当前行，再调它；菜单由调用方用 openContextMenu 开"
    },
    {
      "name": "onHeaderContextMenu",
      "type": "(key: string, at: MenuPoint) => void",
      "required": false,
      "doc": "右键数据列的表头（可排序与否都报；勾选列、操作列不报）"
    },
    {
      "name": "headerAccessory",
      "type": "() => JSX.Element",
      "required": false,
      "doc": "表头行最右端的附件，一颗图标钮宽（列设置钮 `ColumnSettingsButton variant=\"icon\"`）：叠在表头右端、不占列宽，横向滚动时不动。 末列的表头给它让出位置，末列是数字时数字一起让，仍和表头右对齐"
    },
    {
      "name": "pager",
      "type": "PagerProps",
      "required": false,
      "doc": "分页底栏，属性同 Pager；不给就没有分页"
    },
    {
      "name": "loadMore",
      "type": "LoadMoreProps",
      "required": false,
      "doc": "滚动追加（不与 pager 同用）：滚到离最后一行 threshold 行以内、或键盘当前行 / 打开的行走到那里时调 onLoadMore； 底栏写「200 / 450」，加载完写「共 450 条」。追加中不进加载态，追加的行接在后面，勾选与当前行不清"
    },
    {
      "name": "resetKey",
      "type": "string | number",
      "required": false,
      "doc": "换了它表格回到第一行、清掉当前行（换了筛选、排序的另一份结果）；不给时跟着 pager.page 走"
    },
    {
      "name": "empty",
      "type": "JSX.Element",
      "required": false,
      "doc": "整个换掉空态；一般不用，给 emptyTitle / emptyDescription 就够"
    },
    {
      "name": "emptyTitle",
      "type": "string",
      "required": false,
      "doc": "本来没有数据时的空态标题（「没有委托订单」），默认「暂无数据」"
    },
    {
      "name": "emptyDescription",
      "type": "string",
      "required": false,
      "doc": "本来没有数据时标题下的一句说明"
    },
    {
      "name": "onClearFilters",
      "type": "() => void",
      "required": false,
      "doc": "有筛选条件时给：空结果换成「当前筛选无结果」+ 说明 +「清空筛选」按钮，和本来没有数据分开"
    },
    {
      "name": "sizing",
      "type": "'fill' | 'content'",
      "required": false,
      "doc": "fill（默认）：撑满父级，行多了表内竖向滚动（查询页）。 content：高度跟内容走（表头 + 各行，空表是紧凑的空态，加分页条），嵌在卡片、抽屉里由外层滚动；横向溢出时底部再让出滚动条的高度， 覆盖式滚动条不压最后一行"
    },
    {
      "name": "borderTop",
      "type": "boolean",
      "required": false,
      "doc": "顶部 1pt 分隔线，默认有（接在筛选栏下面）；放在自带描边的卡片里时关掉"
    },
    {
      "name": "keyboard",
      "type": "boolean",
      "required": false,
      "doc": "收不收全局的 ↑↓⏎（默认收）：页面被保活隐藏、或表格嵌在别的面板里时关掉，免得抢走前台的按键"
    },
    {
      "name": "focusRef",
      "type": "(focus: () => boolean) => void",
      "required": false,
      "doc": "拿到一个「把键盘焦点交给表格」的函数（焦点区域的入口、F6 落点）：没有当前行时落在第一行。 表格没有行（加载中、空、失败）时它返回 false、不动焦点，调用方据此跳过这个区域"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "testID 前缀，默认 record",
      "default": "'record'"
    }
  ],
  "RadioGroup": [
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "这一组的名字（「接待方式」），读屏进组时先念它。旁边没有看得见的标签时必须给"
    },
    {
      "name": "direction",
      "type": "'row' | 'column'",
      "required": false,
      "default": "'column'",
      "doc": "排法。column 竖着一行一项；row 横着排，放不下就折行（「是 / 否」这类行内的）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（宽、外边距、项与项的间距）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在组上"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "组里的 `RadioRow`，中间可以夹别的内容"
    }
  ],
  "RadioMark": [
    {
      "name": "checked",
      "type": "boolean",
      "required": true,
      "doc": "选中：圈和中间的点换成主色"
    }
  ],
  "RadioRow": [
    {
      "name": "checked",
      "type": "boolean",
      "required": true,
      "doc": "选中没有，由调用方保管"
    },
    {
      "name": "onChange",
      "type": "(checked: boolean) => void",
      "required": false,
      "doc": "选中这一项时调用，参数总是 true；已经选中的再点不调用"
    },
    {
      "name": "onSelect",
      "type": "() => void",
      "required": false,
      "doc": "旧名，改用 `onChange`；两个都给时只调用 onChange。",
      "deprecated": true,
      "use": "onChange"
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "圆点后面看得见的字，也是读屏名；给了 children 就只当读屏名"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不能选：整行降到 40%，方向键跳过它，悬停、按下没有反应。原因写在旁边"
    },
    {
      "name": "variant",
      "type": "'default' | 'tinted' | 'inline'",
      "required": false,
      "default": "'default'",
      "doc": "default 整行带内边距，竖着排的一列选项用；tinted 同样是整行，选中的那行一直铺着浅底，一屏很多行、要一眼看出选了哪行时用； inline 贴着字的一小块，横着排的「是 / 否」用。三种悬停都铺浅底，按下再深一档"
    },
    {
      "name": "inline",
      "type": "boolean",
      "required": false,
      "doc": "旧写法，改用 `variant=\"inline\"`；两个都给时以 variant 为准。",
      "deprecated": true,
      "use": "variant=\"inline\""
    },
    {
      "name": "selectedTint",
      "type": "boolean",
      "required": false,
      "doc": "旧写法，改用 `variant=\"tinted\"`；两个都给时以 variant 为准。",
      "deprecated": true,
      "use": "variant=\"tinted\""
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在整行上"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（宽、外边距、flex）"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "代替 label 摆在圆点后面的内容（名称加说明）；不给就显示 label"
    }
  ],
  "RangeEditor": [
    {
      "name": "field",
      "type": "FilterField",
      "required": true,
      "doc": "筛哪个字段：名字、选项、上限都从它取"
    },
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "字段值，写法同 FilterBar 的 values"
    },
    {
      "name": "onChange",
      "type": "(value: string | undefined) => void",
      "required": true,
      "doc": "值生效时调：多选、树形勾一下就调，文本和区间在提交时调；没有值时给 undefined"
    },
    {
      "name": "onDone",
      "type": "() => void",
      "required": true,
      "doc": "选完、提交或取消，该收起浮层了"
    },
    {
      "name": "anchorWidth",
      "type": "number",
      "required": false,
      "doc": "触发器的外宽；只有单选、多选用它定宽，不在芯片里时不用给"
    },
    {
      "name": "width",
      "type": "number",
      "required": false,
      "doc": "浮层定下的宽（右边放不下时收窄过，dropdownFit）；单选 / 多选按它定宽，不给时（不在芯片里）按 anchorWidth 与选项读得全取大；树形不给时 280"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "编辑器根节点的 testID，默认 `filter-editor-${field.key}`；多选的「应用」「清空」在它后面加 `-apply` / `-clear`"
    },
    {
      "name": "autoFocus",
      "type": "boolean",
      "required": false,
      "doc": "挂上就把键盘焦点放进来，默认 true；直接摆在页面上（不在浮层里）时传 false。MultiEditor 用的是 Combobox，总会拿焦点"
    }
  ],
  "RatioBar": [
    {
      "name": "ratio",
      "type": "number",
      "required": true,
      "doc": "部分占整体的比例，0–1；超界时裁到轨道内"
    },
    {
      "name": "tone",
      "type": "RatioTone",
      "required": false,
      "default": "'neutral'",
      "doc": "语义色：安全、生效中 `success`，临界 `warning`，超限 `destructive`，要强调的那一条 `brand`"
    },
    {
      "name": "series",
      "type": "ChartSeries",
      "required": false,
      "doc": "几条并排、各说一类时用第几个系列色；给了就不看 tone"
    },
    {
      "name": "soft",
      "type": "boolean",
      "required": false,
      "doc": "同色淡一档：中性的给还没有结论的一条，对轨道不到 3∶1，旁边写清楚"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "比例的名称，只给读屏；数值单独提供给读屏"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "旧写法，效果一样；两个都给时以 accessibilityLabel 为准 已弃用，用 `accessibilityLabel`",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "size",
      "type": "'sm' | 'md'",
      "required": false,
      "default": "'md'",
      "doc": "轨道的粗细：sm 6，md 8"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（宽度、外边距），默认撑满父容器"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识"
    }
  ],
  "RecordDisclosure": [
    {
      "name": "expanded",
      "type": "boolean",
      "required": true,
      "doc": "现在是不是展开着；由调用方存"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "按下头部：展开或收起"
    },
    {
      "name": "onToggle",
      "type": "() => void",
      "required": false,
      "doc": "旧名，改用 `onPress`；两个都给时以 onPress 为准。",
      "deprecated": true,
      "use": "onPress"
    },
    {
      "name": "title",
      "type": "readonly RecordPart[] | JSX.Element",
      "required": true,
      "doc": "主行：片段数组按前景色常规字重的小字排、用分隔圆点隔开（时间、类型、渠道），空片段滤掉，每段各自截断；要可复制的单号这类自定义内容时传节点"
    },
    {
      "name": "status",
      "type": "JSX.Element",
      "required": false,
      "doc": "行尾状态（`Tag variant=\"dot\"`），在箭头左边，不收缩"
    },
    {
      "name": "meta",
      "type": "PartedText | JSX.Element",
      "required": false,
      "doc": "主行下的元信息（时长、客服）：文字或分段数组按 caption 说明色单行截断，各段用分隔圆点连起来；节点原样放"
    },
    {
      "name": "summary",
      "type": "string | JSX.Element",
      "required": false,
      "doc": "摘要（小记、诉求）：字符串用次级色（比主行浅、比元信息深）单行截断，节点原样放"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "展开后的内容等数据中：保持收起，行尾箭头换成加载图标，读屏报忙；到了再一次展开到位"
    },
    {
      "name": "pending",
      "type": "boolean",
      "required": false,
      "doc": "旧名，改用 `loading`；两个都给时以 loading 为准。",
      "deprecated": true,
      "use": "loading"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "展开内容：第一次展开才挂载，收起后留着（播放器、滚动位置不丢）"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "头部的读屏名；不给时读行内文字"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "toggleTestID",
      "type": "string",
      "required": false,
      "doc": "头部（展开按钮）的 testID"
    },
    {
      "name": "pendingTestID",
      "type": "string",
      "required": false,
      "doc": "加载图标的 testID"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "拿到根节点，用来滚动到这一条"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "classList",
      "type": "Record<string, boolean | null | undefined>",
      "required": false,
      "doc": "按条件加的布局类"
    }
  ],
  "ReorderArea": [
    {
      "name": "reorder",
      "type": "RowReorder",
      "required": true,
      "doc": "createRowReorder 返回的那一份，和里面的抓手用同一个"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在外层"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "外层的布局类，如 `flex-1 min-h-0`"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "滚动容器，里面是能拖的行"
    }
  ],
  "ReorderHandle": [
    {
      "name": "reorder",
      "type": "RowReorder",
      "required": true,
      "doc": "createRowReorder 返回的那一份，和外层的 ReorderArea 用同一个"
    },
    {
      "name": "index",
      "type": "number",
      "required": true,
      "doc": "这一行现在排第几，从 0 起；换位以后要跟着变"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "抓手离行顶的距离，和首行文字对齐，如 `top-2`；抓手高 24。横向位置在 createRowReorder 的 handle"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在抓手上"
    }
  ],
  "ReorderRow": [
    {
      "name": "reorder",
      "type": "RowReorder",
      "required": true,
      "doc": "createRowReorder 返回的那一份，和外层的 ReorderArea 用同一个"
    },
    {
      "name": "index",
      "type": "number",
      "required": true,
      "doc": "这一行现在排第几，从 0 起；换位以后要跟着变"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "外层的布局类"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "一行：ListRow，和画在行间的分隔线"
    }
  ],
  "RetryRow": [
    {
      "name": "message",
      "type": "string",
      "required": false,
      "doc": "失败原因，要让人看得出是没加载出来。缺省时显示当前语言的「加载失败」。"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "default": "false",
      "doc": "正在重试：按钮转圈，再按不重复触发，行的位置不变。"
    },
    {
      "name": "busy",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `loading`；两个都给时以 `loading` 为准",
      "deprecated": true,
      "use": "loading"
    },
    {
      "name": "onRetry",
      "type": "() => void",
      "required": false,
      "doc": "用户激活重试按钮时调用。不给就不显示「重试」，`actions` 照样能用。"
    },
    {
      "name": "actions",
      "type": "JSX.Element",
      "required": false,
      "doc": "重试左边的次要操作，如复制错误信息的图标按钮。"
    },
    {
      "name": "focusRef",
      "type": "(focus: () => void) => void",
      "required": false,
      "doc": "拿到一个「把焦点交给重试按钮」的函数：别的控件失败后换成这一行时，接住它的键盘焦点。"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "行的 testID，重试按钮使用同一名称加 -retry。"
    }
  ],
  "Reveal": [
    {
      "name": "index",
      "type": "number",
      "required": false,
      "doc": "第几块（0 起），决定晚多少出现",
      "default": "0"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类，同包着的那一块（flex-1、宽度）"
    },
    {
      "name": "classList",
      "type": "Record<string, boolean>",
      "required": false,
      "doc": "按条件加的布局类"
    },
    {
      "name": "style",
      "type": "Record<string, unknown>",
      "required": false,
      "doc": "包着的那一块要用的内联样式（算出来的宽高）"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true,
      "doc": "一块内容（看板的一张卡片）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    }
  ],
  "RevealableValue": [
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "当前允许显示的内容（脱敏的或明文）。请求与权限由调用方管理"
    },
    {
      "name": "masked",
      "type": "boolean",
      "required": true,
      "doc": "现在显示的是脱敏值：不能复制，读屏补「已脱敏」"
    },
    {
      "name": "onChange",
      "type": "(masked: boolean) => void",
      "required": false,
      "doc": "按下眼睛时调用，收到想要的新状态：`false` 是要看明文。不给就不画能点的眼睛"
    },
    {
      "name": "onToggle",
      "type": "() => void",
      "required": false,
      "doc": "旧名，改用 `onChange`；两个都给时以 `onChange` 为准。旧写法不带参数",
      "deprecated": true,
      "use": "onChange"
    },
    {
      "name": "variant",
      "type": "'button' | 'indicator'",
      "required": false,
      "default": "'button'",
      "doc": "`button`：眼睛是能点的钮，给了 `onChange` 才画；`indicator`：眼睛只表示现在是明文还是脱敏，不能点，切换放在行菜单里时用，没有值时不画"
    },
    {
      "name": "indicator",
      "type": "boolean",
      "required": false,
      "doc": "旧名，改用 `variant=\"indicator\"`；给了 `variant` 就不看它",
      "deprecated": true,
      "use": "variant=\"indicator\""
    },
    {
      "name": "toggleLabel",
      "type": "string",
      "required": false,
      "doc": "眼睛钮的读屏名与悬停提示，跟着 `masked` 换（「查看号码」「隐藏号码」）；默认「展开」「收起」"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "正在取明文：眼睛换成转圈，再按不重复请求"
    },
    {
      "name": "copyable",
      "type": "boolean",
      "required": false,
      "doc": "明文可以复制；脱敏时一律不能"
    },
    {
      "name": "copyMode",
      "type": "'button' | 'text'",
      "required": false,
      "doc": "复制入口：button（默认）在眼睛后面放复制图标；text 点值本身就复制（同 CopyText），字段表这类整段值可点的场景用。挂载时定，之后不切换"
    },
    {
      "name": "reveal",
      "type": "boolean",
      "required": false,
      "doc": "复制钮平时藏着，桌面上悬停这一段或键盘走到它时才出现，手机一直显示；和 CopyButton 的 `reveal` 是同一件事。`copyMode=\"text\"` 时不看"
    },
    {
      "name": "hoverCopy",
      "type": "boolean",
      "required": false,
      "doc": "旧名，改用 `reveal`；两个都给时以 `reveal` 为准",
      "deprecated": true,
      "use": "reveal"
    },
    {
      "name": "truncate",
      "type": "boolean",
      "required": false,
      "doc": "默认只截断脱敏值。传 false 允许脱敏值和明文都换行，传 true 让两者都保持单行"
    },
    {
      "name": "textSize",
      "type": "TextSizeName",
      "required": false,
      "default": "'small'",
      "doc": "值的字阶，颜色由组件写"
    },
    {
      "name": "textClass",
      "type": "string",
      "required": false,
      "doc": "旧名，改用 `textSize`；给了 `textSize` 就不看它。旧写法能带颜色，没带的按正文色",
      "deprecated": true,
      "use": "textSize"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "挂在值的那段文字上；眼睛钮是 `${testID}-reveal`"
    },
    {
      "name": "copyTestID",
      "type": "string",
      "required": false,
      "doc": "复制入口的 testID：复制钮，或 `copyMode=\"text\"` 时能点的整段"
    },
    {
      "name": "copiedLabel",
      "type": "string",
      "required": false,
      "doc": "复制成功的文案（手机提示、桌面播报和读屏名），默认「已复制」"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（flex、宽、外边距），不改颜色"
    }
  ],
  "RowActionsCell": [
    {
      "name": "actions",
      "type": "RowAction[]",
      "required": true,
      "doc": "这一行能做的操作，按顺序排"
    },
    {
      "name": "inline",
      "type": "number",
      "required": false,
      "doc": "直接显示几个，默认 3；其余收进「…」"
    },
    {
      "name": "overflow",
      "type": "ActionsOverflow",
      "required": false,
      "default": "'absorb'",
      "doc": "只多出一个操作时怎么放：absorb 也直接显示；strict 照样收进「…」，各行直接显示的个数一致"
    },
    {
      "name": "row",
      "type": "unknown",
      "required": false,
      "doc": "这些操作属于哪一行（行数据对象）：执行中状态按它记。表格格子按位置复用，给了它翻页后不会把上一行的执行中带过来；不给时按这个格子记。 不在 QueryTable 里用、数据又会在后台刷新成新对象时，给一个整个应用里不重复的字符串（如 `members:${id}`），刷新后仍认得出是同一条"
    },
    {
      "name": "owner",
      "type": "object",
      "required": false,
      "doc": "同一张表的格子传同一个对象：格子重建后，开着的确认接到新按钮上。不给时确认只认这一个格子，格子没了就收起"
    },
    {
      "name": "paused",
      "type": "() => boolean",
      "required": false,
      "doc": "返回 true 时点了不执行、也不弹确认（列表正在加载，行马上要换）；已经弹出的确认不受影响"
    },
    {
      "name": "onAsk",
      "type": "() => void",
      "required": false,
      "doc": "要弹确认时先调：表格把这一行设成当前行，看得出问的是哪一行"
    },
    {
      "name": "moreSlot",
      "type": "boolean",
      "required": false,
      "doc": "这一行没有「…」时也留出它的位置：同一列里别的行有「…」时给 true，各行按钮的左缘才对得齐"
    },
    {
      "name": "rowLabel",
      "type": "string",
      "required": false,
      "doc": "这一行的名字（「T001」）：每个操作的读屏名前面带上它，听得出是哪一行的「详情」"
    },
    {
      "name": "onFocusChange",
      "type": "(focused: boolean) => void",
      "required": false,
      "doc": "键盘焦点进到这一格（true）或离开（false）时调；QueryTable 用它让当前行跟着走"
    },
    {
      "name": "onFocusIn",
      "type": "() => void",
      "required": false,
      "doc": "已弃用，用 `onFocusChange`",
      "deprecated": true,
      "use": "onFocusChange"
    },
    {
      "name": "home",
      "type": "() => { focus(): void } | null | undefined",
      "required": false,
      "doc": "这一格带着键盘焦点被拆掉、又没有换上同一行的新按钮时，焦点交给它：表格"
    },
    {
      "name": "testID",
      "type": "string",
      "required": true,
      "doc": "每颗按钮的标识是 `${testID}-${操作的 key}`，「…」是 `${testID}-more`"
    }
  ],
  "ScrollArea": [
    {
      "name": "fade",
      "type": "boolean",
      "required": false,
      "doc": "还能往哪一侧滚，那一侧的边缘淡出 24pt（coss ScrollArea 的 scrollFade）：用在弹层、对话框、定高列表里，提示「下面还有」；整页滚动不用"
    },
    {
      "name": "horizontal",
      "type": "boolean",
      "required": false,
      "doc": "横向滚动，内容默认排成一行"
    },
    {
      "name": "scrollbar",
      "type": "boolean",
      "required": false,
      "doc": "false 隐藏覆盖式滚动条，仍可滚动。"
    },
    {
      "name": "scrollRef",
      "type": "(node: ScrollRef) => void",
      "required": false,
      "doc": "读取原生滚动句柄，供定位、恢复位置或回到最新。"
    },
    {
      "name": "scrollEventThrottle",
      "type": "number",
      "required": false,
      "doc": "两次滚动事件之间的最短毫秒数。"
    },
    {
      "name": "keyboardShouldPersistTaps",
      "type": "ScrollProps['keyboardShouldPersistTaps']",
      "required": false,
      "doc": "手机软键盘显示时如何处理内容上的轻点；handled 允许按钮等控件响应第一次轻点。"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "滚动区自己的布局类；默认随内容，定高列表里给 `flex-1`"
    },
    {
      "name": "classList",
      "type": "ScrollProps['classList']",
      "required": false,
      "doc": "按条件加的类"
    },
    {
      "name": "style",
      "type": "StyleProp<ViewStyle>",
      "required": false,
      "doc": "按数据算的尺寸、位置"
    },
    {
      "name": "contentClass",
      "type": "string",
      "required": false,
      "doc": "内容容器的 class（横向滚动时默认 flex-row）"
    },
    {
      "name": "focusable",
      "type": "boolean",
      "required": false,
      "doc": "滚动区本身进 Tab 序列：里面只有文字、没有可聚焦的控件时打开，键盘才能进来滚动（WCAG 2.1.1）； 里面有按钮、输入框时不用开，焦点进到控件上自然会滚到可见。开了要给 accessibilityLabel。 焦点环画在滚动区外面一层，class、style 也落在那一层；它的圆角默认 8，外面有描边的框时用 class 给「框的圆角 − 1」"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名（focusable 时必填）：「客户备注」"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "onLayout",
      "type": "ScrollProps['onLayout']",
      "required": false,
      "doc": "滚动视口完成布局时报告其位置与尺寸。"
    },
    {
      "name": "onScroll",
      "type": "(e: ScrollEvent) => void",
      "required": false,
      "doc": "滚动时回调，带当前偏移、内容和视口的尺寸"
    },
    {
      "name": "scrollValue",
      "type": "ScrollProps['scrollValue']",
      "required": false,
      "doc": "跟着滚动位置走的动画值，原生同一帧更新：排序列表接 `createRowReorder` 的 `scrollValue`"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "要滚动的内容"
    }
  ],
  "SearchField": [
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "搜索词，由调用方保管"
    },
    {
      "name": "onChange",
      "type": "(value: string) => void",
      "required": true,
      "doc": "搜索词变了时调用（打字、清空）"
    },
    {
      "name": "onCommit",
      "type": "(value: string) => void",
      "required": false,
      "doc": "给了就是提交式（回车、清空、删空时提交，走服务端的搜索用）；不给就只有 onChange 实时过滤"
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": false,
      "doc": "没有字时的灰字，写搜什么（「搜索会话」），不给时是「搜索」；放不下就省略，悬停看全文"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "宽度与外边距；不给就撑满父容器"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在输入框上；外框是 `${testID}-frame`，清除钮是 `${testID}-clear`"
    },
    {
      "name": "autoFocus",
      "type": "boolean",
      "required": false,
      "doc": "出现时就把光标放进来"
    },
    {
      "name": "inputRef",
      "type": "(node: InputRef) => void",
      "required": false,
      "doc": "拿到原生输入框，用来交还焦点"
    },
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false,
      "doc": "放大镜之前的附加控件（如搜索字段的切换）"
    },
    {
      "name": "trailing",
      "type": "JSX.Element",
      "required": false,
      "doc": "清除钮之后的附加控件（查找栏的「3/12」与上下跳转）"
    },
    {
      "name": "onSubmit",
      "type": "(value: string) => void",
      "required": false,
      "doc": "回车：给了就交给它（查找栏跳到下一处），不再按提交式处理"
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false,
      "doc": "失焦（查找栏失焦时收起高亮）"
    },
    {
      "name": "size",
      "type": "'xs' | 'sm' | 'md' | 'lg'",
      "required": false,
      "default": "'sm'",
      "doc": "高 24 / 28 / 32 / 36，字 12 / 13 / 14 / 14，和 TextField 同一套；独立成条时（查找栏）用 md。手机高 28 / 36 / 44 / 50"
    },
    {
      "name": "onArrowDown",
      "type": "() => void",
      "required": false,
      "doc": "焦点在框里按 ↓ 时调用；不给时不接管 ↓"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名。不给时读外面 `Field` 的标签，都没有就是「搜索」（placeholder 不算名字）"
    },
    {
      "name": "variant",
      "type": "'outline' | 'filled'",
      "required": false,
      "default": "'outline'",
      "doc": "outline：发丝边 + 很淡的底，工具条、表单里的搜索框。filled：无边的淡灰井，栏顶的搜索（会话列表这类侧栏式的栏： macOS 信息、邮件、备忘录的侧栏搜索框没有描边，2026-12-03 用户截图「描边加底色、层次太多」）；聚焦时两者一样出焦点环"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "现在还不能搜：整个框降到 40%，不进 Tab 顺序，没有清除钮。原因写在旁边；leading、trailing 里自己的控件由调用方禁用"
    },
    {
      "name": "readOnly",
      "type": "boolean",
      "required": false,
      "doc": "只读，和 TextField 一样：没有描边、底、占位字和清除钮，搜索词不变淡，能选中、能复制；没有搜索词时写「未填写」"
    },
    {
      "name": "invalid",
      "type": "boolean",
      "required": false,
      "doc": "搜索词不对（少于 2 个字、格式不对）：描边换红色，读屏报「无效」。怎么改写在外面 `Field` 的 error 里"
    }
  ],
  "SectionHeader": [
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "标题，单行，放不下截断，悬停看全文"
    },
    {
      "name": "hint",
      "type": "string",
      "required": false,
      "doc": "标题下一行说明，12 muted"
    },
    {
      "name": "icon",
      "type": "JSX.Element",
      "required": false,
      "doc": "标题前的图标，muted-foreground；`default` 给 14，`caption` 给 12"
    },
    {
      "name": "extra",
      "type": "JSX.Element",
      "required": false,
      "doc": "标题后面紧跟的小字或徽标（条数）"
    },
    {
      "name": "action",
      "type": "JSX.Element",
      "required": false,
      "doc": "右侧操作（按钮、开关、状态），和标题那一行居中对齐"
    },
    {
      "name": "level",
      "type": "number",
      "required": false,
      "default": "3（caption 为 4）",
      "doc": "读屏标题层级：页面 1、栏 2、区块 3、卡内小节 4"
    },
    {
      "name": "variant",
      "type": "'default' | 'caption'",
      "required": false,
      "default": "'default'",
      "doc": "`default`：区块标题，13 号半粗、前景色。 `caption`：卡片里的小节标题（录音、转写、处理记录），12 号中粗、说明色，和右栏分组头（Disclosure group）同一种字；说明写在标题下一行。 挂上后再换，外观和读屏层级一起换"
    },
    {
      "name": "size",
      "type": "'default' | 'caption'",
      "required": false,
      "doc": "旧写法，取值和 `variant` 一样；两个都给时以 variant 为准 已弃用，用 `variant`",
      "deprecated": true,
      "use": "variant"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距、宽度）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识"
    }
  ],
  "SectionList": [
    {
      "name": "items",
      "type": "readonly T[]",
      "required": true,
      "doc": "全部数据，按显示顺序。追加下一批时保留原来的对象，已经画出来的行不重画"
    },
    {
      "name": "rowKey",
      "type": "(item: T) => string | number",
      "required": false,
      "doc": "一条记录的标识：换了数据以后，当前行凭它找到原来那条，焦点也留在那一行。 不给时用记录的 id 字段；没有 id 字段的要给，否则后台一刷新就没有当前行了"
    },
    {
      "name": "renderRow",
      "type": "(item: T, index: number) => SectionListRow",
      "required": true,
      "doc": "一项画成一行；滚到附近才调用"
    },
    {
      "name": "section",
      "type": "(item: T) => string | undefined",
      "required": false,
      "doc": "相邻两项值不同就插一个吸顶组头（按天分组：今天 / 昨天 / 12 月 14 日 周日）；不给就不分组"
    },
    {
      "name": "layout",
      "type": "'fixed' | 'preview'",
      "required": false,
      "default": "'fixed'",
      "doc": "`fixed` 是等高行，左右内缩 8；`preview` 是按内容撑高的预览行（ListPreview），左右内缩 12、画行间分隔线"
    },
    {
      "name": "dividers",
      "type": "boolean",
      "required": false,
      "doc": "行间分隔线（组头与首行之间也有一条）；上下任一行悬停、选中或是键盘当前行时隐去。preview 默认画，fixed 默认不画"
    },
    {
      "name": "rowHeight",
      "type": "number",
      "required": false,
      "default": "72",
      "doc": "行本体高；上下各留 2 的行间隔。preview 布局只用它估算滚动位置"
    },
    {
      "name": "active",
      "type": "Signal<number | null>",
      "required": false,
      "doc": "键盘光标（↑↓ 移动的那一行），可与表格视图共用一份；opened 变了光标也跟过去。`keyScope` 是 focus 时，焦点离开列表就不画它的淡底，位置还记着"
    },
    {
      "name": "opened",
      "type": "number | null",
      "required": false,
      "doc": "正打开（右栏正显示）的那一行：selected 底；非空时 ↑↓ 换行也换打开的那条"
    },
    {
      "name": "checked",
      "type": "(item: T, index: number) => boolean",
      "required": false,
      "doc": "勾选模式：给了就用它决定 selected，不再看 opened，右键菜单也不出"
    },
    {
      "name": "onOpen",
      "type": "(item: T, index: number, enter: boolean) => void",
      "required": false,
      "doc": "单击、⏎（enter 为 true），以及 opened 非空时 ↑↓ 换行"
    },
    {
      "name": "onContextMenu",
      "type": "(item: T, index: number, at: { x: number; y: number }) => void",
      "required": false,
      "doc": "右键或 Shift+F10，`at` 是弹菜单的位置（窗口坐标）；勾选模式下不出"
    },
    {
      "name": "onLoadMore",
      "type": "() => void",
      "required": false,
      "doc": "滚到底附近，或键盘光标、打开的行走到离末尾 20 行以内时（hasMore 为 true）调用"
    },
    {
      "name": "hasMore",
      "type": "boolean",
      "required": false,
      "doc": "后面还有没有；没有就不再调 `onLoadMore`"
    },
    {
      "name": "onMovePastStart",
      "type": "() => void",
      "required": false,
      "doc": "↑ 已在第一行还往上按：上面有搜索框的，在这里把焦点交还给它"
    },
    {
      "name": "onMovePastEnd",
      "type": "() => void",
      "required": false,
      "doc": "↓ 已在最后一行还往下按：不自动追加、靠「加载更多」翻页的列表在这里取下一页，回来后把 opened 换到新页第一条"
    },
    {
      "name": "footer",
      "type": "JSX.Element",
      "required": false,
      "doc": "列表末尾跟着滚动的内容：「加载更多」、加载下一页的骨架、失败重试"
    },
    {
      "name": "hidden",
      "type": "boolean",
      "required": false,
      "doc": "列表收起看不见：不跟着 opened 滚动；展开时滚到打开的那条"
    },
    {
      "name": "keyboard",
      "type": "boolean",
      "required": false,
      "default": "true",
      "doc": "false 时不接 ↑↓ ⏎ Home End（例如被抽屉盖住）；弹出菜单、窗口不在前台时也不接"
    },
    {
      "name": "keyScope",
      "type": "'focus' | 'page'",
      "required": false,
      "default": "'focus'",
      "doc": "↑↓ ⏎ Home End 在哪儿生效。`focus`：焦点在列表的行上才接，同页放几个列表互不抢键； `page`：整页只要不在编辑文字就接，给一页只有这一个主列表、右栏是它的详情的场景（记录页、邮件）"
    },
    {
      "name": "selectOnPress",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，传不传都一样：按下底和选中底是同一个颜色，换行时不会闪（同 `ListRow`） 已弃用，不用传",
      "deprecated": true
    },
    {
      "name": "handle",
      "type": "(handle: SectionListHandle) => void",
      "required": false,
      "doc": "拿到几个动作：滚到某一行、把焦点给某一行、回到顶部"
    },
    {
      "name": "reorder",
      "type": "RowReorder",
      "required": false,
      "doc": "行首出抓手，拖动换位置（createRowReorder）。换位时行不重建：renderRow 收到的 index 是建行时的，会变的内容（序号）自己按项查当前位置。只用于 preview 布局、不分组的列表；抓手是 `${testID}-handle-${index}`"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "行 `${testID}-row-${index}`、组头 `${testID}-section-${label}`、正吸顶的组头 `${testID}-pinned-section`、行上方的分隔线 `${testID}-divider-${index}`、滚动区 `${testID}-scroll`"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "滚动区的布局类"
    }
  ],
  "SegmentBar": [
    {
      "name": "segments",
      "type": "SegmentBarItem[]",
      "required": true,
      "doc": "各段按顺序从左到右，宽按 value 占合计的比例；value 为 0 的段不画条、图例照列"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "整条的名称，只给读屏（「今日时长构成」）"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "旧写法，效果一样；两个都给时以 accessibilityLabel 为准 已弃用，用 `accessibilityLabel`",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "legend",
      "type": "boolean",
      "required": false,
      "default": "true",
      "doc": "条下列图例：色点、段名、值。传 false 时旁边必须另外写出每一段的名称和数值"
    },
    {
      "name": "size",
      "type": "'sm' | 'md'",
      "required": false,
      "default": "'md'",
      "doc": "条的粗细：sm 6，md 8"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（宽度、外边距），默认撑满父容器"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识"
    }
  ],
  "Segmented": [
    {
      "name": "options",
      "type": "readonly SegmentedOption<T>[]",
      "required": true,
      "doc": "按显示顺序排列的分段，每项含值、标签和可选计数。"
    },
    {
      "name": "value",
      "type": "T",
      "required": true,
      "doc": "当前值（受控）：照组件库统一契约 `value + onChange`，不收 Signal（漏传回调会静默失效）"
    },
    {
      "name": "onChange",
      "type": "(value: T) => void",
      "required": true,
      "doc": "选中另一项时调用"
    },
    {
      "name": "size",
      "type": "'xs' | 'sm' | 'md'",
      "required": false,
      "default": "'sm'",
      "doc": "xs 24（区块标题行里）、sm 28、md 32"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "整组的读屏名（「时间段」）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "整组的布局类；要定宽写在这里，配 `fill`"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "整组的 testID；各项是 `${testID}-${value}`。放不下换成下拉时，触发器是 `${testID}`，选项是 `${testID}-list-option-${value}`"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "整组按不动，变淡"
    },
    {
      "name": "tabs",
      "type": "boolean",
      "required": false,
      "doc": "切内容面板（预览 / 代码、页面内分区）时给 true：用页签语义（nsh/base Tabs），读屏读成一组页签，方向键切到哪个就显示哪个； 默认是选一个值（单选组语义）。外观相同，创建时读一次"
    },
    {
      "name": "fill",
      "type": "boolean",
      "required": false,
      "doc": "铺满所在的宽（列表栏顶的筛选，和上面的搜索框同宽）：各段按内容宽平分剩余空间，桌面 sm 先把两侧留白缩到 3。 默认按内容宽（手机一律铺满）"
    },
    {
      "name": "dropCounts",
      "type": "boolean",
      "required": false,
      "doc": "放不下时先去掉计数，名称也放不下才换成下拉；放得下了计数再回来，读屏一直念得到。 计数变短时宽度不缩回去，旁边的段不会跟着数字左右挪"
    },
    {
      "name": "focusRef",
      "type": "(focus: () => void) => void",
      "required": false,
      "doc": "拿到一个「把焦点交给选中的那一段」的函数（焦点区域的入口、F6 落点）"
    }
  ],
  "SelectionBar": [
    {
      "name": "actions",
      "type": "RowAction[]",
      "required": true,
      "doc": "对选中的行一起做的操作"
    },
    {
      "name": "count",
      "type": "number",
      "required": true,
      "doc": "选中了几行"
    },
    {
      "name": "onClear",
      "type": "() => void",
      "required": true,
      "doc": "按「取消」时调，清空选中"
    },
    {
      "name": "rows",
      "type": "readonly unknown[]",
      "required": false,
      "doc": "勾选的是哪几条，和行操作的 `row` 是同一种值：其中有一条正在执行同一个 key 的操作时，按钮上转圈、再点不会重复执行。不给时只按这一条批量栏自己记，栏收起再出现就不记得了"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "默认 `record-batch`；每颗按钮是 `${testID}-${操作的 key}`，取消是 `${testID}-clear`",
      "default": "'record-batch'"
    },
    {
      "name": "home",
      "type": "() => Focusable | null | undefined",
      "required": false,
      "doc": "栏收起那一刻键盘焦点还在里面，交给它：表格"
    }
  ],
  "SelectMenu": [
    {
      "name": "testID",
      "type": "string",
      "required": true,
      "doc": "菜单和选项测试标识的前缀。"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "字段的读屏名称，也是触控选择面板的标题。"
    },
    {
      "name": "options",
      "type": "readonly SelectOption[]",
      "required": true,
      "doc": "按显示顺序排列的备选项。"
    },
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "当前选中项的值。"
    },
    {
      "name": "onChange",
      "type": "(value: string) => void",
      "required": true,
      "doc": "选中其他选项时返回新值。"
    },
    {
      "name": "trigger",
      "type": "JSX.Element | ((open: () => boolean) => JSX.Element)",
      "required": true,
      "doc": "SelectTrigger 自动跟随菜单开合。自定义触发器可用函数接收开合状态。"
    },
    {
      "name": "minWidth",
      "type": "number",
      "required": false,
      "doc": "触发器与浮层的最小宽；默认按内容（最长选项、搜索提示）定，两者同宽。内容超过 200 时触发器停在 200，浮层接着加宽到选项读得全，最宽到窗口两边各留 8"
    },
    {
      "name": "fitTrigger",
      "type": "boolean",
      "required": false,
      "doc": "触发器按最长选项留宽（默认 true）。触发器的宽已经由版面定死时（日期行里固定 84 宽的时间框）传 false： 触发器保持自己的宽，浮层比它宽出去的部分仍左沿对齐，放不下时照 dropdownFit 收窄或改右沿对齐"
    },
    {
      "name": "searchable",
      "type": "boolean",
      "required": false,
      "doc": "控制搜索行是否可见，默认在选项多于十个时显示。"
    },
    {
      "name": "placement",
      "type": "'top' | 'bottom'",
      "required": false,
      "doc": "弹出方向，默认 bottom；贴着窗口底部的（分页）用 top"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "禁用时不弹出（触发器自己负责禁用样式）"
    },
    {
      "name": "block",
      "type": "boolean",
      "required": false,
      "doc": "触发器撑满所在行（表单里的整行选择框）；触发器也要传 block。浮层和它同宽，有选项读不全才加宽"
    }
  ],
  "SelectTrigger": [
    {
      "name": "value",
      "type": "string | null",
      "required": false,
      "doc": "当前值的显示文字；空时显示 placeholder"
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": false,
      "doc": "当前未选值时展示的占位文字。"
    },
    {
      "name": "prefix",
      "type": "string",
      "required": false,
      "doc": "值前的前缀（「热线：」），muted 色。以全角冒号结尾时和值之间不再留间距，冒号自己带着半个字的空"
    },
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false,
      "doc": "值前的附加元素（在线点、图标）"
    },
    {
      "name": "trailing",
      "type": "JSX.Element",
      "required": false,
      "doc": "占掉箭头位置的元素（给了就不画箭头）。可清除的选择框放一个同宽的空位，清除钮叠在触发器外层： 清除钮放进触发器里，按它会连带打开浮层。只为换一种箭头时不要给，用 `opens`"
    },
    {
      "name": "opens",
      "type": "'options' | 'panel'",
      "required": false,
      "default": "'options'",
      "doc": "点开的是什么，决定行尾画哪种箭头。`options` 从几项里挑一个，上下双箭头；`panel` 是一块面板（日历、时间范围），单箭头，打开时朝上。 手机打开的都是底部面板，一律单箭头"
    },
    {
      "name": "variant",
      "type": "'field' | 'filled' | 'ghost'",
      "required": false,
      "doc": "- `field`（默认）：表单里的选择框，macOS 弹出按钮——凸起白底 + 接触影 - `filled`：工具条上的筛选（浅灰实底），常带 prefix - `ghost`：没有底，悬停才有（播放器的倍速） 三种的箭头一样，由 `opens` 决定"
    },
    {
      "name": "size",
      "type": "'xs' | 'sm' | 'md' | 'lg'",
      "required": false,
      "doc": "xs 24（12pt）/ sm 28（默认，13pt）/ md 32 / lg 36（14pt）"
    },
    {
      "name": "textSize",
      "type": "'small'",
      "required": false,
      "doc": "值与前缀的字号，默认按 size 取。`small`（12pt）给和同排小号按钮并排、要同一字号的触发器（登录页右上角的语言切换，原先是 sm 的文字按钮）； 选项行仍是 13pt，对齐的是左缘"
    },
    {
      "name": "invalid",
      "type": "boolean",
      "required": false,
      "doc": "展示错误状态并向读屏报告字段无效。"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "禁用触发器。"
    },
    {
      "name": "block",
      "type": "boolean",
      "required": false,
      "doc": "撑满所在行（配 SelectMenu 的 block）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "宽度等附加类"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "doc": "在 SelectMenu 内自动跟随菜单开合。显式传值可覆盖，也可用于独立触发器。"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "触发器的测试标识；凸起的边和出错的红边是 `${testID}-edge`"
    },
    {
      "name": "valueTestID",
      "type": "string",
      "required": false,
      "doc": "值文字自己的 testID（测试读当前值）"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "字段名；没有可见标签时必须给。单独配 Popover 时读屏念「字段名：当前值」；放进 SelectMenu 时由 Select 接管：读作组合框，名称是字段名、值是当前项"
    },
    {
      "name": "onLayout",
      "type": "(event: { bounds: { size: { width: number } } }) => void",
      "required": false,
      "doc": "触发器完成测量后返回布局结果。"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "根节点（浮层关闭后交还焦点用）"
    }
  ],
  "SeparatedText": [
    {
      "name": "parts",
      "type": "string | readonly SeparatedPart[]",
      "required": true,
      "doc": "各段，按顺序用圆点连起来；空串、null、undefined、false 跳过，不会留下相邻的两个圆点。传字符串就是只有一段（库组件收 PartedText 的属性直接交过来）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "原来那个 Text 的类：字号、颜色、`truncate`、`flex-1 min-w-0` 等原样给；圆点大小按其中的字阶类推出"
    },
    {
      "name": "classList",
      "type": "Record<string, boolean | null | undefined>",
      "required": false,
      "doc": "按条件加的类，同 Text 的 classList：键是类名，值为真时加上"
    },
    {
      "name": "leading",
      "type": "boolean",
      "required": false,
      "doc": "第一段前面也画一个圆点：这行字接在另一个元素（徽记、可点的号码）后面时用，圆点左侧的留白由所在行的 gap 给"
    },
    {
      "name": "textSize",
      "type": "TextSizeName",
      "required": false,
      "doc": "字阶，决定圆点大小；不给时从 class 里的字阶类推出"
    },
    {
      "name": "size",
      "type": "TextSizeName",
      "required": false,
      "doc": "已弃用，用 `textSize`",
      "deprecated": true,
      "use": "textSize"
    },
    {
      "name": "dotColor",
      "type": "ColorToken | 'inherit'",
      "required": false,
      "default": "'text-tertiary'",
      "doc": "圆点颜色，同 SeparatorDot 的 color"
    },
    {
      "name": "tooltip",
      "type": "JSX.Element",
      "required": false,
      "doc": "悬停提示，同 Text 的 tooltip。不给时，各段都是文字又放不下的，悬停显示全文"
    },
    {
      "name": "onTruncate",
      "type": "(truncated: boolean) => void",
      "required": false,
      "doc": "放不下、出了省略号时报 true。文字所在的那层不接指针、提示要挂在外层控件上时用"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名；不给时各段都是文字就用 joinText 连起来（「a，b」），有元素段时由调用方给"
    },
    {
      "name": "role",
      "type": "'header'",
      "required": false,
      "doc": "读屏角色：标题位置（栏头、抽屉标题）给 `header`"
    },
    {
      "name": "accessibilityLevel",
      "type": "number",
      "required": false,
      "doc": "读屏标题层级，配 role=\"header\""
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "圆点是 `<testID>-dot-<i>`（第 i 段前的那个，从 1 起；leading 的是 `-dot-lead`）"
    }
  ],
  "SeparatorDot": [
    {
      "name": "textSize",
      "type": "TextSizeName",
      "required": false,
      "default": "'body'",
      "doc": "所在文字的字阶，决定直径"
    },
    {
      "name": "size",
      "type": "TextSizeName",
      "required": false,
      "doc": "已弃用，用 `textSize`：别处的 size 是控件尺寸，这里收的是字阶名",
      "deprecated": true,
      "use": "textSize",
      "default": "'body'"
    },
    {
      "name": "fontSize",
      "type": "number",
      "required": false,
      "doc": "直接给所在文字的字号（SeparatedText 从类名推出来的就走这里）；给了就不看 textSize"
    },
    {
      "name": "color",
      "type": "ColorToken | 'inherit'",
      "required": false,
      "default": "'text-tertiary'",
      "doc": "颜色：语义 token，或 `'inherit'` 跟随所在文字的颜色（圆点要和文字同样醒目时）"
    },
    {
      "name": "inset",
      "type": "'both' | 'end'",
      "required": false,
      "default": "'both'",
      "doc": "左右留白：`both` 两侧各 4；`end` 只留右侧，左侧由所在行的 gap 给（接在另一个元素后面的第一个圆点）"
    },
    {
      "name": "rowGap",
      "type": "number",
      "required": false,
      "doc": "不在 `<Text>` 里、直接放在 flex 行里时给：这一行 `gap-N` 的 N（没有 gap 给 0）。 圆点自带同字阶的 Text 外壳，并抵掉两侧的 gap，左右留白仍是各 4，不随行的 gap 变",
      "default": "0"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类，挂在最外层"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在圆点上"
    }
  ],
  "Shimmer": [
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "为真时光带循环扫过；变假立刻收起"
    },
    {
      "name": "active",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `loading`",
      "deprecated": true,
      "use": "loading"
    },
    {
      "name": "placement",
      "type": "'fill' | 'edge'",
      "required": false,
      "default": "'fill'",
      "doc": "fill 光带扫过整块内容，用品牌色；edge 只在底边扫一道 2pt 细光，用 AI 色，给等 AI 填写的字段"
    },
    {
      "name": "index",
      "type": "number",
      "required": false,
      "doc": "同一组里的第几块：起步按序错开，几块连起来是一道斜着走的波"
    },
    {
      "name": "radius",
      "type": "'md' | 'lg' | 'xl'",
      "required": false,
      "default": "'md'",
      "doc": "光带裁进多大的圆角，和里面那块内容一样：md 8（输入框、小块）、lg 10、xl 和 Card 一样（桌面 14、手机 18）。给小了，光会从四角漏出去"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "补充布局类（撑满、外边距）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识；扫光时光带是 `<testID>-sweep`"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "正在生成的那块内容"
    }
  ],
  "ShimmerText": [
    {
      "name": "text",
      "type": "string",
      "required": true,
      "doc": "说明正在做什么的那句话，读屏只读一次"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "为真时一道亮光从左到右循环扫过文字；变假立刻回到普通灰字"
    },
    {
      "name": "active",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `loading`",
      "deprecated": true,
      "use": "loading"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "字号、字重、截断和布局，和写在普通 Text 上一样；颜色固定是 muted-foreground"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试标识；扫光的那一层是 `${testID}-sweep`"
    }
  ],
  "Sidebar": [
    {
      "name": "variant",
      "type": "SidebarVariant",
      "required": false,
      "default": "'default'",
      "doc": "侧栏的样子，里面的组、项、账号入口都跟着变。 `default`、`collapsed`、`hidden` 可以来回换，换之前先调 `animateLayout('spatial')`，右边的内容会跟着让位；`rail` 定了就不再换"
    },
    {
      "name": "rail",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `variant=\"rail\"`；两个都给时以 `variant` 为准",
      "deprecated": true,
      "use": "variant=\"rail\""
    },
    {
      "name": "collapsed",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `variant=\"collapsed\"`；两个都给时以 `variant` 为准",
      "deprecated": true,
      "use": "variant=\"collapsed\""
    },
    {
      "name": "collapsedAs",
      "type": "'icons' | 'hidden'",
      "required": false,
      "doc": "已弃用，整栏收起用 `variant=\"hidden\"`；只在给了 `collapsed` 时有用",
      "deprecated": true
    },
    {
      "name": "width",
      "type": "number",
      "required": false,
      "default": "224",
      "doc": "展开时的宽。图标栏和收起时宽度固定，不看它"
    },
    {
      "name": "header",
      "type": "JSX.Element",
      "required": false,
      "doc": "顶部的一段（标题、搜索）。不给时第一项离顶 8"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的 testID；里面定宽的内容层是 `${testID}-card`"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "`SidebarGroup`、`SidebarItem`，最底下放 `SidebarAccount`"
    }
  ],
  "SidebarAccount": [
    {
      "name": "avatar",
      "type": "(inMenu: boolean) => JSX.Element",
      "required": true,
      "doc": "头像，带状态点。`inMenu` 为真时画在菜单底行：用 24 的头像，不再挂 testID（两份会同时在）"
    },
    {
      "name": "name",
      "type": "string",
      "required": true,
      "doc": "名字"
    },
    {
      "name": "status",
      "type": "PartedText",
      "required": true,
      "doc": "名字下面一行：状态与时长，几段时传数组，段间画分隔圆点；连接断了写原因"
    },
    {
      "name": "statusTone",
      "type": "'neutral' | 'warning' | 'muted'",
      "required": false,
      "default": "'neutral'",
      "doc": "那一行的语气，`warning` 是连接中断这类要留意的。`muted` 是 neutral 的旧名"
    },
    {
      "name": "variant",
      "type": "SidebarPartVariant",
      "required": false,
      "doc": "不给就跟着外面的 `Sidebar`。`collapsed` 收成一颗圆头像"
    },
    {
      "name": "collapsed",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `variant=\"collapsed\"`，或者不写、跟着外面的 `Sidebar`",
      "deprecated": true,
      "use": "variant=\"collapsed\""
    },
    {
      "name": "width",
      "type": "number",
      "required": false,
      "doc": "已弃用，不用给：菜单的宽按这一行量",
      "deprecated": true
    },
    {
      "name": "rail",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，不用给：跟着外面的 `Sidebar`",
      "deprecated": true
    },
    {
      "name": "open",
      "type": "boolean",
      "required": true,
      "doc": "账号菜单开着没有"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true,
      "doc": "按下这一行：打开菜单"
    },
    {
      "name": "onClose",
      "type": "() => void",
      "required": true,
      "doc": "收起菜单：选了一项、点外面、按 Esc、点底行"
    },
    {
      "name": "items",
      "type": "readonly GrowMenuEntry[]",
      "required": true,
      "doc": "菜单的内容，写法同 `GrowMenu` 的 `items`"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "读屏名，要带上看得见的名字（「林嘉怡，账号操作」）；这一行和菜单底行共用"
    },
    {
      "name": "tooltip",
      "type": "string",
      "required": false,
      "doc": "收成圆头像时的悬停提示；展开着不显示，名字就在旁边"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "触发行的 testID"
    },
    {
      "name": "menuTestID",
      "type": "string",
      "required": false,
      "doc": "菜单面板的 testID"
    },
    {
      "name": "closeTestID",
      "type": "string",
      "required": false,
      "doc": "菜单底行的 testID"
    },
    {
      "name": "statusTestID",
      "type": "string",
      "required": false,
      "doc": "状态那一行字的 testID"
    }
  ],
  "SidebarGroup": [
    {
      "name": "title",
      "type": "string",
      "required": false,
      "doc": "组标题。收成图标时不显示"
    },
    {
      "name": "icon",
      "type": "IconName",
      "required": false,
      "doc": "给了图标，组标题画成和导航项一样的一行，子页（`SidebarItem` 的 `nested`）挂在它下面的点线导轨上；不给是 12 号的分组小标题"
    },
    {
      "name": "variant",
      "type": "SidebarPartVariant",
      "required": false,
      "doc": "不给就跟着外面的 `Sidebar`。`collapsed` 不显示组标题，组内项照常显示"
    },
    {
      "name": "collapsed",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `variant=\"collapsed\"`，或者不写、跟着外面的 `Sidebar`",
      "deprecated": true,
      "use": "variant=\"collapsed\""
    },
    {
      "name": "end",
      "type": "boolean",
      "required": false,
      "doc": "这一组靠侧栏底部（通知、设置、账号），上面空出来的高度留给它之前的组"
    },
    {
      "name": "slide",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，传不传都一样：换页时选中底都直接换到新的一项，不滑也不淡入淡出 已弃用，不用传",
      "deprecated": true
    },
    {
      "name": "collapsible",
      "type": "boolean",
      "required": false,
      "doc": "组标题可以点开、收起。标题自己单独占一个 Tab 停靠点"
    },
    {
      "name": "open",
      "type": "boolean",
      "required": false,
      "doc": "受控的开合，和 `onOpenChange` 一起用；不给就自己记"
    },
    {
      "name": "defaultOpen",
      "type": "boolean",
      "required": false,
      "default": "true",
      "doc": "不受控时一开始是不是展开"
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "required": false,
      "doc": "点组标题时报新的开合"
    },
    {
      "name": "expandLabel",
      "type": "string",
      "required": false,
      "doc": "收着时组标题按钮的读屏名和提示（「展开个人设置」）；不给用 `title`"
    },
    {
      "name": "collapseLabel",
      "type": "string",
      "required": false,
      "doc": "开着时组标题按钮的读屏名和提示（「收起个人设置」）；不给用 `title`"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的 testID；可开合的组标题是 `${testID}-toggle`"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "`SidebarItem`、`SidebarSeparator` 和状态入口"
    }
  ],
  "SidebarItem": [
    {
      "name": "icon",
      "type": "IconName",
      "required": false,
      "doc": "图标。图标栏里的当前页优先用实心版。不给就是纯文字行：字与不带图标的组标题左缘对齐，用在没有图标的二级导航里"
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "名字。收成图标后放进悬停提示"
    },
    {
      "name": "shortLabel",
      "type": "string",
      "required": false,
      "doc": "纯文字行在侧栏收成一列图标时显示的一两个字；不给取 `label` 的第一个字。完整名字在悬停提示里"
    },
    {
      "name": "selected",
      "type": "boolean",
      "required": false,
      "doc": "正在看的这一页：铺中性底，读屏念「当前页」。只当弹层触发器的项不传"
    },
    {
      "name": "active",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `selected`；两个都给时以 `selected` 为准",
      "deprecated": true,
      "use": "selected"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "doc": "当弹层触发器时，弹层开着没有：开着时按下的底一直亮着，读屏念展开。它不是当前页，不要同时给 `selected`"
    },
    {
      "name": "variant",
      "type": "SidebarPartVariant",
      "required": false,
      "doc": "不给就跟着外面的 `Sidebar`。`collapsed` 只剩图标"
    },
    {
      "name": "collapsed",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `variant=\"collapsed\"`，或者不写、跟着外面的 `Sidebar`",
      "deprecated": true,
      "use": "variant=\"collapsed\""
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名，行尾还有别的字时把它一起写上（「昵称，个人资料」）；不给用 `label`"
    },
    {
      "name": "trailing",
      "type": "JSX.Element",
      "required": false,
      "doc": "行尾的计数、小字或外链标记；收成图标时叠在图标右上角，计数变成圆点。标记读屏读不到，含义要一起写进 `accessibilityLabel`"
    },
    {
      "name": "size",
      "type": "'sm' | 'md' | 'lg' | 'default'",
      "required": false,
      "default": "'md'",
      "doc": "行高：sm 28、md 32、lg 48，手机 44、48、56。图标栏里固定 36。`default` 是 md 的旧名"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "按下打开这一页。放进 `Popover` 当触发器时，在这里改它的 `open`，鼠标和回车都从这里走"
    },
    {
      "name": "arrowActivates",
      "type": "boolean",
      "required": false,
      "doc": "↑↓ 走到这一项就打开它，像访达的侧栏；不给时只移动焦点，回车才打开。 打开要拉数据的页面别开：按住方向键扫过会连发请求"
    },
    {
      "name": "onEnterContent",
      "type": "() => void",
      "required": false,
      "doc": "焦点在这一项时按 → 进入它对应的正文；不给就不接管 →"
    },
    {
      "name": "tabOut",
      "type": "{ next?: () => void; previous?: () => void }",
      "required": false,
      "doc": "指定 Tab、Shift+Tab 从这一组出去后落到哪；不给时按画面顺序走到下一个、上一个控件"
    },
    {
      "name": "navGroup",
      "type": "string",
      "required": false,
      "doc": "↑↓ 在哪些项之间走：名字相同的算一组，也只占一个 Tab 停靠点。默认同一个 `Sidebar` 里的都算一组"
    },
    {
      "name": "nested",
      "type": "boolean",
      "required": false,
      "doc": "挂在带图标的可折叠组下面的子页：不画图标，左边导轨上一个圆点，当前页实心"
    },
    {
      "name": "buttonRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "拿到这一项的按钮，用代码把焦点送过来时用"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "按钮的 testID；选中底是 `${testID}-selection`，名字那层是 `${testID}-label`"
    }
  ],
  "SidebarStatusEntry": [
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "看得见的名字（「电话」）。只剩图标时不显示"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名，带上当前状态（「电话，香港热线，在线」，用 `joinText` 连）；只剩图标时也是悬停提示。不给用 `label`"
    },
    {
      "name": "title",
      "type": "string",
      "required": false,
      "doc": "已弃用，名字用 `label`，读屏名用 `accessibilityLabel`；给了 `title` 时它是看得见的名字，`label` 当读屏名",
      "deprecated": true
    },
    {
      "name": "icon",
      "type": "IconName",
      "required": true,
      "doc": "行首的图标"
    },
    {
      "name": "variant",
      "type": "'default' | 'collapsed' | 'ringing' | 'solid'",
      "required": false,
      "default": "'default'",
      "doc": "不给就跟着外面的 `Sidebar`。后三种都只剩图标： `collapsed` 是收起的样子；`ringing` 有来电，铺成功色的淡底；`solid` 要人马上处理，铺主色实底"
    },
    {
      "name": "collapsed",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `variant=\"collapsed\"`，或者不写、跟着外面的 `Sidebar`",
      "deprecated": true,
      "use": "variant=\"collapsed\""
    },
    {
      "name": "tone",
      "type": "'neutral' | 'success' | 'default' | 'connected' | 'ringing' | 'inverse'",
      "required": false,
      "default": "'neutral'",
      "doc": "图标的颜色，`success` 是通话已接通。旧值 `default` 同 neutral、`connected` 同 success，`inverse`、`ringing` 同 `variant` 的 solid、ringing"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "doc": "它打开的浮层开着没有（菜单以外的，例如收起时的通话条）；菜单的开合由 `menu.open` 报"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "按不动：整行变淡，读屏报不可用；原因写在 `trailing` 里"
    },
    {
      "name": "trailing",
      "type": "(inMenu: boolean) => JSX.Element",
      "required": false,
      "doc": "行尾的状态文字或计时，只在展开时显示，不能点。`inMenu` 为真时画在菜单底行，不要再挂 testID"
    },
    {
      "name": "action",
      "type": "JSX.Element",
      "required": false,
      "doc": "行尾常驻的一个操作（`IconButton` 的 xs），自己单独接指针和焦点；只在展开时显示，菜单开着时被盖住"
    },
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false,
      "doc": "已弃用，收起时放图标加状态点，计时写进 `accessibilityLabel`。还在用时，放不进格子就退回图标",
      "deprecated": true
    },
    {
      "name": "overlay",
      "type": "JSX.Element | ((inMenu: boolean) => JSX.Element)",
      "required": false,
      "doc": "图标右下角的状态点，用 `PresenceDot` 的 `variant=\"overlay\" size=\"sm\"`。`inMenu` 为真时画在菜单底行，不要再挂 testID"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "按下入口。放进 `Popover` 当触发器时，在这里改它的 `open`，鼠标和回车都从这里走"
    },
    {
      "name": "menu",
      "type": "SidebarStatusEntryMenu",
      "required": false,
      "doc": "按下从这一行原地长出的菜单"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "拿到入口的按钮：给别的浮层当锚点，或用代码把焦点送过来"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "入口按钮的 testID；那一块底是 `${testID}-surface`"
    }
  ],
  "Skeleton": [
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "尺寸、圆角这些布局类：`h-3 w-1/2`、`rounded-full`"
    },
    {
      "name": "style",
      "type": "StyleProp<ViewStyle>",
      "required": false,
      "doc": "直接给尺寸、位置（按数据算出来的宽度），省掉外面再套一层定宽 View"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "pulse",
      "type": "boolean",
      "required": false,
      "doc": "自己脉动（默认）；一组灰条由外层容器统一脉动时传 false，一屏只跑一个动画"
    },
    {
      "name": "delayed",
      "type": "boolean",
      "required": false,
      "doc": "挂上后先透明 SKELETON_DELAY，加载很快结束时不闪"
    }
  ],
  "SkeletonRows": [
    {
      "name": "variant",
      "type": "SkeletonRowsVariant",
      "required": false,
      "doc": "行的样子： - block（默认）：等高的整块（卡片、记录项、候选项还没到），高度给 height - media：前导图（头像、图标；头像是圆，用 circle，图标用 square）+ 一长一短两行字（通知、会话、通话分组）；leadingShape=\"none\" 只有两行字 - lines：一行标题 + 一行短的说明 + 一行正文（知识库条目）"
    },
    {
      "name": "shape",
      "type": "SkeletonRowsVariant",
      "required": false,
      "doc": "已弃用，用 `variant`",
      "deprecated": true,
      "use": "variant",
      "default": "'block'"
    },
    {
      "name": "count",
      "type": "number",
      "required": false,
      "doc": "几行，默认 3；0 不画",
      "default": "3"
    },
    {
      "name": "height",
      "type": "number",
      "required": false,
      "doc": "block：每块的高度（pt），默认 56。 media：给了就是固定行高、内容竖直居中、行间不留空（贴着排的列表行，和真实行同高）；不给按内容高，行间 16",
      "default": "56"
    },
    {
      "name": "radius",
      "type": "'md' | 'lg' | 'xl'",
      "required": false,
      "doc": "block 的圆角：md 8（列表行）、lg 10（小块）、xl 和 Card 一样（桌面 14、手机 18）。默认按高度：56 起 xl，48 起 lg，更矮 md；和真实内容不同时按它给"
    },
    {
      "name": "gap",
      "type": "number",
      "required": false,
      "doc": "行间距（pt），默认 block 6、media 与 lines 16；真实列表的间距不同时按它给，数据到了不跳"
    },
    {
      "name": "leadingShape",
      "type": "'circle' | 'square' | 'none'",
      "required": false,
      "doc": "media 的前导图：圆形头像、方形图标或没有，默认 circle"
    },
    {
      "name": "leading",
      "type": "'circle' | 'square' | 'none'",
      "required": false,
      "doc": "已弃用，用 `leadingShape`：别处的 leading 是插槽",
      "deprecated": true,
      "use": "leadingShape"
    },
    {
      "name": "leadingSize",
      "type": "number",
      "required": false,
      "doc": "media 前导图的边长（pt），默认 32"
    },
    {
      "name": "delayed",
      "type": "boolean",
      "required": false,
      "doc": "挂上后先透明 SKELETON_DELAY，接口很快返回时不闪"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名，默认「加载中…」；说得出在加载什么时给全（「加载会话」）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "补充布局类（外边距、限宽）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识；每行是 `<testID>-row-<序号>`"
    }
  ],
  "SkinnedCalendar": [
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "日历根节点的测试标识；标题里的月份、年份是 `${testID}-month`、`${testID}-year`，点开后的每一格再加 `-11`、`-2026`。日期格按读屏名找：`label:2026-11-20`"
    },
    {
      "name": "range",
      "type": "boolean",
      "required": false,
      "doc": "选一段日期；不给时选一天"
    },
    {
      "name": "value",
      "type": "CalendarValue",
      "required": true,
      "doc": "选中的日期 `YYYY-MM-DD`，`range` 时是 `[开始, 结束]`；没选是 null"
    },
    {
      "name": "defaultMonth",
      "type": "string",
      "required": false,
      "doc": "`value` 是空时先显示哪个月，给这个月里的任意一天 `YYYY-MM-DD`；不给是今天那个月。只在打开时读一次"
    },
    {
      "name": "numberOfMonths",
      "type": "number",
      "required": false,
      "doc": "并排几个月，默认 1；并排时标题对着各自的月份",
      "default": "1"
    },
    {
      "name": "maxDate",
      "type": "string",
      "required": false,
      "doc": "最晚可选的日期 `YYYY-MM-DD`，之后的日子置灰、不可点"
    },
    {
      "name": "paint",
      "type": "(date: string) => DayPaint",
      "required": false,
      "doc": "区间自己画（DateRangeEditor）：给了就不用 Calendar 的选中样式"
    },
    {
      "name": "onHoverDate",
      "type": "(date: string | null) => void",
      "required": false,
      "doc": "指针停到某一天时调，离开或停在不可选的日子上给 null"
    },
    {
      "name": "onChange",
      "type": "(value: CalendarValue) => void",
      "required": true,
      "doc": "选好时调，给出新的 value；`range` 时两端都选好才调"
    }
  ],
  "SkinPicker": [
    {
      "name": "options",
      "type": "readonly SkinOption<T>[]",
      "required": true,
      "doc": "可选的皮肤，按显示顺序，一行三张"
    },
    {
      "name": "value",
      "type": "T",
      "required": true,
      "doc": "选中的皮肤，由调用方保管"
    },
    {
      "name": "onChange",
      "type": "(value: T) => void",
      "required": true,
      "doc": "选中另一张卡时调用；换皮肤、存下来都由调用方做"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "整组的读屏名（「主题色」）"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "整组不能选：降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（宽、外边距）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在组上；每张卡是 `${testID}-${value}`，卡里的色点再加 `-swatch`"
    }
  ],
  "Slider": [
    {
      "name": "value",
      "type": "number",
      "required": true,
      "doc": "当前值，由调用方保管；超出范围的按边界显示"
    },
    {
      "name": "min",
      "type": "number",
      "required": false,
      "default": "0",
      "doc": "最小值"
    },
    {
      "name": "max",
      "type": "number",
      "required": true,
      "doc": "最大值；这一头总能拖到，不够一个步长也停得下"
    },
    {
      "name": "step",
      "type": "number",
      "required": false,
      "default": "1",
      "doc": "每一格多大，从 min 开始数；给 0 不吸附"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名，写它调的是什么（「提示音音量」）。旁边另外写上看得见的标签和当前值"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "旧名，改用 `accessibilityLabel`；两个都给时以 accessibilityLabel 为准。",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不能拖：整体降到 40%，不进 Tab 顺序，悬停、按住没有反应"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在滑条上；拖动用读屏名找把手"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "default": "w-full",
      "doc": "布局类（宽、flex），默认撑满"
    },
    {
      "name": "onChange",
      "type": "(value: number) => void",
      "required": false,
      "doc": "拖动中每到一个新值、每按一次方向键都调用"
    },
    {
      "name": "onChangeEnd",
      "type": "(value: number) => void",
      "required": false,
      "doc": "拖完松手、按完一次键时调用一次（seek 这类只在结束时做的）"
    },
    {
      "name": "marks",
      "type": "readonly SliderMark[]",
      "required": false,
      "doc": "轨道上的标记（录音里命中的几处）。按一下标记，值就跳到它的位置：先走 onChange，再走 onMarkPress，没给 onMarkPress 就走 onChangeEnd。从标记上开始拖和平常一样，再密也不挡拖动；按住标记往上或往下移出滑条再松手是取消，不跳。按住还没拖起来时，和取消时，都不调用 onChange。完全重叠的，按下去跳到最严重的那个；一样严重的，跳到 marks 里排在最后的那个，每次都一样。滑条聚焦时按 ⌥← / ⌥→ 跳到上一个、下一个标记，和按标记一样。 要不要这一层在创建时读一次，标记晚一点才有的先给空数组"
    },
    {
      "name": "onMarkPress",
      "type": "(mark: SliderMark) => void",
      "required": false,
      "doc": "按了一个标记、用 ⌥← / ⌥→ 跳到一个标记时调用，要跳到哪里在这里做。给了它，这两种都不再调用 onChangeEnd，免得跳两次；拖动和其他按键照旧走 onChangeEnd"
    }
  ],
  "SortMenu": [
    {
      "name": "columns",
      "type": "readonly SortMenuColumn[]",
      "required": true,
      "doc": "能排序的列（QueryColumn 里 sortable 的那些），按表头顺序"
    },
    {
      "name": "sort",
      "type": "QuerySort | null",
      "required": true,
      "doc": "当前排序；null 是接口的默认顺序。与表头点击排序是同一份状态"
    },
    {
      "name": "variant",
      "type": "'default' | 'icon'",
      "required": false,
      "default": "'default'",
      "doc": "default「排序：字段」写出当前字段，放在工具行里；icon 只有图标，放在侧栏这类窄处，悬停提示和读屏读出当前字段。 图标和表头的一样：没排是上下双箭头，排了是当前方向的单箭头"
    },
    {
      "name": "compact",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，改用 `variant=\"icon\"`；两个都给时以 variant 为准。",
      "deprecated": true,
      "use": "variant=\"icon\""
    },
    {
      "name": "onChange",
      "type": "(sort: QuerySort | null) => void",
      "required": true,
      "doc": "换字段、换方向时调；选「默认」给 null。新选一列默认降序"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "默认 `table-sort`；触发器是 `${testID}-trigger`，方向钮是 `${testID}-direction`",
      "default": "'table-sort'"
    }
  ],
  "Sparkline": [
    {
      "name": "values",
      "type": "readonly (number | null)[]",
      "required": true,
      "doc": "按时间排的一列值；null 是没有数据，线在这里断开"
    },
    {
      "name": "tone",
      "type": "ChartTone",
      "required": false,
      "default": "'brand'",
      "doc": "语义色：跌了要提醒时给 `warning`、`destructive`，只是陪衬时给 `neutral`"
    },
    {
      "name": "series",
      "type": "ChartSeries",
      "required": false,
      "doc": "几个指标并排时用第几个系列色；给了就不看 tone"
    },
    {
      "name": "color",
      "type": "string",
      "required": false,
      "doc": "线和圆点的任意颜色，优先于 tone、series"
    },
    {
      "name": "area",
      "type": "boolean",
      "required": false,
      "default": "true",
      "doc": "线下的淡底"
    },
    {
      "name": "min",
      "type": "number",
      "required": false,
      "doc": "纵向范围的下限，默认取数据的最小值（迷你线看走势，不从 0 起）"
    },
    {
      "name": "max",
      "type": "number",
      "required": false,
      "doc": "纵向范围的上限，默认取数据的最大值"
    },
    {
      "name": "labels",
      "type": "readonly string[]",
      "required": false,
      "doc": "每个点是什么时候（「10:00」），与 values 一一对应。给了读屏就能读到每一点的时间和数值； 桌面支持指向和方向键，手机支持点按和横拖，读数固定在线下方"
    },
    {
      "name": "formatValue",
      "type": "(value: number) => string",
      "required": false,
      "doc": "读数里的数值写法，带上单位；默认按本地数字格式"
    },
    {
      "name": "readout",
      "type": "'above' | 'below'",
      "required": false,
      "default": "'above'",
      "doc": "桌面读数浮在线的哪一边；线贴着卡片上沿时（平面指标卡的右上角）用 below，不伸出卡片"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "读屏名：说走势本身（「近 7 天会话量，从 12 升到 30」）。没给 labels 时图没有别的读屏内容"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "尺寸类，默认宽 80、高 32，随密度调整高度。手机设置 labels 后至少高 44"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识"
    }
  ],
  "StatCard": [
    {
      "name": "variant",
      "type": "'tile' | 'tray'",
      "required": false,
      "default": "'tile'",
      "doc": "`tile`：标题、大数和环比，副指标在分隔线下竖排。 `tray`：上下两截，中间一条通栏分隔线。上面是标题、大数、环比胶囊和迷你图，下面是副指标；一排放进 StatCardGroup，横线和副指标各在一条线上。只在桌面，手机按 `tile`"
    },
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "指标名，单行，放不下截断，悬停看全文"
    },
    {
      "name": "value",
      "type": "string",
      "required": false,
      "doc": "已格式化的值；加载中不给，画同样高的骨架。放不下时从 30 号（手机 28）降到 20 号，还放不下才出省略号、悬停看全数，卡不变高。 常常这么长的给缩写（「1,234.6 万」「12.3M」），全数交给 `fullValue`"
    },
    {
      "name": "fullValue",
      "type": "string",
      "required": false,
      "doc": "`value` 写成缩写时的全数（「12,345,678」）：悬停看它，读屏念它"
    },
    {
      "name": "help",
      "type": "string",
      "required": false,
      "doc": "口径说明，标题后面放问号"
    },
    {
      "name": "delta",
      "type": "StatDelta",
      "required": false,
      "doc": "和上一段时间比的变化"
    },
    {
      "name": "extra",
      "type": "StatExtra[]",
      "required": false,
      "doc": "副指标，在分隔线下"
    },
    {
      "name": "muted",
      "type": "boolean",
      "required": false,
      "doc": "值是空占位（`EMPTY_VALUE`）：淡一档、常规字重，读屏念「暂无数据」。0 是真数，不要给"
    },
    {
      "name": "attention",
      "type": "string",
      "required": false,
      "doc": "这个数需要注意时给一句原因（「超过上限 10 个」）：标题前出警示图标，卡片描边换成提醒色。指针停在图标上看原因，手机点图标看； 键盘走到可点的卡上时原因自己弹出，读屏跟在标题后面念。不可点的卡，图标自己能停 Tab，原因由它念。 拼成一块的格子没有自己的描边，只出图标；好坏变化用 delta，不用它"
    },
    {
      "name": "note",
      "type": "string",
      "required": false,
      "doc": "卡底一行说明：为什么没有值、为什么点不了"
    },
    {
      "name": "icon",
      "type": "IconName",
      "required": false,
      "doc": "标题前的小图标块，给一排卡各一个记号；要给就整排都给"
    },
    {
      "name": "viz",
      "type": "JSX.Element",
      "required": false,
      "doc": "迷你图（如 Sparkline）：`tile` 放右上，有它时手机不画趋势块；`tray` 放在数字右边、底边对齐，放不下就不画"
    },
    {
      "name": "selected",
      "type": "boolean",
      "required": false,
      "doc": "当前项：铺淡底，标题行末尾打勾。能选的几张卡都要给（真或假），不给的不留勾的位置"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "给了整张卡就是按钮：切换趋势图的指标、按这个状态筛选"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "default": "false",
      "doc": "现在点不了：整张 40%，没有悬停和按下。原因写在 note 里"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（宽度、外边距、flex）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识；大数是 `${testID}-value`，环比是 `${testID}-delta`、`${testID}-trend`，勾是 `${testID}-check`，问号是 `${testID}-help`，提醒图标是 `${testID}-attention`"
    }
  ],
  "StatCardGroup": [
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true,
      "doc": "一排 StatCard，用同一种 variant"
    },
    {
      "name": "variant",
      "type": "'separate' | 'joined'",
      "required": false,
      "default": "'separate'",
      "doc": "`separate`：几张卡分开排，间距 --space-panel。 `joined`：合成一个平面板，格与格之间一根发丝竖线，副指标在一根贯穿的横线下，放页面主区的第一行；卡用 `variant=\"tray\"`。只在桌面，手机照常分开排"
    },
    {
      "name": "joined",
      "type": "boolean",
      "required": false,
      "doc": "旧写法，等于 `variant=\"joined\"`；两个都给时以 variant 为准 已弃用，用 `variant=\"joined\"`",
      "deprecated": true,
      "use": "variant=\"joined\""
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（宽度、外边距）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识；拼成一块时里面那层是 `${testID}-cells`"
    }
  ],
  "StatStrip": [
    {
      "name": "items",
      "type": "readonly StatFigure[]",
      "required": true,
      "doc": "一行里的几个数，同一口径；标签不要重复"
    },
    {
      "name": "variant",
      "type": "'tile' | 'inline'",
      "required": false,
      "default": "'tile'",
      "doc": "`tile`：一张卡里小标签在上、20 号数字在下，自成一段。 `inline`：不套卡、一行「标签 值」，跟在页面标题下面当一句补充"
    },
    {
      "name": "size",
      "type": "'xs' | 'sm' | 'body' | 'small'",
      "required": false,
      "default": "'sm'",
      "doc": "只对 `inline` 生效。`sm`：13 号，行高按小号控件留足，跟在页面标题下当一行补充。 `xs`：12 号、行高随字，放进卡片标题行这类已有行高的位置（看板「今日」卡的「首次上线 08:12」）。 `body`、`small` 是旧写法，等于 `sm`、`xs`"
    },
    {
      "name": "fill",
      "type": "boolean",
      "required": false,
      "doc": "只对 `tile` 生效：各格平分整行（一行横跨整页、格子少时不全挤在左边，看板「手上的事」）"
    },
    {
      "name": "trailing",
      "type": "JSX.Element",
      "required": false,
      "doc": "行尾（右对齐）：一个要处理的数或一个动作"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "整条的读屏名（「今天」）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（宽度、外边距、flex）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识"
    }
  ],
  "StatusIcon": [
    {
      "name": "tone",
      "type": "StatusTone",
      "required": true,
      "doc": "语气，定图形和颜色：neutral 一般说明，info 提醒，success 已完成，warning 要留意，destructive 出错"
    },
    {
      "name": "size",
      "type": "number",
      "required": false,
      "default": "14",
      "doc": "按旁边文字的字号取：12 号字用 14（默认），13 号字用 16，16 号标题用 20"
    },
    {
      "name": "beside",
      "type": "'neutral' | 'toned'",
      "required": false,
      "default": "'neutral'",
      "doc": "旁边文字的颜色：neutral 是中性色，图标用醒目的颜色；toned 是字也染了同一种语气色，图标和字同色"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "图标单独表达状态时的读屏名；旁边有文字说清楚了就不给"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试标识"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    }
  ],
  "StatusText": [
    {
      "name": "tone",
      "type": "StatusTone",
      "required": true,
      "doc": "图标的形状和整行的颜色；neutral 是次级灰"
    },
    {
      "name": "children",
      "type": "string",
      "required": true,
      "doc": "一句状态：「发送失败」「结束后不可恢复」。放不下时折行，图标留在首行"
    },
    {
      "name": "icon",
      "type": "IconName",
      "required": false,
      "doc": "换掉按语气定的图标：neutral 的「已发送」配勾这类。出错和警告不换"
    },
    {
      "name": "size",
      "type": "'xs' | 'sm'",
      "required": false,
      "default": "'sm'",
      "doc": "xs 用 caption 字，sm 用 small 字"
    },
    {
      "name": "announce",
      "type": "'polite' | 'assertive' | 'off'",
      "required": false,
      "default": "'off'",
      "doc": "出现与变化时读屏怎么宣读；默认不宣读，操作之后才出现的结果给 polite"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "挂在文字上；图标是 `${testID}-icon`"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    }
  ],
  "Swap": [
    {
      "name": "value",
      "type": "unknown",
      "required": true,
      "doc": "内容身份：变了就播一次入场"
    },
    {
      "name": "motion",
      "type": "SwapMotion | (() => SwapMotion)",
      "required": false,
      "default": "'up'",
      "doc": "从哪边进来；给函数时在 `value` 变的那一刻读"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "随 `value` 换的内容"
    }
  ],
  "SwatchPicker": [
    {
      "name": "options",
      "type": "readonly SwatchOption<T>[]",
      "required": true,
      "doc": "可选的颜色，按显示顺序"
    },
    {
      "name": "value",
      "type": "T",
      "required": true,
      "doc": "选中的颜色，由调用方保管"
    },
    {
      "name": "onChange",
      "type": "(value: T) => void",
      "required": true,
      "doc": "选中另一颗时调用"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "整组的读屏名（「主题色」）"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "整组不能选：降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（外边距、自身对齐）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在组上；每颗是 `${testID}-${value}`"
    }
  ],
  "SwipeRow": [
    {
      "name": "rowKey",
      "type": "string",
      "required": true,
      "doc": "行的标识；同一时刻只有一行展开，列表复用格子时换了 key 的行直接归位"
    },
    {
      "name": "actions",
      "type": "SwipeRowAction[]",
      "required": true,
      "doc": "露出来的动作，从左到右，不超过三个"
    },
    {
      "name": "shift",
      "type": "number",
      "required": true,
      "doc": "展开时行身左移的距离（行首到文字起点再留出边距）：按钮从右缘盖上来，行身只让出这一截，其余内容仍可见"
    },
    {
      "name": "defaultOpen",
      "type": "boolean",
      "required": false,
      "doc": "挂上时就是展开的（第一次用时引导）；只在创建时读一次"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距），不改颜色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "行身的 testID；按钮是 `${testID}-${action.key}`"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true,
      "doc": "行的内容，自己带角色、读屏名和点按；底色跟着外面走，不用铺"
    }
  ],
  "Switch": [
    {
      "name": "checked",
      "type": "boolean",
      "required": true,
      "doc": "开着没有，由调用方保管"
    },
    {
      "name": "onChange",
      "type": "(checked: boolean) => void",
      "required": true,
      "doc": "拨动时调用，拿到应有的新值；立即生效，要按「保存」才算数的用 `CheckRow`"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "读屏名，写它管的那件事（「免打扰」），和旁边看得见的标签一致"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不能拨：整体降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边"
    },
    {
      "name": "surface",
      "type": "'default' | 'inverse'",
      "required": false,
      "default": "'default'",
      "doc": "放在哪种底上。default 页面、卡片、浮层；inverse 主色实底：轨道换成底上的前景色，滑块取主色，焦点环也换前景色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在开关上"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（外边距、自身对齐）"
    }
  ],
  "TabPanel": [
    {
      "name": "selected",
      "type": "boolean",
      "required": false,
      "doc": "是不是当前页。切走时只藏起内容，输入、分页这些状态都留着"
    },
    {
      "name": "active",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `selected`",
      "deprecated": true,
      "use": "selected",
      "default": "false"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "读屏名，写对应页签的名字"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "这一页根节点的标识"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "只放布局：撑满（`flex-1 min-h-0`）、内边距"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true,
      "doc": "这一页的内容，只挂载一次"
    }
  ],
  "Tabs": [
    {
      "name": "variant",
      "type": "'underline' | 'pill' | 'rail' | 'document'",
      "required": false,
      "default": "'underline'",
      "doc": "页签外观。underline 是通栏下划线，切一块区域的大分区；pill 是胶囊文字页签（选中淡底加正文色、没有分隔线、项高 24）， 切内容区首行的二级视图；rail 显示图标，支持收起当前面板；document 是能分别关闭的文档。pill 忽略 size，手机上仍是下划线"
    },
    {
      "name": "items",
      "type": "readonly TabItem<T>[] | readonly IconTabItem<T>[] | readonly DocumentTabItem<T>[]",
      "required": true,
      "doc": "各项，按显示顺序。下划线、胶囊项可带计数、可禁用；rail 项要给 icon 和 shortLabel"
    },
    {
      "name": "value",
      "type": "T | null",
      "required": true,
      "doc": "当前项（受控）；rail 可以传 null，表示面板都收起"
    },
    {
      "name": "onChange",
      "type": "((value: T) => void) | ((value: T | null) => void)",
      "required": true,
      "doc": "选中另一项时传它的值；可收起的 rail 再按当前项时传 null"
    },
    {
      "name": "size",
      "type": "'sm' | 'md' | 'default'",
      "required": false,
      "default": "variant=\"rail\" 时 'md'；其他 variant 'sm'",
      "doc": "桌面 sm 栏高 40、项高 28，md 栏高 44、项高 32。页签文字都是 body，「更多」随尺寸取 small / body。pill 不看它。 rail 的两档：md 每格 52 × 46、图标加短名；sm 28 见方只有图标，全称在悬停提示与读屏名里"
    },
    {
      "name": "bar",
      "type": "'control' | 'pane'",
      "required": false,
      "default": "'control'",
      "doc": "underline 的栏高：control 随 size；pane 与 PaneHeader 同高 48，作一栏的栏头，和相邻栏的栏头底边连成一线（项高仍随 size）。pill 不看它"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "整组的读屏名（「客户资料分区」）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "页签组的标识；整条栏是 `${testID}-bar`，每项 `${testID}-${value}`，「更多」是 `${testID}-more`"
    },
    {
      "name": "trailing",
      "type": "JSX.Element",
      "required": false,
      "doc": "栏尾的操作（这一块的刷新这类），排在「更多」之后、不参与溢出计算"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "只放布局：左右内边距、外边距。underline 的底线总是撑满根节点"
    },
    {
      "name": "collapsible",
      "type": "boolean",
      "required": false,
      "default": "false",
      "doc": "再点当前项收起面板（Xcode 检查器、VS Code 活动栏同样）"
    },
    {
      "name": "orientation",
      "type": "'vertical' | 'horizontal'",
      "required": false,
      "default": "'vertical'",
      "doc": "排成一列（vertical，用 ↑↓ 走）还是一行（horizontal，用 ←→ 走）"
    },
    {
      "name": "compact",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 `size=\"sm\"`",
      "deprecated": true,
      "use": "size=\"sm\""
    },
    {
      "name": "itemTestID",
      "type": "(value: T) => string",
      "required": false,
      "doc": "每项的 testID，给了就不用默认规则（兼容应用里已有的 testID）"
    },
    {
      "name": "overflowLabel",
      "type": "string",
      "required": false,
      "doc": "「更多」按钮的名字。横排 sm 给了它就占满可用宽度，放不下的收进菜单，当前项总留在外面。建组时读一次"
    },
    {
      "name": "onItemContextMenu",
      "type": "(value: T, event: ContextMenuEvent) => void",
      "required": false,
      "doc": "右键某一格时调用，不切换当前项"
    },
    {
      "name": "focusRef",
      "type": "(focus: () => void) => void",
      "required": false,
      "doc": "拿到一个「把焦点交给当前项（收起时第一项）」的函数（焦点区域的入口、F6 落点）"
    },
    {
      "name": "onClose",
      "type": "(value: T) => void",
      "required": false,
      "doc": "点了关闭。只报告是哪一颗，由调用方决定关不关、接着看哪一颗"
    },
    {
      "name": "onReorder",
      "type": "(values: T[]) => void",
      "required": false,
      "doc": "给了就能左右拖动。松手时报告含首页和溢出项的完整顺序，不改变选中项"
    }
  ],
  "Tag": [
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "标签上的字：短词、计数。空字符串时整个不画"
    },
    {
      "name": "tone",
      "type": "TagTone",
      "required": false,
      "default": "'neutral'",
      "doc": "状态色。`quiet` 是「默认值」（常规客诉这类），弱化的正文，不占底色"
    },
    {
      "name": "variant",
      "type": "TagVariant",
      "required": false,
      "default": "'text'",
      "doc": "外观，各自的用处见 `TagVariant`"
    },
    {
      "name": "size",
      "type": "'sm' | 'md'",
      "required": false,
      "default": "'sm'",
      "doc": "sm 20 高，用在行内；md 22 高，用在表格与详情里的状态。手机上 20 / 24，能点、能删的一律 32"
    },
    {
      "name": "icon",
      "type": "IconName",
      "required": false,
      "doc": "文字前的小图标（12），中性色：图标本身就是信息时才用，不和状态色叠"
    },
    {
      "name": "truncate",
      "type": "boolean",
      "required": false,
      "default": "false",
      "doc": "放不下时省略，悬停看全文；不给就保持原宽"
    },
    {
      "name": "tooltip",
      "type": "string",
      "required": false,
      "doc": "悬停提示；省略了的标签默认提示全文"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "点了做什么（质检标签定位到条目）。给了才是按钮，才有悬停和按下"
    },
    {
      "name": "selected",
      "type": "boolean",
      "required": false,
      "doc": "可选的标签（备注标签）是不是选中：选中换深一档的底、正文色字，行尾 16 宽的槽里放勾，字重不变。 和 `onRemove` 共用这个槽，未选中可删、选中打勾时宽度不变"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "doc": "控制展开的标签（「+N / 收起」）报给读屏的展开态"
    },
    {
      "name": "onRemove",
      "type": "() => void",
      "required": false,
      "doc": "删掉这个标签。给了就在行尾放 16 的删除钮"
    },
    {
      "name": "removeLabel",
      "type": "string",
      "required": false,
      "default": "「移除」加标签上的字",
      "doc": "删除钮的读屏名与提示"
    },
    {
      "name": "removeRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "删除钮的节点：删掉一个后把焦点交给相邻标签的删除钮（或输入框），键盘连删不丢焦点"
    },
    {
      "name": "returnFocus",
      "type": "() => { focus(): void } | undefined",
      "required": false,
      "doc": "删除钮收走那一刻键盘焦点还在它上面，就交给这个。要等接口的，标签过一会儿才没，用它；先弹确认框、删完框才关的，写在 `confirmDialog` 的 `returnFocus` 上。鼠标按的不动焦点"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "标签本体的节点（可按的标签才接得住焦点）：一组删完了，把焦点交给「添加」那一枚；当 `Popover` 的触发器时交给它的 `ref`"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "标签本体的标识；删除钮是 `${testID}-remove`"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "只放布局：外边距、伸缩"
    },
    {
      "name": "medium",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，字重一律 500，不用再给",
      "deprecated": true
    }
  ],
  "TextEditor": [
    {
      "name": "field",
      "type": "FilterField",
      "required": true,
      "doc": "筛哪个字段：名字、选项、上限都从它取"
    },
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "字段值，写法同 FilterBar 的 values"
    },
    {
      "name": "onChange",
      "type": "(value: string | undefined) => void",
      "required": true,
      "doc": "值生效时调：多选、树形勾一下就调，文本和区间在提交时调；没有值时给 undefined"
    },
    {
      "name": "onDone",
      "type": "() => void",
      "required": true,
      "doc": "选完、提交或取消，该收起浮层了"
    },
    {
      "name": "anchorWidth",
      "type": "number",
      "required": false,
      "doc": "触发器的外宽；只有单选、多选用它定宽，不在芯片里时不用给"
    },
    {
      "name": "width",
      "type": "number",
      "required": false,
      "doc": "浮层定下的宽（右边放不下时收窄过，dropdownFit）；单选 / 多选按它定宽，不给时（不在芯片里）按 anchorWidth 与选项读得全取大；树形不给时 280"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "编辑器根节点的 testID，默认 `filter-editor-${field.key}`；多选的「应用」「清空」在它后面加 `-apply` / `-clear`"
    },
    {
      "name": "autoFocus",
      "type": "boolean",
      "required": false,
      "doc": "挂上就把键盘焦点放进来，默认 true；直接摆在页面上（不在浮层里）时传 false。MultiEditor 用的是 Combobox，总会拿焦点"
    }
  ],
  "TextField": [
    {
      "name": "value",
      "type": "string",
      "required": false,
      "doc": "受控的值；不给就由输入框自己保管，配 defaultValue 给初值"
    },
    {
      "name": "defaultValue",
      "type": "string",
      "required": false,
      "doc": "不受控时的初值"
    },
    {
      "name": "onChange",
      "type": "(value: string) => void",
      "required": false,
      "doc": "内容变了时调用，拿到全部文字"
    },
    {
      "name": "onSubmit",
      "type": "(value: string) => void",
      "required": false,
      "doc": "提交时调用（单行按回车），拿到当前文字"
    },
    {
      "name": "onSelectionChange",
      "type": "(selection: FieldSelection) => void",
      "required": false,
      "doc": "光标或选区变了。只在输入框有焦点时报，按别的按钮、失焦后外面改了 `value` 都不报， 所以最后报的就是用户离开时的位置。失焦后 macOS 会丢掉选区，要插内容：先把记下的位置存到局部变量（`focus()` 会再报几次，把它改掉）， 再用 `inputRef` 拿到的输入框依次 `focus()`、`setSelection`、`insertText`"
    },
    {
      "name": "submitBehavior",
      "type": "'submit' | 'blurAndSubmit' | 'newline'",
      "required": false,
      "doc": "回车的行为：多行默认换行，单行默认提交"
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": false,
      "doc": "没有内容时的灰字，写该填什么、什么格式；一打字就没了，不算标签也不算读屏名"
    },
    {
      "name": "multiline",
      "type": "boolean",
      "required": false,
      "doc": "多行输入"
    },
    {
      "name": "height",
      "type": "number",
      "required": false,
      "doc": "多行的固定高（pt）；不给时按 rows 行算"
    },
    {
      "name": "rows",
      "type": "number",
      "required": false,
      "doc": "多行的行数，每行桌面 20、手机 24；默认桌面 3 行、手机 5 行（120，备注类卡片的常用高）"
    },
    {
      "name": "maxLength",
      "type": "number",
      "required": false,
      "doc": "字数上限，按 Unicode 码点数（😀 算一个）；到了就打不进去"
    },
    {
      "name": "counter",
      "type": "boolean",
      "required": false,
      "doc": "显示「已输入 / 上限」（配 maxLength）：单行在行尾，多行在右下角"
    },
    {
      "name": "counterWarnAt",
      "type": "number",
      "required": false,
      "doc": "计数达到此字数时换警示色，不影响输入与校验"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "现在还不能填：整个框降到 40%，不进 Tab 顺序。原因写在旁边"
    },
    {
      "name": "readOnly",
      "type": "boolean",
      "required": false,
      "doc": "只读：内容照样看得清，只是现在不能改（组件标准「状态」）。字色和对比度不变，去掉描边、填写底和占位字，能选中、能复制、能 Tab 到； 空值写「未填写」。不要用 `disabled` 表示只读：禁用整体压到 40%，是给现在点不了的操作用的"
    },
    {
      "name": "invalid",
      "type": "boolean",
      "required": false,
      "doc": "填错了：描边换红色，读屏报「无效」。怎么改写在外面 `Field` 的 error 里；不写时跟着那条 error，同一个字段里没错的那个写 false"
    },
    {
      "name": "autoFocus",
      "type": "boolean",
      "required": false,
      "doc": "出现时就把光标放进来"
    },
    {
      "name": "autoCorrect",
      "type": "boolean",
      "required": false,
      "doc": "系统的自动纠错；号码、代码、账号这类传 false"
    },
    {
      "name": "autoCapitalize",
      "type": "AutoCapitalize",
      "required": false,
      "doc": "软键盘自动大写（默认 sentences，句首大写）；账号、编号这类区分大小写的值传 none"
    },
    {
      "name": "keyboardType",
      "type": "KeyboardType",
      "required": false,
      "doc": "原生软键盘布局；phone-pad 用于拨号，不负责号码格式化与校验"
    },
    {
      "name": "variant",
      "type": "'default' | 'filled' | 'dial'",
      "required": false,
      "doc": "filled：灰底、没有描边，聚焦时描边换成点缀色；用在同屏有另一个输入框、要一眼分开的地方，如 AI 的提问框。手机多行的底和别的多行框一样是卡片，只多聚焦时的描边。 dial：单行大号等宽数字，适合键盘输入与屏上拨号键共用的号码框"
    },
    {
      "name": "size",
      "type": "'xs' | 'sm' | 'md' | 'lg'",
      "required": false,
      "doc": "桌面高 24 / 28（默认）/ 32 / 36，字 12 / 13 / 14 / 14；对话框表单用 md",
      "default": "'sm'"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "框的宽度、外边距等"
    },
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false,
      "doc": "单行的前缀或多行输入上方的内容（如引用）"
    },
    {
      "name": "trailing",
      "type": "JSX.Element",
      "required": false,
      "doc": "行尾操作，多行时贴齐输入区域底部"
    },
    {
      "name": "footer",
      "type": "JSX.Element",
      "required": false,
      "doc": "多行框底部一行（计数之外的东西：附件、提示）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在输入框上；外框是 `${testID}-box`"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名。放在 `Field` 里时读它的标签，可以不给；两样都没有时开发环境会在控制台提醒"
    },
    {
      "name": "inputRef",
      "type": "(node: InputRef) => void",
      "required": false,
      "doc": "拿到原生输入框，用来交还焦点"
    },
    {
      "name": "onFocus",
      "type": "() => void",
      "required": false,
      "doc": "得到焦点时调用"
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false,
      "doc": "失去焦点时调用，适合在这时校验"
    },
    {
      "name": "onContentSizeChange",
      "type": "(event: { size: { width: number; height: number } }) => void",
      "required": false,
      "doc": "内容的宽高变了时调用，用来让外面的框跟着长高"
    },
    {
      "name": "scrollbar",
      "type": "boolean",
      "required": false,
      "doc": "多行内容超出时显示滚动条"
    }
  ],
  "ThemePicker": [
    {
      "name": "value",
      "type": "ThemeChoice",
      "required": true,
      "doc": "选中的外观，由调用方保管"
    },
    {
      "name": "onChange",
      "type": "(value: ThemeChoice) => void",
      "required": true,
      "doc": "选中另一张卡时调用；换外观、存下来都由调用方做"
    },
    {
      "name": "labels",
      "type": "Record<ThemeChoice, string>",
      "required": true,
      "doc": "三张卡上的名字，也是读屏名（组件不带文案）"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "整组的读屏名（「外观」）"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "整组不能选：降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边"
    },
    {
      "name": "colors",
      "type": "{ light: SkinColors; dark: SkinColors }",
      "required": false,
      "doc": "当前皮肤浅、深两套颜色，直接传主题的 `cssVars`。预览要同时画出没在用的那一套；自带的皮肤不用传，会自己对上， 接入方自己做的皮肤才传"
    },
    {
      "name": "accent",
      "type": "{ light: string; dark: string }",
      "required": false,
      "doc": "旧写法，只能换预览里主色的那两块；改用 `colors`，自带的皮肤直接不传。",
      "deprecated": true,
      "use": "colors"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类（宽、外边距）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在组上；三张卡依次是 `${testID}-light`、`-dark`、`-system`"
    }
  ],
  "TimeField": [
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "时间，24 小时制 HH:mm，由调用方保管。空串是还没填，显示「--:--」"
    },
    {
      "name": "onChange",
      "type": "(value: string) => void",
      "required": true,
      "doc": "改了小时或分钟时调用，拿到 HH:mm；只填了一段时另一段是 00"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名（「开始时间」）。放在 `Field` 里时读它的标签，可以不给；两样都没有时开发环境会在控制台提醒"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "现在还不能填：整个框降到 40%，不进 Tab 顺序。原因写在旁边"
    },
    {
      "name": "readOnly",
      "type": "boolean",
      "required": false,
      "doc": "只读，和 TextField 一样：没有描边和底，字不变淡，能选中、能复制；没填的写「未填写」"
    },
    {
      "name": "invalid",
      "type": "boolean",
      "required": false,
      "doc": "填错了（结束早于开始）：描边换红色。怎么改写在外面 `Field` 的 error 里；不写时跟着那条 error"
    },
    {
      "name": "size",
      "type": "'xs' | 'sm' | 'md' | 'lg'",
      "required": false,
      "default": "'sm'",
      "doc": "高 24 / 28 / 32 / 36，字 12 / 13 / 14 / 14，和 TextField 同一套；同一行里用同一档"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "框的宽度、外边距等；不给宽时撑满所在的列，常用 `w-24`"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在外框上"
    }
  ],
  "Timeline": [
    {
      "name": "items",
      "type": "readonly TimelineItem[]",
      "required": true,
      "doc": "从上到下的顺序由调用方排（最新在顶或在底）"
    },
    {
      "name": "size",
      "type": "'sm' | 'md'",
      "required": false,
      "doc": "sm（默认）：右栏，圆点与正文间 8、节点间 10；md：详情面板，间 12、节点间 12"
    },
    {
      "name": "timePlacement",
      "type": "'top' | 'start'",
      "required": false,
      "doc": "时间放哪：top（默认）在正文上方一行；start 在圆点左侧一列（右对齐、等宽数字，同后台操作日志的行为时间线），圆点、时间、正文首行在同一条中线上"
    },
    {
      "name": "timeWidth",
      "type": "number",
      "required": false,
      "doc": "start 时时间列的宽：不给就取各项时间里最宽的（量出来的，不估）"
    },
    {
      "name": "collapseAfter",
      "type": "number",
      "required": false,
      "doc": "超过这么多条就折起来：只排前 N 条，下面一行「展开其余 M 条」，展开后同一处变「收起」（工单处理记录、行为时间线）。 折起时第 N 条下面不画连线。不给不折"
    },
    {
      "name": "continues",
      "type": "boolean",
      "required": false,
      "doc": "最后一项下面还有：照样画向下的连线、留出两项之间的间距，和下一个 `Timeline` 接上。分页加载时最后一页到了再去掉； 虚拟列表一行放一个只有一项的 `Timeline` 时，除了最后一行都给。时间列和圆点列各行要一样宽，线才对得上： 时间在左时给同一个 `timeWidth`，步骤类圆点（done / current / end / failed）和普通圆点不混用。 只管竖排；超过 `collapseAfter` 能折起时下面是切换行，不起作用"
    },
    {
      "name": "defaultExpanded",
      "type": "boolean",
      "required": false,
      "doc": "折叠时一开始是否展开，默认否"
    },
    {
      "name": "onExpandedChange",
      "type": "(expanded: boolean) => void",
      "required": false,
      "doc": "展开 / 收起切换时回调"
    },
    {
      "name": "orientation",
      "type": "'vertical' | 'horizontal'",
      "required": false,
      "doc": "horizontal：从左到右的步骤条（开户进度、转仓阶段）。圆点与标题在一行，content 排在标题下面、和标题左缘对齐； 连线到达的一步（marker success / done）画成功色，其余发丝灰。没给 content 时标题就是步骤名：到达的前景色、 未到（subtle / end / muted）灰；给了 content 时标题是小标签（灰），值在下面。time、timePlacement、collapseAfter、continues、size 只管竖排"
    },
    {
      "name": "connector",
      "type": "'fill' | 'compact'",
      "required": false,
      "doc": "横排连线：fill（默认）撑满步骤间的空白，可带 gap 说明；compact 每段 20 宽、放不下就折行（卡片头里的阶段条）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在整条时间线上；每一条用它自己的 testID"
    }
  ],
  "TitleSelect": [
    {
      "name": "value",
      "type": "T",
      "required": true,
      "doc": "当前看的那一份数据"
    },
    {
      "name": "options",
      "type": "readonly TitleSelectOption<T>[]",
      "required": true,
      "doc": "可切换的数据源，至少两项；只有一项时调用方改用纯文字标题。 桌面按最长的一项给标题留宽（换值时箭头和计数不挪），所以名字要短到栏头放得下：留出的宽不会再收缩，太长会把计数和右侧按钮挤出栏外"
    },
    {
      "name": "onChange",
      "type": "(value: T) => void",
      "required": true,
      "doc": "选了另一项才调；选当前项只收起菜单"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "选的是什么（「留言来源」「热线」），读屏读作「留言来源：在线留言」，冒号跟着它的语言走"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "default": "false",
      "doc": "暂时不能切换（正在提交、没有权限看别的来源）：整体变淡，按了不展开"
    },
    {
      "name": "size",
      "type": "'pane' | 'panel'",
      "required": false,
      "default": "'pane'",
      "doc": "标题字号：pane 13（栏头）、panel 16（浮层与抽屉的栏头）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "触发器；标题文字是 `${testID}-label`，菜单是 `${testID}-menu`，菜单行 `${testID}-menu-item-<n>`"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局逃生口（外边距、伸缩），不改颜色和字号"
    }
  ],
  "ToastHost": [
    {
      "name": "returnFocus",
      "type": "() => { focus(): void } | undefined",
      "required": false,
      "doc": "用键盘按了提示里的「重试」或关闭以后，焦点交给谁。不给时回到刚才所在的 `FocusRegion`；两样都没有，下一次 Tab 从窗口开头走起"
    }
  ],
  "ToastLayer": [
    {
      "name": "open",
      "type": "boolean",
      "required": true,
      "doc": "这一层开着吗。关闭动画期间就要给 false，提示马上交还下面那层"
    },
    {
      "name": "returnFocus",
      "type": "() => { focus(): void } | undefined",
      "required": false,
      "doc": "用键盘按了提示里的「重试」或关闭以后，焦点交给这一层里的谁：对话框的卡片、关闭钮"
    }
  ],
  "ToneDot": [
    {
      "name": "tone",
      "type": "TagTone",
      "required": true,
      "doc": "状态色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "圆点的标识"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "只放布局：外边距"
    }
  ],
  "ToolbarButton": [
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "读屏名称和按钮文字。桌面端只显示图标时，悬停可查看名称。"
    },
    {
      "name": "icon",
      "type": "IconName | ToolbarIconRender",
      "required": false,
      "doc": "图标：库图标名，或自带图标的渲染函数"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "文字图形（表情），代替图标居中显示；读屏名仍是 label"
    },
    {
      "name": "display",
      "type": "'labeled' | 'icon'",
      "required": false,
      "default": "'labeled'",
      "doc": "显示方式：labeled 图形 + 文字（快捷键跟在文字后）；icon 只显示图标或 children 里的文字图形，宽 = 高。桌面端纯图标悬停显示 label，表情和拨号键保留读屏名。 不叫 variant：variant 已经表示有没有底（toolbar / control）"
    },
    {
      "name": "compact",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，改用 `display=\"icon\"`（component-standard §1：显示形态不用布尔值，改用 variant 或专门的枚举名）；两者都给时以 display 为准。",
      "deprecated": true,
      "use": "display=\"icon\""
    },
    {
      "name": "pressed",
      "type": "boolean",
      "required": false,
      "doc": "切换态（自动翻译开着、加粗生效）：底色常亮、前景加深，读屏报「已按下」"
    },
    {
      "name": "pressedIcon",
      "type": "IconName",
      "required": false,
      "doc": "开着时换的图标（静音 `volume` → `volume-off`）：开关只靠换底色不够，图标也要说明现在是哪种状态"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "doc": "弹浮层的触发器报给读屏的展开态；给了就不做按下缩放（ADR 0020）"
    },
    {
      "name": "shortcut",
      "type": "string",
      "required": false,
      "doc": "快捷键（`⌘/`），文字后淡一档显示；只图标时在悬停提示里"
    },
    {
      "name": "tooltip",
      "type": "TooltipContent | null",
      "required": false,
      "doc": "自定义悬停提示，禁用时写原因。传 null 关闭提示。不给时，只图标的显示名称和快捷键，带文字的只在放不下时显示全文。"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不能按：淡到 40%，按下没有反应，不进 Tab 顺序；原因写进 `tooltip`"
    },
    {
      "name": "size",
      "type": "'xs' | 'sm' | 'md' | 'keypad'",
      "required": false,
      "doc": "xs 24 / sm 28（默认）/ md 32；keypad 桌面 40、触控 44 高的拨号键：悬停时显底、children 放数字（title 字号、等宽数字）， 宽度不定，由 class 给（flex-1 均分一行）",
      "default": "'sm'"
    },
    {
      "name": "surface",
      "type": "'default' | 'inverse'",
      "required": false,
      "doc": "default 白卡与浮层上（静止无底）；inverse 主色实底上，静止描一道细边，悬停、按下和主按钮同色"
    },
    {
      "name": "variant",
      "type": "'toolbar' | 'control'",
      "required": false,
      "doc": "toolbar（默认）静止无底、按下极淡底，给不常看的工具；control 是关键状态的切换（通话中的静音、保持）， 静止就有可见底（背景色底 + 描边），开着翻成主色实底，一眼分得清开关。inverse 表面上两者相同（细边 / 白底）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（flex-1、外边距），不改颜色"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "根节点（Tab 焦点邻居、交还焦点）"
    },
    {
      "name": "returnFocus",
      "type": "() => { focus(): void } | undefined",
      "required": false,
      "doc": "按完自己就收走的（删掉一行、清空、换层）：收走那一刻键盘焦点还在它上面，就交给这个，例如顶上来的那一行的删除钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起。鼠标按的不动焦点"
    },
    {
      "name": "onFocus",
      "type": "() => void",
      "required": false,
      "doc": "得到焦点时调用"
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false,
      "doc": "失去焦点时调用"
    },
    {
      "name": "onPress",
      "type": "(event: PressEvent) => void",
      "required": false,
      "doc": "按下时调用，带按下事件（读修饰键）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    }
  ],
  "TooltipLabel": [
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "画面上的短文字，也是读屏名"
    },
    {
      "name": "tooltip",
      "type": "string",
      "required": true,
      "doc": "悬停时的完整说明，读屏在名字后面读；键盘走到时，macOS 上不出，别的平台也出"
    },
    {
      "name": "placement",
      "type": "'top' | 'bottom'",
      "required": false,
      "doc": "提示在文字的上面还是下面，默认下面"
    },
    {
      "name": "size",
      "type": "'sm' | 'md'",
      "required": false,
      "doc": "sm 适配 20pt 的紧凑元信息行。",
      "default": "'md'"
    },
    {
      "name": "shortcut",
      "type": "string",
      "required": false,
      "doc": "快捷键（`⌘]`），排在提示右侧；不要拼进文案"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "把键盘焦点交给这段文字时，聚焦提示本身。"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "外边距、在弹性布局里的占位；不改颜色"
    }
  ],
  "TouchAction": [
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名，必须给；图形里已经有文字时写同一句"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "已弃用，用 `accessibilityLabel`：这个名字看不见，只给读屏",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true,
      "doc": "点按时调用"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "点击区根节点的 testID"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不可点：图形变淡到 40%，读屏报禁用"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "doc": "它打开的面板开着没有，报给读屏；不控制展开的不给"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "外层（48 点击区）在父级里的布局，如撑满所在行（`flex-1 min-w-0`）；不改底色与按下态"
    },
    {
      "name": "contentClass",
      "type": "string",
      "required": false,
      "doc": "内层（按下底包住的图形）的排法，给了就替换默认的 `px-1 items-center justify-center`：头像加两行字的标题区写 `self-stretch flex-row items-center gap-2 px-1`",
      "default": "'px-1 items-center justify-center'"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true,
      "doc": "图标、文字或头像"
    }
  ],
  "TouchCascader": [
    {
      "name": "testID",
      "type": "string",
      "required": true,
      "doc": "触发器的测试标识；浮层、搜索框、列表、清除钮在它后面加 `-popup`、`-search`、`-list`、`-clear`"
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "字段名：无障碍名、面包屑根（「‹ 分类」）"
    },
    {
      "name": "tree",
      "type": "readonly CascaderNode[]",
      "required": true,
      "doc": "分类树，一项的 children 为空就是叶子"
    },
    {
      "name": "value",
      "type": "readonly string[]",
      "required": true,
      "doc": "已选叶子的完整路径（从根到叶的 value）"
    },
    {
      "name": "onChange",
      "type": "(path: string[]) => void",
      "required": true,
      "doc": "只在选中叶子时回调；clearable 时清除回调 []"
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": false,
      "doc": "没选时显示的占位文字，默认用字段名"
    },
    {
      "name": "searchPlaceholder",
      "type": "string",
      "required": false,
      "doc": "浮层里搜索框的提示文字，默认「输入关键字搜索」"
    },
    {
      "name": "emptyText",
      "type": "string",
      "required": false,
      "doc": "树为空时的提示"
    },
    {
      "name": "invalid",
      "type": "boolean",
      "required": false,
      "doc": "出错：触发器画红边，并报给读屏；错误文字由 Field 给"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "禁用：点了不弹出，照常显示已选的路径"
    },
    {
      "name": "clearable",
      "type": "boolean",
      "required": false,
      "doc": "选了值以后可清空：箭头换成清除钮"
    },
    {
      "name": "variant",
      "type": "'field' | 'ghost'",
      "required": false,
      "doc": "`field`（默认）：表单里的选择框，撑满所在行。`ghost`：没有底，悬停才有，按内容收缩（描述列表里就地改值）",
      "default": "'field'"
    }
  ],
  "TouchCascaderSheet": [
    {
      "name": "testID",
      "type": "string",
      "required": true,
      "doc": "触发器的测试标识；浮层、搜索框、列表、清除钮在它后面加 `-popup`、`-search`、`-list`、`-clear`"
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "字段名：无障碍名、面包屑根（「‹ 分类」）"
    },
    {
      "name": "tree",
      "type": "readonly CascaderNode[]",
      "required": true,
      "doc": "分类树，一项的 children 为空就是叶子"
    },
    {
      "name": "value",
      "type": "readonly string[]",
      "required": true,
      "doc": "已选叶子的完整路径（从根到叶的 value）"
    },
    {
      "name": "onChange",
      "type": "(path: string[]) => void",
      "required": true,
      "doc": "只在选中叶子时回调；clearable 时清除回调 []"
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": false,
      "doc": "没选时显示的占位文字，默认用字段名"
    },
    {
      "name": "searchPlaceholder",
      "type": "string",
      "required": false,
      "doc": "浮层里搜索框的提示文字，默认「输入关键字搜索」"
    },
    {
      "name": "emptyText",
      "type": "string",
      "required": false,
      "doc": "树为空时的提示"
    },
    {
      "name": "invalid",
      "type": "boolean",
      "required": false,
      "doc": "出错：触发器画红边，并报给读屏；错误文字由 Field 给"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "禁用：点了不弹出，照常显示已选的路径"
    },
    {
      "name": "clearable",
      "type": "boolean",
      "required": false,
      "doc": "选了值以后可清空：箭头换成清除钮"
    },
    {
      "name": "variant",
      "type": "'field' | 'ghost'",
      "required": false,
      "doc": "`field`（默认）：表单里的选择框，撑满所在行。`ghost`：没有底，悬停才有，按内容收缩（描述列表里就地改值）"
    },
    {
      "name": "open",
      "type": "boolean",
      "required": true,
      "doc": "面板开着没有，由调用方保管；每次打开停在已选项所在的那一级"
    },
    {
      "name": "onClose",
      "type": "() => void",
      "required": true,
      "doc": "选好、清空、点取消或往下滑时调用，在这里把 `open` 改成 false"
    }
  ],
  "TouchComboboxSheet": [
    {
      "name": "testID",
      "type": "string",
      "required": true,
      "doc": "列表的测试标识；多选的「清空」「应用」在它后面加 `-clear`、`-apply`"
    },
    {
      "name": "options",
      "type": "readonly ComboboxOption[]",
      "required": true,
      "doc": "按显示顺序排列的备选项"
    },
    {
      "name": "value",
      "type": "readonly string[]",
      "required": true,
      "doc": "已选项的值，单选也传数组"
    },
    {
      "name": "multiple",
      "type": "boolean",
      "required": false,
      "doc": "多选：点一项打勾，浮层不关"
    },
    {
      "name": "live",
      "type": "boolean",
      "required": false,
      "doc": "多选即时生效（筛选条件）：每勾一项就交一次，不出底部「清空 / 应用」，浮层不关；onChange 返回 false 时这一下不算（如超出上限）。 默认多选先落草稿、点「应用」才交（表单里的多选，改完一起提交）"
    },
    {
      "name": "onChange",
      "type": "(values: string[]) => boolean | void",
      "required": true,
      "doc": "单选点一项即交；多选点「应用」才交（live 时每勾一项就交）。返回 false 时留在浮层（如超出上限）"
    },
    {
      "name": "onDone",
      "type": "(reason: 'select' | 'cancel' | 'tab') => void",
      "required": true,
      "doc": "Tab 离开时保留正常焦点顺序，确认或取消时可把焦点交还给入口"
    },
    {
      "name": "searchPlaceholder",
      "type": "string",
      "required": false,
      "doc": "搜索框的提示文字，默认「输入关键字搜索」"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "字段名，读屏念列表和搜索框时用"
    },
    {
      "name": "anchorWidth",
      "type": "number",
      "required": false,
      "doc": "触发器的宽。没给 minWidth 时和内容要的宽取大：选项读得全，最宽到窗口两边各留 8（远程搜索、加载中、没有选项时至少 220）"
    },
    {
      "name": "minWidth",
      "type": "number",
      "required": false,
      "doc": "调用方定好的宽：给了就不再按内容加宽，只和 anchorWidth 取大（那时最大 320）"
    },
    {
      "name": "matchAnchor",
      "type": "boolean",
      "required": false,
      "doc": "和触发器同宽，有选项读不全才加宽；同时给了 minWidth 时它是下限"
    },
    {
      "name": "searchable",
      "type": "boolean",
      "required": false,
      "doc": "控制搜索行是否可见，默认在选项多于十个时显示（小时、页大小这类纯数字列表传 false）"
    },
    {
      "name": "leading",
      "type": "(value: string) => JSX.Element",
      "required": false,
      "doc": "行内 label 左侧（在线点、头像）；宽度由调用方给"
    },
    {
      "name": "leadingWidth",
      "type": "(value: string) => number",
      "required": false,
      "default": "24",
      "doc": "每行 leading 占的宽（含与文字的间距 8；该行不画 leading 时 0）：判断选项文字会不会被截断（截断才出全文提示）与估内容宽时用。 各行不同（按层级缩进的分类）时要给，不给时有 leading 的每行按 24（16 图标 + 8）算"
    },
    {
      "name": "suffix",
      "type": "(value: string) => JSX.Element",
      "required": false,
      "doc": "紧跟在 label 文字后面的附加元素（不是状态点：状态点用选项的 tone，画在文字前面）；宽度由调用方给"
    },
    {
      "name": "trailing",
      "type": "(value: string) => JSX.Element",
      "required": false,
      "doc": "行内 label 右侧，单选时在行尾勾的左边（接待量、已满）；固定宽度 lane 由调用方给。里面的文字加 `MENU_CURRENT_TEXT`，当前行使用同一正文色"
    },
    {
      "name": "onSearch",
      "type": "(query: string) => void",
      "required": false,
      "doc": "异步搜索（服务端答）：给了就总出搜索行、不在本地过滤，每次输入回调（防抖由调用方做），结果换进 `options`。 打字的那一刻就把 `loading` 设成 true，别等防抖过了才设：中间这段时间，回车会选到上一次搜索的第一个"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "选项还在路上：搜索行尾转圈，读屏报忙，不写「暂无选项」；一项都没有、也没给 status 时先画几行灰条。 远程搜索时上一次的选项留着，变淡、选不中，结果回来才换掉"
    },
    {
      "name": "status",
      "type": "ComboboxStatus",
      "required": false,
      "doc": "列表顶上的一行提示；给了 `action` 时可用 ↑↓ 落上去、⏎ 执行（重试），`loading` 时按不动"
    },
    {
      "name": "renderOption",
      "type": "(option: ComboboxOption, state: ComboboxOptionState) => JSX.Element",
      "required": false,
      "doc": "自定义行内容，替换 leading / label / trailing；行高（至少 32）、内边距、当前行淡底和勾选的标记仍由组合框给，行内文字加 `MENU_CURRENT_TEXT`"
    },
    {
      "name": "rowHeight",
      "type": "(option: ComboboxOption) => number",
      "required": false,
      "default": "32",
      "doc": "自定义行的估高（pt），异步模式用来算列表会不会滚"
    },
    {
      "name": "focusRef",
      "type": "(focus: () => void) => void",
      "required": false,
      "doc": "拿到「把键盘焦点放回列表（有搜索行时放回搜索行）」的函数：ComboboxPopover 键盘选中先把焦点交还触发器、onChange 不收（返回 false）时用它还回来"
    },
    {
      "name": "open",
      "type": "boolean",
      "required": true,
      "doc": "面板开着没有，由调用方保管；在 `onDone` 里改成 false"
    },
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "面板标题：字段名"
    },
    {
      "name": "spokenLabel",
      "type": "(value: string) => string | undefined",
      "required": false,
      "doc": "某一项的读屏名，要比看得见的字多念一点时给；不给就念选项文字"
    }
  ],
  "TouchComposer": [
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "输入框的 testID；收起行、取消、提交分别是 `-collapsed` / `-cancel` / `-submit`"
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "读屏名；没给 placeholder 时也当收起行的提示文字"
    },
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "输入的内容，由调用方保管"
    },
    {
      "name": "onChange",
      "type": "(value: string) => void",
      "required": true,
      "doc": "内容变了时调用（每打一个字）"
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": false,
      "doc": "没写内容时的灰字，收起时也是它；不给时用 label"
    },
    {
      "name": "maxLength",
      "type": "number",
      "required": false,
      "doc": "最多多少字：底栏左边写「已写/上限」，超过变红。不拦输入，超过时由调用方把 `canSubmit` 置 false"
    },
    {
      "name": "minHeight",
      "type": "number",
      "required": false,
      "doc": "展开后输入区最小高，默认 96；随内容长高"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": true,
      "doc": "受控：是否展开。收起时是一行「✎ 提示文字」，有草稿时显示草稿首行"
    },
    {
      "name": "onExpand",
      "type": "() => void",
      "required": false,
      "doc": "点收起行：调用方把 expanded 置 true，输入框随即聚焦弹出键盘"
    },
    {
      "name": "autoFocus",
      "type": "boolean",
      "required": false,
      "doc": "展开时一出现就聚焦（推入的编辑页）；从收起行点开的总会聚焦"
    },
    {
      "name": "header",
      "type": "JSX.Element",
      "required": false,
      "doc": "输入区上方（表单的值行）"
    },
    {
      "name": "variant",
      "type": "'plain' | 'titled'",
      "required": false,
      "doc": "展开后的样子：`titled` 在输入区上方单独一行写 label，放在值行下面时用，名字对齐成一列，placeholder 另给「请输入」。默认 `plain` 不写"
    },
    {
      "name": "titled",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 variant=\"titled\"",
      "deprecated": true,
      "use": "variant=\"titled\""
    },
    {
      "name": "accessory",
      "type": "JSX.Element",
      "required": false,
      "doc": "输入区下方、底栏上方（标签胶囊）"
    },
    {
      "name": "submitLabel",
      "type": "string",
      "required": true,
      "doc": "提交钮上的字，写动作（「保存」「发送」）"
    },
    {
      "name": "canSubmit",
      "type": "boolean",
      "required": true,
      "doc": "现在能不能提交：没写内容、超过字数时给 false，提交钮变淡"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "提交中：提交钮转圈、忽略按下。取消照常能点，按下走 onCancel，由调用方停下这次提交；停不下来的给 cancelDisabled"
    },
    {
      "name": "submitting",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，用 loading",
      "deprecated": true,
      "use": "loading"
    },
    {
      "name": "onSubmit",
      "type": "() => void",
      "required": true,
      "doc": "点提交钮时调用。提交成功以后由调用方清空内容、收起"
    },
    {
      "name": "onCancel",
      "type": "() => void",
      "required": false,
      "doc": "不给就不出「取消」（必须填完的表单）"
    },
    {
      "name": "cancelLabel",
      "type": "string",
      "required": false,
      "doc": "取消钮上的字，不给时是「取消」"
    },
    {
      "name": "cancelDisabled",
      "type": "boolean",
      "required": false,
      "doc": "只禁取消：提交发出去就停不下来，放开会让人以为取消成功了"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "现在不能写：整块变淡，收起行也点不开。在旁边写明原因"
    },
    {
      "name": "readOnly",
      "type": "boolean",
      "required": false,
      "doc": "只读：内容照样看得清、能选中，空着写「未填写」，不出底栏"
    },
    {
      "name": "invalid",
      "type": "boolean",
      "required": false,
      "doc": "内容不对：输入区描红边，读屏报出错。要改什么写在旁边。超过 maxLength 时计数自己会变红"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "只放布局：外边距、flex"
    }
  ],
  "TouchGroup": [
    {
      "name": "title",
      "type": "PartedText",
      "required": false,
      "doc": "组标题；几段时传数组（「小记」「3 条」），段间画分隔圆点"
    },
    {
      "name": "hint",
      "type": "string",
      "required": false,
      "doc": "组下面的说明，一两句"
    },
    {
      "name": "variant",
      "type": "'inset' | 'plain'",
      "required": false,
      "default": "'inset'；在 TouchSheet 里是 'plain'，直接铺在面板材质上",
      "doc": "inset 是左右内缩的圆角块（iOS inset grouped）；plain 通栏，不内缩、不要圆角"
    },
    {
      "name": "plain",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，改用 `variant=\"plain\"`（component-standard §1：显示形态不用布尔值）；两个都给时以 variant 为准",
      "deprecated": true,
      "use": "variant=\"plain\""
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "一组 TouchRow"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的测试标识；圆角块是 `${testID}-body`"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距、宽），不改颜色"
    }
  ],
  "TouchNavigationBar": [
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "当前页的标题，居中；两侧操作占去的宽度按宽的那边两头一起让，放不下就截断"
    },
    {
      "name": "left",
      "type": "TouchNavigationAction",
      "required": false,
      "doc": "左侧操作，一般是返回"
    },
    {
      "name": "right",
      "type": "TouchNavigationAction",
      "required": false,
      "doc": "右侧操作（「完成」「更多」）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类（外边距），不改高和底色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "根节点的 testID"
    }
  ],
  "TouchPageSheet": [
    {
      "name": "open",
      "type": "boolean",
      "required": true,
      "doc": "弹层开着没有，由调用方保管"
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "required": true,
      "doc": "用户往下滑、点遮罩或按返回键时调用，收到新的开合状态。顶栏的取消、完成要在各自的 `onPress` 里关"
    },
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "根页顶栏标题，也是弹层的读屏名称"
    },
    {
      "name": "left",
      "type": "TouchNavigationAction",
      "required": false,
      "doc": "根页左上操作。iOS 画成系统的关闭钮（玻璃圆钮 ✕），读屏名称是 label"
    },
    {
      "name": "right",
      "type": "TouchNavigationAction",
      "required": false,
      "doc": "根页右上操作。primary 在 iOS 画成系统的完成钮（主题色 ✓），否则是文字钮"
    },
    {
      "name": "rootHeader",
      "type": "boolean",
      "required": false,
      "doc": "根页不要顶栏（根页自己画标题区，如客户资料的身份区与分段）；推入页照常有顶栏"
    },
    {
      "name": "pages",
      "type": "readonly TouchSheetPage[]",
      "required": false,
      "doc": "压在根页上的推入页，从下到上，要配合 detents（按内容定高的弹层不推页）。用户返回（左上返回、右滑）时调 onPop，由调用方去掉最上面一页"
    },
    {
      "name": "onPop",
      "type": "() => void",
      "required": false,
      "doc": "用户从推入页返回时调用，退几层调几次，每次去掉 `pages` 里最上面一页。不给就回不去：左上不出返回钮，右滑和返回键也不退页、不关弹层"
    },
    {
      "name": "back",
      "type": "{ label: string; testID?: string }",
      "required": false,
      "doc": "推入页左上返回钮的读屏名称与 testID（iOS 是系统返回钮，用系统的名称）。不给或留空时读「返回」"
    },
    {
      "name": "detents",
      "type": "SheetDetent[]",
      "required": false,
      "doc": "停靠档位；省略时按内容定高"
    },
    {
      "name": "detent",
      "type": "SheetDetent",
      "required": false,
      "doc": "现在停在哪一档，由调用方保管；按内容定高时不用给"
    },
    {
      "name": "onDetentChange",
      "type": "(detent: SheetDetent) => void",
      "required": false,
      "doc": "用户拖到另一档时调用"
    },
    {
      "name": "insetGroups",
      "type": "boolean",
      "required": false,
      "doc": "内容是页面式的圆角分组（iOS inset grouped，如客户资料）：组件库的列表、搜索框、输入框按页面画，不平铺在弹层材质上。 默认 false：选择面板、表单弹层里的列表与输入框平铺在弹层材质上（同 TouchSheet）"
    },
    {
      "name": "surfaceClass",
      "type": "string",
      "required": false,
      "doc": "内容区与顶栏的底色（两端一致），默认 bg-card"
    },
    {
      "name": "dismissible",
      "type": "boolean",
      "required": false,
      "doc": "false 时下滑、点遮罩、返回键都不关弹层（如提交进行中），默认 true"
    },
    {
      "name": "overlay",
      "type": "JSX.Element",
      "required": false,
      "doc": "盖在所有页之上的层（提示条、图片查看器）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在弹层内容上"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "根页内容。没给 `detents` 时弹层跟着它的高走"
    }
  ],
  "TouchRow": [
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "给整行（按下、读屏、焦点都在它上面）；能选几个的行，左边的方框是 `${testID}-box`"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类，不改颜色。行自己画分隔线时，根节点是包着行的那一层"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "标题；给了 content 时可省"
    },
    {
      "name": "description",
      "type": "string",
      "required": false,
      "doc": "标题下面的说明或所属路径。长文字换行，整行随内容增高。"
    },
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false,
      "doc": "行首（色点、图标），宽度由调用方给"
    },
    {
      "name": "detail",
      "type": "string",
      "required": false,
      "doc": "行尾的说明文字（当前值、接待量），灰字；与标题同字号（iOS 设置页惯例，同 TouchValueRow 的值）"
    },
    {
      "name": "detailTone",
      "type": "'neutral' | 'warning' | 'destructive'",
      "required": false,
      "default": "'neutral'",
      "doc": "行尾说明文字的颜色，只表达状态：warning 是快满、已满，destructive 是失败、逾期"
    },
    {
      "name": "detailClass",
      "type": "string",
      "required": false,
      "doc": "已弃用，改用 `detailTone`（component-standard §1：`class` 不改颜色）",
      "deprecated": true,
      "use": "detailTone"
    },
    {
      "name": "trailing",
      "type": "JSX.Element",
      "required": false,
      "doc": "行尾自定义内容（开关）"
    },
    {
      "name": "checked",
      "type": "boolean",
      "required": false,
      "doc": "选没选中。单选行选中的在行尾打勾；复选行（`checkRole=\"checkbox\"`）左边是方框，没选的也画"
    },
    {
      "name": "checkRole",
      "type": "'checkbox' | 'radio'",
      "required": false,
      "default": "'radio'",
      "doc": "能选一个还是几个：radio 行尾打勾，checkbox 左边放方框。读屏也按它念单选或复选"
    },
    {
      "name": "chevron",
      "type": "boolean",
      "required": false,
      "doc": "进入下一级：右侧箭头"
    },
    {
      "name": "destructive",
      "type": "boolean",
      "required": false,
      "doc": "危险操作（退出登录、删除）：标题用危险色、居中"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不能点：内容降到 40%，卡片底不变淡"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "点整行。不给就只是一行信息"
    },
    {
      "name": "onLongPress",
      "type": "() => void",
      "required": false,
      "doc": "长按（LongPressMenu 的 children 写成函数时拿到的 openMenu）：行自己接点按，外层收不到长按，要交给行"
    },
    {
      "name": "pressedByParent",
      "type": "boolean",
      "required": false,
      "doc": "点按由外层接（MenuTrigger 加 `group` 和 `touchSeparator()`）：分隔线由外层画，按下高亮跟外层走，仍铺满整宽"
    },
    {
      "name": "content",
      "type": "JSX.Element",
      "required": false,
      "doc": "复合内容，替换标题与说明那一列（记录卡、小记、字段名 + 值）：上下各 12，宽度占满，行首、行尾、箭头照常。 内容自己排版，字号走 TEXT_SIZE；读屏名用 accessibilityLabel 给，不给就念内容里的文字。"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名；不给时念标题和说明"
    },
    {
      "name": "separatorByParent",
      "type": "boolean",
      "required": false,
      "doc": "分隔线与左缩进由外层负责：行被 LongPressMenu 这类包裹层包着时，外层带 `touchSeparator()` 画线并吃掉左 16，行不再画线。 行被包住后永远是包裹层的唯一子元素，自己画的线会被 `last:pb-0` 吃掉，所以必须交给外层。直接放在 TouchGroup 里的行不要传。"
    }
  ],
  "TouchSearchField": [
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "搜索词，由调用方保管"
    },
    {
      "name": "onChange",
      "type": "(value: string) => void",
      "required": true,
      "doc": "搜索词变了时调用（打字、清空）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在输入框上；清除钮是 `${testID}-clear`"
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": false,
      "doc": "没有字时的灰字，写搜什么（「搜索会话」），不给时是「搜索」"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名，写搜什么。不给时是「搜索」，占位字不算名字"
    },
    {
      "name": "inputRef",
      "type": "(node: InputRef) => void",
      "required": false,
      "doc": "拿到原生输入框，用来聚焦或收起键盘"
    },
    {
      "name": "autoFocus",
      "type": "boolean",
      "required": false,
      "doc": "出现时就聚焦并弹出键盘（专门的搜索页）；面板里的搜索框不要设，免得一打开就顶起键盘"
    },
    {
      "name": "onFocus",
      "type": "() => void",
      "required": false,
      "doc": "光标进来时调用（会话列表把标题收起来）"
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false,
      "doc": "光标离开时调用"
    },
    {
      "name": "surface",
      "type": "'secondary' | 'card' | 'glass'",
      "required": false,
      "doc": "页面底为 plane 时可用 card 加强对比；`glass` 是浮在内容上的玻璃胶囊（iOS 26 Liquid Glass，更早的系统退回半透明底 + 模糊），用在玻璃顶栏里。选择面板里的搜索框跟随面板材质。"
    },
    {
      "name": "size",
      "type": "'sm' | 'md'",
      "required": false,
      "doc": "高度档：`sm` 36 用在面板和列表里；`md` 44 给整页搜索的顶栏（专门的搜索页，框是这一屏的主角）",
      "default": "'sm'"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "正在搜（结果由服务端返回）：清除钮前面转圈，读屏报忙；搜索词照样能改"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "现在还不能搜：整个框降到 40%，点不进去，没有清除钮。原因写在旁边"
    },
    {
      "name": "readOnly",
      "type": "boolean",
      "required": false,
      "doc": "只读：没有底、占位字和清除钮，搜索词不变淡，能选中、能复制；没有搜索词时写「未填写」"
    },
    {
      "name": "invalid",
      "type": "boolean",
      "required": false,
      "doc": "搜索词不对（少于 2 个字、格式不对）：描红边，读屏报「无效」。怎么改写在旁边"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "只放布局：宽度、外边距、flex"
    }
  ],
  "TouchSheet": [
    {
      "name": "open",
      "type": "boolean",
      "required": true,
      "doc": "面板开着没有，由调用方保管"
    },
    {
      "name": "onClose",
      "type": "() => void",
      "required": true,
      "doc": "点关闭、点遮罩、往下滑或按返回键时调用，在这里把 `open` 改成 false"
    },
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "面板标题，居中显示，也是面板和拖拽条的读屏名。选值的写字段名"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在面板内容上；滚动区是 `${testID}-body`"
    },
    {
      "name": "left",
      "type": "TouchSheetAction",
      "required": false,
      "doc": "左上角的操作：取消，或者进了下一级时的返回（`back`）。不给或者是返回时，顶上有拖拽条"
    },
    {
      "name": "right",
      "type": "TouchSheetAction",
      "required": false,
      "doc": "右上角的操作（「清空」）。标了 `primary` 的改到面板底部，当确认按钮"
    },
    {
      "name": "footer",
      "type": "TouchSheetAction",
      "required": false,
      "doc": "底部确认按钮左边的次要操作（多选的「清空」）；只在 right 是 primary 时出现"
    },
    {
      "name": "top",
      "type": "JSX.Element",
      "required": false,
      "doc": "列表上方固定不滚的一行（搜索框）"
    },
    {
      "name": "contentHeight",
      "type": "number",
      "required": true,
      "doc": "首次显示时的列表高度估算。布局完成后使用实际内容高度，整张面板最高为屏高的 85%。"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "可以滚动的那一段，一般是 `TouchGroup` 加 `TouchRow`；左右内边距由里面的行自己带"
    }
  ],
  "TouchSheetFrame": [
    {
      "name": "open",
      "type": "boolean",
      "required": true,
      "doc": "面板开着没有，由调用方保管"
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "required": true,
      "doc": "用户往下滑、点遮罩或按返回键时调用，收到新的开合状态"
    },
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "面板与拖拽条的读屏名称"
    },
    {
      "name": "detents",
      "type": "SheetDetent[]",
      "required": false,
      "doc": "省略时按内容定高。多档时内容按最大档位布局，调用方安排各档位的滚动视口。"
    },
    {
      "name": "detent",
      "type": "SheetDetent",
      "required": false,
      "doc": "现在停在哪一档，由调用方保管。只有一档或按内容定高时不用给"
    },
    {
      "name": "onDetentChange",
      "type": "(detent: SheetDetent) => void",
      "required": false,
      "doc": "用户拖到另一档，或者读屏在拖拽条上换档时调用"
    },
    {
      "name": "grabber",
      "type": "boolean",
      "required": false,
      "doc": "顶上画拖拽条。面板里有关闭或取消时可以不画，往下滑照样能关"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "面板内容，连顶栏、滚动区和底部安全区一起由调用方排"
    }
  ],
  "TouchTabBar": [
    {
      "name": "value",
      "type": "V",
      "required": true,
      "doc": "当前目的地（受控）"
    },
    {
      "name": "tabs",
      "type": "readonly TouchTab<V>[]",
      "required": true,
      "doc": "目的地，从左到右排，2–5 个"
    },
    {
      "name": "onChange",
      "type": "(value: V) => void",
      "required": true,
      "doc": "点按一格时调用，点当前这格也会来（回到顶部由应用决定）"
    },
    {
      "name": "action",
      "type": "TouchTabBarButton",
      "required": false,
      "doc": "右侧单独的一颗圆钮（搜索）。有它时胶囊靠左，两边各占各的位置；格子放不下就收窄"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "外层的布局类，不改颜色和圆角"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "胶囊的 testID；选中块是 `${testID}-lens`"
    }
  ],
  "TouchTabBarAction": [
    {
      "name": "icon",
      "type": "IconName",
      "required": true,
      "doc": "24 的图标"
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "读屏名：圆钮只有图标"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true,
      "doc": "点按时调用"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不可点：变淡，读屏报禁用"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "圆钮的 testID"
    },
    {
      "name": "bottom",
      "type": "number",
      "required": false,
      "doc": "离屏幕底边的距离；默认与 TouchTabBar 同一底线。旁边是系统 tab 栏时传它的底边距（两者底线不同）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "外层的布局类，不改颜色和圆角"
    }
  ],
  "TouchTrigger": [
    {
      "name": "onPress",
      "type": "() => void",
      "required": true,
      "doc": "点一下时调用，在这里打开面板"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名，写「字段：当前值」。给了以后外层就是读屏上的那一颗按钮，里面的触发器不再单独念"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "旧名，改用 `accessibilityLabel`；两个都给时以 `accessibilityLabel` 为准。",
      "deprecated": true,
      "use": "accessibilityLabel"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "doc": "面板开着没有，读屏念「已展开」「已收起」"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "点不开，读屏报禁用。里面的 `SelectTrigger` 跟着变淡；自己画的触发器要自己变淡。在旁边写明原因"
    },
    {
      "name": "block",
      "type": "boolean",
      "required": false,
      "doc": "撑满所在的一行（表单字段）。不给时按内容定宽，要放在横排里，放在竖排里会撑满"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在外层"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "只放布局：宽度、外边距、flex、self"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "拿到外层节点，面板关掉以后把焦点还给它"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "触发器：`SelectTrigger`、筛选芯片，或者自己画的一行"
    }
  ],
  "TouchValueRow": [
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "测试用的标识，挂在整行上"
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "字段名，写在行首；读屏念「字段名：当前值」"
    },
    {
      "name": "value",
      "type": "string",
      "required": false,
      "doc": "当前值；空时显示 placeholder（灰）"
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": false,
      "doc": "没有值时行尾的灰字（「请选择」）"
    },
    {
      "name": "labelAccessory",
      "type": "JSX.Element",
      "required": false,
      "doc": "标签后的小标记（AI 回填）"
    },
    {
      "name": "invalid",
      "type": "boolean",
      "required": false,
      "doc": "没填或填错：字段名换红字，读屏报「无效」。要改什么写在这一组下面（`TouchGroup` 的 `hint`）"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "现在不能改：内容变淡，点不开。在旁边写明原因"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "点这一行时调用，在这里打开选择面板。不给就是只读的一行，没有箭头"
    }
  ],
  "TreeEditor": [
    {
      "name": "field",
      "type": "FilterField",
      "required": true,
      "doc": "筛哪个字段：名字、选项、上限都从它取"
    },
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "字段值，写法同 FilterBar 的 values"
    },
    {
      "name": "onChange",
      "type": "(value: string | undefined) => void",
      "required": true,
      "doc": "值生效时调：多选、树形勾一下就调，文本和区间在提交时调；没有值时给 undefined"
    },
    {
      "name": "onDone",
      "type": "() => void",
      "required": true,
      "doc": "选完、提交或取消，该收起浮层了"
    },
    {
      "name": "anchorWidth",
      "type": "number",
      "required": false,
      "doc": "触发器的外宽；只有单选、多选用它定宽，不在芯片里时不用给"
    },
    {
      "name": "width",
      "type": "number",
      "required": false,
      "doc": "浮层定下的宽（右边放不下时收窄过，dropdownFit）；单选 / 多选按它定宽，不给时（不在芯片里）按 anchorWidth 与选项读得全取大；树形不给时 280"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "编辑器根节点的 testID，默认 `filter-editor-${field.key}`；多选的「应用」「清空」在它后面加 `-apply` / `-clear`"
    },
    {
      "name": "autoFocus",
      "type": "boolean",
      "required": false,
      "doc": "挂上就把键盘焦点放进来，默认 true；直接摆在页面上（不在浮层里）时传 false。MultiEditor 用的是 Combobox，总会拿焦点"
    }
  ]
}

/** 解析不了 props 的组件（画廊显示「见源码」） */
export const UNRESOLVED: string[] = []
