/** 码点表写成正则方括号里的一段：`915-939 b71` → `\u{915}-\u{939}\u{b71}` */
const table = (codes: string) => codes.replace(/[0-9a-f]+/g, '\\u{$&}').replaceAll(' ', '')

/** 韩文拆开写的声母、元音、收音。元音里连着基拉特文的几个 */
const LEAD = table('1100-115f a960-a97c')
const VOWEL = table('1160-11a7 d7b0-d7c6 16d63 16d67-16d6a')
const TAIL = table('11a8-11ff d7cb-d7fb')
/** 没有收音的韩文音节，后面还能接元音：每 28 个里的第一个 */
const OPEN = Array.from({ length: 399 }, (_, i) => String.fromCharCode(0xac00 + i * 28)).join('')
/** 跟着后一个字走的：马拉雅拉姆文写在前面的 r、阿拉伯文罩住后面数字的符号 */
const PREPEND = table('600-605 6dd 70f 890-891 8e2 d4e 110bd 110cd 111c2-111c3 113d1 1193f 11941 11a84-11a89 11d46 11f02')
/** 附在字上的组合记号、肤色、半角浊点、旗子的标签。占位的组合记号（`Mc`）里只有这几个算 */
const MARK = `\\p{Mn}\\p{Me}\\p{EMod}${table('9be 9d7 b3e b57 bbe bd7 cc0 cc2 cc7-cc8 cca-ccb cd5-cd6 d3e d57 dcf ddf 1715 1734 1b35 1b3b 1b3d 1b43-1b44 1baa 1bf2-1bf3 302e-302f a953 a9c0 ff9e-ff9f 111c0 11235 1133e 1134d 11357 113b8 113c2 113c5 113c7-113c9 113cf 114b0 114bd 115af 116b6 11930 1193d 11f41 16ff0-16ff1 1d165-1d166 1d16d-1d172 e0020-e007f')}`
/** 其余占位的组合记号，和泰文、老挝文的 am，也跟着前一个字；缅甸文、掸文的这几个自己算一个字 */
const AFTER = `(?:[${MARK}${table('200c-200d e33 eb3')}]|(?![${table('102b-102c 1038 1062-1064 1067-106d 1083 1087-108c 108f 109a-109c 1a61 1a63-1a64 aa7b aa7d 11720-11721')}])\\p{Mc})`
/** 连写记号，和会被它连上的字母。印度、缅甸、高棉、爪哇这些文字里，中间夹着连写记号的两个字母是一个字 */
const LINKER = table('94d 9cd acd b4d c4d d4d 1039 17d2 1a60 1b44 1bab a9c0 aaf6 10a3f 11133 113d0 1193e 11a47 11a99 11f42')
const LINKED = table('915-939 958-95f 978-97f 995-9a8 9aa-9b0 9b2 9b6-9b9 9dc-9dd 9df 9f0-9f1 a95-aa8 aaa-ab0 ab2-ab3 ab5-ab9 af9 b15-b28 b2a-b30 b32-b33 b35-b39 b5c-b5d b5f b71 c15-c28 c2a-c39 c58-c5a d15-d3a 1000-102a 103f 1050-1055 105a-105d 1061 1065-1066 106e-1070 1075-1081 108e 1780-17b3 1a20-1a54 1b0b-1b0c 1b13-1b33 1b45-1b4c 1b83-1ba0 1bae-1baf 1bbb-1bbd a989-a98b a98f-a9b2 a9e0-a9e4 a9e7-a9ef a9fa-a9fe aa60-aa6f aa71-aa73 aa7a aa7e-aa7f aae0-aaea abc0-abda 10a00 10a10-10a13 10a15-10a17 10a19-10a35 11103-11126 11144 11147 11380-11389 1138b 1138e 11390-113b5 11900-11906 11909 1190c-11913 11915-11916 11918-1192f 11a00 11a0b-11a32 11a50 11a5c-11a83 11f04-11f10 11f12-11f33')
/** 看不见的控制符：自己算一个字，前后都不连 */
const CONTROL = `(?![${PREPEND}${table('200c-200d e0020-e007f')}])[\\p{Cc}\\p{Cf}\\p{Zl}\\p{Zp}${table('2065 fff0-fff8 e0000 e0002-e001f e0080-e00ff e01f0-e0fff')}]`

/** 一个字的主体：国旗两个一组、连在一起的表情、韩文音节、连写的字母，别的就是一个字符 */
const CORE = [
  '\\p{RI}\\p{RI}',
  `\\p{ExtPict}(?:[${MARK}\\u200c]*\\u200d\\p{ExtPict})*`,
  `[${LEAD}]*(?:[${VOWEL}]+|[${OPEN}][${VOWEL}]*|[\\uac00-\\ud7a3])[${TAIL}]*`,
  `[${LEAD}]+`,
  `[${TAIL}]+`,
  // 先看后面是不是会连写的字母，是了才往回找连写记号：反过来写，一长串记号要来回扫，几千个就卡住
  `[${LINKED}](?:[${MARK}\\u200d]+(?=[${LINKED}])(?<=[${LINKER}][${MARK}\\u200d]*)[${LINKED}])*`,
  `(?!${CONTROL})[^]`,
].join('|')
const LETTER = new RegExp(`\\r\\n|${CONTROL}|[${PREPEND}]*(?:${CORE})${AFTER}*`, 'gu')

/**
 * 看得见的一个字一段，拆开就成了另一个字：「が」成「か」，键帽成数字，一家人成一个人。引擎没有 `Intl.Segmenter`（FINDINGS 457），
 * 照 Unicode 17 的分字规则（UAX #29 的 extended grapheme cluster）写，上面几张表是规则要的字符类别。拿 Node 的 `Intl.Segmenter` 逐个字符、
 * 逐种组合比过，没有不一样的；升 Unicode 版本时照 FINDINGS 457 的做法重新比
 */
export function splitLetters(text: string): string[] {
  return text.match(LETTER) ?? []
}

/** 写在里面的换行（连同前后的空白）当成一个空格。排字时会断行的一个都不能漏 */
export function oneLine(text: string): string {
  return text.replace(/[\s\x85]+/g, (gap) => (/[\n\v\f\r\x85\u2028\u2029]/.test(gap) ? ' ' : gap))
}
