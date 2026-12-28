/**
 * 组件目录里每一格的播放器：放 scripts/tiles.mjs 录下的片段。
 * 谁先谁后由 turns.ts 排，和本地画廊同一份规则。开了减少动态效果或省流量时不下载片段，一直是静止的那一帧。
 */
import { createTurns, leadTime, shownAt } from '../../example/gallery/tiles/turns'

type Patch = [number, string, ...unknown[]]
export interface Film { ids: number[]; time: number; patches: Patch[] }

const NUMBER = /-?\d+(?:\.\d+)?/g
const tween = (from: string, to: string, at: number) => {
  const start = from.match(NUMBER) ?? []
  let i = 0
  return to.replace(NUMBER, (value) => {
    const a = Number(start[i++])
    return String(Math.round((a + (Number(value) - a) * at) * 100) / 100)
  })
}

class Player {
  private nodes = new Map<number, Node>()
  private next = 0
  private started = 0
  private timer = 0
  private frame = 0
  private tweens = new Map<Element, { from: string; to: string; start: number; time: number }>()
  private still: string
  private ended = -Infinity
  private finish = () => {}
  constructor(private root: HTMLElement, private film: Film) {
    this.still = root.innerHTML
    this.number(root, [...film.ids])
  }

  private number(root: Node, ids: number[], self = false) {
    const visit = (node: Node) => {
      this.nodes.set(ids.shift()!, node)
      if (!(node instanceof SVGElement)) node.childNodes.forEach(visit)
    }
    if (self) visit(root)
    else root.childNodes.forEach(visit)
  }

  /** 从静止帧放一圈，放完调 finish */
  play(finish: () => void) {
    this.finish = finish
    const first = this.film.patches[0]![0]
    this.started = performance.now() - first + leadTime(first, performance.now() - this.ended)
    this.root.classList.add('on')
    this.wait()
  }
  /** 停下，回到静止帧 */
  halt() {
    clearTimeout(this.timer)
    cancelAnimationFrame(this.frame)
    this.timer = this.frame = 0
    this.root.classList.remove('on')
    if (this.next) this.rewind()
  }
  private rewind() {
    this.root.innerHTML = this.still
    this.nodes.clear()
    this.tweens.clear()
    this.number(this.root, [...this.film.ids])
    this.next = 0
  }

  private wait() {
    this.timer = this.frame = 0
    const now = performance.now() - this.started
    const due = this.film.patches[this.next]?.[0] ?? this.film.time
    if (this.tweens.size || due - now < 20) this.frame = requestAnimationFrame(() => this.tick())
    else this.timer = window.setTimeout(() => { this.timer = 0; this.frame = requestAnimationFrame(() => this.tick()) }, due - now - 8)
  }

  private tick() {
    const now = performance.now() - this.started
    // 刚插入的元素要先落一次样式，后面的改动才有过渡
    let inserted = false
    for (let patch = this.film.patches[this.next]; patch && patch[0] <= now; patch = this.film.patches[++this.next]) {
      if (inserted && 'cs'.includes(patch[1]) && patch[0] !== this.film.patches[this.next - 1]![0]) { this.root.getBoundingClientRect(); inserted = false }
      this.apply(patch, now)
      if (patch[1] === 'i') inserted = true
    }
    for (const [path, move] of this.tweens) {
      const at = Math.min(1, (now - move.start) / move.time)
      path.setAttribute('d', at === 1 ? move.to : tween(move.from, move.to, at))
      if (at === 1) this.tweens.delete(path)
    }
    if (now >= this.film.time && this.next >= this.film.patches.length) {
      this.rewind()
      this.ended = performance.now()
      this.timer = this.frame = 0
      this.finish()
      return
    }
    this.wait()
  }

