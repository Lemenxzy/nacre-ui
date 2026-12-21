import type { GuideDoc } from '../types'

export const doc: GuideDoc = {
  kind: 'guide',
  key: 'i18n',
  title: '多语言',
  summary: '组件库自带四语文案（简中、繁中、英文、日文），跟随应用的语言；文档有中英两份，示例数据随画廊语言切换。',
  markdown: `## 库内文案

组件里的固定文案（「清空」「更多」「10 条/页」「当前筛选无结果」）不写死在组件里，用 \`uiText(key)\` 取，四语在 \`packages/ui/locales/\`，key 按组件归类（\`ui.<组件>.<含义>\`）。四个文件都是 \`Record<UiTextKey, string>\`：少一个 key、多一个 key，\`nsh check\` 就报错。

应用启动时把自己的语言交给组件库，之后切语言库内文案跟着变：

\`\`\`tsx
import { setUiLocale, setUiText } from 'nacre-ui'
import { locale, t } from '../i18n'

setUiLocale(locale)                     // 传 signal / getter：随它切换
setUiText((key) => (key === 'ui.table.empty_filtered' ? t('records_filter_empty') : undefined)) // 个别文案用应用自己的，返回 undefined 用库内默认
\`\`\`

## 应用的文案

业务文案（标题、按钮、提示）由应用传给组件（\`title\`、\`label\`、\`placeholder\`、\`accessibilityLabel\`），走应用的 \`t()\` 与 \`locales/\` 四语；组件不认识应用的 key。判断条件用枚举与字段，不用翻译后的文案。

## 长文案

英文、日文通常比中文长 30%–100%。组件按这几条留余地：按钮、标签、分段不定宽；放不下的单行文字截断加「…」、悬停看全文；表单标签在上，不和控件抢一行；数字用 \`tabular-nums\`。画廊顶栏切到 English / 日本語 可以逐页检查。

## 文档与示例

- 每页文档的英文写在同一个源文件的 \`en\` 字段；繁中读简中，日文读英文。生成物：\`docs/md/en/<key>.md\`、\`llms.en.txt\`、\`llms-full.en.txt\`；MCP 的 \`get_component\` 等工具传 \`locale: "en"\`。
- 示例里的演示数据写成 \`tx('转派客诉', 'Reassign complaint', '苦情を転送', '轉派客訴')\`（日文、繁中可省）。画廊按当前语言显示；「代码」页签与 Markdown 里换成当前语言的字面量，复制出去就是普通字符串。\`tx\` 只在组件函数里调，模块顶层只求值一次，切语言不会变。
`,
  en: {
    title: 'Internationalization',
    summary: 'The library ships its own text in four languages (Simplified Chinese, Traditional Chinese, English, Japanese) and follows the app’s language; the docs exist in Chinese and English, and example data switches with the gallery’s language.',
    markdown: `## The library’s own text

Fixed text inside components (“Clear”, “More”, “10 / page”, “No results for these filters”) is not hard-coded: components read it with \`uiText(key)\`, from four files in \`packages/ui/locales/\`, keyed by component (\`ui.<component>.<meaning>\`). Each file is a \`Record<UiTextKey, string>\`: a missing or extra key fails \`nsh check\`.

At startup the app hands its language to the library, which then follows it:

\`\`\`tsx
import { setUiLocale, setUiText } from 'nacre-ui'
import { locale, t } from '../i18n'

setUiLocale(locale)                     // a signal / getter: follows it
setUiText((key) => (key === 'ui.table.empty_filtered' ? t('records_filter_empty') : undefined)) // the app's own text for a key; undefined keeps the library's
\`\`\`

## The app’s text

Business text (titles, buttons, hints) is passed in by the app (\`title\`, \`label\`, \`placeholder\`, \`accessibilityLabel\`) through its own \`t()\` and \`locales/\`; components do not know the app’s keys. Conditions use enums and fields, never translated text.

## Long text

English and Japanese often run 30%–100% longer than Chinese. Components leave room: buttons, tags and segments have no fixed width; single-line text that does not fit truncates with “…” and shows in full on hover; form labels sit above their controls; numbers use \`tabular-nums\`. Switch the gallery’s top bar to English / 日本語 to check each page.

## Docs and examples

- A page’s English lives in the \`en\` field of the same source file; Traditional Chinese reads the Chinese, Japanese reads the English. Outputs: \`docs/md/en/<key>.md\`, \`llms.en.txt\`, \`llms-full.en.txt\`; pass \`locale: "en"\` to MCP tools such as \`get_component\`.
- Example data is written as \`tx('转派客诉', 'Reassign complaint', '苦情を転送', '轉派客訴')\` (Japanese and Traditional Chinese optional). The gallery shows the current language; the Code tab and the Markdown carry the literal of that language, so copied code has plain strings. Call \`tx\` inside component functions only: the top level of a module runs once and would not follow a language switch.
`,
  },
}
