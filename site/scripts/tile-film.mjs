/**
 * 把 tile-probe.js 记下的一格变成网页能直接放的片段：静止帧的 HTML，加一串按时间排的小改动。
 * 四套配色乘深浅的颜色合成变量，样式类去重改短名，图表的画布指令改成 SVG 路径。
 */
import { arc as arcOf, svg } from '../src/tile-path.ts'

export const COLOR = /rgba?\([^)]*\)|#[0-9a-f]{3,8}\b/gi
const round = (value) => String(Math.round(value * 100) / 100)

/** 一帧的长相：每个元素用了哪些样式类、哪些颜色。长相相同的两帧，换配色后也相同 */
export function lookOf(snapshot) {
  const out = []
  const visit = (node) => {
    for (const name of hashes(node.cls ?? '')) out.push(node.id + name)
    out.push(...`${node.css ?? ''} ${node.field ?? ''}`.match(COLOR) ?? [])
    node.kids?.forEach(visit)
  }
  visit(snapshot)
  for (const ops of Object.values(snapshot.draws)) for (const [name, value] of ops) if (name.endsWith('Style')) out.push(value)
  return out.join()
}
const hashes = (cls) => cls.split(/\s+/).filter((c) => /^nsh-[0-9a-f]{8}$/.test(c))

export class Films {
  constructor(themes, allowed = {}) {
    this.themes = themes
    this.allowed = allowed
    this.vars = new Map()
    this.classes = new Map()
    this.statics = new Map()
    this.frames = new Map()
    this.films = {}
    this.known = {}
    this.problems = []
  }

  color(tuple) {
    if (new Set(tuple).size === 1) return tuple[0]
    const key = tuple.join('|')
    if (!this.vars.has(key)) this.vars.set(key, '--t' + this.vars.size.toString(36))
    return `var(${this.vars.get(key)})`
  }
  /** 八套主题下的同一段声明：颜色不同的地方换成变量 */
  merge(texts, where) {
    if (new Set(texts).size === 1) return texts[0]
    const bones = texts.map((text) => text.replace(COLOR, '¤'))
    if (new Set(bones).size !== 1) {
      // 阴影这类在深浅色下层数不同的，把整条声明的值换成变量；声明的条数和名字仍要一致
      const parts = texts.map((text) => (text.match(/(?:[^;(]|\([^)]*\))+/g) ?? []).map((part) => part.trim()).filter(Boolean).sort())
      // 只在浅色或深色下有的底色、投影、描边，另一边整条不写，补上「没有」
      for (const none of ['background-color: transparent', 'box-shadow: none', 'outline: none', 'outline-offset: 0px']) {
        const has = (list) => list.some((part) => part.startsWith(none.split(' ')[0]))
        if (parts.some(has)) for (const list of parts) if (!has(list)) { list.push(none); list.sort() }
      }
      const names = parts.map((list) => list.map((part) => part.split(':')[0]).join())
      if (new Set(names).size !== 1) { this.problems.push(`${where}：主题之间用的样式不同，${[...new Set(names)].join(' 与 ')}`); return texts[0] }
      if (parts[0].length > 1) return parts[0].map((_, i) => this.merge(parts.map((list) => list[i]), where)).join('; ')
      const [name] = parts[0][0].split(':')
      return `${name}: ${this.color(parts.map(([part]) => part.slice(name.length + 1).trim()))}`
    }
    const lists = texts.map((text) => text.match(COLOR) ?? [])
    let i = 0
    return texts[0].replace(COLOR, () => { const at = i++; return this.color(lists.map((list) => list[at])) })
  }

