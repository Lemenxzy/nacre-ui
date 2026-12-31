/**
 * 在运行时的页面里找被切掉、伸出去的内容。整个函数会送进页面里跑，不能引用外面的东西。
 * 一段字、一个控件或一张图，伸出了会裁掉它的那一层（不能滚、也没有省略号），或伸出了画面两侧，都算。
 * 整个藏在外面的不算：那是收起来的内容。
 */
export function cuts(root) {
  const page = document.documentElement.clientWidth
  const out = new Map()
  const place = (node) => node.closest('[data-testid]')?.dataset.testid ?? ''
  const check = (node, rect, text) => {
    if (rect.width < 1 || rect.height < 1) return
    let sideways = false
    let upright = false
    for (let up = text ? node.parentElement : node; up; up = up.parentElement) {
      const style = getComputedStyle(up)
      if (style.visibility === 'hidden' || Number(style.opacity) === 0) return
      if (up === node) continue
      const own = up.getBoundingClientRect()
      const scrolls = (overflow, inner, outer) => /auto|scroll/.test(overflow) || (overflow === 'hidden' && inner > outer + 1 && up.matches('input, textarea'))
      if (scrolls(style.overflowX, up.scrollWidth, up.clientWidth)) sideways = true
      if (scrolls(style.overflowY, up.scrollHeight, up.clientHeight)) upright = true
      if (style.textOverflow === 'ellipsis' || style.webkitLineClamp !== 'none') { sideways = true; upright = true }
      if (style.position === 'fixed') break
      if (!sideways && style.overflowX !== 'visible') {
        const by = Math.max(own.left - rect.left, rect.right - own.right)
        if (by >= rect.width - 1) return
        if (by > 1.5) return note(node, by, '左右')
      }
      if (!upright && style.overflowY !== 'visible') {
        const by = Math.max(own.top - rect.top, rect.bottom - own.bottom)
        if (by >= rect.height - 1) return
        if (by > 3) return note(node, by, '上下')
      }
    }
    if (sideways) return
    const by = Math.max(-rect.left, rect.right - page)
    if (by > 1 && by < rect.width - 1) note(node, by, '出画面')
  }
  const note = (node, by, side) => {
    const own = node.nodeType === 3 ? node.parentElement : node
    const text = (node.nodeType === 3 ? node.data : own.getAttribute('aria-label') ?? own.textContent).trim().slice(0, 24) || own.tagName.toLowerCase()
    const line = { at: place(own), side, by: Math.round(by), text }
    out.set(line.at + line.side + line.text, line)
  }
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    if (node.nodeType === 3) {
      if (!node.data.trim() || node.parentElement.closest('.nsh-live, [aria-live], title, style, script')) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const rect of range.getClientRects()) check(node, rect, true)
    } else if (node.matches('[role=button], [role=checkbox], [role=switch], [role=combobox], [role=tab], [role=radio], input, textarea, img')) check(node, node.getBoundingClientRect(), false)
  }
  return [...out.values()]
}
