import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'tag',
  title: '标签 Tag',
  summary: '状态与标记的小标签，按说的是什么选：status 是状态（浅底、圆点、同色字，整圆），level 是等级与警示（浅底、同色字，圆角 6），category 是分类（灰底，圆角 6）。outline / dashed 是标签行里的小操作；可点、可选、可删。人与分组用圆胶囊 Pill。',
  status: 'stable',
  components: ['Tag', 'ToneDot'],
  usage: { fn: 'TagUsage', title: '用法' },
  examples: [
    { fn: 'TagVariants', title: '外观', description: 'status 浅底、圆点和同色字一起用，列表与详情里同一个状态长得一样；level 状态色浅底 + 同色字，不带点；category 灰底正文色字，不分色调；soft 和 level 一个样子，给不是等级、又要整块着色的；text 只有状态色字、无底，写在一句话里的警示。只读的灰底是半透明的，压在悬停、打开着的行和卡片上都看得出；能点的是实色，悬停、按下才能一档比一档深；outline 是「+N / 收起」，也用在灰底、选中底上要一圈框的静态标记；dashed 是「+ 添加标签」，或表示「没有」（知识库文章缺的语种）；surface 放在聊天气泡这类有色面上（soft 的灰底只比气泡深一点，outline 描边太淡），页面底色块 + 正文色字，不分色调。sm 高 20（默认）用在行内，md 高 22 用在表格与详情。', touch: '手机上只读标签 sm 20 / md 24、圆角 5；可点、可删的标签默认高 32，跟随控件圆角，点击区补到 44。各种外观的用法同桌面。' },
    { fn: 'TagTones', title: '色调', description: 'neutral / success / warning / destructive / info / brand 六种色调，quiet 是「默认值」（常规客诉这类），灰底。icon 放在文字前。' },
    { fn: 'TagPressable', title: '可点与展开', description: '给 onPress 就可点（质检标签定位到条目）。text 外观自动换成 soft，光有字看不出能点；有颜色的悬停加一圈同色细边、按下加深，灰的底深一档。「+N / 收起」这类控制展开的标签传 expanded。', touch: '给 onPress 就可点（质检标签定位到条目），按下加深一档；「+N / 收起」这类控制展开的标签传 expanded。' },
    { fn: 'TagSelectable', title: '可选、可删、添加', description: '备注标签：selected 选中换底并在行尾打勾，未选中的给 onRemove 放删除钮，勾与删除钮共用一个槽，切换时宽度不变；末尾用 dashed 标签添加。删掉一个后用 removeRef 把焦点交给相邻标签的删除钮，都删完了用 viewRef 交给「添加标签」，键盘可以连删。会折行的一排，行间距给 8，上下两行不会点错。' },
    { fn: 'TagToneDots', title: '只要圆点', description: 'ToneDot 是单独一个 6 的圆点，用在自己排的行里，旁边一定要有文字。选择框的选项带 tone 时会自己画，不用再放。' },
    { fn: 'TagTable', states: true, wide: true, title: '全部状态', description: '九种样子各摆 sm、md、能点、可删、已选、没选、很长。悬停、按下、焦点把指针放上去、按住、按 Tab 看。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦到可点的标签；可删的标签，删除钮单独一站' },
    { keys: 'Space / Return', action: '按下（切换选中、展开）；在删除钮上删掉标签，焦点交给相邻标签的删除钮（removeRef）。要等接口才删的，标签没了那一刻交给 returnFocus；先弹确认框的，写在 confirmDialog 的 returnFocus 上' },
  ],
  a11y: [
    'status 不传 tone 是中性灰。不是坐席在线标识。',
    '只有可点的标签是 button，读屏名是 label；静态标签只是文字。',
    '可选 / 可删的标签整枚不是按钮：文字那段是按钮，删除钮是旁边并排的另一个按钮，读屏名默认是「移除」加标签上的字（removeLabel 可改）。',
    'selected 报选中态，expanded 报展开态；选中时打勾，不只靠颜色区分。',
  ],
  dos: ['状态用 status，等级与警示用 level，分类用 category', '可选标签选中时打勾', '同一列的状态用同一种长相和尺寸'],
  donts: ['用颜色作为唯一区分', '用 Tag 表示人、技能、分组（用 Pill）', '用 Tag 做普通按钮'],
  related: ['presence', 'badge', 'button'],
  en: {
    title: 'Tag',
    summary: 'A small label for status and markers, chosen by meaning: status for states (tinted pill, dot and matching text), level for levels and warnings (tinted, radius 6, no dot), category for categories (gray, radius 6). outline / dashed for small actions in a tag row. It can be pressable, selectable and removable. Use the rounded Pill for people and groups.',
    examples: {
      TagUsage: { title: 'Usage' },
      TagVariants: { title: 'Variants', description: 'status combines a faint fill, a dot and text of the same hue, so a status looks the same in lists and details. level has the fill and the text but no dot; category is a gray fill with body-color text and no tone; soft looks like level, for tinted tags that are not levels; text is status-colored text with no fill, for a warning inside a sentence. A read-only gray tag has a translucent fill, so it shows on hovered rows, open rows and cards; a pressable one has a solid fill, so hover and press can each go a step darker. outline is “+N / Show less”, and also a static marker that needs a visible outline on a gray or selected fill; dashed is “+ Add tag”, or marks something missing (a language a knowledge-base article lacks); surface sits on a colored surface such as a chat bubble (soft’s gray fill is only slightly darker than the bubble and outline’s border is too faint): a page-background block with body-color text, no tone. sm is 20 high (default) and goes inline, md is 22 high for tables and details.', touch: 'On phones read-only tags are 20 (sm) / 24 (md) with radius 5. Interactive tags use the theme radius and default to 32 high with a 44 tap target. Variants are used as on desktop.' },
      TagTones: { title: 'Tones', description: 'Six tones: neutral / success / warning / destructive / info / brand. quiet is for “default values” (like a regular case) and is gray. icon goes before the text.' },
      TagPressable: { title: 'Pressable and expandable', description: 'With onPress the tag is pressable (a QA tag jumps to its entry). A text tag becomes soft, because colored words alone don’t look pressable. Tinted tags get a thin border of the same hue on hover and a stronger one on press; gray ones darken a step. Tags that control expansion, like “+N / Show less”, pass expanded.', touch: 'With onPress it is tappable (a QA tag jumps to its entry) and darkens on press; tags that expand or collapse (“+N / Less”) pass expanded.' },
      TagSelectable: { title: 'Selectable, removable, add', description: 'Note tags: selected changes the fill and adds a checkmark at the end; unselected tags get a remove button via onRemove. The checkmark and remove button share one slot, so the width doesn’t change when toggling. A dashed tag at the end adds a tag. After a removal, removeRef hands the focus to a neighboring tag’s remove button; once none is left, viewRef hands it to the add tag, so the keyboard can keep going. Give a wrapping row a line gap of 8 so taps don’t land on the wrong line.' },
      TagToneDots: { title: 'Just the dot', description: 'ToneDot is a 6 pt dot on its own for rows you lay out yourself. Always put text next to it. Select options with a tone draw it on their own.' },
      TagTable: { title: 'All states', description: 'Nine looks in sm, md, pressable, removable, selected, not selected and long. Hover, press and Tab to see the other states.' },
    },
    keyboard: ['Focus a pressable tag; on a removable tag, the remove button is a separate stop', 'Press (toggle selection, expand); on a remove button, remove the tag and move the focus to a neighboring tag’s remove button (removeRef). When the removal waits for a request, returnFocus takes the focus as the tag goes away; after a confirmation dialog, set returnFocus on confirmDialog instead'],
    a11y: [
      'Without a tone, status is neutral gray. Agent presence is a different status.',
      'Only pressable tags are buttons, with label as the accessible name; static tags are just text.',
      'A selectable / removable tag is not a single button: the text part is a button, and the remove button is a separate button beside it, named “Remove” plus the tag’s text by default (change it with removeLabel).',
      'selected announces the selected state and expanded the expanded state; selection adds a checkmark instead of relying on color alone.',
    ],
    dos: ['Use status for states, level for levels and warnings, category for categories', 'Show a checkmark on selected tags', 'Give statuses in one column the same look and size'],
    donts: ['Use color as the only distinction', 'Use Tag for people, skills or groups (use Pill)', 'Use Tag as an ordinary button'],
  },
}
