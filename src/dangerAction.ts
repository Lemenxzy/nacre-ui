import { token } from 'nsh'

/** 整组可选。旧主题没有这组颜色时，危险操作继续使用它自定义的 destructive 配方。 */
export const dangerKeys = ['danger-action', 'danger-action-foreground', 'danger-action-hover', 'danger-action-pressed', 'danger-action-text', 'danger-action-deep', 'danger-action-current'] as const

export const hasDangerAction = () => token('danger-action') !== undefined

export const dangerIcon = () => hasDangerAction() ? 'danger-action-text' : 'destructive-text'
