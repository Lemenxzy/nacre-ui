import { appInfo, untracked } from 'nsh'

/**
 * 输入类控件没给名字时，开发环境在控制台提醒一句。占位字不算名字：一打字就没了，读屏也分不清哪个框是哪个（组件标准 1.1）。
 * 名字从 `accessibilityLabel` 来，或者从外面那层 `Field` 的标签来
 */
export function warnUnnamed(component: string, name: () => string | undefined, testID: string | undefined): void {
  if (appInfo().development && !untracked(name)) console.warn(`[nacre-ui] ${component}${testID ? `（${testID}）` : ''}没有名字：传 accessibilityLabel，或者放进 Field`)
}
