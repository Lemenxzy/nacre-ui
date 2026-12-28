import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'highlight',
  title: '高亮 Highlight',
  summary: '命中关键词的文字用品牌色和 500 字重。默认单行，摘要可用 lines={2}；截断时悬停显示全文，外面已经有提示的给 showFullText={false}。',
  status: 'stable',
  components: ['Highlight'],
  usage: { fn: 'HighlightUsage', title: '用法' },
  examples: [
    { fn: 'HighlightSearch', title: '跟随搜索框', description: 'keyword 直接接搜索框的值，结果边输边高亮；关键字为空时整行原样显示。', wide: true },
    { fn: 'HighlightMatches', title: '多处命中与大小写', description: '同一行里每一处命中都高亮，不区分大小写，显示的仍是原文的大小写。' },
    { fn: 'HighlightTruncate', title: '很长，截成一行', description: '放不下时从末尾截，悬停看全文；命中落在截掉的那段里时看不到，要让人看见就用两行。' },
    { fn: 'HighlightLines', title: '折成两行', description: '搜索结果的摘要给 lines={2}，超出两行再截。' },
    { fn: 'HighlightTitle', title: '加粗标题里的命中', description: '标题本来就粗，再加粗看不出来，命中段多画一条点状下划线；普通字重的那行只加粗。' },
  ],
  a11y: ['读屏读整行原文，高亮只是视觉强调，不单独念。'],
  dos: ['只高亮用户输入的关键字', '其余文字用 muted-foreground，命中段才跳出来'],
  donts: ['用来强调普通文案', '在需要完整阅读的长正文里用'],
  related: ['search-field', 'list'],
  en: {
    title: 'Highlight',
    summary: 'Highlights matches in the brand text color at weight 500. Defaults to one line. Use lines={2} for previews. Clipped text shows in full on hover; pass showFullText={false} when something around it already has a tooltip.',
    examples: {
      HighlightUsage: { title: 'Usage' },
      HighlightSearch: { title: 'Following a search field', description: 'keyword takes the search field’s value directly, so results highlight as you type; with an empty keyword the whole line shows as is.' },
      HighlightMatches: { title: 'Multiple matches and case', description: 'Every match in the line is highlighted, case-insensitively, and the original case is kept in what’s shown.' },
      HighlightTruncate: { title: 'Long text on one line', description: 'Text that doesn’t fit is cut at the end, with the full text on hover. A match in the part that’s cut can’t be seen; use two lines when it has to be.' },
      HighlightLines: { title: 'Wrapping onto two lines', description: 'For search result summaries use lines={2}; anything past two lines is cut.' },
      HighlightTitle: { title: 'A match in a bold title', description: 'The title is already bold, so extra weight wouldn’t show: matches also get a dotted underline. In regular text they only get bolder.' },
    },
    a11y: ['Screen readers read the whole original line; the highlight is visual emphasis only and isn’t read separately.'],
    dos: ['Highlight only the keyword the user typed', 'Use muted-foreground for the rest so only the matches stand out'],
    donts: ['Use it to emphasize ordinary copy', 'Use it for long passages that must stay fully visible'],
  },
}
