import { controlCompanions } from './content/docs/_style'

type Device = 'desktop' | 'touch'
type Values = Record<string, string>

/** 一组滑条和「还原」。两种设备各记各的改动；theme 是发给运行时的整套值 */
export function tokenSliders(panel: HTMLElement, changed: () => void) {
  const fields = panel.querySelector<HTMLFieldSetElement>('.token-sliders')!
  const sliders = Array.from(fields.querySelectorAll('input'))
  const reset = panel.querySelector<HTMLButtonElement>('.token-reset')!
  const edits: Record<Device, Values> = { desktop: {}, touch: {} }
  let device: Device = 'desktop'
  let theme: Values = {}

  function render() {
    theme = {}
    for (const input of sliders) {
      input.min = input.dataset[device + 'Min']!
      input.value = edits[device][input.name] ?? input.dataset[device]!
      const value = input.valueAsNumber
      input.style.setProperty('--progress', ((value - +input.min) / (+input.max - +input.min)) * 100 + '%')
      const px = value + 'px'
      input.setAttribute('aria-valuetext', px)
      input.closest('label')!.querySelector('output')!.value = px
      theme[input.name] = px
    }
    Object.assign(theme, controlCompanions('sm', device === 'touch', parseInt(theme['r-control-sm']!), parseInt(theme['field-px-sm']!)))
    reset.disabled = sliders.every(input => input.value === input.dataset[device])
  }

  render()
  fields.disabled = false
  for (const input of sliders) input.addEventListener('input', () => {
    edits[device][input.name] = input.value
    render()
    changed()
  })
  reset.addEventListener('click', () => {
    // 按钮随即变灰，焦点交回第一条滑条，不掉到页面开头
    const focused = document.activeElement === reset
    edits[device] = {}
    render()
    if (focused) sliders.find(input => input.offsetParent)?.focus({ preventScroll: true })
    changed()
  })
  return {
    get theme() { return theme },
    /** 和默认值不同的那几项，键是链接里的参数名 */
    get changes(): Values {
      return Object.fromEntries(sliders.filter(input => input.value !== input.dataset[device]).map(input => [input.dataset.param!, input.value]))
    },
    load(next: Device, read: (param: string) => string | null) {
      for (const input of sliders) {
        const value = read(input.dataset.param!)
        if (value !== null && /^\d{1,2}$/.test(value)) edits[next][input.name] = value
      }
      render()
    },
    setDevice(next: Device) {
      if (next === device) return
      device = next
      render()
    },
  }
}

export function tokenPanel(panel: HTMLElement, changed: () => void) {
  const code = panel.querySelector('pre')!
  function print() {
    const json = JSON.stringify({ cssVars: { theme: sliders.theme } }, null, 2)
    const parts = json.split(/("[0-9]+px")/g)
    code.replaceChildren(...parts.map((part, i) => {
      if (i % 2 === 0) return part
      const token = document.createElement('span')
      token.textContent = part
      return token
    }))
  }
  const sliders = tokenSliders(panel, () => {
    print()
    changed()
  })
  print()
  return {
    get theme() { return sliders.theme },
    setDevice(next: Device) {
      sliders.setDevice(next)
      print()
    },
  }
}
