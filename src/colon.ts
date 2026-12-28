/** 标签后面的冒号跟着标签的语言走：中日文是全角「：」，其余是半角加空格（组件标准 6.10）。标签自己以冒号结尾时不再加 */
export function colonOf(label: string): string {
  if (/[：:]\s*$/.test(label)) return ''
  return /[\u3000-\u9fff\uff00-\uffef]/.test(label) ? '：' : ': '
}

/** 读屏念的「标签：值」（组件标准 10.5）。没有标签就只念值；没有值，或者值和标签是同一句（拿标签当占位），就只念标签 */
export function labelled(label: string | undefined, value: string | undefined): string | undefined {
  if (!label || !value || label === value) return label || value
  return `${label}${colonOf(label)}${value}`
}
