// covers: ComposerFrame, SearchField, TextField
// 占位字截断时，看得见的一个字从哪断到哪。引擎没有 Intl.Segmenter（FINDINGS 457），期望值是拿 Node 的 Intl.Segmenter 分的
import { expect, test } from 'nsh/test'
import { oneLine, splitLetters } from '../../src/letters'

for (const [name, letters] of [
  ['中文、英文、空格', ['搜', '索', ' ', 'I', 'D']],
  ['浊点拆开写的假名、半角假名', ['か\u3099', 'き', '\uff76\uff9e']],
  ['键帽、国旗、地区旗', ['1\ufe0f\u20e3', '🇭🇰', '🇨🇳', '\u{1f3f4}\u{e0067}\u{e0062}\u{e0065}\u{e006e}\u{e0067}\u{e007f}']],
  ['肤色、一家人', ['👍🏽', '👨\u200d👩\u200d👧\u200d👦', '👍']],
  ['拆开写的韩文，两个声母连着的老写法', ['\u1112\u1161\u11ab', '\u1100\u1173\u11af', '\u1107\u1109\u1161\u11af', '각', '名']],
  ['泰文、老挝文的 am', ['น้ำ', 'น', 'ນ້ຳ']],
  ['印地文、爪哇文、高棉文的连写', ['क्ष', 'त्रि', 'य', '\ua98f\ua9c0\ua9b1', '\ua9b2', 'ខ្មែ', 'រ']],
  ['梵文词尾的连写记号后面接汉字、英文、泰米尔文、元音', ['त', 'म्', '名', 'म्', 'A', 'म्', 'த', 'மி', 'ழ்', 'म्', 'अ']],
  ['连写记号后面有零宽不连符', ['क्\u200c', 'ष']],
  ['马拉雅拉姆文写在前面的 r、阿拉伯文罩住数字的符号', ['\u0d4eക', '\u0600\u0661', '\u0662']],
  ['基拉特文拆开写的元音', ['\u{16d43}', '\u{16d63}\u{16d67}\u{16d67}', '名', '\u{16d63}\u{16d68}']],
] as const) {
  test(`按看得见的字分：${name}`, () => expect(splitLetters(letters.join(''))).toEqual([...letters]))
}

test('空的分不出字', () => expect(splitLetters('')).toEqual([]))

test('写在里面的换行连同前后的空白当成一个空格，别的空白照原样', () => {
  for (const mark of ['\n', '\r\n', '\v', '\f', '\x85', '\u2028', '\u2029', '\n \n']) expect(oneLine(`客户 ${mark}　姓名  或电话`)).toBe('客户 姓名  或电话')
})

// 占位字可能是接口给的。一处扫一遍的时间跟着长度走；来回扫的，这么长要十几秒
test('一长串记号、一长串空格也不卡', () => {
  const started = performance.now()
  expect(splitLetters(`客${'\u094d'.repeat(20_000)}。`).length).toBe(2)
  expect(splitLetters(`客${'\u094d\u0915'.repeat(10_000)}。`).length).toBe(3)
  expect(oneLine(`客${' '.repeat(50_000)}户`).length).toBe(50_002)
  expect(performance.now() - started).toBeLessThan(1000)
})
