// 由 scripts/ui-api.ts 生成，不要手改：改组件的 props 或 JSDoc 后跑 node scripts/ui-api.ts
export type ApiProp = { name: string; type: string; required: boolean; default?: string; doc?: string }

export const API: Record<string, ApiProp[]> = {
  "AiMark": [
    {
      "name": "state",
      "type": "'rest' | 'think' | 'search' | 'write' | 'done' | 'fail'",
      "required": false,
      "doc": "rest（默认）静止；think 思考、search 查资料、write 输出，循环播放；done 拼成对勾、fail 拼成叉，播一次停住",
      "default": "'rest'"
    },
    {
      "name": "size",
      "type": "number",
      "required": false,
      "doc": "同 Icon 的 size，默认 16。",
      "default": "16"
    },
    {
      "name": "color",
      "type": "ColorToken",
      "required": false,
      "doc": "rest 与 fail 的颜色 token，默认 muted-foreground；其余状态固定用 ai 与 ai-dot",
      "default": "'muted-foreground'"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "图标单独表达含义时给，才会进读屏树。"
    }
  ],
  "Alert": [
    {
      "name": "tone",
      "type": "AlertTone",
      "required": false,
      "default": "'neutral'"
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
      "doc": "正文：一句话文案，或自己排的文字节点"
    },
    {
      "name": "icon",
      "type": "IconName",
      "required": false,
      "doc": "行首图标，默认按语气（info / check / warning / circle-x）；neutral 默认 info"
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
      "doc": "已弃用，改用 `variant=\"inline\"`（component-standard §1：显示形态不用布尔值，改用 variant 或专门的枚举名）；两者都给时以 variant 为准。"
    },
    {
      "name": "dismissible",
      "type": "boolean",
      "required": false,
      "doc": "行尾给一个关闭钮，点了调 onDismiss；提示条显不显示由调用方决定"
    },
    {
      "name": "onDismiss",
      "type": "() => void",
      "required": false
    },
    {
      "name": "dismissLabel",
      "type": "string",
      "required": false,
      "doc": "关闭钮的读屏名，默认「关闭」"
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
      "doc": "xs 嵌入卡内，无底色和内边距；sm 用在窄栏，md 为页面级",
      "default": "'md'"
    },
    {
      "name": "surface",
      "type": "'default' | 'inverse'",
      "required": false,
      "doc": "inverse 放在主色实底上，图标、文字与关闭钮统一使用对应的前景色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "required": false
    },
    {
      "name": "size",
      "type": "number",
      "required": false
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
      "name": "tone",
      "type": "readonly [ColorToken, ColorToken]",
      "required": false,
      "doc": "直接给底色与前景色（优先于 colorSeed / colorIndex），一般不用"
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
      "doc": "给了就是可点头像：整个头像是按钮，桌面悬停、按下叠 hover-tint / selected-tint，触屏按下降到 80% 透明度，不缩放（ADR 0020）， 键盘可聚焦、画焦点环，Enter / 空格触发"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "可点头像的读屏名和桌面提示。不给时读 name，不出提示。"
    },
    {
      "name": "ring",
      "type": "boolean",
      "required": false,
      "doc": "可点头像：桌面悬停时在头像外画一圈品牌色环（外扩 4 点），提示随之外移，和环之间仍留普通提示的间距。头像和名字并排共用悬停态时改给 `ringed`"
    },
    {
      "name": "ringed",
      "type": "boolean",
      "required": false,
      "doc": "由外部完全控制环的显隐（如名字被悬停时头像一起亮），给了就不再跟头像自身的悬停；单给它也会画环，不必再给 `ring`"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "doc": "可点头像打开的是可收起的面板时给：读屏读展开 / 收起"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "doc": "文案由调用方给（库不碰 i18n）"
    },
    {
      "name": "confirmLabel",
      "type": "string",
      "required": true
    },
    {
      "name": "cancelLabel",
      "type": "string",
      "required": true
    },
    {
      "name": "zoomLabel",
      "type": "string",
      "required": true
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
      "name": "busy",
      "type": "boolean",
      "required": false,
      "doc": "确认后调用方在上传：按钮转圈、不可再关"
    },
    {
      "name": "onCancel",
      "type": "() => void",
      "required": true
    },
    {
      "name": "onConfirm",
      "type": "(crop: CropRect) => void",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "Badge": [
    {
      "name": "count",
      "type": "number",
      "required": false,
      "doc": "计数；0 不显示。dot 时不用",
      "default": "0"
    },
    {
      "name": "variant",
      "type": "BadgeVariant",
      "required": false,
      "doc": "计数的样子，默认 soft。叠角（ring）时只亮一个点。"
    },
    {
      "name": "tone",
      "type": "BadgeTone | BadgeDotTone",
      "required": false,
      "doc": "计数的色调，默认 brand；dot 时这里是圆点颜色（BadgeDotTone，默认 brand）",
      "default": "'brand'"
    },
    {
      "name": "dot",
      "type": "boolean",
      "required": false,
      "doc": "圆点模式，显隐由调用方控制。常规提醒点 8pt，桌面图标栏和进行中状态点 6pt。"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "读屏念的完整说法（「3 条待处理留言」），不给就只念数字；dot 单独传意时必给，旁边已有同义文字时省略，避免读屏重复"
    },
    {
      "name": "ring",
      "type": "boolean",
      "required": false,
      "doc": "叠在图标上时用。用带 2pt 描边的点表示非零计数，读屏保留条数。桌面图标栏的点移到图形外，省去描边。"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "BarList": [
    {
      "name": "items",
      "type": "readonly BarListItem[]",
      "required": true
    },
    {
      "name": "labelWidth",
      "type": "number",
      "required": false,
      "doc": "名称列的宽（pt），默认 96；名称放不下截断，悬停看全名"
    },
    {
      "name": "onActiveChange",
      "type": "(index: number | null) => void",
      "required": false,
      "doc": "指向的行变了（移出为 null）"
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
      "doc": "目标线：一条竖虚线贯穿全部行，牌子在上方。没达标的行条换警示色、数值前加记号，默认色是品牌色； 数值单独一列、右对齐，items 换了顺序时整行滑到新位置"
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "禁用后停止响应按压，并向读屏报告禁用状态。"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "提交中：文字前转 loader，期间不可再点（components.md Button「载」）"
    },
    {
      "name": "loadingIcon",
      "type": "IconRender",
      "required": false,
      "doc": "loading 时替换 loader 的图标，拿到尺寸与颜色；占同一个图标槽，文字不移位。不传就是 loader"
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
      "doc": "悬停提示（文字按钮一般不需要；被禁用时说明原因可以用）"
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
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "根节点（交还焦点用）"
    },
    {
      "name": "pressed",
      "type": "boolean",
      "required": false,
      "doc": "打开 / 按下态：它打开的菜单开着时底色常亮（component-standard.md §3 打开）"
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
      "required": true
    },
    {
      "name": "subtitle",
      "type": "string",
      "required": false
    },
    {
      "name": "meta",
      "type": "string",
      "required": false
    },
    {
      "name": "icon",
      "type": "IconRender",
      "required": false
    },
    {
      "name": "actions",
      "type": "JSX.Element",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "subtitleTestID",
      "type": "string",
      "required": false
    }
  ],
  "Card": [
    {
      "name": "variant",
      "type": "CardVariant",
      "required": false,
      "default": "'outline'",
      "doc": "tile 用于 `plane` 上的看板小卡。触控默认圆角 18，带投影，桌面圆角 14，带细描边。 outline 用于同层分组，默认带描边，常规圆角在桌面为 14、触控为 24。 muted 用于说明和空数据框，默认圆角在桌面为 10、触控为 18。 dashed 是「新建」那张卡：虚线框、没有底色，内容居中，圆角和 tile 一样，和其他卡排在一起。"
    },
    {
      "name": "size",
      "type": "CardSize",
      "required": false,
      "default": "'md'",
      "doc": "md / sm 内边距在桌面为 21 / 13，手机默认 16 / 12。手机 md 可用 m-card-inset 调整。xs 用于密集工具卡，内边距 8 × 4，outline 圆角收小。"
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
      "doc": "不加内边距：内容自带行内边距时用（折叠行 DisclosureRow、列表行、通栏分隔的行），只要外框、底色与圆角。 行要裁进圆角时再加 `class=\"overflow-hidden\"`"
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "外框的类。可按的卡片里只写大小和位置（`flex-1`、`w-80`），内容怎么排写 contentClass"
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
      "doc": "只换描边的颜色，标出要处理的那张（严重、提醒）；选中时照样画，加上、去掉时内容不挪位置。只靠颜色看不出来，卡片里还要有文字或图标"
    },
    {
      "name": "classList",
      "type": "Record<string, boolean | null | undefined>",
      "required": false,
      "doc": "随状态切换的类，例如业务高亮 `{ 'bg-selected-tint': lit() }`"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "整张可按：悬停、按下有底色，Tab 能停，回车和空格执行。内容里放库的控件各管各的，按它们不会触发这里，置灰、加载中也一样； 自己写的 `View disabled` 不在此列（按下会落到卡片上），改用库的控件或放进 actions。 点卡片弹气泡：放进 `Popover` 的 trigger，把它给的 `press` 传进来"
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
      "name": "selected",
      "type": "boolean",
      "required": false,
      "doc": "持久选中（当前打开的那张）：中性选中底，读屏念「已选中」"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "doc": "卡片弹出的内容开着（`Popover` 的 `open()`）：底色停在按下那一档，读屏念「已展开」"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不能按：内容变淡，不响应按下和 Tab。actions 和右键照常，要一起停用就给 actions 里的控件也传 disabled"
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
      "doc": "悬停提示：卡片点了会发生什么，或者点不了的原因"
    },
    {
      "name": "onFocus",
      "type": "() => void",
      "required": false,
      "doc": "主按压区拿到 / 失去焦点"
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false
    },
    {
      "name": "onFocusIn",
      "type": "() => void",
      "required": false,
      "doc": "焦点进到卡片里 / 离开卡片：主按压区、内容里的控件、角上的操作都算，在它们之间移动不重复触发"
    },
    {
      "name": "onFocusOut",
      "type": "() => void",
      "required": false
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
      "doc": "可按的卡片给主按压区（按下、读屏、焦点都在它上面），外框是 `${testID}-frame`"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "Cascader": [
    {
      "name": "testID",
      "type": "string",
      "required": true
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
      "required": true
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
      "required": false
    },
    {
      "name": "searchPlaceholder",
      "type": "string",
      "required": false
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
      "required": false
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
    },
    {
      "name": "clearable",
      "type": "boolean",
      "required": false
    },
    {
      "name": "variant",
      "type": "'field' | 'ghost'",
      "required": false,
      "doc": "`ghost`：只有字和 ⌄，悬停才有底，按内容收缩（描述列表里就地改值）"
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
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true
    }
  ],
  "ChartLegend": [
    {
      "name": "items",
      "type": "readonly ChartLegendItem[]",
      "required": true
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
      "required": false
    }
  ],
  "ChatBubble": [
    {
      "name": "side",
      "type": "ChatSide",
      "required": true
    },
    {
      "name": "first",
      "type": "boolean",
      "required": false,
      "doc": "在一组里的位置：first 是组首，气泡外上方写组头（名字，时间按 timePlacement）；组内其余气泡不写。 相邻消息靠发送人的角收小。first、last 都不给时视为独立消息，四角完整，也写组头"
    },
    {
      "name": "last",
      "type": "boolean",
      "required": false
    },
    {
      "name": "variant",
      "type": "'filled' | 'attachment' | 'compact' | 'media'",
      "required": false,
      "doc": "filled（默认）是左右气泡：对方用中性底 bubble-other，我方用皮肤的浅色或深色 bubble-self；消息流不铺底色； attachment 放文件行、音视频、卡片消息：同 filled 的底与内边距，内容直接就是气泡内容（不再嵌一层卡片）； compact 缩小纵向内边距并保留 1pt 描边；media 的单张图片铺到气泡边缘，和正文共用成组圆角",
      "default": "'filled'"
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
      "required": false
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
      "required": false
    },
    {
      "name": "quote",
      "type": "JSX.Element",
      "required": false,
      "doc": "引用块（ChatReplyReference）：在正文之上，单独占一行、撑满气泡的内容宽。没有引用时不给（给了就留出与正文的间距）"
    },
    {
      "name": "current",
      "type": "boolean",
      "required": false,
      "doc": "当前句。传入后切换时保留相同的描边宽度"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "提供时可用鼠标、Return 或 Space 激活"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false
    },
    {
      "name": "tooltip",
      "type": "string",
      "required": false
    },
    {
      "name": "borderClass",
      "type": "string",
      "required": false,
      "doc": "自定义描边颜色类（如 `border-brand`）：给了就沿气泡边描这一圈。描边画在气泡边上、不占位， 不改气泡尺寸，结果晚到也不重排；compact 本来就有描边，只换颜色",
      "default": "'border-border'"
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
      "required": false
    },
    {
      "name": "status",
      "type": "JSX.Element",
      "required": false,
      "doc": "送达状态（ChatDeliveryIndicator size=\"sm\"），在气泡外朝消息区中间的一侧、对着气泡最后一行，只给我方消息"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "required": true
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
      "required": true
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
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "inset",
      "type": "number",
      "required": false,
      "default": "16"
    }
  ],
  "ChatDeliveryIndicator": [
    {
      "name": "status",
      "type": "ChatDeliveryStatus",
      "required": true
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "状态说明（读屏名与悬停提示）：「发送中」「已发送」「已读」；失败时是失败原因"
    },
    {
      "name": "onRetry",
      "type": "() => void",
      "required": false,
      "doc": "失败时点了重发；不给或 retryDisabled 时不可点，但红色标识仍是实色（不跟着淡到 40%）"
    },
    {
      "name": "retryDisabled",
      "type": "boolean",
      "required": false
    },
    {
      "name": "retryLabel",
      "type": "string",
      "required": false,
      "doc": "可重试时的读屏名，如「重试」。未设置或不可重试时读 label"
    },
    {
      "name": "size",
      "type": "'sm' | 'md'",
      "required": false,
      "doc": "sm 用在气泡旁（ChatBubble status，气泡内侧对着最后一行，图标 14）；默认 md（图标 16）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "ChatJumpToLatestButton": [
    {
      "name": "visible",
      "type": "boolean",
      "required": true
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "读屏名与悬停提示，如「回到底部」"
    },
    {
      "name": "text",
      "type": "string",
      "required": false,
      "doc": "胶囊文字，如「3 条新消息」；不给时只有箭头"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "labelTestID",
      "type": "string",
      "required": false,
      "doc": "胶囊文字的 testID"
    },
    {
      "name": "bottomOffset",
      "type": "number",
      "required": false,
      "doc": "离消息流底边的距离（默认 12）；输入区浮在消息流上时让出它的高度",
      "default": "12"
    }
  ],
  "ChatMessage": [
    {
      "name": "side",
      "type": "ChatSide",
      "required": true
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
      "required": false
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
      "doc": "气泡左侧的附加内容，与最后一行居中对齐。送达、失败与重试统一用 ChatBubble 的 status"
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
      "name": "pending",
      "type": "boolean",
      "required": false,
      "doc": "发送中，在辅助功能树标为忙碌，送达状态由气泡里的 ChatDeliveryIndicator 呈现"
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
      "doc": "左右内边距，默认 16（与输入区对齐时由应用给）",
      "default": "16"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "required": false
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false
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
      "required": false
    },
    {
      "name": "onContextMenu",
      "type": "(e: ContextMenuEvent) => void",
      "required": false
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
      "required": false
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false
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
      "required": false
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
      "required": false
    },
    {
      "name": "onDismiss",
      "type": "() => void",
      "required": false,
      "doc": "composer 变体的取消"
    },
    {
      "name": "dismissLabel",
      "type": "string",
      "required": false
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false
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
      "required": false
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
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "ChatSystemPill": [
    {
      "name": "label",
      "type": "string",
      "required": true
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "name": "style",
      "type": "StyleProp<ViewStyle>",
      "required": false,
      "doc": "给浮动的标题栏或输入框留出间距。"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "占位区的测试标识。"
    }
  ],
  "ChatUnreadDivider": [
    {
      "name": "label",
      "type": "string",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "inset",
      "type": "number",
      "required": false,
      "default": "16"
    }
  ],
  "CheckBox": [
    {
      "name": "checked",
      "type": "boolean",
      "required": true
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
      "required": false
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "读屏名（框旁没有可见文字，必须给）"
    },
    {
      "name": "onChange",
      "type": "(checked: boolean) => void",
      "required": true,
      "doc": "回调与勾选家族一致：拿到点击后应有的新值（!checked；半选时为 true）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "CheckMark": [
    {
      "name": "checked",
      "type": "boolean",
      "required": true
    },
    {
      "name": "mixed",
      "type": "boolean",
      "required": false
    }
  ],
  "CheckRow": [
    {
      "name": "checked",
      "type": "boolean",
      "required": true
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
      "required": true
    },
    {
      "name": "onChange",
      "type": "(checked: boolean) => void",
      "required": true
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "文字之外的内容（说明、标签）；不给就只有 label"
    }
  ],
  "Chevron": [
    {
      "name": "open",
      "type": "boolean",
      "required": true
    },
    {
      "name": "size",
      "type": "number",
      "required": false,
      "default": "12"
    },
    {
      "name": "color",
      "type": "ColorToken",
      "required": false,
      "default": "'muted-foreground'"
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
      "required": true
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
      "required": false
    },
    {
      "name": "size",
      "type": "'xs' | 'sm'",
      "required": false,
      "doc": "xs 24（表单里的一组原因、标签）/ sm 28（默认）",
      "default": "'sm'"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "ChoiceList": [
    {
      "name": "options",
      "type": "readonly ChoiceListOption[]",
      "required": true
    },
    {
      "name": "value",
      "type": "readonly string[]",
      "required": true
    },
    {
      "name": "onChange",
      "type": "(value: string[]) => void",
      "required": true
    },
    {
      "name": "mode",
      "type": "'single' | 'multiple' | 'tags'",
      "required": false,
      "doc": "single 单选、multiple 多选、tags 多选并显示已选标签。默认 single。"
    },
    {
      "name": "fallbackNames",
      "type": "Readonly<Record<string, string>>",
      "required": false
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": true
    },
    {
      "name": "emptyText",
      "type": "string",
      "required": true
    },
    {
      "name": "loadingText",
      "type": "string",
      "required": false
    },
    {
      "name": "disabledText",
      "type": "string",
      "required": false
    },
    {
      "name": "heading",
      "type": "string",
      "required": false
    },
    {
      "name": "invalid",
      "type": "boolean",
      "required": false
    },
    {
      "name": "height",
      "type": "number",
      "required": false,
      "default": "220"
    },
    {
      "name": "limit",
      "type": "number",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "ColumnChart": [
    {
      "name": "data",
      "type": "readonly ColumnDatum[]",
      "required": true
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
      "required": true
    },
    {
      "name": "onActiveChange",
      "type": "(index: number | null) => void",
      "required": false,
      "doc": "指向的格变了（移出图为 null）：调用方据此换图上方的读数行，读数行要占固定高度，换字时不跳"
    },
    {
      "name": "emphasis",
      "type": "'elapsed' | 'current' | 'all'",
      "required": false,
      "default": "'elapsed'",
      "doc": "柱子的颜色，整张图只用主题色的深浅：elapsed（默认）到当前格为止是实色、当前格之后（还没到的）淡一档，没有当前格时全部实色 （已发生的实、未到的淡）；current 只有当前格实色、其余淡；all 全部实色"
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
      "required": false
    }
  ],
  "ColumnSettingsButton": [
    {
      "name": "columns",
      "type": "readonly ColumnInfo[]",
      "required": true
    },
    {
      "name": "value",
      "type": "ColumnSettings",
      "required": true
    },
    {
      "name": "locked",
      "type": "readonly string[]",
      "required": false
    },
    {
      "name": "onChange",
      "type": "(next: ColumnSettings) => void",
      "required": true
    },
    {
      "name": "onReset",
      "type": "() => void",
      "required": true
    },
    {
      "name": "density",
      "type": "Signal<TableDensity>",
      "required": false,
      "doc": "给了就在脚部上方出「行高」切换：标准（default）/ 紧凑（compact），持久化由调用方做；切换只回调 default / compact"
    },
    {
      "name": "onDensity",
      "type": "(next: TableDensityValue) => void",
      "required": false,
      "doc": "只回调规范值 default / compact，不会给出旧名 dense"
    },
    {
      "name": "iconOnly",
      "type": "boolean",
      "required": false,
      "doc": "只有图标：放在表头右端（QueryTable headerAccessory）时用，悬停提示与读屏名是「列」"
    },
    {
      "name": "open",
      "type": "Signal<boolean>",
      "required": false,
      "doc": "开合由调用方持有：别处（表头右键菜单）也能打开同一个浮层，浮层仍锚在这个按钮上"
    }
  ],
  "Combobox": [
    {
      "name": "testID",
      "type": "string",
      "required": true
    },
    {
      "name": "options",
      "type": "readonly ComboboxOption[]",
      "required": true
    },
    {
      "name": "value",
      "type": "readonly string[]",
      "required": true
    },
    {
      "name": "multiple",
      "type": "boolean",
      "required": false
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
      "required": false
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false
    },
    {
      "name": "anchorWidth",
      "type": "number",
      "required": false,
      "doc": "锚点宽度；给了 minWidth 时浮层取两者较大值，没给时取它与内容要的宽的较大值（远程搜索 / 加载中 / 没有选项时至少 220），最大 320（minWidth 超过 320 时以 minWidth 为准：自定义的宽行）",
      "default": "0"
    },
    {
      "name": "minWidth",
      "type": "number",
      "required": false,
      "default": "0"
    },
    {
      "name": "matchAnchor",
      "type": "boolean",
      "required": false,
      "doc": "选择框用（SelectMenu）：浮层与触发器同宽，内容放不下才按最长选项加宽（最大 320；触发器本身更宽时随触发器）。 不给时（筛选片这类窄锚点）按锚点与内容要的宽取大，不设固定下限"
    },
    {
      "name": "searchable",
      "type": "boolean",
      "required": false,
      "doc": "是否出搜索行；默认选项多于 10 个才出（小时、页大小这类纯数字列表传 false）"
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
      "doc": "每行 leading 占的宽（含与文字的间距 8；该行不画 leading 时 0）：判断选项文字会不会被截断（截断才出全文提示）与估内容宽时用。 各行不同（按层级缩进的分类）时要给，不给时有 leading 的每行按 24（16 图标 + 8）算 @default 24"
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
      "doc": "行内 label 右侧、行尾勾的左边（接待量、已满）；固定宽度 lane 由调用方给。里面的文字加 `MENU_CURRENT_TEXT`，当前行使用同一正文色"
    },
    {
      "name": "onSearch",
      "type": "(query: string) => void",
      "required": false,
      "doc": "异步搜索（服务端答）：给了就总出搜索行、不在本地过滤，每次输入回调（防抖由调用方做），结果换进 `options`"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "搜索中：搜索行尾转圈，读屏报忙，不出「暂无选项」"
    },
    {
      "name": "status",
      "type": "ComboboxStatus",
      "required": false,
      "doc": "列表顶上的一行提示；给了 `action` 时可用 ↑↓ 落上去、⏎ 执行（重试）"
    },
    {
      "name": "renderOption",
      "type": "(option: ComboboxOption, state: ComboboxOptionState) => JSX.Element",
      "required": false,
      "doc": "自定义行内容，替换 leading / label / trailing；行高（至少 32）、内边距、当前行淡底和行尾勾仍由组合框给，行内文字加 `MENU_CURRENT_TEXT`"
    },
    {
      "name": "rowHeight",
      "type": "(option: ComboboxOption) => number",
      "required": false,
      "default": "32",
      "doc": "自定义行的估高（pt），异步模式用来算列表会不会滚 @default 32"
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
      "required": true
    },
    {
      "name": "options",
      "type": "readonly ComboboxOption[]",
      "required": true
    },
    {
      "name": "value",
      "type": "readonly string[]",
      "required": true
    },
    {
      "name": "multiple",
      "type": "boolean",
      "required": false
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
      "required": false
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false
    },
    {
      "name": "searchable",
      "type": "boolean",
      "required": false,
      "doc": "是否出搜索行；默认选项多于 10 个才出（小时、页大小这类纯数字列表传 false）"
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
      "doc": "每行 leading 占的宽（含与文字的间距 8；该行不画 leading 时 0）：判断选项文字会不会被截断（截断才出全文提示）与估内容宽时用。 各行不同（按层级缩进的分类）时要给，不给时有 leading 的每行按 24（16 图标 + 8）算 @default 24"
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
      "doc": "行内 label 右侧、行尾勾的左边（接待量、已满）；固定宽度 lane 由调用方给。里面的文字加 `MENU_CURRENT_TEXT`，当前行使用同一正文色"
    },
    {
      "name": "onSearch",
      "type": "(query: string) => void",
      "required": false,
      "doc": "异步搜索（服务端答）：给了就总出搜索行、不在本地过滤，每次输入回调（防抖由调用方做），结果换进 `options`"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "搜索中：搜索行尾转圈，读屏报忙，不出「暂无选项」"
    },
    {
      "name": "status",
      "type": "ComboboxStatus",
      "required": false,
      "doc": "列表顶上的一行提示；给了 `action` 时可用 ↑↓ 落上去、⏎ 执行（重试）"
    },
    {
      "name": "renderOption",
      "type": "(option: ComboboxOption, state: ComboboxOptionState) => JSX.Element",
      "required": false,
      "doc": "自定义行内容，替换 leading / label / trailing；行高（至少 32）、内边距、当前行淡底和行尾勾仍由组合框给，行内文字加 `MENU_CURRENT_TEXT`"
    },
    {
      "name": "rowHeight",
      "type": "(option: ComboboxOption) => number",
      "required": false,
      "default": "32",
      "doc": "自定义行的估高（pt），异步模式用来算列表会不会滚 @default 32"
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
      "required": false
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
      "required": true
    },
    {
      "name": "left",
      "type": "ComboAxis",
      "required": false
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
      "required": false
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
      "doc": "图上常驻的数值：key 只标最高、最低和最新（柱只在有负数时标最低）；all 每个都标，挤不下的自动不写；none 不标。默认 key"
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
      "required": true
    },
    {
      "name": "onActiveChange",
      "type": "(index: number | null) => void",
      "required": false,
      "doc": "正在看的格变了。移出后回到方向键选的那一格，没有就是 null；失焦、没有数据时也是 null"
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
      "required": false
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
      "doc": "搜索进行中，搜索框末尾显示加载提示"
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
      "doc": "收起后把键盘焦点交给谁；不给时交还打开前有焦点的视图（平台的模态层自己还）"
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
      "doc": "框里的提示字（「全局搜索」），也是默认读屏名"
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
      "name": "width",
      "type": "number",
      "required": false,
      "doc": "宽度（pt），默认 264",
      "default": "264"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名，默认 label；它其实是打开命令面板的按钮，可以写「命令面板」"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "按钮的 testID"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "关闭命令面板后焦点要回到这里时，把 ref 交给 CommandPalette 的 returnFocus"
    }
  ],
  "ComposerFrame": [
    {
      "name": "focused",
      "type": "boolean",
      "required": false,
      "doc": "编辑器或框里的按钮有焦点：描边换 ring 50% + 15% 光晕。不给时跟内置输入框的焦点走"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "输入区禁用：底换 secondary、去掉描边，内置输入框不可编辑、chip 不能删、内置发送不可点； leading / trailing / footer 里应用自己的按钮不受影响（会话已结束时的「发起会话」）"
    },
    {
      "name": "align",
      "type": "'end' | 'center'",
      "required": false,
      "doc": "一行里各件的纵向对齐：end（默认，输入长高时按钮留在末行）/ center（固定一行高的收起态）"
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
      "doc": "可删的引用 chip，排在输入上方"
    },
    {
      "name": "onRemoveChip",
      "type": "(id: string) => void",
      "required": false
    },
    {
      "name": "removeChipLabel",
      "type": "string",
      "required": false,
      "doc": "chip 删除钮的读屏名，默认「移除」"
    },
    {
      "name": "header",
      "type": "JSX.Element",
      "required": false,
      "doc": "chip 区下方、输入上方的自由内容（引用条、待发附件）"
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
      "name": "stacked",
      "type": "boolean",
      "required": false,
      "doc": "竖排：chip 与 header、输入、footer 上下排，leading / trailing / 内置发送不显示；默认横排一行"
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
      "doc": "底部一行的宽（窄时应用可以藏掉发送提示）"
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
      "doc": "内置输入框的值（受控）；给了 children 时不用"
    },
    {
      "name": "onChange",
      "type": "(value: string) => void",
      "required": false
    },
    {
      "name": "onSubmit",
      "type": "() => void",
      "required": false,
      "doc": "Return 提交（Shift+Return 换行）；能不能发由应用判断"
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": false
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "内置输入框的读屏名，默认同 placeholder"
    },
    {
      "name": "inputRef",
      "type": "(node: InputRef) => void",
      "required": false
    },
    {
      "name": "maxHeight",
      "type": "number",
      "required": false,
      "doc": "内置输入框随内容长高的上限（pt），超过后内部滚动",
      "default": "108"
    },
    {
      "name": "onSend",
      "type": "() => void",
      "required": false,
      "doc": "给了就在行尾放内置发送钮（主色圆钮）"
    },
    {
      "name": "sendLabel",
      "type": "string",
      "required": false,
      "doc": "发送钮读屏名，默认「发送」"
    },
    {
      "name": "sendIcon",
      "type": "IconName",
      "required": false,
      "doc": "发送钮图标，默认 send",
      "default": "'send'"
    },
    {
      "name": "canSend",
      "type": "boolean",
      "required": false,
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
      "required": false
    },
    {
      "name": "stopLabel",
      "type": "string",
      "required": false,
      "doc": "停止钮读屏名，默认「停止」"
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
      "doc": "根节点；输入 `${testID}-input`、发送 `${testID}-send`、停止 `${testID}-stop`、chip 区 `${testID}-chips`、chip `${testID}-chip`、删除 `${testID}-chip-remove`"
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
      "required": true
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
      "required": false
    },
    {
      "name": "surface",
      "type": "MotionSurface",
      "required": false
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "(shown: Accessor<T>) => JSX.Element",
      "required": true
    }
  ],
  "ContextMenuHost": [],
  "CopyButton": [
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "写进剪贴板的值；空串不复制"
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "读屏名与悬停提示，默认「复制」"
    },
    {
      "name": "copiedLabel",
      "type": "string",
      "required": false,
      "doc": "复制成功后 1.5 秒内的读屏名，手机也是成功 toast 的文案；默认「已复制」"
    },
    {
      "name": "onError",
      "type": "(error: unknown) => void",
      "required": false,
      "doc": "复制失败时通知调用方；不会显示成功对勾"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "读屏名：「复制 客户 ID」；默认「复制」"
    },
    {
      "name": "copiedLabel",
      "type": "string",
      "required": false,
      "doc": "复制成功后 1.5 秒内的读屏名与提示，默认「已复制」"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局逃生口（flex、宽、外边距），不改颜色"
    },
    {
      "name": "iconSide",
      "type": "'start' | 'end'",
      "required": false,
      "doc": "复制图标在文字前还是后（默认 end）。值靠右对齐时（DescriptionList spread）放 start：平时透明的图标占位不把值从右缘推开"
    }
  ],
  "DateRangeEditor": [
    {
      "name": "testID",
      "type": "string",
      "required": true
    },
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "`start,end`：日期 `YYYY-MM-DD`，带时间时 `YYYY-MM-DD HH:mm`"
    },
    {
      "name": "withTime",
      "type": "boolean",
      "required": false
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
      "doc": "草稿（同 `value` 的格式）不合法时「应用」置灰"
    },
    {
      "name": "presets",
      "type": "readonly DatePreset[]",
      "required": true,
      "doc": "空数组时不渲染快捷区间一行"
    },
    {
      "name": "onApply",
      "type": "(value: string | undefined) => void",
      "required": true
    },
    {
      "name": "footnote",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "DescriptionItem": [
    {
      "name": "label",
      "type": "string",
      "required": true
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
      "doc": "值后跟一个小复制钮（悬停整行或键盘聚焦才出现，复制后打勾 1.5 秒），复制的是这个值；空串不出"
    },
    {
      "name": "copyLabel",
      "type": "string",
      "required": false,
      "doc": "复制钮的读屏名，默认「复制 + 标签」（「复制客户 ID」）：同一列表里多个复制钮读屏分得开"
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
      "doc": "标签前的图标（13，三级灰，比标签再退一档）：spread 布局里每行一个，帮着扫读；rows / tiles 不画"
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
      "required": false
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
      "doc": "default（默认）行高 20（文字行与带标签的行一样高）、行间 6，右栏与详情；compact 行高 18、行间 2，预览块、卡片里的几行纯文字（有 Tag 的行用默认）。 `'comfortable'` 是 default 的旧名（已弃用，改用 default），仍可用、效果相同"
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
      "doc": "rows（默认）：标签列定宽在左、值在右，一行一项。 tiles：两列浅灰小块，标签（11 淡灰）在上、值（13 中等字重）在下，同一行的块等高；`span={2}` 的项占满一行。 用在右栏头部这类「几个关键事实」：比一长串 label / value 行松，扫一眼就找到（如注册时间、当地时间）。 spread：属性行，图标 + 淡灰标签靠左、值（12 中等字重）靠右端，值长时在右侧折行（如会话的状态、来源）； 用在右栏分区里的元信息，标签不用定宽，窄栏里也不会被值挤成两截",
      "default": "'rows'"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "Dialog": [
    {
      "name": "open",
      "type": "boolean",
      "required": true,
      "doc": "开着吗（受控）。关闭时先播退场（卡片 popOut + 遮罩淡出），播完才卸载"
    },
    {
      "name": "onClose",
      "type": "(reason: DialogCloseReason) => void",
      "required": true,
      "doc": "用户想关（Esc、点遮罩）；`dismissible` 为 false 时不会调用（提交中不可关）"
    },
    {
      "name": "title",
      "type": "string",
      "required": true
    },
    {
      "name": "description",
      "type": "string",
      "required": false,
      "doc": "标题下一行说明（12 muted），也是读屏的描述"
    },
    {
      "name": "icon",
      "type": "IconName",
      "required": false,
      "doc": "标题前的图标（确认型弹窗的警示）；颜色跟 tone"
    },
    {
      "name": "tone",
      "type": "'default' | 'warning' | 'destructive'",
      "required": false,
      "doc": "图标语义色：warning 黄、destructive 红；默认 foreground"
    },
    {
      "name": "width",
      "type": "'sm' | 'md' | 'lg' | number",
      "required": false,
      "doc": "宽：sm 420（确认）、md 480（默认，短表单）、lg 640（长表单、列表）；或点数"
    },
    {
      "name": "dismissible",
      "type": "boolean",
      "required": false,
      "doc": "默认 true；提交中给 false：Esc 与遮罩不关"
    },
    {
      "name": "role",
      "type": "'dialog' | 'alertdialog'",
      "required": false,
      "doc": "确认、警示类用 alertdialog（读屏会立刻读出标题与说明）"
    },
    {
      "name": "header",
      "type": "JSX.Element",
      "required": false,
      "doc": "换掉默认的标题行（图标 + 标题 + 说明）：标题旁要放标签、翻页、倒计时这类东西时用；`title` 仍是读屏名。 关于面板这种居中排版也用它"
    },
    {
      "name": "returnFocus",
      "type": "() => ViewRef | undefined",
      "required": false,
      "doc": "关闭后把键盘焦点还给谁；不给时还给打开前有焦点的视图（平台的模态层自己还）"
    },
    {
      "name": "footer",
      "type": "JSX.Element",
      "required": false,
      "doc": "底部按钮行（右对齐）；不给就没有按钮行"
    },
    {
      "name": "footerHint",
      "type": "string",
      "required": false,
      "doc": "按钮行左侧的一句话（「确认」点不了的原因）：禁用按钮的悬停提示键盘和手机都看不到，所以写在这里"
    },
    {
      "name": "bodyScroll",
      "type": "boolean",
      "required": false,
      "doc": "正文是否由对话框滚动，默认 true。正文已经有自己的滚动容器时传 false，标题与按钮仍固定。"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "正文：放在可滚动区里（窗口矮时只滚正文，标题与按钮行不动），边缘渐隐"
    }
  ],
  "DialogPanel": [
    {
      "name": "onClose",
      "type": "(reason: DialogCloseReason) => void",
      "required": true,
      "doc": "用户想关（Esc、点遮罩）；`dismissible` 为 false 时不会调用（提交中不可关）"
    },
    {
      "name": "title",
      "type": "string",
      "required": true
    },
    {
      "name": "description",
      "type": "string",
      "required": false,
      "doc": "标题下一行说明（12 muted），也是读屏的描述"
    },
    {
      "name": "icon",
      "type": "IconName",
      "required": false,
      "doc": "标题前的图标（确认型弹窗的警示）；颜色跟 tone"
    },
    {
      "name": "tone",
      "type": "'default' | 'warning' | 'destructive'",
      "required": false,
      "doc": "图标语义色：warning 黄、destructive 红；默认 foreground"
    },
    {
      "name": "width",
      "type": "'sm' | 'md' | 'lg' | number",
      "required": false,
      "doc": "宽：sm 420（确认）、md 480（默认，短表单）、lg 640（长表单、列表）；或点数"
    },
    {
      "name": "dismissible",
      "type": "boolean",
      "required": false,
      "doc": "默认 true；提交中给 false：Esc 与遮罩不关"
    },
    {
      "name": "role",
      "type": "'dialog' | 'alertdialog'",
      "required": false,
      "doc": "确认、警示类用 alertdialog（读屏会立刻读出标题与说明）"
    },
    {
      "name": "header",
      "type": "JSX.Element",
      "required": false,
      "doc": "换掉默认的标题行（图标 + 标题 + 说明）：标题旁要放标签、翻页、倒计时这类东西时用；`title` 仍是读屏名。 关于面板这种居中排版也用它"
    },
    {
      "name": "returnFocus",
      "type": "() => ViewRef | undefined",
      "required": false,
      "doc": "关闭后把键盘焦点还给谁；不给时还给打开前有焦点的视图（平台的模态层自己还）"
    },
    {
      "name": "footer",
      "type": "JSX.Element",
      "required": false,
      "doc": "底部按钮行（右对齐）；不给就没有按钮行"
    },
    {
      "name": "footerHint",
      "type": "string",
      "required": false,
      "doc": "按钮行左侧的一句话（「确认」点不了的原因）：禁用按钮的悬停提示键盘和手机都看不到，所以写在这里"
    },
    {
      "name": "bodyScroll",
      "type": "boolean",
      "required": false,
      "doc": "正文是否由对话框滚动，默认 true。正文已经有自己的滚动容器时传 false，标题与按钮仍固定。"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "正文：放在可滚动区里（窗口矮时只滚正文，标题与按钮行不动），边缘渐隐"
    },
    {
      "name": "leave",
      "type": "Leave",
      "required": false,
      "doc": "外层 Presence 给的退场句柄：调用方自己用 Presence 挂载时传（值在关闭期间仍要显示的场景）"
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
      "required": true
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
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
      "doc": "标题前的图标或任意节点（图标 13 / 14，`muted-foreground`）"
    },
    {
      "name": "count",
      "type": "number",
      "required": false,
      "doc": "标题后的条数（等宽数字、说明色，读屏名带上它）：`group` 前面画一个分隔圆点，与标题同字同色， 其余变体只写数字（12pt）。不给不显示；要藏掉 0 由调用方传 undefined。testID 是 `<testID>-count`"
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
      "name": "testID",
      "type": "string",
      "required": false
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
      "name": "variant",
      "type": "DisclosureVariant",
      "required": false,
      "doc": "和上面 Disclosure 的 variant 一致，默认 `default`",
      "default": "'default'"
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
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "DisclosureRow": [
    {
      "name": "expanded",
      "type": "boolean",
      "required": true
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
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
      "required": false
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
      "required": false
    },
    {
      "name": "length",
      "type": "'sm' | 'md'",
      "required": false,
      "doc": "竖向线的定长：`sm` 12、`md` 16，在父行交叉轴居中；不给就撑满父行高度"
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "type": "DockAreaProps['renderToolbar']",
      "required": false,
      "doc": "页签栏末尾的工具栏，贴页签栏右端，不跟着页签走"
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
      "name": "compact",
      "type": "DockAreaProps['compact']",
      "required": false,
      "doc": "true 时只显示一个组；默认宽度不足 600 时自动进入。工作台传 false"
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
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "doc": "面板全称"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "default": "'dock-drag-preview'"
    }
  ],
  "DockDropIndicator": [
    {
      "name": "testID",
      "type": "string",
      "required": false,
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
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "面板全称：读屏名与悬停提示"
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
      "doc": "图标右上角亮一个点，提示的是什么跟在读屏名和悬停提示后面"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "onContextMenu",
      "type": "(event: ContextMenuEvent) => void",
      "required": false,
      "doc": "页签的右键菜单"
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
      "required": false
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "itemTestID",
      "type": "(value: T) => string",
      "required": false
    },
    {
      "name": "groupTestID",
      "type": "(first: T) => string",
      "required": false,
      "doc": "连体条目的 testID，参数是第一个面板"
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
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "布局类，只在给了 labels 时用，默认 flex-1"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "doc": "所在区域的宽度（调用方量好传进来）；0 表示还没量到",
      "default": "0"
    },
    {
      "name": "onWidthChange",
      "type": "(width: number) => void",
      "required": false
    },
    {
      "name": "minWidth",
      "type": "number",
      "required": false
    },
    {
      "name": "pageMin",
      "type": "number",
      "required": false,
      "doc": "左侧至少给页面留的宽度"
    },
    {
      "name": "handleAccessibilityLabel",
      "type": "string",
      "required": false
    },
    {
      "name": "leave",
      "type": "Leave",
      "required": false
    },
    {
      "name": "surfaceRef",
      "type": "(node: ViewRef) => void",
      "required": false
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
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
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
      "required": false
    },
    {
      "name": "stepper",
      "type": "DrawerStepper",
      "required": false
    },
    {
      "name": "closeLabel",
      "type": "string",
      "required": true
    },
    {
      "name": "onClose",
      "type": "() => void",
      "required": true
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
      "doc": "与触发器对齐，默认 end：这些菜单都在窗口右侧，靠右不出界"
    },
    {
      "name": "offset",
      "type": "number",
      "required": false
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
      "name": "icon",
      "type": "IconName | ImageAsset",
      "required": false,
      "doc": "库图标名，或应用自己的图标资源（单色 SVG，按次要色着色）"
    },
    {
      "name": "iconSize",
      "type": "number",
      "required": false,
      "doc": "图标边长，缺省随 size 档（sm 20、md 28；触屏 28、40）"
    },
    {
      "name": "illustration",
      "type": "JSX.Element",
      "required": false,
      "doc": "插画：代替图标徽记放在标题上方（会话区欢迎页那种整块示意图）。插画是装饰，留在应用里画，库只管位置与间距； 给了就不画 icon"
    },
    {
      "name": "art",
      "type": "EmptyArt",
      "required": false,
      "doc": "桌面的库内灰阶插画，代替图标放在标题上方；不传或 false 不画。md 画整页大号，sm 画小号； 触控端不画（仍是图标）。给了 illustration 时不画"
    },
    {
      "name": "title",
      "type": "string",
      "required": true
    },
    {
      "name": "description",
      "type": "string",
      "required": false
    },
    {
      "name": "action",
      "type": "JSX.Element",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "size",
      "type": "'inline' | 'sm' | 'md'",
      "required": false,
      "doc": "md 整页（默认，撑满、上下等距居中）；sm 放在右栏分区、浮层、列表里——不撑满、边距小一档，图标块小一档。inline 只显示一行标题，放在还有其它内容的列表分区"
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    }
  ],
  "Enter": [
    {
      "name": "spec",
      "type": "MotionSpec",
      "required": true
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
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
      "doc": "错误文字：警示图标 + 红字，不只靠控件的红边（HIG：不只靠颜色）；空串 / undefined 不显示"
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
      "doc": "vertical（默认）：标签在上，表单与右栏 horizontal：标签在左定宽（默认 96）。手机放不下 160pt 控件时标签移到上方"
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
      "doc": "sm：右栏、浮层里（标签 caption 12pt）；md（默认）：对话框、设置页（标签 small 12pt）"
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
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "FilterBar": [
    {
      "name": "fields",
      "type": "FilterField[]",
      "required": true
    },
    {
      "name": "values",
      "type": "FilterValues",
      "required": true
    },
    {
      "name": "onChange",
      "type": "(values: FilterValues) => void",
      "required": true
    },
    {
      "name": "mode",
      "type": "'inline' | 'collapsed'",
      "required": false,
      "doc": "inline（默认）平铺字段，放不下的芯片收进「更多」。collapsed 用两步选择器添加条件，只显示生效条件。 两种模式都可提供关键词搜索。模式在创建时读取。"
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
      "doc": "关键词框选中的字段，由调用方保存。collapsed 模式还需提供 onKeywordField 才显示关键词框。"
    },
    {
      "name": "onKeywordField",
      "type": "(key: string) => void",
      "required": false
    },
    {
      "name": "keywordRef",
      "type": "(node: InputRef) => void",
      "required": false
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
      "required": false
    },
    {
      "name": "refreshing",
      "type": "boolean",
      "required": false
    },
    {
      "name": "onClear",
      "type": "() => void",
      "required": false
    },
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false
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
      "required": true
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
      "required": true
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "required": true
    },
    {
      "name": "onChange",
      "type": "(value: string | undefined) => void",
      "required": true
    },
    {
      "name": "onRemove",
      "type": "() => void",
      "required": true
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
      "required": false
    },
    {
      "name": "onChange",
      "type": "(value: FixedTextValue) => void",
      "required": false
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
      "doc": "两段都空时跟在固定文字后面的提示"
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
      "doc": "不可编辑，仍可选中和复制整句"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
    },
    {
      "name": "invalid",
      "type": "boolean",
      "required": false
    },
    {
      "name": "autoFocus",
      "type": "boolean",
      "required": false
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
      "required": false
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false
    },
    {
      "name": "onFocus",
      "type": "() => void",
      "required": false
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false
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
      "name": "surface",
      "type": "'glass' | 'panel' | 'compact'",
      "required": false,
      "doc": "glass 通知卡；panel 不透明的操作面板；compact 单个选区操作"
    },
    {
      "name": "leave",
      "type": "Leave",
      "required": true,
      "doc": "与 Presence 共用退场生命周期"
    },
    {
      "name": "onCancel",
      "type": "() => void",
      "required": false,
      "doc": "只在传入时监听；来电卡不接管 Esc 或点外事件"
    },
    {
      "name": "onPressOutside",
      "type": "(event: { pagePosition: Point }) => void",
      "required": false
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true
    }
  ],
  "FocusRegion": [
    {
      "name": "id",
      "type": "string",
      "required": true,
      "doc": "区域的身份（同一时刻激活的区域里唯一；保活隐藏的页面可以有同名的）"
    },
    {
      "name": "order",
      "type": "number",
      "required": true,
      "doc": "F6 的先后（小的在前）"
    },
    {
      "name": "entry",
      "type": "FocusEntry",
      "required": true,
      "doc": "进区域时焦点落在哪（当前页的导航项、选中的分段、第一个示例的页签）"
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true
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
      "required": false
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "提交中：提交按钮转圈，两个按钮都不可点"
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
      "doc": "两个按钮都禁用（保存中、但不想转圈时）"
    },
    {
      "name": "quietWhenDisabled",
      "type": "boolean",
      "required": false,
      "doc": "提交不可点时用 secondary 外观、可点时才是主色（嵌在输入框底栏里的表单：空着或没改动时不抢眼）"
    },
    {
      "name": "destructive",
      "type": "boolean",
      "required": false,
      "doc": "提交是删除、驳回这类不可逆动作：红色主按钮"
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
      "required": false
    },
    {
      "name": "cancelDisabled",
      "type": "boolean",
      "required": false,
      "doc": "只禁取消（没有改动时取消无意义）"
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
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "FormGroup": [
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "title",
      "type": "string",
      "required": false
    },
    {
      "name": "hint",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "FormPane": [
    {
      "name": "variant",
      "type": "FormPaneVariant",
      "required": false,
      "default": "'page'",
      "doc": ""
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
      "required": false
    },
    {
      "name": "label",
      "type": "string",
      "required": false
    },
    {
      "name": "description",
      "type": "string",
      "required": false
    },
    {
      "name": "detail",
      "type": "string",
      "required": false
    },
    {
      "name": "trailing",
      "type": "JSX.Element",
      "required": false
    },
    {
      "name": "content",
      "type": "JSX.Element",
      "required": false
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false
    },
    {
      "name": "error",
      "type": "string | null",
      "required": false
    },
    {
      "name": "errorTestID",
      "type": "string",
      "required": false
    },
    {
      "name": "required",
      "type": "boolean",
      "required": false
    },
    {
      "name": "highlighted",
      "type": "boolean",
      "required": false
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false
    }
  ],
  "GrowMenu": [
    {
      "name": "open",
      "type": "boolean",
      "required": true
    },
    {
      "name": "onClose",
      "type": "() => void",
      "required": true
    },
    {
      "name": "items",
      "type": "readonly GrowMenuEntry[]",
      "required": true
    },
    {
      "name": "footer",
      "type": "JSX.Element",
      "required": false,
      "doc": "面板底部那一行：与触发行同一个位置、同一个内容，按下收起（向上长时用；向下展开时不给）"
    },
    {
      "name": "left",
      "type": "number",
      "required": false,
      "doc": "面板在窗口里的位置与宽度。向上长（侧栏底部的账号行）：给 left + bottom，底边对齐触发行； 向下展开（工具栏右侧的坐席入口，ADR 0028）：给 top + right，顶边落在触发器下方、右缘对齐触发器，子菜单改从面板左侧弹出"
    },
    {
      "name": "bottom",
      "type": "number",
      "required": false
    },
    {
      "name": "top",
      "type": "number",
      "required": false
    },
    {
      "name": "right",
      "type": "number",
      "required": false
    },
    {
      "name": "width",
      "type": "number",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "returnFocus",
      "type": "() => ViewRef | undefined",
      "required": false,
      "doc": "收起后把键盘焦点交还的触发元素（WCAG 2.4.3：焦点回到触发点，与 DropdownMenu 一致）"
    },
    {
      "name": "focusFirst",
      "type": "boolean",
      "required": false,
      "doc": "打开后把焦点放到第一个可用行（显示当前行）：键盘（Enter / Space，`PressEvent.clickCount === 0`）打开时给 true， 同 DropdownMenu；指针打开时不给，macOS 菜单不预先高亮（2026-11-27 组件交互复评：键盘打开后看不到当前行）"
    }
  ],
  "GrowMenuFooter": [
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": true,
      "doc": "行首：和触发行同一个头像 / 图标（28）"
    },
    {
      "name": "title",
      "type": "string",
      "required": true
    },
    {
      "name": "subtitle",
      "type": "PartedText",
      "required": false,
      "doc": "副行（状态与时长）；几段时传数组，段间画分隔圆点"
    },
    {
      "name": "subtitleTone",
      "type": "'muted' | 'warning'",
      "required": false,
      "doc": "副行的语气：warning 是连接中断这类要注意的状态"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true,
      "doc": "按下收起菜单"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "GrowMenuTrigger": [
    {
      "name": "label",
      "type": "string",
      "required": true
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false
    },
    {
      "name": "footer",
      "type": "boolean",
      "required": false,
      "doc": "菜单内的收起行，焦点提示左右各内缩 4pt、上下各 4pt。"
    },
    {
      "name": "inset",
      "type": "number",
      "required": false,
      "doc": "内容左内缩，触发行默认 4pt，菜单底行默认 12pt（行区内缩 4 + 行内边距 8）。原地展开时可传触发内容的实际偏移。"
    },
    {
      "name": "size",
      "type": "'sm' | 'md' | 'lg'",
      "required": false,
      "doc": "sm 28 紧凑入口、md 32 侧栏行、lg 36（图标栏的格：菜单底行与 36 格同高同心）"
    },
    {
      "name": "onPress",
      "type": "(event: PressEvent) => void",
      "required": true
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "自定义状态点、文字、计时和箭头；不额外包 Text"
    }
  ],
  "HelpTip": [
    {
      "name": "text",
      "type": "string",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "Highlight": [
    {
      "name": "text",
      "type": "string",
      "required": true
    },
    {
      "name": "keyword",
      "type": "string",
      "required": false
    },
    {
      "name": "lines",
      "type": "1 | 2",
      "required": false,
      "doc": "最多显示的行数，默认 1 行。"
    },
    {
      "name": "showFullText",
      "type": "boolean",
      "required": false,
      "doc": "文字截断时，悬停显示全文。已有整行预览时无需开启。"
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "default": "'bottom'"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "Icon": [
    {
      "name": "name",
      "type": "IconName",
      "required": true
    },
    {
      "name": "size",
      "type": "number",
      "required": false,
      "default": "16"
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
      "required": false
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false
    }
  ],
  "IconBadge": [
    {
      "name": "icon",
      "type": "IconName | IconRender",
      "required": true
    },
    {
      "name": "tone",
      "type": "IconBadgeTone",
      "required": false,
      "default": "'neutral'"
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
      "required": false
    },
    {
      "name": "label",
      "type": "string",
      "required": false,
      "doc": "与文字并排时作装饰；独立表达含义时给读屏名"
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "doc": "按下 / 打开态：底色常亮、图标变 foreground；切换时图标 0.8 → 1 弹一下（MOTION.toggle，确认生效）"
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
      "required": false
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
      "required": false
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
      "required": false
    },
    {
      "name": "dot",
      "type": "boolean",
      "required": false,
      "doc": "右上角 6pt 的 brand 提示点（有新结果待看，如导出完成）；不带数字，数字用 Badge"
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
      "doc": "不进 Tab 顺序（工具栏里由方向键走的项、悬停才出现的钮）"
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false
    },
    {
      "name": "onFocus",
      "type": "() => void",
      "required": false
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false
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
  "InlineAction": [
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "读屏名；内容可以有分段字重与外部字阶"
    },
    {
      "name": "tooltip",
      "type": "string",
      "required": false
    },
    {
      "name": "padded",
      "type": "boolean",
      "required": false,
      "doc": "默认左右各 6pt 底色内边距、向外挂出（文字与上下文字对齐）；整块自己排版时关闭"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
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
      "required": true
    },
    {
      "name": "tone",
      "type": "'brand' | 'neutral' | 'inverse'",
      "required": false,
      "doc": "默认品牌链接色；次要资料用正文色，品牌实底用反色，始终保留下划线"
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "Kbd": [
    {
      "name": "children",
      "type": "string",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "bare",
      "type": "boolean",
      "required": false
    },
    {
      "name": "surface",
      "type": "'default' | 'inverse' | 'raised'",
      "required": false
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
      "required": true
    },
    {
      "name": "values",
      "type": "FilterValues",
      "required": true
    },
    {
      "name": "onSearch",
      "type": "(values: FilterValues) => void",
      "required": true,
      "doc": "回车、清空时：文本字段只保留选中的那一个"
    },
    {
      "name": "inputRef",
      "type": "(node: InputRef) => void",
      "required": false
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
      "required": true
    },
    {
      "name": "value",
      "type": "T",
      "required": true
    },
    {
      "name": "onChange",
      "type": "(value: T) => void",
      "required": true
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "整组的读屏名"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "required": true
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
      "doc": "读屏里每一格的说法；整张图读成「名称：第一格；第二格…」"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true
    },
    {
      "name": "onActiveChange",
      "type": "(index: number | null) => void",
      "required": false,
      "doc": "指向的格变了（移出图为 null）：调用方据此换图上方的读数行（占固定高度，换字不跳）"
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
      "required": false
    }
  ],
  "ListActionRow": [
    {
      "name": "title",
      "type": "string",
      "required": true
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true
    },
    {
      "name": "action",
      "type": "JSX.Element",
      "required": true,
      "doc": "行尾的独立操作（删除、移除）：一般是 `IconButton size=\"xs\"`；和行本体并排，不套在行按钮里"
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
      "required": false
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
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
      "required": false
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    }
  ],
  "ListBox": [
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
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
      "doc": "首行行尾的时间，调用方按分组格式化好（已按天分组时只写时分）"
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
      "doc": "自适应高度的复合行底部信息，例如快捷键。行尾操作与它并排，悬停和聚焦都不会改变上方正文的可用宽度。"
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
      "doc": "勾选、计数、状态：固定宽的 lane，不随内容挤动文字；在主点击区之内"
    },
    {
      "name": "trailingWidth",
      "type": "number",
      "required": false,
      "default": "16",
      "doc": "trailing 那条 lane 的宽"
    },
    {
      "name": "actions",
      "type": "JSX.Element",
      "required": false,
      "doc": "独立操作（编辑、删除、排序）：一般是 `IconButton`。渲染在主点击区之外、同一行的右端，按下不触发行的 onPress， 各自是 Tab 停靠点；默认悬停或行内有焦点时才显现（revealActions）。悬停才显现时浮在内容上、垫与行同色的底（底色取容器的 SurfaceToneContext），内容不让位、不重排； 常显（always、手机）时主点击区给它让出宽度，文字不钻到按钮底下"
    },
    {
      "name": "revealActions",
      "type": "'hover' | 'always'",
      "required": false,
      "doc": "桌面端操作何时显现：hover（默认，悬停或行内有焦点时）/ always（常显）；手机常显"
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
      "doc": "持久选中（多选、当前打开的项）：中性 selected-tint 底（ADR 0028：选中不带品牌色，颜色只给状态），读屏念「已选中」"
    },
    {
      "name": "flush",
      "type": "boolean",
      "required": false,
      "doc": "需要整行贴边时使用。无圆角，不内缩，行间分隔由调用方画。 选中是比 selected-tint 浅一档的中性底（row-selected），不加左缘竖条（ADR 0035）"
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
      "doc": "current 的样子。subtle（默认）：highlight 淡底，只做业务定位，和 selected 同时给时按 selected 画。 strong：menu-current 淡品牌底（不加内环，同菜单当前行），行是建议列表里唯一的键盘当前项指示时用（行不拿焦点、没有焦点环可依靠）； 不被 selected 盖住，标题与副文案换 menu-current-foreground，复合模式（content）里的文字与图标由调用方按 current 换成 menu-current-foreground"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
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
      "doc": "button（默认，有 onPress 时）/ link（打开外部页面）"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false
    },
    {
      "name": "selectOnPress",
      "type": "boolean",
      "required": false,
      "doc": "按下就选中的主从列表（左列表右详情）：不画按下底。按下底叠在悬停底上比选中底深一档，松手又回落到选中底，切换时闪一下灰； 这类行按下立刻变选中，选中底本身就是反馈"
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
      "name": "onFocus",
      "type": "() => void",
      "required": false,
      "doc": "主点击区拿到 / 失去键盘焦点"
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false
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
      "doc": "给主点击区（按下、读屏、焦点都在它上面）"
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
      "doc": "下一页正在加载：按钮转圈并禁用；失败行的重试按钮同样转圈。"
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
      "required": false
    },
    {
      "name": "placement",
      "type": "'top' | 'bottom'",
      "required": false,
      "doc": "菜单落在内容哪一侧，默认下（放不下换到上）",
      "default": "'bottom'"
    },
    {
      "name": "scrim",
      "type": "boolean",
      "required": false,
      "doc": "是否压暗内容以外的屏幕，默认压暗；false 时不画蒙层（聊天消息这类整屏都是内容的场景），点外面照样收起",
      "default": "true"
    },
    {
      "name": "inverse",
      "type": "boolean",
      "required": false,
      "doc": "菜单面反色（浅色模式深底白字、深色模式浅底黑字，微信长按消息的样子）：不压蒙层时菜单要和聊天背景拉开"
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
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "读屏名：文件名，没有就写类型（「图片」「视频」）"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false
    },
    {
      "name": "selected",
      "type": "boolean",
      "required": false,
      "doc": "在一组可选项里（查看器底部的缩略图条）时给 boolean：当前项画 2pt 前景色内描边、读屏读 selected； 其余项压到 50%，悬停恢复。不传表示不在选择组里（消息里的图片）"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "不可点：不响应按下、不进 Tab 顺序，读屏读 disabled；外观压到 50%"
    },
    {
      "name": "radius",
      "type": "MediaButtonRadius",
      "required": false,
      "default": "r-control-md",
      "doc": "省略时跟随 r-control-md，桌面默认 10。显式传 lg / md 固定为 10 / 8，贴着气泡裁切边的图片给 none。"
    },
    {
      "name": "framed",
      "type": "boolean",
      "required": false,
      "doc": "1pt 描边框住图片：浅色图片放在浅底上（相册缩略图）时给，图不会被描边挤小"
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
      "required": false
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
      "doc": "叠在媒体上、居中的其他内容：上传失败重试的说明、过期提示。只是装饰，整张卡才是按钮；播放标记用 play"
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
      "required": false
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false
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
      "required": true
    },
    {
      "name": "actions",
      "type": "readonly MediaViewerAction[]",
      "required": false,
      "doc": "针对当前项的操作（在浏览器中打开、保存）：桌面排在顶栏关闭钮前，手机长按图片从底部操作表选"
    },
    {
      "name": "chromeInset",
      "type": "{ height: number; left: number }",
      "required": false,
      "doc": "桌面：顶栏让出窗口的系统标题栏（macOS 红绿灯在左），height 是顶栏高、left 是左侧留白。默认 44 / 0"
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
      "doc": "选完要不要收起，默认 true：选完调 `onClose`。外观、主题色这类「连着试几个」的菜单传 false，选了只换勾、菜单留着， Esc、点外面、再点触发器才收起（由外面的 Popover 负责）",
      "default": "true"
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
      "required": true
    }
  ],
  "MultiEditor": [
    {
      "name": "field",
      "type": "FilterField",
      "required": true
    },
    {
      "name": "value",
      "type": "string",
      "required": true
    },
    {
      "name": "onChange",
      "type": "(value: string | undefined) => void",
      "required": true
    },
    {
      "name": "onDone",
      "type": "() => void",
      "required": true
    },
    {
      "name": "anchorWidth",
      "type": "number",
      "required": false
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
      "default": "'flex-1'"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "doc": "标题行右端（数据新鲜度、一个页面级动作）；标题行放不下时整块落到标题下面一行、左对齐，不和标题叠在一起"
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
      "required": false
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
      "required": true
    },
    {
      "name": "pageSize",
      "type": "number",
      "required": true
    },
    {
      "name": "pageSizes",
      "type": "readonly number[]",
      "required": false
    },
    {
      "name": "total",
      "type": "number",
      "required": false,
      "doc": "不知道总数时（模板 ignore_count）不给，用 hasNext 推页数",
      "default": "0"
    },
    {
      "name": "hasNext",
      "type": "boolean",
      "required": false
    },
    {
      "name": "onPage",
      "type": "(page: number) => void",
      "required": true
    },
    {
      "name": "onPageSize",
      "type": "(size: number) => void",
      "required": false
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
      "doc": "已弃用，改用 `variant=\"minimal\"`（component-standard §1：显示形态不用布尔值，改用 variant 或专门的枚举名）；两者都给时以 variant 为准。"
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
      "required": false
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
      "required": false
    },
    {
      "name": "actions",
      "type": "JSX.Element",
      "required": false,
      "doc": "右侧动作，按 sm 档放 Button / IconButton；关闭钮用 close，不放这里"
    },
    {
      "name": "close",
      "type": "{ label: string; shortcut?: string; disabled?: boolean; onPress: () => void }",
      "required": false,
      "doc": "最右的关闭钮，右内边收到 8。shortcut 在悬停提示里显示，按键由所属面板绑定。"
    },
    {
      "name": "divider",
      "type": "boolean",
      "required": false,
      "doc": "底部 1pt 分隔线，默认有；浮层里紧接着页签或内容自带上边线时关掉"
    },
    {
      "name": "level",
      "type": "number",
      "required": false,
      "doc": "读屏标题层级：页面 1、栏 2、区块 3",
      "default": "2"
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
      "doc": "上层的底色，默认 bg-popover（浮层里）；放在内容区时给 bg-background",
      "default": "'bg-popover'"
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "Pill": [
    {
      "name": "kind",
      "type": "PresenceKind",
      "required": false
    },
    {
      "name": "label",
      "type": "string",
      "required": true
    },
    {
      "name": "surface",
      "type": "'default' | 'inverse'",
      "required": false,
      "doc": "default 白卡与 plane 上；inverse 主色实底上：前景色的淡底、前景色字"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "PopLayer": [
    {
      "name": "leave",
      "type": "Leave",
      "required": true
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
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
      "doc": "要开 / 要关，带原因（nsh/base 的 `OpenChangeReason`）：`triggerPress` 点触发器、`pressOutside` 点外面、`cancel` Esc。 内容里自己关（选完、点「取消」）直接把 `open` 设成 false，不经这里"
    },
    {
      "name": "trigger",
      "type": "JSX.Element | ((state: PopoverTriggerState) => JSX.Element)",
      "required": true,
      "doc": "触发器，按下开合。写成函数时拿到 `{ open, ref, press }`：`open()` 交给 `expanded`（读屏「已展开」）与 `pressed`； `ref` 交给触发器的 `viewRef`（Button / IconButton / SelectTrigger / Card 都有），关闭后焦点才回得去；`press` 只给可按的 `Card` 的 `onPress`。只调用一次"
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
      "doc": "面的种类，决定进退场（`popupMotion`）与内缩： `menu` 一列可选的行（选值、筛选、选项列表）：菜单档动效，内缩 6（外圆角 14 − 6 = 行圆角 8）； `card` 内容卡（表单、日历、说明、面板）：内容卡档动效，内缩 12。默认 card",
      "default": "'card'"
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
      "doc": "不透明面：大块内容（日历）浮在密集文字上时用，玻璃会把底下的字透成重影"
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
      "doc": "关闭后焦点回到触发器，默认 true；点外面关的不回（焦点跟着指针去了别处）。要函数式触发器把 `ref` 交给 `viewRef`",
      "default": "true"
    },
    {
      "name": "dismissible",
      "type": "boolean",
      "required": false,
      "doc": "默认 true；等接口时给 false：Esc、点外面、再点触发器都不关，也不调 onOpenChange"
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
      "doc": "打开且内容已渲染后回调：要把焦点移进浮层时在这里 `focus()` 第一项（拿内容里的 `viewRef`）。 触发器旁边有吃 ⏎ / 方向键的编辑器时用，免得浮层开着按键还落到编辑器上"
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
      "doc": "读屏对浮层的称呼（「转接给…」「自定义时间」）"
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false,
      "doc": "内容，每次打开时创建"
    }
  ],
  "Presence": [
    {
      "name": "when",
      "type": "T | null | undefined | false",
      "required": true
    },
    {
      "name": "children",
      "type": "(value: Accessor<NonNullable<T>>, leave: Leave) => JSX.Element",
      "required": true
    }
  ],
  "PresenceDot": [
    {
      "name": "kind",
      "type": "PresenceKind",
      "required": true
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "不带文字时必须给，读屏用"
    },
    {
      "name": "ring",
      "type": "boolean",
      "required": false,
      "doc": "叠在头像上时加一圈底色描边"
    },
    {
      "name": "size",
      "type": "'sm' | 'md'",
      "required": false,
      "doc": "叠在头像上时点的大小，跟着头像走（约头像直径的 1/3，同 macOS、Slack）： md（默认）12 点 + 2 环，给 32 以上的头像；sm 8 点 + 1.5 环，给 24 及以下的头像（图标栏的自己）。不叠头像（没有 ring）时恒为 8"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "doc": "总量，默认 100"
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "读屏名：在做什么（「环境自检」），读屏同时念进度值"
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
      "doc": "sm 2pt（默认，放在对话框、卡片里一行文字下面）；md 4pt（单独一块的上传、导出）"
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
      "required": false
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
      "doc": "默认品牌色；没达标给 warning"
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
      "doc": "圆心里的内容（百分比），调用方排版；小环一般不放"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "读屏名，连数值一起说（「解决率 82%」）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "QueryTable": [
    {
      "name": "columns",
      "type": "QueryColumn<Row>[]",
      "required": true
    },
    {
      "name": "rows",
      "type": "Row[]",
      "required": true
    },
    {
      "name": "rowKey",
      "type": "(row: Row) => string | number",
      "required": false,
      "doc": "一条记录的标识：后台刷新换了新的行对象时，凭它认出还是同一条，执行中的操作不会被再点一次，开着的确认也接着用。 不给时用行的 id 字段；也没有 id 就按对象认。同一张表会换着放不同种类的记录时，标识里要带上种类，免得两种记录的 id 碰上。 只在这张表还挂着时认得出：表格卸载后重新加载的数据算新的记录"
    },
    {
      "name": "state",
      "type": "QueryTableState",
      "required": false
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false
    },
    {
      "name": "replacing",
      "type": "boolean",
      "required": false,
      "doc": "这次加载的是另一份结果（换了分段、筛选、翻页、排序），旧行不再有看的意义：加载一开始行区就盖上骨架， 新行换完再淡出。不给（或原页重查）时加载态是半透明淡化，旧结果照样看得见、滚得动"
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
      "required": false
    },
    {
      "name": "onSortChange",
      "type": "(sort: QuerySort | null) => void",
      "required": false
    },
    {
      "name": "onColumnMove",
      "type": "(order: string[]) => void",
      "required": false
    },
    {
      "name": "onColumnResize",
      "type": "(key: string, width: number) => void",
      "required": false,
      "doc": "给了就能拖列右缘调宽（拖动中每步回调）；列宽由调用方存、再经 columns[].width 传回（受控）"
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
      "doc": "打开详情的那一行：整行 selection 底常亮（同 macOS 邮件里打开着的那封，与键盘当前行、勾选区分）；非空时 ↑↓ 换行也换详情"
    },
    {
      "name": "rowActions",
      "type": "(row: Row, index: number) => RowAction[]",
      "required": false,
      "doc": "「操作」列，固定在最右"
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
      "doc": "行内展开的那一行（受控）与它下方的内容：内容铺满表格可视宽、不随列横向滚动，高度按内容取整到行高的倍数。 只在 `sizing=\"content\"` 时生效（表内不竖向滚动）；开合由调用方接在行操作或 onOpen 上",
      "default": "-1"
    },
    {
      "name": "renderExpanded",
      "type": "(row: Row, index: number) => JSX.Element",
      "required": false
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
      "required": false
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
      "doc": "表头行最右端的附件（列设置钮 `ColumnSettingsButton iconOnly`）：叠在表头右端、不占列宽，横向滚动时不动； 底色同表头，左侧短渐隐盖住最后一列表头文字的末尾，渐隐那一段不接指针。表体每一行不受影响"
    },
    {
      "name": "pager",
      "type": "PagerProps",
      "required": false
    },
    {
      "name": "loadMore",
      "type": "LoadMoreProps",
      "required": false,
      "doc": "滚动追加（不与 pager 同用）：滚到离最后一行 threshold 行以内、或键盘当前行 / 打开的行走到那里时调 onLoadMore； 底栏写「200 / 450」，加载完写「共 450 条」。追加中不进加载态（不淡化），追加的行接在后面，勾选与当前行不清"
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
      "required": false
    },
    {
      "name": "direction",
      "type": "'row' | 'column'",
      "required": false
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "RadioMark": [
    {
      "name": "checked",
      "type": "boolean",
      "required": true
    }
  ],
  "RadioRow": [
    {
      "name": "checked",
      "type": "boolean",
      "required": true
    },
    {
      "name": "onSelect",
      "type": "() => void",
      "required": true
    },
    {
      "name": "label",
      "type": "string",
      "required": true
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
    },
    {
      "name": "variant",
      "type": "'default' | 'inline'",
      "required": false,
      "default": "'default'",
      "doc": "default 整行：行有内边距、悬停有底，焦点环内描；inline 只有圆点 + 文字，不画行底与内边距，焦点环外描（一行并排的「是 / 否」）"
    },
    {
      "name": "inline",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，改用 `variant=\"inline\"`（component-standard §1：显示形态不用布尔值，改用 variant 或专门的枚举名）；两者都给时以 variant 为准。"
    },
    {
      "name": "selectedTint",
      "type": "boolean",
      "required": false,
      "doc": "选中的整行染选中底（候选列表这类一屏多行、选中后要一眼看出是哪行）；不给只有圆点变化"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "RangeEditor": [
    {
      "name": "field",
      "type": "FilterField",
      "required": true
    },
    {
      "name": "value",
      "type": "string",
      "required": true
    },
    {
      "name": "onChange",
      "type": "(value: string | undefined) => void",
      "required": true
    },
    {
      "name": "onDone",
      "type": "() => void",
      "required": true
    },
    {
      "name": "anchorWidth",
      "type": "number",
      "required": false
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
      "default": "'neutral'"
    },
    {
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "比例的名称；数值单独提供给读屏"
    },
    {
      "name": "size",
      "type": "'sm' | 'md'",
      "required": false,
      "doc": "sm 6pt，md 8pt"
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "RecordDisclosure": [
    {
      "name": "expanded",
      "type": "boolean",
      "required": true
    },
    {
      "name": "onToggle",
      "type": "() => void",
      "required": true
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
      "name": "pending",
      "type": "boolean",
      "required": false,
      "doc": "展开后的内容等数据中：保持收起，行尾箭头换成加载图标，到了再一次展开到位"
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
      "required": false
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
      "required": false
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "classList",
      "type": "Record<string, boolean | null | undefined>",
      "required": false
    }
  ],
  "RetryRow": [
    {
      "name": "message",
      "type": "string",
      "required": false,
      "doc": "失败原因。缺省时显示当前语言的「加载失败」。"
    },
    {
      "name": "busy",
      "type": "boolean",
      "required": false,
      "doc": "重试正在进行，保留行的位置并禁用重复操作。"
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
      "required": false
    },
    {
      "name": "style",
      "type": "Record<string, unknown>",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "RevealableValue": [
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "当前允许显示的内容。请求与权限由调用方管理。"
    },
    {
      "name": "masked",
      "type": "boolean",
      "required": true
    },
    {
      "name": "toggleLabel",
      "type": "string",
      "required": false
    },
    {
      "name": "onToggle",
      "type": "() => void",
      "required": false
    },
    {
      "name": "indicator",
      "type": "boolean",
      "required": false,
      "doc": "由行菜单负责切换时，用非交互图标显示当前状态。"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false
    },
    {
      "name": "copyable",
      "type": "boolean",
      "required": false
    },
    {
      "name": "copyMode",
      "type": "'button' | 'text'",
      "required": false,
      "doc": "复制入口：button（默认）在眼睛后面放复制图标；text 点值本身就复制（同 CopyText），字段表这类整段值可点的场景用。挂载时定，之后不切换"
    },
    {
      "name": "hoverCopy",
      "type": "boolean",
      "required": false
    },
    {
      "name": "truncate",
      "type": "boolean",
      "required": false,
      "doc": "默认只截断脱敏值。传 false 允许脱敏值和明文都换行，传 true 让两者都保持单行。"
    },
    {
      "name": "textClass",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "copyTestID",
      "type": "string",
      "required": false
    },
    {
      "name": "copiedLabel",
      "type": "string",
      "required": false,
      "doc": "复制成功的文案（手机 toast、桌面读屏名），默认「已复制」"
    }
  ],
  "RowActionsCell": [
    {
      "name": "actions",
      "type": "RowAction[]",
      "required": true
    },
    {
      "name": "inline",
      "type": "number",
      "required": false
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
      "name": "onFocusIn",
      "type": "() => void",
      "required": false,
      "doc": "焦点落到这里的按钮上时调：表格据此知道焦点在行里的控件上，不把第一行设成当前行"
    },
    {
      "name": "testID",
      "type": "string",
      "required": true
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
      "required": false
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
      "required": false
    },
    {
      "name": "classList",
      "type": "ScrollProps['classList']",
      "required": false
    },
    {
      "name": "style",
      "type": "StyleProp<ViewStyle>",
      "required": false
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
      "doc": "滚动区本身进 Tab 序列（内描焦点环）：里面只有文字、没有可聚焦的控件时打开，键盘才能进来滚动（WCAG 2.1.1）； 里面有按钮、输入框时不用开，焦点进到控件上自然会滚到可见。开了要给 accessibilityLabel"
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
      "required": false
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
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "SearchField": [
    {
      "name": "value",
      "type": "string",
      "required": true
    },
    {
      "name": "onChange",
      "type": "(value: string) => void",
      "required": true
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
      "required": false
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
      "required": false
    },
    {
      "name": "autoFocus",
      "type": "boolean",
      "required": false
    },
    {
      "name": "inputRef",
      "type": "(node: InputRef) => void",
      "required": false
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
      "doc": "xs 24 / sm 28（默认）12pt；md 32 / lg 36 13pt（独立成条时，如查找栏，用 md）",
      "default": "'sm'"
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
      "doc": "读屏名；不给时是「搜索」（placeholder 不算名字）"
    },
    {
      "name": "variant",
      "type": "'outline' | 'filled'",
      "required": false,
      "doc": "outline（默认）：发丝边 + 很淡的底，工具条、表单里的搜索框。filled：无边的淡灰井，栏顶的搜索（会话列表这类侧栏式的栏： macOS 信息、邮件、备忘录的侧栏搜索框没有描边，2026-12-03 用户截图「描边加底色、层次太多」）；聚焦时两者一样出焦点环"
    }
  ],
  "SectionHeader": [
    {
      "name": "title",
      "type": "string",
      "required": true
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
      "doc": "标题前的图标"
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
      "doc": "右侧操作（按钮、开关、状态），与标题行底对齐"
    },
    {
      "name": "level",
      "type": "number",
      "required": false,
      "default": "3（caption 为 4）",
      "doc": "读屏标题层级：页面 1、栏 2、区块 3、卡内小节 4"
    },
    {
      "name": "size",
      "type": "'default' | 'caption'",
      "required": false,
      "doc": "尺寸：`default` 13 semibold 前景色，区块标题；`caption` 11 中粗说明色，卡片里的小节标题（录音、转写、处理记录）， 和右栏分组头（Disclosure group）同一种字，图标给 13 说明色；hint 写在标题下一行（同字阶说明色）。挂上后改 size 也会换外观与读屏层级"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "SectionList": [
    {
      "name": "items",
      "type": "readonly T[]",
      "required": true
    },
    {
      "name": "renderRow",
      "type": "(item: T, index: number) => SectionListRow",
      "required": true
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
      "doc": "fixed：等高行，左右内缩 8；preview：按内容撑高的预览行（ListPreview），左右内缩 12、画行间分隔线"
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
      "doc": "行本体高，默认 72；上下各留 2 的行间隔。preview 布局只用它估算滚动位置"
    },
    {
      "name": "active",
      "type": "Signal<number | null>",
      "required": false,
      "doc": "键盘光标（↑↓ 移动的那一行），可与表格视图共用一份；opened 变了光标也跟过去"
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
      "required": false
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
      "required": false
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
      "doc": "false 时不接 ↑↓ ⏎（例如被抽屉盖住）；弹出菜单、窗口不在前台时也不接"
    },
    {
      "name": "keyScope",
      "type": "'focus' | 'page'",
      "required": false,
      "doc": "↑↓ ⏎ 在哪儿生效。focus（默认）：焦点在列表的行上才接，同页放几个列表互不抢键； page：整页只要不在编辑文字就接，给一页只有这一个主列表、右栏是它的详情的场景（记录页、邮件）"
    },
    {
      "name": "selectOnPress",
      "type": "boolean",
      "required": false,
      "doc": "点行即选中、旁边打开详情：不画按下底（ListRow selectOnPress）"
    },
    {
      "name": "handle",
      "type": "(handle: SectionListHandle) => void",
      "required": false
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
      "required": false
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
      "name": "label",
      "type": "string",
      "required": true,
      "doc": "整条的读屏名（「今日时长构成」）"
    },
    {
      "name": "legend",
      "type": "boolean",
      "required": false,
      "doc": "条下列图例：色点、段名、值（默认 true）"
    },
    {
      "name": "size",
      "type": "'sm' | 'md'",
      "required": false
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "doc": "选中另一项时调用；选项的 testID 是 `${testID}-${value}`"
    },
    {
      "name": "size",
      "type": "'xs' | 'sm' | 'md'",
      "required": false,
      "doc": "xs 24（区块标题行里）/ sm 28（默认）/ md 32"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "整组的读屏名（「时间段」）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "doc": "分段组的测试标识前缀。"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false,
      "doc": "禁用整组分段。"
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
      "doc": "铺满所在的宽（列表栏顶的筛选，和上面的搜索框同宽）：各段按内容宽平分剩余空间。 桌面 sm 窄栏优先缩小两侧留白，再截断文字。默认按内容宽（手机一律铺满）"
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
      "required": true
    },
    {
      "name": "count",
      "type": "number",
      "required": true
    },
    {
      "name": "onClear",
      "type": "() => void",
      "required": true
    },
    {
      "name": "rows",
      "type": "readonly unknown[]",
      "required": false,
      "doc": "勾选的是哪几条，和行操作的 `row` 是同一种值：其中有一条正在执行同一个 key 的操作时，按钮不可点。不给时只按这一条批量栏自己记，栏收起再出现就不记得了"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
      "default": "'record-batch'"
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
      "doc": "触发器与浮层的最小宽；默认按内容（最长选项、搜索提示）定，两者同宽。内容超过 200 时触发器停在 200，浮层继续加宽到 320"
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
      "doc": "触发器撑满所在行（表单里的整行选择框）；触发器自己要写 flex-1"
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
      "doc": "值前的前缀（「热线：」），muted 色"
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
      "doc": "占掉箭头位置的元素（给了就不画箭头）。可清除的选择框放一个同宽的空位，清除钮叠在触发器外层： 清除钮放进触发器里，按它会连带打开浮层"
    },
    {
      "name": "variant",
      "type": "'field' | 'filled' | 'ghost'",
      "required": false,
      "doc": "- `field`（默认）：表单里的选择框，macOS 弹出按钮——凸起白底 + 接触影，上下双箭头（和「导出 ▾」这类命令下拉区分，HIG） - `filled`：工具条上的筛选（浅灰实底），常带 prefix - `ghost`：只有字，悬停才有底（播放器的倍速）"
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
      "doc": "触发器的测试标识。"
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
      "required": false
    },
    {
      "name": "leading",
      "type": "boolean",
      "required": false,
      "doc": "第一段前面也画一个圆点：这行字接在另一个元素（徽记、可点的号码）后面时用，圆点左侧的留白由所在行的 gap 给"
    },
    {
      "name": "size",
      "type": "TextSizeName",
      "required": false,
      "doc": "字阶；不给时从 class 里的字阶类推出"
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
      "doc": "悬停提示（截断时看全文），同 Text 的 tooltip"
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
      "name": "size",
      "type": "TextSizeName",
      "required": false,
      "default": "'body'",
      "doc": "所在文字的字阶，决定直径"
    },
    {
      "name": "fontSize",
      "type": "number",
      "required": false,
      "doc": "直接给所在文字的字号（SeparatedText 从类名推出来的就走这里）；给了就不看 size"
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
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "Shimmer": [
    {
      "name": "active",
      "type": "boolean",
      "required": true,
      "doc": "为真时光带循环扫过；变假立刻收起"
    },
    {
      "name": "placement",
      "type": "'fill' | 'edge'",
      "required": false,
      "doc": "fill（默认）光带扫过整块内容，用品牌色；edge 只在底边扫一道 2pt 细光，用 AI 色，给等 AI 填写的字段"
    },
    {
      "name": "index",
      "type": "number",
      "required": false,
      "doc": "同一组里的第几块：起步按序错开，几块连起来是一道斜着走的波"
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "ShimmerText": [
    {
      "name": "text",
      "type": "string",
      "required": true
    },
    {
      "name": "active",
      "type": "boolean",
      "required": true,
      "doc": "为真时一道亮光从左到右循环扫过文字；变假立刻回到普通灰字"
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
      "required": false
    }
  ],
  "Sidebar": [
    {
      "name": "rail",
      "type": "boolean",
      "required": false,
      "doc": "图标栏：宽 64 的一列图标直接坐在窗口底色上，没有展开态——名字在悬停提示里（弹在图标右侧）。 应用的全局导航用它（ADR 0029）；里面的项、组、坐席入口给 `collapsed`"
    },
    {
      "name": "width",
      "type": "number",
      "required": false,
      "doc": "卡内导航栏的宽（不是图标栏时），默认 224"
    },
    {
      "name": "collapsed",
      "type": "boolean",
      "required": false,
      "doc": "卡内导航栏收成一列图标（宽 48）：里面的组与项同样给 `collapsed`，名字淡出、悬停提示里给名字。 收起 / 展开由调用方在改状态前 `animateLayout('spatial')`，侧栏右边的内容跟着让位；导航内容固定为展开宽、不随宽度重排"
    },
    {
      "name": "collapsedAs",
      "type": "'icons' | 'hidden'",
      "required": false,
      "default": "'icons'",
      "doc": "收起成什么样：icons 是 48 宽的一列图标；hidden 整栏收到 0 宽，Tab 和读屏都进不去，适合全是文字行的二级导航。 hidden 时里面的组与项不要给 `collapsed`，展开后滚动位置、分组开合都还在；打开它的按钮放在栏外"
    },
    {
      "name": "header",
      "type": "JSX.Element",
      "required": false,
      "doc": "卡内导航栏顶部的一段（标题、搜索），由调用方给"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "SidebarAccount": [
    {
      "name": "avatar",
      "type": "(inMenu: boolean) => JSX.Element",
      "required": true,
      "doc": "头像（含状态点）：卡内侧栏与菜单底行 24，图标栏（rail）的触发钮里 28；`inMenu` 为真时画在菜单底行，状态点不要再挂 testID（同一时刻会有两份）"
    },
    {
      "name": "name",
      "type": "string",
      "required": true
    },
    {
      "name": "status",
      "type": "PartedText",
      "required": true,
      "doc": "名字下一行：状态与时长（几段时传数组，段间画分隔圆点），或连接中断的提示"
    },
    {
      "name": "statusTone",
      "type": "'muted' | 'warning'",
      "required": false
    },
    {
      "name": "collapsed",
      "type": "boolean",
      "required": true
    },
    {
      "name": "width",
      "type": "number",
      "required": true,
      "doc": "侧栏展开宽：展开时账号菜单与侧栏同宽"
    },
    {
      "name": "rail",
      "type": "boolean",
      "required": false,
      "doc": "放在图标栏（Sidebar rail）里：菜单的落点按图标栏的几何算（左内边 12、下内边 12）"
    },
    {
      "name": "open",
      "type": "boolean",
      "required": true,
      "doc": "账号菜单开着"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true
    },
    {
      "name": "onClose",
      "type": "() => void",
      "required": true
    },
    {
      "name": "items",
      "type": "readonly GrowMenuEntry[]",
      "required": true
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "读屏名（「账号操作」），触发行与菜单底行共用"
    },
    {
      "name": "tooltip",
      "type": "string",
      "required": false,
      "doc": "收起成 36 圆钮时的悬停提示；展开时不显示（名字就在旁边）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "menuTestID",
      "type": "string",
      "required": false
    },
    {
      "name": "closeTestID",
      "type": "string",
      "required": false,
      "doc": "菜单底行"
    },
    {
      "name": "statusTestID",
      "type": "string",
      "required": false,
      "doc": "状态那一行文字"
    }
  ],
  "SidebarGroup": [
    {
      "name": "title",
      "type": "string",
      "required": false
    },
    {
      "name": "icon",
      "type": "IconName",
      "required": false,
      "doc": "给了图标：组标题画成和侧栏项一样的一行（图标 + 名字 + 箭头），子页（SidebarItem nested）挂在图标竖中线上的虚线导轨下；不给是 12 号的分组小标题"
    },
    {
      "name": "collapsed",
      "type": "boolean",
      "required": false,
      "doc": "侧栏收成图标栏：不显示组标题，组内项照常显示"
    },
    {
      "name": "end",
      "type": "boolean",
      "required": false,
      "doc": "这一组靠侧栏底部（图标栏下面那组：电话、通知、设置、坐席头像），上面空出来的高度留给它之前的组"
    },
    {
      "name": "slide",
      "type": "boolean",
      "required": false,
      "doc": "当前项的选中底在组内的项之间滑（默认）；false：直接落位，没有任何过渡（切页频繁的导航，或不是并列导航页的一组）"
    },
    {
      "name": "collapsible",
      "type": "boolean",
      "required": false,
      "doc": "组标题可点开合（网页版导航面板的分支）"
    },
    {
      "name": "open",
      "type": "boolean",
      "required": false,
      "doc": "受控开合；不给就用内部状态，默认展开"
    },
    {
      "name": "defaultOpen",
      "type": "boolean",
      "required": false,
      "default": "true"
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "required": false
    },
    {
      "name": "expandLabel",
      "type": "string",
      "required": false,
      "doc": "开合按钮的无障碍名与 tooltip，由调用方给文案（库不碰 i18n）"
    },
    {
      "name": "collapseLabel",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "SidebarItem": [
    {
      "name": "icon",
      "type": "IconName",
      "required": false,
      "doc": "不给就是纯文字行：文字与不带图标的组标题左缘对齐（二级导航里没有图标的叶子）"
    },
    {
      "name": "label",
      "type": "string",
      "required": true
    },
    {
      "name": "shortLabel",
      "type": "string",
      "required": false,
      "doc": "纯文字行在侧栏收成一列图标时显示的一两个字，默认取 label 的第一个字；完整名字在悬停提示里"
    },
    {
      "name": "selected",
      "type": "boolean",
      "required": false,
      "doc": "当前项（导航里正在看的这一页）：中性底 + 500 字重，读屏报 current=page。不参与选中的项（弹层触发器）不传"
    },
    {
      "name": "active",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，改用 selected（component-standard §1：当前项一律叫 selected，不用 active）；两者都给时以 selected 为准。"
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false,
      "doc": "作为弹层触发器时的展开态：按下底常亮，读屏报 expanded；不是当前页，不要同时给 selected"
    },
    {
      "name": "collapsed",
      "type": "boolean",
      "required": false
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false,
      "doc": "读屏名；不给时用 label"
    },
    {
      "name": "trailing",
      "type": "JSX.Element",
      "required": false,
      "doc": "行尾的计数、在线点或外链标记；收起时叠在图标右上角。图标标记读屏读不到，含义要一起写进 accessibilityLabel"
    },
    {
      "name": "size",
      "type": "'sm' | 'default' | 'lg'",
      "required": false,
      "default": "'default'",
      "doc": "sm / default / lg：桌面 28 / 32 / 48，手机 44 / 48 / 56"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false
    },
    {
      "name": "arrowActivates",
      "type": "boolean",
      "required": false,
      "doc": "↑↓ 走到这一项时直接打开它（onPress），像 Finder 侧栏；不给时只移动焦点，回车才打开。 打开要拉数据的导航（会话页、看板）别开：按住方向键扫过会连发请求"
    },
    {
      "name": "onEnterContent",
      "type": "() => void",
      "required": false,
      "doc": "双栏浏览：焦点在这一项时按 →，进入它对应的正文；没给时不接管 →"
    },
    {
      "name": "tabOut",
      "type": "{ next?: () => void; previous?: () => void }",
      "required": false,
      "doc": "整组只算一个 Tab 停点：焦点在任一项上时 Tab 交给 next、Shift+Tab 交给 previous，不再逐项走完。 NSH 没有 tabIndex=-1（FINDINGS 76），各项仍可聚焦，这里在键盘层面做成 roving 的效果。"
    },
    {
      "name": "navGroup",
      "type": "string",
      "required": false,
      "doc": "方向键在哪一组项之间走（同一个侧栏的项给同一个名字），默认 `sidebar`"
    },
    {
      "name": "nested",
      "type": "boolean",
      "required": false,
      "doc": "挂在 SidebarGroup（给了 icon 的可折叠组）下面的子页：不画图标，左侧导轨上挂一个圆点，当前页实心"
    },
    {
      "name": "buttonRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "拿到这一项的按钮（焦点区域的入口：F6 进侧栏时落在当前页那一项）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "SidebarStatusEntry": [
    {
      "name": "label",
      "type": "string",
      "required": true
    },
    {
      "name": "icon",
      "type": "IconName",
      "required": true
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false
    },
    {
      "name": "tone",
      "type": "'default' | 'inverse' | 'connected' | 'ringing'",
      "required": false,
      "doc": "接通时图标用成功色，振铃时同时淡染背景。inverse 适用于强调入口。"
    },
    {
      "name": "overlay",
      "type": "JSX.Element | ((inMenu: boolean) => JSX.Element)",
      "required": false
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "title",
      "type": "string",
      "required": false,
      "doc": "展开时行里的可见标题（「电话」）"
    },
    {
      "name": "collapsed",
      "type": "boolean",
      "required": false,
      "doc": "侧栏收成图标栏：只剩 32 见方的图标 + 状态点"
    },
    {
      "name": "trailing",
      "type": "(inMenu: boolean) => JSX.Element",
      "required": false,
      "doc": "行尾状态（展开时显示、不可点）：状态文字、计时。`inMenu` 为真时画在菜单底行，不要再挂 testID"
    },
    {
      "name": "action",
      "type": "JSX.Element",
      "required": false,
      "doc": "行尾常驻操作（IconButton xs）：在按钮之外，不嵌套可点控件；只在展开时显示，菜单开着时被面板盖住"
    },
    {
      "name": "leading",
      "type": "JSX.Element",
      "required": false,
      "doc": "收起时代替图标的内容（通话计时），居中放在 32 见方里"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false
    },
    {
      "name": "menu",
      "type": "SidebarStatusEntryMenu",
      "required": false,
      "doc": "按下原地长出的菜单（GrowMenu，同 SidebarAccount）：底行压在这一行上，同位同内容"
    }
  ],
  "Skeleton": [
    {
      "name": "class",
      "type": "string",
      "required": false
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
      "required": false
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
      "name": "shape",
      "type": "SkeletonRowsShape",
      "required": true,
      "doc": "行的形状： - block：等高的整块（卡片、记录项、候选项还没到），高度给 height - media：前导图（头像、图标；头像是圆，用 circle，图标用 square）+ 一长一短两行字（通知、会话、通话分组）；leading=\"none\" 只有两行字 - lines：一行标题 + 一行短的说明 + 一行正文（知识库条目）"
    },
    {
      "name": "count",
      "type": "number",
      "required": false,
      "doc": "几行，默认 3；0 不画"
    },
    {
      "name": "height",
      "type": "number",
      "required": false,
      "doc": "block：每块的高度（pt），默认 56；低于 48 用小圆角，和真实列表行一致。 media：给了就是固定行高、内容竖直居中、行间不留空（贴着排的列表行，和真实行同高）；不给按内容高，行间 16"
    },
    {
      "name": "radius",
      "type": "'md' | 'lg'",
      "required": false,
      "doc": "block 的圆角，默认按高度：低于 48 是 md，否则 lg；真实卡片圆角不同时按它给"
    },
    {
      "name": "gap",
      "type": "number",
      "required": false,
      "doc": "行间距（pt），默认 block 6、media 与 lines 16；真实列表的间距不同时按它给，数据到了不跳"
    },
    {
      "name": "leading",
      "type": "'circle' | 'square' | 'none'",
      "required": false,
      "doc": "media 的前导图：圆形头像、方形图标或没有，默认 circle"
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
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "SkinnedCalendar": [
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "range",
      "type": "boolean",
      "required": false
    },
    {
      "name": "value",
      "type": "CalendarValue",
      "required": true
    },
    {
      "name": "numberOfMonths",
      "type": "number",
      "required": false,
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
      "required": false
    },
    {
      "name": "onChange",
      "type": "(value: CalendarValue) => void",
      "required": true
    }
  ],
  "Slider": [
    {
      "name": "value",
      "type": "number",
      "required": true
    },
    {
      "name": "min",
      "type": "number",
      "required": false,
      "default": "0"
    },
    {
      "name": "max",
      "type": "number",
      "required": true
    },
    {
      "name": "step",
      "type": "number",
      "required": false,
      "default": "1"
    },
    {
      "name": "label",
      "type": "string",
      "required": true
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "default": "'w-full'"
    },
    {
      "name": "onChange",
      "type": "(value: number) => void",
      "required": false
    },
    {
      "name": "onChangeEnd",
      "type": "(value: number) => void",
      "required": false,
      "doc": "拖完松手（seek 这类只在结束时做的）"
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
      "name": "compact",
      "type": "boolean",
      "required": false,
      "doc": "侧栏只放排序图标，悬停和辅助功能读出当前字段。"
    },
    {
      "name": "onChange",
      "type": "(sort: QuerySort | null) => void",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false,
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
      "doc": "默认品牌色；跌了要提醒时给 warning / destructive，只是陪衬时给 neutral"
    },
    {
      "name": "area",
      "type": "boolean",
      "required": false,
      "doc": "线下的淡底，默认有"
    },
    {
      "name": "min",
      "type": "number",
      "required": false,
      "doc": "纵向范围，默认按数据的最小、最大值撑满（迷你线看走势，不从 0 起）"
    },
    {
      "name": "max",
      "type": "number",
      "required": false
    },
    {
      "name": "labels",
      "type": "readonly string[]",
      "required": false,
      "doc": "每个点是什么时候（「10:00」），与 values 一一对应。给了读屏就能读到每一点的时间和数值； 桌面上还能指向、用方向键逐点读，读数浮在线的旁边，不占布局"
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
      "doc": "读数浮在线的哪一边，默认上方；线贴着卡片上沿时（平面指标卡的右上角）用 below，不伸出卡片"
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
      "doc": "尺寸类，默认宽 80、高 32，随密度调整高度"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "StatCard": [
    {
      "name": "variant",
      "type": "'tile' | 'tray'",
      "required": false,
      "doc": "`tile`（默认）：一张平面板，副指标在分隔线下； `tray`：托盘式：凸起的内卡放标题、大数与环比胶囊，下沉的托盘放副指标，主次靠面的高低分开。只在桌面，手机按 tile"
    },
    {
      "name": "title",
      "type": "string",
      "required": true
    },
    {
      "name": "value",
      "type": "string",
      "required": false,
      "doc": "已格式化的值；加载中不给"
    },
    {
      "name": "help",
      "type": "string",
      "required": false
    },
    {
      "name": "delta",
      "type": "StatDelta",
      "required": false
    },
    {
      "name": "extra",
      "type": "StatExtra[]",
      "required": false
    },
    {
      "name": "muted",
      "type": "boolean",
      "required": false,
      "doc": "值是空占位（--）"
    },
    {
      "name": "attention",
      "type": "string",
      "required": false,
      "doc": "这个数需要注意时给一句原因（「超过上限 10 个」）：标题前出警示图标，卡片描边换成提醒色。指针停在图标上看原因，手机点图标看； 键盘走到可点的卡上时原因自己弹出，读屏跟在标题后面念。不可点的卡，图标自己能停 Tab，原因由它念。 拼在一起的托盘格没有自己的描边，只出图标；好坏变化用 delta，不用它"
    },
    {
      "name": "note",
      "type": "string",
      "required": false
    },
    {
      "name": "icon",
      "type": "IconName",
      "required": false,
      "doc": "标题前的着色小图标块（看板指标卡：图标给每张卡一个视觉锚点）"
    },
    {
      "name": "viz",
      "type": "JSX.Element",
      "required": false,
      "doc": "迷你图（如 Sparkline）：平面卡放右上、有它时不画趋势方块；托盘格放在数字右边、底边对齐"
    },
    {
      "name": "selected",
      "type": "boolean",
      "required": false,
      "doc": "可点的卡（留言记录的状态切换）：当前项 selected"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "StatCardGroup": [
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "附加类（外边距）"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "joined",
      "type": "boolean",
      "required": false,
      "doc": "拼接式：一排卡合成一个平面板，格与格之间一根发丝竖线，副指标在一根贯穿的发丝横线下。 比一排托盘卡轻一层（没有托盘、没有内卡），适合页面上主区的第一行指标。卡用 variant=\"tray\" 写，进了 joined 的组按格画"
    }
  ],
  "StatStrip": [
    {
      "name": "items",
      "type": "readonly StatFigure[]",
      "required": true
    },
    {
      "name": "variant",
      "type": "'tile' | 'inline'",
      "required": false,
      "doc": "`tile`（默认）：一张卡里小标签在上、20 号数字在下，自成一段； `inline`：不套卡、一行「标签 值」，跟在页面标题下面当一句补充"
    },
    {
      "name": "size",
      "type": "'body' | 'small'",
      "required": false,
      "default": "'body'",
      "doc": "只对 `inline` 生效。`body`（默认）：13 号，行高按小号控件留足，跟在页面标题下当一行补充； `small`：12 号、行高随字，放进卡片标题行这类已有行高的位置（看板「今日」卡的「首次上线 08:12」）"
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
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "Swap": [
    {
      "name": "value",
      "type": "unknown",
      "required": true
    },
    {
      "name": "motion",
      "type": "SwapMotion | (() => SwapMotion)",
      "required": false,
      "default": "'up'"
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "SwatchPicker": [
    {
      "name": "options",
      "type": "readonly SwatchOption<T>[]",
      "required": true
    },
    {
      "name": "value",
      "type": "T",
      "required": true
    },
    {
      "name": "onChange",
      "type": "(value: T) => void",
      "required": true
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "required": true
    },
    {
      "name": "shift",
      "type": "number",
      "required": true,
      "doc": "展开时行身左移的距离（行首到文字起点再留出边距）：按钮从右缘盖上来，行身只让出这一截，其余内容仍可见"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true
    }
  ],
  "Switch": [
    {
      "name": "checked",
      "type": "boolean",
      "required": true
    },
    {
      "name": "onChange",
      "type": "(checked: boolean) => void",
      "required": true
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
    },
    {
      "name": "surface",
      "type": "'default' | 'inverse'",
      "required": false,
      "doc": "default 白卡与浮层上；inverse 主色实底上：轨道前景色淡底、开态前景色实底，滑块取主色，焦点环取前景色"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    }
  ],
  "TabPanel": [
    {
      "name": "active",
      "type": "boolean",
      "required": true,
      "doc": "是否为当前页。切走时隐藏内容，保留输入、分页等局部状态。"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "对应页签的名称"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "class",
      "type": "string",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": true
    }
  ],
  "Tabs": [
    {
      "name": "variant",
      "type": "'underline' | 'pill' | 'rail' | 'document'",
      "required": false,
      "default": "'underline'",
      "doc": "页签外观。underline 是通栏下划线，切一块区域的大分区；pill 是胶囊文字页签（选中淡底 + 正文色 + 500 字重、无分隔线、项高 24）， 切内容区首行的二级视图；rail 显示图标，支持收起当前面板。pill 忽略 size，手机上仍是下划线。"
    },
    {
      "name": "items",
      "type": "readonly TabItem<T>[] | readonly IconTabItem<T>[] | readonly { value: T; label: string; icon?: IconName; suffix?: string; description?: string; closeLabel?: string }[]",
      "required": true,
      "doc": "下划线项可带计数、禁用态；rail 项需提供 icon 和 shortLabel。"
    },
    {
      "name": "value",
      "type": "T | null",
      "required": true,
      "doc": "当前项（受控）；rail 可传 null，表示所有面板均收起。"
    },
    {
      "name": "onChange",
      "type": "((value: T) => void) | ((value: T | null) => void)",
      "required": true,
      "doc": "选中另一项时传它的值；可收起的 rail 再按当前项时传 null。"
    },
    {
      "name": "size",
      "type": "'sm' | 'md' | 'default'",
      "required": false,
      "default": "variant=\"rail\" 时 'default'；其他 variant 'sm'",
      "doc": "桌面 sm 栏高 40、项高 28（默认），md 栏高 44、项高 32。页签文字均为 body，「更多」随尺寸取 small / body。pill 不看它。 rail 另有两档：default（默认）每格 52 × 46、图标 + 短名；sm 28 见方只图标，全称在悬停提示与读屏名里。"
    },
    {
      "name": "bar",
      "type": "'control' | 'pane'",
      "required": false,
      "default": "'control'",
      "doc": "underline 的栏高：control 随 size；pane 与 PaneHeader 同高 48，作一栏的栏头，和相邻栏的栏头底边连成一线（项高仍随 size）。pill 不看它。"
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
      "required": false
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
      "doc": "根节点的布局逃生口（左右内边距、外边距）；underline 的底部分隔线总是撑满根节点"
    },
    {
      "name": "collapsible",
      "type": "boolean",
      "required": false,
      "doc": "再点当前项收起面板（Xcode 检查器、VS Code 活动栏同样）；默认 false：再点不变"
    },
    {
      "name": "orientation",
      "type": "'vertical' | 'horizontal'",
      "required": false,
      "default": "'vertical'",
      "doc": "默认 vertical（↑↓ 走）；horizontal 时排成一行、←→ 走。"
    },
    {
      "name": "compact",
      "type": "boolean",
      "required": false,
      "doc": "已弃用，改用 `size=\"sm\"`（component-standard §1：尺寸不用布尔值表示）；两者都给时以 size 为准。"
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
      "doc": "横向 sm 图标栏给出「更多」按钮的名字后占满可用宽度。放不下才显示菜单，保留当前项。"
    },
    {
      "name": "onItemContextMenu",
      "type": "(value: T, event: ContextMenuEvent) => void",
      "required": false,
      "doc": "页签的右键菜单。对未选项调用时不切换当前页。"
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
      "doc": "只报告目标，不选中它。由调用方决定是否关闭和下一项。"
    },
    {
      "name": "onReorder",
      "type": "(values: T[]) => void",
      "required": false,
      "doc": "传入后可左右拖动文档。松手时报告含首页和溢出项的完整顺序，不改变选中项。"
    }
  ],
  "Tag": [
    {
      "name": "label",
      "type": "string",
      "required": true
    },
    {
      "name": "tone",
      "type": "TagTone",
      "required": false,
      "default": "'neutral'"
    },
    {
      "name": "variant",
      "type": "TagVariant",
      "required": false,
      "default": "'text'"
    },
    {
      "name": "size",
      "type": "'sm' | 'md'",
      "required": false,
      "doc": "sm 18 高 12pt caption（行内标记，默认）；md 20 高 12pt small（表格与详情里的状态）"
    },
    {
      "name": "icon",
      "type": "IconName",
      "required": false,
      "doc": "文字前的小图标（11pt），中性色：图标本身就是信息时才用，不和状态色叠"
    },
    {
      "name": "truncate",
      "type": "boolean",
      "required": false,
      "doc": "放不下时截断，悬停看全文；默认保持原宽"
    },
    {
      "name": "tooltip",
      "type": "string",
      "required": false,
      "doc": "悬停提示；truncate 时默认是 label"
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false,
      "doc": "可点（质检标签定位到条目）：悬停加深一档"
    },
    {
      "name": "selected",
      "type": "boolean",
      "required": false,
      "doc": "可选的标签（备注标签）：选中换 selected-tint 底、正文色字，行尾 16 宽的槽里放勾（非颜色指示，不改字重）； 和 `onRemove` 共用这个槽，未选中可删、选中打勾时宽度不变"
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
      "doc": "给了就在行尾放 16 的删除钮（2xs IconButton）；`testID` 落在标签本体上，删除钮是 `${testID}-remove`"
    },
    {
      "name": "removeLabel",
      "type": "string",
      "required": false,
      "doc": "删除钮的无障碍名与提示，默认「删除」"
    },
    {
      "name": "removeRef",
      "type": "(node: ViewRef) => void",
      "required": false,
      "doc": "删除钮的节点：删掉一个后把焦点交给相邻标签的删除钮（或输入框），键盘连删不丢焦点"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "class",
      "type": "string",
      "required": false,
      "doc": "根节点的布局类"
    },
    {
      "name": "medium",
      "type": "boolean",
      "required": false,
      "doc": "dot 的字重跟随所在列：详情属性值是 500，放进去时给 true"
    }
  ],
  "TextEditor": [
    {
      "name": "field",
      "type": "FilterField",
      "required": true
    },
    {
      "name": "value",
      "type": "string",
      "required": true
    },
    {
      "name": "onChange",
      "type": "(value: string | undefined) => void",
      "required": true
    },
    {
      "name": "onDone",
      "type": "() => void",
      "required": true
    },
    {
      "name": "anchorWidth",
      "type": "number",
      "required": false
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
    }
  ],
  "TextField": [
    {
      "name": "value",
      "type": "string",
      "required": false
    },
    {
      "name": "defaultValue",
      "type": "string",
      "required": false
    },
    {
      "name": "onChange",
      "type": "(value: string) => void",
      "required": false
    },
    {
      "name": "onSubmit",
      "type": "(value: string) => void",
      "required": false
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
      "required": false
    },
    {
      "name": "multiline",
      "type": "boolean",
      "required": false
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
      "required": false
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
      "required": false
    },
    {
      "name": "invalid",
      "type": "boolean",
      "required": false
    },
    {
      "name": "autoFocus",
      "type": "boolean",
      "required": false
    },
    {
      "name": "autoCorrect",
      "type": "boolean",
      "required": false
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
      "type": "'default' | 'dial'",
      "required": false,
      "doc": "单行大号等宽数字，适合键盘输入与屏上拨号键共用的号码框"
    },
    {
      "name": "size",
      "type": "'xs' | 'sm' | 'md' | 'lg'",
      "required": false,
      "doc": "xs 24 / sm 28（默认）12pt；md 32 / lg 36 13pt（对话框表单用 md）",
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
      "required": false
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false
    },
    {
      "name": "inputRef",
      "type": "(node: InputRef) => void",
      "required": false
    },
    {
      "name": "onFocus",
      "type": "() => void",
      "required": false
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false
    },
    {
      "name": "onContentSizeChange",
      "type": "(event: { size: { width: number; height: number } }) => void",
      "required": false
    },
    {
      "name": "scrollbar",
      "type": "boolean",
      "required": false
    }
  ],
  "ThemePicker": [
    {
      "name": "value",
      "type": "ThemeChoice",
      "required": true
    },
    {
      "name": "onChange",
      "type": "(value: ThemeChoice) => void",
      "required": true
    },
    {
      "name": "labels",
      "type": "Record<ThemeChoice, string>",
      "required": true,
      "doc": "三张卡的名字（库不碰 i18n）"
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true,
      "doc": "整组的读屏名"
    },
    {
      "name": "accent",
      "type": "{ light: string; dark: string }",
      "required": false,
      "doc": "预览里那颗主按钮的颜色（当前皮肤的浅 / 深主色）；不给用默认主题的 primary"
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "TimeField": [
    {
      "name": "value",
      "type": "string",
      "required": true,
      "doc": "24 小时制 HH:mm"
    },
    {
      "name": "onChange",
      "type": "(value: string) => void",
      "required": true
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": true
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "doc": "horizontal：从左到右的步骤条（开户进度、转仓阶段）。圆点与标题在一行，content 排在标题下面、和标题左缘对齐； 连线到达的一步（marker success / done）画成功色，其余发丝灰。没给 content 时标题就是步骤名：到达的前景色、 未到（subtle / end / muted）灰；给了 content 时标题是小标签（灰），值在下面。time、timePlacement、collapseAfter、size 只管竖排"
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
      "required": false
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
      "doc": "选的是什么（「留言来源」「热线」），读屏读作「留言来源：在线留言」"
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
  "ToastHost": [],
  "ToneDot": [
    {
      "name": "tone",
      "type": "TagTone",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "doc": "已弃用，改用 `display=\"icon\"`（component-standard §1：显示形态不用布尔值，改用 variant 或专门的枚举名）；两者都给时以 display 为准。"
    },
    {
      "name": "pressed",
      "type": "boolean",
      "required": false,
      "doc": "切换态（自动翻译开着、加粗生效）：底色常亮、前景加深，读屏报「已按下」"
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
      "doc": "快捷键（`⌘/`），文字后淡一档显示，悬停提示里也带；只图标时只在提示里"
    },
    {
      "name": "tooltip",
      "type": "TooltipContent | null",
      "required": false,
      "doc": "自定义悬停提示。传 null 关闭提示。已有文字且没有快捷键时默认不显示。"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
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
      "doc": "default 白卡与浮层上（静止无底）；inverse 主色实底上，静止带淡底"
    },
    {
      "name": "variant",
      "type": "'toolbar' | 'control'",
      "required": false,
      "doc": "toolbar（默认）静止无底、按下极淡底，给不常看的工具；control 是关键状态的切换（通话中的静音、保持）， 静止就有可见底（背景色底 + 描边），按下翻成主色实底，一眼分得清开关。inverse 表面上两者相同（淡底 / 白底）"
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
      "name": "onFocus",
      "type": "() => void",
      "required": false
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false
    },
    {
      "name": "onPress",
      "type": "(event: PressEvent) => void",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "TooltipLabel": [
    {
      "name": "label",
      "type": "string",
      "required": true
    },
    {
      "name": "tooltip",
      "type": "string",
      "required": true
    },
    {
      "name": "placement",
      "type": "'top' | 'bottom'",
      "required": false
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
      "required": false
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
      "required": false
    }
  ],
  "TouchAction": [
    {
      "name": "label",
      "type": "string",
      "required": true
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false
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
      "required": true
    }
  ],
  "TouchCascader": [
    {
      "name": "testID",
      "type": "string",
      "required": true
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
      "required": true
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
      "required": false
    },
    {
      "name": "searchPlaceholder",
      "type": "string",
      "required": false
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
      "required": false
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
    },
    {
      "name": "clearable",
      "type": "boolean",
      "required": false
    },
    {
      "name": "variant",
      "type": "'field' | 'ghost'",
      "required": false,
      "doc": "`ghost`：只有字和 ⌄，悬停才有底，按内容收缩（描述列表里就地改值）"
    }
  ],
  "TouchCascaderSheet": [
    {
      "name": "testID",
      "type": "string",
      "required": true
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
      "required": true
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
      "required": false
    },
    {
      "name": "searchPlaceholder",
      "type": "string",
      "required": false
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
      "required": false
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
    },
    {
      "name": "clearable",
      "type": "boolean",
      "required": false
    },
    {
      "name": "variant",
      "type": "'field' | 'ghost'",
      "required": false,
      "doc": "`ghost`：只有字和 ⌄，悬停才有底，按内容收缩（描述列表里就地改值）"
    },
    {
      "name": "open",
      "type": "boolean",
      "required": true
    },
    {
      "name": "onClose",
      "type": "() => void",
      "required": true
    }
  ],
  "TouchComboboxSheet": [
    {
      "name": "testID",
      "type": "string",
      "required": true
    },
    {
      "name": "options",
      "type": "readonly ComboboxOption[]",
      "required": true
    },
    {
      "name": "value",
      "type": "readonly string[]",
      "required": true
    },
    {
      "name": "multiple",
      "type": "boolean",
      "required": false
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
      "required": false
    },
    {
      "name": "accessibilityLabel",
      "type": "string",
      "required": false
    },
    {
      "name": "anchorWidth",
      "type": "number",
      "required": false,
      "doc": "锚点宽度；给了 minWidth 时浮层取两者较大值，没给时取它与内容要的宽的较大值（远程搜索 / 加载中 / 没有选项时至少 220），最大 320（minWidth 超过 320 时以 minWidth 为准：自定义的宽行）"
    },
    {
      "name": "minWidth",
      "type": "number",
      "required": false
    },
    {
      "name": "matchAnchor",
      "type": "boolean",
      "required": false,
      "doc": "选择框用（SelectMenu）：浮层与触发器同宽，内容放不下才按最长选项加宽（最大 320；触发器本身更宽时随触发器）。 不给时（筛选片这类窄锚点）按锚点与内容要的宽取大，不设固定下限"
    },
    {
      "name": "searchable",
      "type": "boolean",
      "required": false,
      "doc": "是否出搜索行；默认选项多于 10 个才出（小时、页大小这类纯数字列表传 false）"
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
      "doc": "每行 leading 占的宽（含与文字的间距 8；该行不画 leading 时 0）：判断选项文字会不会被截断（截断才出全文提示）与估内容宽时用。 各行不同（按层级缩进的分类）时要给，不给时有 leading 的每行按 24（16 图标 + 8）算 @default 24"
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
      "doc": "行内 label 右侧、行尾勾的左边（接待量、已满）；固定宽度 lane 由调用方给。里面的文字加 `MENU_CURRENT_TEXT`，当前行使用同一正文色"
    },
    {
      "name": "onSearch",
      "type": "(query: string) => void",
      "required": false,
      "doc": "异步搜索（服务端答）：给了就总出搜索行、不在本地过滤，每次输入回调（防抖由调用方做），结果换进 `options`"
    },
    {
      "name": "loading",
      "type": "boolean",
      "required": false,
      "doc": "搜索中：搜索行尾转圈，读屏报忙，不出「暂无选项」"
    },
    {
      "name": "status",
      "type": "ComboboxStatus",
      "required": false,
      "doc": "列表顶上的一行提示；给了 `action` 时可用 ↑↓ 落上去、⏎ 执行（重试）"
    },
    {
      "name": "renderOption",
      "type": "(option: ComboboxOption, state: ComboboxOptionState) => JSX.Element",
      "required": false,
      "doc": "自定义行内容，替换 leading / label / trailing；行高（至少 32）、内边距、当前行淡底和行尾勾仍由组合框给，行内文字加 `MENU_CURRENT_TEXT`"
    },
    {
      "name": "rowHeight",
      "type": "(option: ComboboxOption) => number",
      "required": false,
      "default": "32",
      "doc": "自定义行的估高（pt），异步模式用来算列表会不会滚 @default 32"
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
      "required": true
    },
    {
      "name": "title",
      "type": "string",
      "required": true,
      "doc": "面板标题：字段名"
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
      "required": true
    },
    {
      "name": "onChange",
      "type": "(value: string) => void",
      "required": true
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": false
    },
    {
      "name": "maxLength",
      "type": "number",
      "required": false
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
      "name": "titled",
      "type": "boolean",
      "required": false,
      "doc": "展开态在输入区上方单独一行显示 label（放在值行下面时给 true，名字对齐成一列；placeholder 另给「请输入」）"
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
      "required": true
    },
    {
      "name": "canSubmit",
      "type": "boolean",
      "required": true
    },
    {
      "name": "submitting",
      "type": "boolean",
      "required": false
    },
    {
      "name": "onSubmit",
      "type": "() => void",
      "required": true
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
      "required": false
    }
  ],
  "TouchGroup": [
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "title",
      "type": "PartedText",
      "required": false
    },
    {
      "name": "hint",
      "type": "string",
      "required": false
    },
    {
      "name": "plain",
      "type": "boolean",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "TouchNavigationBar": [
    {
      "name": "title",
      "type": "string",
      "required": true
    },
    {
      "name": "left",
      "type": "TouchNavigationAction",
      "required": false
    },
    {
      "name": "right",
      "type": "TouchNavigationAction",
      "required": false
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "TouchPageSheet": [
    {
      "name": "open",
      "type": "boolean",
      "required": true
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "required": true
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
      "required": false
    },
    {
      "name": "back",
      "type": "{ label: string; testID?: string }",
      "required": false,
      "doc": "推入页左上返回钮的读屏名称与 testID（iOS 是系统返回钮，用系统的名称）"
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
      "required": false
    },
    {
      "name": "onDetentChange",
      "type": "(detent: SheetDetent) => void",
      "required": false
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
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "TouchRow": [
    {
      "name": "testID",
      "type": "string",
      "required": false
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
      "name": "detailClass",
      "type": "string",
      "required": false,
      "default": "'text-muted-foreground'",
      "doc": "行尾值的文字颜色类"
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
      "doc": "选中项右侧打勾；默认单选，复选行传 checkRole=\"checkbox\""
    },
    {
      "name": "checkRole",
      "type": "'checkbox' | 'radio'",
      "required": false,
      "default": "'radio'",
      "doc": "勾选行的读屏角色"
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
      "required": false
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false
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
      "required": false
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
      "required": true
    },
    {
      "name": "onChange",
      "type": "(value: string) => void",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "placeholder",
      "type": "string",
      "required": false
    },
    {
      "name": "inputRef",
      "type": "(node: InputRef) => void",
      "required": false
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
      "required": false
    },
    {
      "name": "onBlur",
      "type": "() => void",
      "required": false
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
    }
  ],
  "TouchSheet": [
    {
      "name": "open",
      "type": "boolean",
      "required": true
    },
    {
      "name": "onClose",
      "type": "() => void",
      "required": true
    },
    {
      "name": "title",
      "type": "string",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "left",
      "type": "TouchSheetAction",
      "required": false
    },
    {
      "name": "right",
      "type": "TouchSheetAction",
      "required": false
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
      "required": false
    }
  ],
  "TouchSheetFrame": [
    {
      "name": "open",
      "type": "boolean",
      "required": true
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "required": true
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
      "required": false
    },
    {
      "name": "onDetentChange",
      "type": "(detent: SheetDetent) => void",
      "required": false
    },
    {
      "name": "grabber",
      "type": "boolean",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "TouchTabBar": [
    {
      "name": "value",
      "type": "V",
      "required": true
    },
    {
      "name": "tabs",
      "type": "readonly TouchTab<V>[]",
      "required": true
    },
    {
      "name": "onChange",
      "type": "(value: V) => void",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    }
  ],
  "TouchTabBarAction": [
    {
      "name": "icon",
      "type": "IconName",
      "required": true
    },
    {
      "name": "label",
      "type": "string",
      "required": true
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": true
    },
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "bottom",
      "type": "number",
      "required": false,
      "doc": "离屏幕底边的距离；默认与 TouchTabBar 同一底线。旁边是系统 tab 栏时传它的底边距（两者底线不同）"
    }
  ],
  "TouchTrigger": [
    {
      "name": "onPress",
      "type": "() => void",
      "required": true
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
    },
    {
      "name": "block",
      "type": "boolean",
      "required": false
    },
    {
      "name": "label",
      "type": "string",
      "required": false
    },
    {
      "name": "expanded",
      "type": "boolean",
      "required": false
    },
    {
      "name": "viewRef",
      "type": "(node: ViewRef) => void",
      "required": false
    },
    {
      "name": "children",
      "type": "JSX.Element",
      "required": false
    }
  ],
  "TouchValueRow": [
    {
      "name": "testID",
      "type": "string",
      "required": false
    },
    {
      "name": "label",
      "type": "string",
      "required": true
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
      "required": false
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
      "required": false
    },
    {
      "name": "disabled",
      "type": "boolean",
      "required": false
    },
    {
      "name": "onPress",
      "type": "() => void",
      "required": false
    }
  ],
  "TreeEditor": [
    {
      "name": "field",
      "type": "FilterField",
      "required": true
    },
    {
      "name": "value",
      "type": "string",
      "required": true
    },
    {
      "name": "onChange",
      "type": "(value: string | undefined) => void",
      "required": true
    },
    {
      "name": "onDone",
      "type": "() => void",
      "required": true
    },
    {
      "name": "anchorWidth",
      "type": "number",
      "required": false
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
    }
  ]
}

/** 解析不了 props 的组件（画廊显示「见源码」） */
export const UNRESOLVED: string[] = []