  private apply([, kind, id, ...rest]: Patch, now: number) {
    const node = this.nodes.get(id as number)
    if (kind === 'i') {
      const [anchor, html, ids] = rest as [number, string, number[]]
      const box = document.createElement('template')
      box.innerHTML = html
      const added = box.content.firstChild!
      this.number(added, [...ids], true)
      ;(id ? node! : this.root).insertBefore(added, this.nodes.get(anchor) ?? null)
      return
    }
    if (!node) return
    if (kind === 'm') { (node as ChildNode).remove(); this.nodes.delete(id as number) }
    else if (kind === 'v') (rest[0] ? this.nodes.get(rest[0] as number)! : this.root).insertBefore(node, this.nodes.get(rest[1] as number) ?? null)
    else if (kind === 'x') node.nodeValue = rest[0] as string
    else if (!(node instanceof Element)) return
    else if (kind === 'c') node.setAttribute('class', rest[0] as string)
    else if (kind === 's') node.setAttribute('style', rest[0] as string)
    else if (kind === 'p') node.setAttribute('src', rest[0] as string)
    else if (kind === 'r') node.innerHTML = rest[0] as string
    else if (kind === 't') {
      const time = (rest[0] as number) || 16
      for (const [index, d, alpha] of rest[1] as [number, string, number?][]) {
        const path = node.children[index]!
        if (alpha !== undefined) path.setAttribute('opacity', String(alpha))
        this.tweens.set(path, { from: path.getAttribute('d')!, to: d, start: now - 16, time })
      }
    } else if (kind === 'a') {
      const [frames, options, cut] = rest as [Keyframe[], KeyframeAnimationOptions, number?]
      const animation = node.animate(frames, options.iterations === 'inf' as unknown ? { ...options, iterations: Infinity } : options)
      if (cut) setTimeout(() => animation.cancel(), cut)
    }
  }
}

/** 给目录里的格子装上播放器：露出来的先下载片段、排队，指针或键盘停在哪张卡片，哪张马上播 */
export function playTiles(cards: Iterable<HTMLElement>): void {
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  // 开了省流量也只看静止帧
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
  const quiet = () => still.matches || saveData
  const films = new Map<string, { stage: HTMLElement; player?: Promise<Player> }>()
  const wanted = new Set<string>()
  const load = (key: string) => {
    const film = films.get(key)!
    return film.player ??= fetch(film.stage.dataset.film!).then((response) => response.json()).then((json: Film) => new Player(film.stage, json))
      // 没下载到不记着，下次露出来或停上去再试
      .catch((error) => { film.player = undefined; throw error })
  }
  const turns = createTurns({
    play(key) {
      wanted.add(key)
      load(key).then((player) => { if (wanted.has(key)) player.play(() => turns.finish(key)) })
        // 下载不到就停在静止帧，把名额让出来
        .catch(() => turns.show(key, 'out'))
    },
    halt(key) {
      wanted.delete(key)
      void films.get(key)?.player?.then((player) => { if (!wanted.has(key)) player.halt() }, () => {})
    },
  })
  const seen = new IntersectionObserver((entries) => {
    for (const { target, intersectionRatio } of entries) {
      const key = target.closest<HTMLElement>('[data-key]')!.dataset.key!
      const shown = shownAt(intersectionRatio)
      if (shown === 'in' && !quiet()) load(key).catch(() => {})
      turns.show(key, shown)
    }
  }, { threshold: [0, .01, .35] })
  for (const card of cards) {
    const stage = card.querySelector<HTMLElement>('[data-film]')
    const key = card.dataset.key!
    if (!stage) continue
    films.set(key, { stage })
    // 看外面那一框：片段比格子宽，两侧本来就裁掉一截，按它自己算露不满
    seen.observe(stage.parentElement!)
    // 手指按下也会触发进入，手机上只按轮着来
    card.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') turns.hold(key) })
    card.addEventListener('pointerleave', () => turns.release(key))
    card.addEventListener('focusin', () => turns.hold(key))
    card.addEventListener('focusout', () => turns.release(key))
  }
  const sync = () => turns.allow(!quiet() && document.visibilityState === 'visible')
  document.addEventListener('visibilitychange', sync)
  still.addEventListener('change', sync)
  sync()
}
