// 在播放器的 iframe 里先于应用运行：把每一帧的元素、样式规则、动画调用和画布指令记下来。由 scripts/tiles.mjs 注入。
(() => {
  if (window === parent || !location.search.includes('scene=tile')) return
  let ids = new WeakMap()
  let next = 1
  const idOf = (node) => ids.get(node) ?? (ids.set(node, next), next++)
  const rules = {}
  const statics = new Map()
  let log
  let start = 0
  let changed = 0
  const now = () => performance.now() - start

  function collect() {
    for (const sheet of [...document.styleSheets, ...document.adoptedStyleSheets]) for (const rule of sheet.cssRules) {
      if (rule instanceof CSSKeyframesRule) { statics.set('@' + rule.name, rule.cssText); continue }
      // 脉动这类动画走的是登记过的变量，少了登记就没有初值，整块变透明
      if (rule instanceof CSSPropertyRule) { statics.set('@' + rule.name, rule.cssText); continue }
      if (!(rule instanceof CSSStyleRule)) continue
      const own = /^\.(nsh-[0-9a-f]{8})/.exec(rule.selectorText)
      if (own) (rules[own[1]] ??= {})[rule.selectorText] = rule.style.cssText
      else if (rule.selectorText.includes('nsh-')) statics.set(rule.selectorText, rule.style.cssText)
    }
  }
  // 读屏、焦点和测试用的属性不进格子：整格是一个链接，里面没有可停留的东西
  function tree(node) {
    if (node.nodeType === 3) return { id: idOf(node), text: node.data }
    if (node.nodeType !== 1 || node.classList.contains('nsh-live') || node.matches('img.nsh-hidden, [hidden]')) return
    const out = { id: idOf(node), cls: node.getAttribute('class') ?? '', css: node.getAttribute('style') ?? '', kids: [] }
    // nsh-p1-i88 这类带编号的样式随配色重写，并进元素自己的样式，和内联颜色一起换算
    out.cls = out.cls.replace(/\bnsh-p\d+-i\w+/g, (name) => { out.css += ';' + (statics.get('.' + name + '.' + name) ?? ''); return '' })
    if (node.tagName === 'CANVAS') { out.canvas = [node.width, node.height]; return out }
    if (node.tagName === 'IMG') out.src = node.getAttribute('src')
    if (node.tagName === 'TEXTAREA' || node.tagName === 'INPUT') {
      const style = getComputedStyle(node)
      const hint = !node.value && node.placeholder
      out.field = hint ? getComputedStyle(node, '::placeholder').color : style.color
      // 单行输入框里的字按框高居中，行高写成框里的高才不会差一个像素
      const inner = node.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
      out.css += `;font:${style.font};padding:${style.padding};line-height:${node.tagName === 'INPUT' ? inner + 'px' : style.lineHeight}`
      out.kids = [{ id: idOf(node) + .5, text: node.value || node.placeholder }]
      return out
    }
    for (const kid of node.childNodes) {
      const child = tree(kid)
      if (!child) continue
      // 滚到哪里不在属性里，写成内容往上挪了多少。滚动条自己会停在原处，不跟着挪
      if (node.scrollTop && child.kids && !kid.classList.contains('nsh-track')) child.css += `;translate:0px ${-Math.round(node.scrollTop)}px`
      out.kids.push(child)
    }
    return out
  }
  const root = () => document.querySelector('.nsh-root')
  /** 目录里一格最窄 320（catalog.css 的列宽），画面居中，两侧再宽就被裁掉 */
  const NARROWEST = 320
  const painted = (node) => {
    const style = getComputedStyle(node)
    return !/^(transparent|rgba\(.*, 0\))$/.test(style.backgroundColor) || style.backgroundImage !== 'none' || (parseFloat(style.borderTopWidth) > 0 && parseFloat(style.borderLeftWidth) > 0)
  }
  /**
   * 停下来的画面里放不下的内容：一段字、一张图或一块有底色有边的东西，伸出了它底下那一块，或者宽到会被格子裁掉。
   * 只看单边：四周都多出一圈的是选中框这类套在外面的东西。底下那块自己会裁的不算伸出去。
   */
  function stray() {
    const top = root()
    const whole = top.getBoundingClientRect()
    const edge = Math.max(0, (whole.width - NARROWEST) / 2)
    const out = []
    // 有底色的那一块自己常常没有字，字在它外面那一层
    const called = (node) => { while (node !== top && !node.textContent.trim()) node = node.parentElement; return node === top ? '' : node.textContent.trim().slice(0, 20) }
    const check = (node, rect, name) => {
      const box = { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom }
      if (rect.width < 1 || rect.height < 1 || rect.width >= whole.width) return
      let under
      for (let up = node; up && up !== top; up = up.parentElement) {
        const style = getComputedStyle(up)
        if (style.visibility === 'hidden' || style.opacity === '0') return
        const own = up.getBoundingClientRect()
        if (up !== node || name) {
          if (style.overflowX !== 'visible') { box.left = Math.max(box.left, own.left); box.right = Math.min(box.right, own.right) }
          if (style.overflowY !== 'visible') { box.top = Math.max(box.top, own.top); box.bottom = Math.min(box.bottom, own.bottom) }
          if (box.left >= box.right || box.top >= box.bottom) return
          if (!under && painted(up)) {
            under = up
            const past = { 左: own.left - box.left, 右: box.right - own.right, 上: own.top - box.top, 下: box.bottom - own.bottom }
            for (const [side, other] of ['左右', '右左', '上下', '下上']) if (past[side] > 1 && past[other] <= 1) out.push(`「${name || called(node) || node.tagName}」伸出它底下那一块，${side}边多出 ${Math.round(past[side])} 像素`)
          }
        }
      }
      const cut = Math.max(whole.left + edge - box.left, box.right - (whole.right - edge))
      if (cut > 1) out.push(`「${name || called(node) || node.tagName}」太宽，格子最窄时两侧会裁掉 ${Math.round(cut)} 像素`)
    }
    const walk = document.createTreeWalker(top, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, (node) => node.classList?.contains('nsh-live') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
    for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      if (node.nodeType === 1) { if (node.matches('img, canvas') || painted(node)) check(node, node.getBoundingClientRect()); continue }
      if (!node.data.trim()) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const rect of range.getClientRects()) check(node.parentElement, rect, node.data.slice(0, 20))
    }
    return [...new Set(out)]
  }
  function snapshot() { collect(); const t = tree(root()); return { ...t, draws: canvases() } }
  const drawn = new Map()
  const canvases = () => Object.fromEntries([...root().querySelectorAll('canvas')].filter((c) => drawn.has(c)).map((c) => [idOf(c), drawn.get(c)]))

  const animate = Element.prototype.animate
  Element.prototype.animate = function (frames, options) {
    const animation = animate.call(this, frames, options)
    const id = idOf(this)
    changed = performance.now()
    if (log) {
      const entry = { t: now(), kind: 'animate', id, frames, options }
      log.push(entry)
      const cancel = animation.cancel
      animation.cancel = function () { if (animation.playState !== 'finished') entry.cut = now() - entry.t; entry.cancelled = true; return cancel.call(this) }
    }
    return animation
  }
  const proto = CanvasRenderingContext2D.prototype
  const pending = new Map()
  const note = (ctx, op) => {
    if (op[0] === 'clearRect' || !pending.has(ctx)) {
      if (!pending.has(ctx)) queueMicrotask(() => {
        const ops = pending.get(ctx)
        pending.delete(ctx)
        if (!ctx.canvas.isConnected) return
        drawn.set(ctx.canvas, ops)
        changed = performance.now()
        log?.push({ t: now(), kind: 'draw', id: idOf(ctx.canvas), ops })
      })
      const last = pending.get(ctx)?.findLast((item) => item[0] === 'setTransform')
      pending.set(ctx, last ? [last] : [])
    }
    pending.get(ctx).push(op)
  }
  for (const name of Object.getOwnPropertyNames(proto)) {
    const { value, get, set } = Object.getOwnPropertyDescriptor(proto, name)
    if (typeof value === 'function' && !/^(get|measure|is|create)/.test(name)) proto[name] = function (...args) {
      // 圆弧的角度要细一些：两位小数在半径 50 的环上就是半个像素
      const unit = name === 'arc' ? 1e4 : 100
      note(this, [name, ...args.map((arg) => typeof arg === 'number' ? Math.round(arg * unit) / unit : arg)])
      return value.apply(this, args)
    }
    else if (set) Object.defineProperty(proto, name, { get, set(v) { note(this, [name, v]); set.call(this, v) }, configurable: true })
  }

  const send = (data) => window.dispatchEvent(new MessageEvent('message', { origin: location.origin, source: parent, data }))
  const frame = () => new Promise((done) => requestAnimationFrame(done))
  /** 等画面停下来，返回是不是真的停了。机器忙的时候一帧能过上百毫秒，所以时间和帧数都要够；begin 是开始动之前最多等多久 */
  let held = false
  async function settle(quiet = 90, limit = 4000, begin = 0) {
    while (held) await frame()
    const from = performance.now()
    changed = from
    let still = 0
    let last = from
    while (performance.now() - from < limit) {
      await frame()
      const busy = document.getAnimations().some((a) => a.playState === 'running' && a.effect.getComputedTiming().iterations !== Infinity)
      still = busy || changed !== last ? 0 : still + 1
      last = changed
      const idle = performance.now() - changed
      if (still >= 6 && idle > quiet && (changed !== from || idle > begin)) return true
    }
    return false
  }
  let watch
  const watching = () => {
    const note = () => {
      changed = performance.now()
      log?.push({ t: now(), kind: 'dom', tree: snapshot() })
    }
    new MutationObserver(note).observe(root(), { subtree: true, childList: true, attributes: true, characterData: true, attributeFilter: ['class', 'style', 'src'] })
    document.addEventListener('scroll', note, true)
    return true
  }
  window.__tile = {
    /** 换成另一格，返回静止那一步的样子 */
    async open(key, lang, step, turn) {
      log = undefined
      for (const name of Object.keys(rules)) delete rules[name]
      statics.clear()
      drawn.clear()
      ids = new WeakMap()
      next = 1
      send({ type: 'nacre.palette', palette: 'whale' })
      send({ type: 'nacre.scheme', scheme: 'light' })
      send({ type: 'nacre.tile', tile: { key, lang, step } })
      while (!document.querySelector(`[data-testid=tile-${turn}]`)?.childElementCount) await frame()
      watch ??= watching()
      await settle(200)
      return { ...snapshot(), stray: stray() }
    },
    /** 走到下一步。一直在转的画面没有停下来的时候，只留这一步 ms 毫秒以内的 */
    async step(step, ms, drag) {
      held = drag
      log = []
      start = performance.now()
      send({ type: 'nacre.step', step })
      const done = await settle(90, 4000, 600)
      const out = done ? log : log.filter((event) => event.t < ms)
      log = undefined
      const settled = { ...snapshot(), stray: stray() }
      if (!done) for (const { kind, id, ops } of out) if (kind === 'draw') settled.draws[id] = ops
      return { events: out, settled }
    },
    async theme(palette, scheme) {
      send({ type: 'nacre.palette', palette })
      send({ type: 'nacre.scheme', scheme })
      await settle(50, 600)
      return snapshot()
    },
    release: () => { held = false },
    rest: () => settle(200).then(() => ({ ...snapshot(), stray: stray() })),
    css: () => { collect(); return { rules, statics: Object.fromEntries(statics) } },
  }
})()