  /** raw: { poster, posterThemes, steps: [{ step, events, settled, themes }], css: { rules, statics } } */
  add(lang, key, raw, scene) {
    const { statics } = raw.css
    for (const [step, shot] of [[scene.poster, raw.poster], ...raw.steps.map((s) => [s.step, s.settled])]) {
      const fine = (one) => this.allowed[key]?.some((rule) => rule.at === one.at && rule.side === one.side && one.by <= rule.max)
      for (const one of shot.stray) if (!fine(one)) this.problems.push(`${lang}/${key}：第 ${step} 步${one.text}（at: '${one.at}'）`)
    }
    // 浅色下长得一样的两个颜色，深色下可能不同（开关的滑块）。所以颜色对应按「当时整格的长相」分开记，
    // 各语言同一格的元素编号一致，后面的语言接着用第一种语言录到的
    const { looks, spare, rules } = this.known[key] ??= { looks: new Map(), spare: look(), rules: {} }
    for (const [name, own] of Object.entries(raw.css.rules)) rules[name] ??= own
    for (const { base, themes } of [{ base: raw.poster, themes: raw.posterThemes }, ...raw.steps.map((s) => ({ base: s.settled, themes: s.themes }))]) {
      if (!themes.length) continue
      const mine = look()
      looks.set(lookOf(base), mine)
      const vote = (name, value) => { for (const { colors } of [mine, spare]) { const m = colors.get(name) ?? colors.set(name, new Map()).get(name); m.set(value, (m.get(value) ?? 0) + 1) } }
      const pair = (texts, id) => {
        const lists = texts.map((text) => (text ?? '').match(COLOR) ?? [])
        if (lists.every((list) => list.length === lists[0].length)) lists[0].forEach((value, i) => {
          const tuple = lists.map((list) => list[i]).join('|')
          vote(value, tuple)
          if (id) vote(id + value, tuple)
        })
      }
      const walk = (nodes) => {
        const cls = nodes.map((node) => hashes(node.cls ?? ''))
        for (let i = 1; i < cls.length; i++) cls[i] = pairUp(cls[0], cls[i], rules)
        if (cls.every((list) => list.length === cls[0].length)) cls[0].forEach((hash, i) => {
          const names = cls.map((list) => list[i])
          for (const { classes } of [mine, spare]) { classes.set(nodes[0].id + hash, names.join('|')); classes.set(hash, names.join('|')) }
          const texts = names.map((name) => Object.values(rules[name] ?? {}).join(';'))
          if (new Set(texts.map((text) => text.replace(COLOR, '¤'))).size === 1) pair(texts)
        })
        pair(nodes.map((node) => node.css), nodes[0].id)
        pair(nodes.map((node) => node.field), nodes[0].id)
        nodes[0].kids?.forEach((_, i) => { if (nodes.every((node) => node.kids?.[i])) walk(nodes.map((node) => node.kids[i])) })
      }
      const all = [base, ...themes]
      walk(all)
      for (const id of Object.keys(base.draws)) {
        const lists = all.map((t) => (t.draws[id] ?? []).filter(([name]) => name.endsWith('Style')))
        if (lists.some((ops) => ops.length !== lists[0].length)) continue
        lists[0].forEach((_, i) => vote(id + lists[0][i][1], lists.map((ops) => ops[i][1]).join('|')))
        lists[0].forEach((_, i) => vote(lists[0][i][1], lists.map((ops) => ops[i][1]).join('|')))
        for (const [value, votes] of mine.colors) if (value.startsWith(id) && votes.size > 1) this.problems.push(`${lang}/${key}：图表里浅色同为 ${value.slice(id.length)} 的两个颜色，深色不同：${[...votes.keys()].join(' 与 ')}`)
      }
    }
    // now 是正在换算的这一帧属于哪个状态，before 是上一个状态：退场中的元素只在上一个状态里有
    let now = looks.get(lookOf(raw.poster)) ?? spare
    let before = now
    const top = (name) => { for (const { colors } of [now, before, spare]) if (colors.has(name)) return [...colors.get(name)].sort((a, b) => b[1] - a[1])[0][0] }
    const tupleOf = (id, name) => now.classes.get(id + name) ?? before.classes.get(id + name) ?? spare.classes.get(id + name) ?? spare.classes.get(name) ?? name
    const fade = (value) => {
      const [, rgb, alpha] = /^rgba\((.+), ([\d.]+)\)$/.exec(value) ?? []
      const near = rgb && [...spare.colors.keys()].find((name) => name.replace(/^rgba?\(|\)$/g, '').split(', ').slice(0, 3).join(', ') === rgb)
      return near && top(near).split('|').map((name) => `rgba(${name.replace(/^rgba?\(|\)$/g, '').split(', ').slice(0, 3).join(', ')}, ${alpha})`).join('|')
    }
    const inline = (text, id = '') => text.replace(COLOR, (value) => { const tuple = top(id + value) ?? top(value) ?? fade(value); if (!tuple) this.problems.push(`${lang}/${key}：过渡中的颜色 ${value} 没有对应的主题值`); return tuple ? this.color(tuple.split('|')) : value })

    const className = (id, cls) => cls.split(/\s+/).flatMap((name) => {
      if (/^nsh-(v|press|autoselect|root|embedded|desktop|scheme-\w+|dark|area|slop|pan.*|page|inert|box-none)$/.test(name) || !name.startsWith('nsh-')) return []
      if (!/^nsh-[0-9a-f]{8}$/.test(name)) { this.statics.set(name, statics); return [name.replace('nsh-', 'n-')] }
      if (!rules[name]) return []
      const tuple = tupleOf(id, name)
      const made = this.classes.get(tuple)
      // 样式只换算一次，换算不出来的却要每次都报：不然重录时又录到同一处会当成录好了，别的语言有同样的问题也看不见
      if (made) for (const text of made.wrong) this.problems.push(`${lang}/${key}${text}`)
      else {
        const known = this.problems.length
        const list = tuple.split('|')
        const out = {}
        for (const [selector, text] of Object.entries(rules[name])) {
          const rest = selector.replace(/^(\.nsh-[0-9a-f]{8})+/, '')
          if (/:(?!:(before|after))|\s|,/.test(rest)) continue
          const texts = list.map((hash) => Object.entries(rules[hash] ?? {}).find(([s]) => s.replace(/^(\.nsh-[0-9a-f]{8})+/, '') === rest)?.[1] ?? '')
          out[rest] = [selector.match(/\.nsh-[0-9a-f]{8}/g).length, this.merge(texts, `${lang}/${key}`)]
          if (list.length === 1 && COLOR.test(text) && !/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(text)) out[rest][1] = inline(text)
          COLOR.lastIndex = 0
          for (const [, anim] of text.matchAll(/animation(?:-name)?:[^;]*?\b(nsh-[\w-]+)/g)) this.frames.set(anim, statics['@' + anim])
          for (const [, name] of text.matchAll(/var\((--nsh-[\w-]+)/g)) this.frames.set(name, statics['@' + name])
        }
        this.classes.set(tuple, { name: 't' + this.classes.size.toString(36), out, wrong: this.problems.slice(known).map((text) => text.slice(text.indexOf('：'))) })
      }
      return [this.classes.get(tuple).name]
    }).sort()

    // 只负责排版的空盒子去掉，把位移并进子节点。要在整段里一直是空盒子才去，中途变过样子的留着，否则过渡会断
    const trees = [raw.poster, ...raw.steps.flatMap((s) => [...s.events.filter((e) => e.kind === 'dom').map((e) => e.tree), s.settled])]
    const box = /^\s*left: (-?[\d.]+)px; top: (-?[\d.]+)px; width: [\d.]+px; height: [\d.]+px;?\s*$/
    const placed = (kid) => /left: -?[\d.]+px; top: -?[\d.]+px/.test(kid.css ?? '')
    const solid = new Set(raw.steps.flatMap((s) => s.events.filter((e) => e.kind === 'animate').map((e) => e.id)))
    const inspect = (node) => {
      if (node.text !== undefined && !node.kids) return
      const plain = node.cls.split(/\s+/).every((c) => /^(nsh-v|nsh-press|nsh-autoselect|group|)$/.test(c)) && box.test(node.css) && !node.canvas && !node.src && node.field === undefined && node.kids.every((kid) => kid.kids && placed(kid))
      if (!plain) solid.add(node.id)
      node.kids.forEach(inspect)
    }
    trees.forEach(inspect)
    const shift = (css, x, y) => x || y ? css.replace(/left: (-?[\d.]+)px; top: (-?[\d.]+)px/, (_, l, t) => `left: ${round(+l + x)}px; top: ${round(+t + y)}px`) : css
    // 行高差百分之一，文字就会差一个像素，留三位小数
    const clean = (css, id) => inline(sorted(css), id).replace(/-?\d+\.\d{4,}/g, (v) => String(Math.round(v * 1000) / 1000)).replace(/: /g, ':').replace(/; */g, ';').replace(/;$/, '').replace(/translateX\(0px\) translateY\(0px\)|rotate[XY]?\(0deg\)|scale[XY]\(1\)/g, '').replace(/\s{2,}/g, ' ')
    const slim = (node, draws, x = 0, y = 0) => {
      if (node.text !== undefined && !node.kids) return [{ id: node.id, text: node.text }]
      const css = shift(node.css, x, y)
      if (!solid.has(node.id)) {
        const [, left, topPx] = box.exec(css)
        return node.kids.flatMap((kid) => slim(kid, draws, +left, +topPx))
      }
      const out = { id: node.id, cls: className(node.id, node.cls).join(' '), css: clean(css, node.id) }
      if (node.field !== undefined) out.css += `;color:${inline(node.field, node.id)};white-space:pre-wrap;overflow:hidden`
      if (node.src) out.src = node.src
      if (node.canvas) { out.svg = paint(draws[node.id] ?? [], (value) => inline(value, node.id)); return [out] }
      out.kids = node.kids.flatMap((kid) => slim(kid, draws))
      return [out]
    }
    // 弹层第一次打开排在内容前面，再开排在后面。统一放最后，本来就盖在最上面
    const modal = (kid) => /\bnsh-modal\b/.test(kid.cls ?? '')
    // 手机组件的窗口窄，外面多包一层手机屏幕，补丁也挂在这一层上
    const screen = scene.touch ? -1 : 0
    const film = (tree, draws) => ({ id: screen, cls: screen ? 'phone' : '', css: '', kids: [...tree.kids].sort((a, b) => modal(a) - modal(b)).flatMap((kid) => slim(kid, draws)) })

    const first = film(raw.poster, raw.poster.draws)
    let current = first
    let clock = 0
    let shown = raw.poster.draws
    const patches = []
    const live = new Set()
    for (const { step, events, settled: end } of raw.steps) {
      const at = clock + scene.steps[(step + scene.steps.length - 1) % scene.steps.length]
      const draws = { ...shown }
      before = now
      now = looks.get(lookOf(end)) ?? spare
      const last = {}
      for (const event of [...events, { kind: 'dom', t: (events.at(-1)?.t ?? 0) + 1, tree: end }]) {
        const t = Math.round(at + event.t)
        if (event.kind === 'dom') {
          const next = film(event.tree, { ...end.draws, ...draws })
          for (const patch of diff(current, next)) patches.push([t, ...patch])
          current = next
        } else if (event.kind === 'draw') {
          // 图表每 60 毫秒留一个关键帧，中间由播放器插值
          if (last[event.id] !== undefined && event.t - last[event.id] < 60 && events.some((e) => e.kind === 'draw' && e.id === event.id && e.t > event.t)) continue
          draws[event.id] = event.ops
          const node = find(current, event.id)
          if (!node) continue
          const svg = paint(event.ops, (value) => inline(value, event.id))
          const patch = redraw(node.svg, svg, last[event.id] === undefined ? 0 : Math.round(event.t - last[event.id]))
          last[event.id] = event.t
          node.svg = svg
          if (patch) patches.push([t, patch[0], event.id, ...patch.slice(1)])
        } else if (find(current, event.id)) {
          const { duration, delay, fill, easing, iterations } = event.options ?? {}
          patches.push([t, 'a', event.id, thin(event.frames), { duration, ...(delay ? { delay } : {}), ...(easing && easing !== 'linear' ? { easing } : {}), ...(iterations > 1 ? { iterations: iterations === null ? 'inf' : iterations } : {}), fill: fill && fill !== 'none' ? 'both' : 'none' }, ...(event.cut ? [Math.round(event.cut)] : [])])
          live.add(event.id)
        }
      }
      for (const [id, ops] of Object.entries(end.draws)) {
        const node = find(current, Number(id))
        const want = paint(ops, (value) => inline(value, id))
        if (node && JSON.stringify(node.svg) !== JSON.stringify(want)) this.problems.push(`${lang}/${key}：第 ${step} 步的图和组件最后一帧不同，${gap(JSON.stringify(want), JSON.stringify(node.svg))}`)
      }
      clock = at
      shown = end.draws
    }
    const loop = shape(current) === shape(first)
    if (!loop) this.problems.push(`${lang}/${key}：放完一圈回不到第一帧，${gap(shape(first), shape(current))}`)
    ;(this.films[lang] ??= {})[key] = {
      html: screen ? html(first) : first.kids.map(html).join(''),
      ids: screen ? order(first) : order(first).slice(1),
      time: scene.steps.reduce((sum, ms) => sum + ms, 0),
      patches: patches.sort((a, b) => a[0] - b[0]),
    }
  }

  css() {
    const block = (selector, i) => `${selector}{${[...this.vars].map(([tuple, name]) => `${name}:${tuple.split('|')[i]}`).join(';')}}`
    const out = this.themes.map((theme, i) => block(theme.selector, i))
    const base = { '.nsh-v': 1 }
    for (const [name, statics] of this.statics) for (const [selector, text] of Object.entries(statics)) {
      if (selector.startsWith('@') || /:(hover|active|focus|where|is|has|not)|webkit|,/.test(selector)) continue
      const names = selector.match(/\.nsh-[\w-]+/g) ?? []
      if (names.includes('.' + name) && names.every((n) => this.statics.has(n.slice(1)))) base[selector] = text
    }
    delete base['.nsh-v']
    for (const [selector, text] of Object.entries(base)) out.push(`.film ${selector.replaceAll('nsh-', 'n-')}{${text.replaceAll('nsh-', 'n-')}}`)
    for (const { name, out: list } of this.classes.values()) for (const [rest, [times, text]] of Object.entries(list)) {
      if (text) out.push(`.film ${('.' + name).repeat(times)}${rest}{${tidy(text).replaceAll('nsh-', 'n-')}}`)
    }
    for (const [, text] of this.frames) if (text) out.push(text.replaceAll('nsh-', 'n-').replace(/\s+/g, ' '))
    return '/* 由 scripts/tiles.mjs 从真组件录制，不要手改。 */\n' + out.join('\n') + '\n'
  }
}

const look = () => ({ classes: new Map(), colors: new Map() })
const tidy = (text) => text.replace(/font-(style|kerning|stretch|size-adjust|language-override|optical-sizing|feature-settings|variation-settings): (normal|auto|none);?\s*/g, '').replace(/transition-(delay: 0m?s|behavior: normal);?\s*/g, '').replace(/: /g, ':').replace(/; */g, ';').replace(/;$/, '')
/** 换主题后同一个元素的样式类会换先后，按「同一个类、用到同样的属性」对上，剩下的按原来的次序 */
function pairUp(base, other, rules) {
  if (base.length !== other.length) return other
  const kind = (hash) => Object.entries(rules[hash] ?? {}).map(([selector, text]) => selector.replaceAll(hash, '') + text.replace(/: (?:[^;(]|\([^)]*\))*/g, '')).join()
  const left = [...other]
  const out = base.map((hash) => left.includes(hash) ? left.splice(left.indexOf(hash), 1)[0] : undefined)
  base.forEach((hash, i) => { const at = out[i] ? -1 : left.findIndex((name) => kind(name) === kind(hash)); if (at >= 0) out[i] = left.splice(at, 1)[0] })
  return out.map((name) => name ?? left.shift())
}
const find = (node, id) => node.id === id ? node : node.kids?.reduce((hit, kid) => hit ?? find(kid, id), undefined)
const order = (node) => [node.id, ...(node.kids ?? []).flatMap(order)]
// 长不到百分之二个像素的一段弧什么也画不出来：环形图长满以后，底轨会剩这么一段
const gone = (d) => {
  const [, r, from, to] = /^M@\S+ \S+ (\S+) (\S+) (\S+)L@\S+ \S+ \S+ \S+ [-\d.]+Z$/.exec(d) ?? []
  return r !== undefined && Math.abs(to - from) * r < .02
}
const shape = (node) => node.text ?? `${node.cls}{${node.css}}${JSON.stringify((node.svg ?? []).filter((p) => p.alpha !== 0 && !gone(p.d)))}[${unboxed(node.kids ?? []).map(shape).join()}]`
// 只管位置的空盒子不算差别：弹层关掉再开，里面的盒子是新建的，没动过就被去掉了，开头那一帧里的还留着
const BARE = /^height:[\d.]+px;left:(-?[\d.]+)px;top:(-?[\d.]+)px;width:[\d.]+px$/
const unboxed = (kids) => kids.flatMap((kid) => {
  const [, x, y] = (!kid.cls && !kid.src && !kid.svg && BARE.exec(kid.css ?? '')) || []
  if (x === undefined || !kid.kids.every((inner) => /left:-?[\d.]+px;.*top:-?[\d.]+px/.test(inner.css ?? ''))) return [kid]
  const by = (css, name, more) => css.replace(new RegExp(`(^|;)${name}:(-?[\\d.]+)px`), (_, lead, at) => `${lead}${name}:${Math.round((+at + +more) * 1000) / 1000}px`)
  return unboxed(kid.kids.map((inner) => ({ ...inner, css: by(by(inner.css, 'left', x), 'top', y) })))
})
// 内联样式的先后随改动次序变，排好再比
const sorted = (css) => (css.match(/(?:[^;(]|\([^)]*\))+/g) ?? []).map((part) => part.trim()).filter(Boolean).sort().join(';')
const gap = (a, b) => { let i = 0; while (a[i] === b[i]) i++; return `…${a.slice(Math.max(0, i - 60), i + 80)}… 变成 …${b.slice(Math.max(0, i - 60), i + 80)}…` }
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const path = (p) => `<path d="${svg(p.d)}"${p.d.includes('@') ? ` data-path="${p.d}"` : ''}${p.fill ? ` fill="${p.fill}"` : ' fill="none"'}${p.stroke ? ` stroke="${p.stroke}" stroke-width="${p.width}"${p.dash ? ` stroke-dasharray="${p.dash}"` : ''}${p.round ? ' stroke-linecap="round" stroke-linejoin="round"' : ''}` : ''}${p.alpha === 1 ? '' : ` opacity="${p.alpha}"`}/>`
export function html(node) {
  // 空的文字浏览器不建节点，编号会错开，放一个零宽字符占住
  if (node.text !== undefined) return escape(node.text) || '\u200b'
  const attrs = (node.cls ? ` class="${node.cls}"` : '') + (node.css ? ` style="${escape(node.css)}"` : '')
  if (node.svg) return `<svg${attrs}>${node.svg.map(path).join('')}</svg>`
  if (node.src) return `<img${attrs} src="${escape(node.src)}" alt="">`
  return `<i${attrs}>${node.kids.map(html).join('')}</i>`
}

/** 两棵树的差别：m 移除，c 换类，s 换样式，x 换字，i 插入，v 挪位置 */
function diff(before, after) {
  const out = []
  const index = (tree, map = new Map()) => { (tree.kids ?? []).forEach((kid) => { map.set(kid.id, { node: kid, parent: tree.id }); index(kid, map) }); return map }
  const old = index(before)
  const now = index(after)
  const gone = (node) => { for (const kid of node.kids ?? []) { const next = now.get(kid.id); if (!next || next.parent !== node.id) out.push(['m', kid.id]); else gone(kid) } }
  gone(before)
  const visit = (node) => {
    const kept = (find(before, node.id)?.kids ?? []).filter((kid) => now.get(kid.id)?.parent === node.id).map((kid) => kid.id)
    let anchor = 0
    for (const kid of [...(node.kids ?? [])].reverse()) {
      const was = old.get(kid.id)
      if (!was || was.parent !== node.id) out.push(['i', node.id, anchor, html(kid), order(kid)])
      else {
        if (kept.at(-1) !== kid.id) { out.push(['v', kid.id, node.id, anchor]); kept.splice(kept.indexOf(kid.id), 1) } else kept.pop()
        if (kid.text !== undefined) { if (was.node.text !== kid.text) out.push(['x', kid.id, kid.text]) }
        else {
          if (was.node.cls !== kid.cls) out.push(['c', kid.id, kid.cls])
          if (was.node.css !== kid.css) out.push(['s', kid.id, kid.css])
          if (was.node.src !== kid.src) out.push(['p', kid.id, kid.src])
          visit(kid)
        }
      }
      anchor = kid.id
    }
  }
  visit(after)
  return out
}

/** 画布指令 → 路径。组件库画图只用到矩形、圆角矩形、圆弧、折线和贝塞尔，别的遇到再补 */
function paint(ops, color) {
  const out = []
  let s = { x: 0, y: 0, k: 1, fill: '#000', stroke: '#000', width: 1, alpha: 1, dash: '', round: false }
  const stack = []
  let d = ''
  let ratio
  const n = (v) => round(v)
  const X = (v) => n(v + s.x), Y = (v) => n(v + s.y)
  const arc = (cx, cy, r, from, to, ccw) => {
    const full = 2 * Math.PI
    const turn = ccw ? from - to : to - from
    const sweep = Math.abs(turn) >= full - 1e-3 ? full : (turn % full + full) % full
    return (d && !d.endsWith('Z') ? 'L' : 'M') + arcOf(cx + s.x, cy + s.y, r, from, from + (ccw ? -sweep : sweep))
  }
  const rounded = (x, y, w, h, radii = 0) => {
    const list = [radii].flat()
    const [a, b = a, c = a, e = b] = list
    const corner = (r, px, py) => r ? `A${n(r)} ${n(r)} 0 0 1 ${X(px)} ${Y(py)}` : ''
    return `M${X(x + a)} ${Y(y)}H${X(x + w - b)}${corner(b, x + w, y + b)}V${Y(y + h - c)}${corner(c, x + w - c, y + h)}H${X(x + e)}${corner(e, x, y + h - e)}V${Y(y + a)}${corner(a, x + a, y)}Z`
  }
  for (const [name, ...a] of ops) {
    if (name === 'setTransform') { ratio = a[0] || 1; s.x = a[4] / ratio; s.y = a[5] / ratio }
    else if (name === 'save') stack.push({ ...s })
    else if (name === 'restore') s = stack.pop() ?? s
    else if (name === 'translate') { s.x += a[0]; s.y += a[1] }
    else if (name === 'fillStyle') s.fill = a[0]
    else if (name === 'strokeStyle') s.stroke = a[0]
    else if (name === 'lineWidth') s.width = a[0]
    else if (name === 'globalAlpha') s.alpha = Math.round(a[0] * 100) / 100
    else if (name === 'setLineDash') s.dash = a[0].join(' ')
    else if (name === 'lineCap') s.round = a[0] === 'round'
    else if (name === 'beginPath') d = ''
    else if (name === 'moveTo') d += `M${X(a[0])} ${Y(a[1])}`
    else if (name === 'lineTo') d += `${d ? 'L' : 'M'}${X(a[0])} ${Y(a[1])}`
    else if (name === 'bezierCurveTo') d += `C${X(a[0])} ${Y(a[1])} ${X(a[2])} ${Y(a[3])} ${X(a[4])} ${Y(a[5])}`
    else if (name === 'quadraticCurveTo') d += `Q${X(a[0])} ${Y(a[1])} ${X(a[2])} ${Y(a[3])}`
    else if (name === 'arc') d += arc(...a)
    else if (name === 'rect') d += rounded(...a)
    else if (name === 'roundRect') d += rounded(...a)
    else if (name === 'closePath') d += 'Z'
    else if (name === 'fillRect') out.push({ d: rounded(...a), fill: color(s.fill), alpha: s.alpha })
    else if (name === 'fill') { if (d) out.push({ d, fill: color(s.fill), alpha: s.alpha }) }
    else if (name === 'stroke') { if (d) out.push({ d, stroke: color(s.stroke), width: s.width, dash: s.dash, round: s.round, alpha: s.alpha }) }
    else if (!['clearRect', 'clip', 'lineJoin', 'miterLimit', 'lineDashOffset'].includes(name)) throw new Error('图表用到了没处理的画布指令：' + name)
  }
  return out
}
const bones = (list) => list.map(({ d, alpha, ...rest }) => d.replace(/-?[\d.]+/g, '') + JSON.stringify(rest)).join()
/** 形状没变只挪了点：t 补间；否则 r 整个重画 */
function redraw(from, to, time) {
  if (JSON.stringify(from) === JSON.stringify(to)) return
  if (bones(from) !== bones(to)) return ['r', to.map(path).join('')]
  return ['t', time, to.flatMap((p, i) => p.d === from[i].d && p.alpha === from[i].alpha ? [] : [p.alpha === from[i].alpha ? [i, p.d] : [i, p.d, p.alpha]])]
}
/** 引擎按帧采样出来的关键帧隔几帧留一个，去掉没有作用的变换 */
function thin(frames) {
  const keep = frames.filter((_, i) => i === 0 || i === frames.length - 1 || i % 3 === 0)
  return keep.map(({ transform, opacity, offset }) => {
    const move = transform?.replace(/(translate[XY]\(0(px)?\)|rotate[XY]?\(0deg\)|scale[XY]\(1\)) ?/g, '').replace(/-?\d+\.\d{3,}/g, (v) => round(v)).trim()
    return { ...(transform === undefined ? {} : { transform: move || 'none' }), ...(opacity === undefined ? {} : { opacity: Math.round(opacity * 1000) / 1000 }), offset: Math.round(offset * 1000) / 1000 }
  })
}
