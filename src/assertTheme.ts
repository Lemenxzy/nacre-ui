import { colorScheme, token } from 'nsh'
import type { Tokens } from 'nsh'
import contract from '../theme.json'
import { dangerKeys } from './dangerAction'

// NSH 用 undefined 表示系统字体。显式的 font-sans 声明由文件检查验证。
const structure = Object.keys(contract.cssVars.theme).filter((key) => key !== 'font-sans')
const colors = Object.keys(contract.cssVars.light)

/** 校验当前外观可解析的主题值。应用可在开发构建中用 effect(assertTheme) 跟随换肤。 */
export function assertTheme(): void {
  const mode = colorScheme()
  const missing: string[] = []
  const legacy = dangerKeys.every((key) => token(key) === undefined)
  for (const [group, keys] of [['theme', structure], [mode, colors]] as const) {
    for (const key of keys) {
      if (legacy && dangerKeys.some((optional) => key === optional)) continue
      if (token(key as keyof Tokens) === undefined) missing.push('cssVars.' + group + '.' + key)
    }
  }
  if (missing.length) throw new Error('Nacre UI theme (' + mode + '): ' + missing.join(', '))
}
