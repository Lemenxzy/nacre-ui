import { mountPearl, type Look, type PearlControl } from './pearl'

// 首页 hero：点珍珠看宣传片（官网循环版，32.08 s，播一遍）。
// 片头 0–2 s 是这个着色器的确定性录屏（Nacre-Film media/website/hero-shell/capture-shell.mjs：
// 1440×900、浅色、默认品牌色、指针居中、每帧 40 ms），舞台（.shell-stage）裁出后缩放到 1376×1080 居中放进 1920×1080。
// 片子第 0 帧 = 录屏 elapsed 2.08 s；末帧（第 801 帧）= 2.04 s；第 50 帧起是星球，与主题无关。
//
// 两种接法：
// - 站点正是录屏那套配色：着色器收拢到 2.08 s，同一帧盖上第 0 帧，推近时片框展开成全屏；
//   第 782 帧起片子回到珍珠，片框缩回舞台，末帧交还着色器接着动。
// - 其他主题与配色：录屏对不上，改由页面上的着色器（当前配色）自己推近珍珠，
//   推到与片中星球同大同位时叠化进第 50 帧；字标（第 752–782 帧）播完淡出回页面。
const FIRST = 2.08
const LAST = 2.04
const PLANET = { time: 2, x: 960 / 1920, y: 537 / 1080, size: 810 / 1080 } // 第 50 帧星球
const PEARL = { x: .489, y: .486, size: .213 } // 珍珠在舞台里的位置与直径（按舞台高）
const PUSH = { at: .4, until: 1.4 } // 录屏推近：第 10–35 帧
const BACK = 31.28 // 第 782 帧：字标结束，开始回到珍珠
const RECORDED: Look = { rgb: [0x72 / 255, 0x45 / 255, 0xf2 / 255], chroma: 1, night: 0 } // whale 浅色
const EASE = 'cubic-bezier(.65, 0, .25, 1)'
const FEATHER = 6 // 贴舞台时左右柔边，占片宽的百分比

type Box = { left: number; top: number; width: number; height: number }

function film(hero: HTMLElement, pearl: PearlControl | undefined) {
  const stage = hero.querySelector<HTMLElement>('.shell-stage')!
  const source = stage.querySelector('canvas')!
  const trigger = hero.querySelector<HTMLButtonElement>('.pearl-play')!
  const layer = document.querySelector<HTMLElement>('.film-layer')!
  const veil = layer.querySelector<HTMLElement>('.film-veil')!
  const zoom = layer.querySelector<HTMLCanvasElement>('.film-zoom')!
  const video = layer.querySelector<HTMLVideoElement>('video')!
  const sound = layer.querySelector<HTMLButtonElement>('.film-sound')!
  const close = layer.querySelector<HTMLButtonElement>('.film-close')!
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  document.body.append(layer) // 脱离正文的层叠上下文，盖住顶栏
  let open = false, exact = false, leaving = false, run = 0
  const animations: Animation[] = []

  // 预取分两级：页面空闲时只取索引和开头一小段（metadata），指针移上珍珠、聚焦或按下时才放开缓冲（auto）
  const load = (level: 'metadata' | 'auto' = 'auto') => {
    if (video.preload !== 'auto') video.preload = level
    if (video.getAttribute('src')) return
    // 官网发布版（Nacre-Film publish-v1，带渠道水印）原样放在 R2，不再转码
    video.src = `${layer.dataset.base}/Nacre-Loop-${layer.dataset.cut === 'zh' ? 'ZH' : 'EN'}-website.mp4`
    video.load()
  }
  const thrifty = () => {
    const link = (navigator as Navigator & { connection?: { saveData?: boolean, effectiveType?: string } }).connection
    return !!link?.saveData || /2g/.test(link?.effectiveType ?? '')
  }
  // 只在有指针的设备上空闲预取（约 6 MB，够开头 2.4 s）；手机等按下珍珠时再取，省流量
  const warm = () => {
    if (thrifty() || !matchMedia('(hover: hover)').matches) return
    const idle = window.requestIdleCallback ?? ((fn: () => void) => setTimeout(fn, 1))
    idle(() => load('metadata'), { timeout: 4000 })
  }
  const at = (time: number) => new Promise<void>((resolve) => {
    const done = () => { if (video.readyState >= 2) resolve(); else video.addEventListener('loadeddata', () => resolve(), { once: true }) }
    const seek = () => {
      if (Math.abs(video.currentTime - time) < .001 && !video.seeking) return done()
      video.addEventListener('seeked', done, { once: true })
      video.currentTime = time
    }
    if (video.readyState >= 1) seek()
    else video.addEventListener('loadedmetadata', seek, { once: true })
  })

  const stageBox = () => stage.getBoundingClientRect()
  // 片子里舞台那一块对齐页面上的舞台：片高 = 舞台高，水平居中
  const inStage = (): Box & { clip: number } => {
    const box = stageBox()
    const width = box.height * 16 / 9
    return { left: box.left + box.width / 2 - width / 2, top: box.top, width, height: box.height, clip: (1 - box.width / width) / 2 * 100 }
  }
  const full = (): Box => {
    const width = Math.min(innerWidth, innerHeight * 16 / 9), height = width * 9 / 16
    return { left: (innerWidth - width) / 2, top: (innerHeight - height) / 2, width, height }
  }
  const place = (element: HTMLElement, box: Box) => Object.assign(element.style, { left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px' })
  // 只露出舞台那一块，边缘柔化；edge 为 0 即整片
  const edges = (clip: number) => ({ '--film-edge': `${clip ? clip + 2 : 0}%`, '--film-feather': `${clip ? FEATHER : 0}%` })
  const offset = (from: Box, to: Box) => `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`
  const stop = () => { animations.splice(0).forEach((animation) => animation.cancel()) }
  const lock = (on: boolean) => { document.documentElement.style.overflow = on ? 'hidden' : '' }
  const syncSound = () => {
    const label = video.muted ? sound.dataset.on! : sound.dataset.off!
    sound.setAttribute('aria-label', label)
    sound.title = label
    sound.setAttribute('aria-pressed', String(!video.muted))
  }
  const play = async () => {
    try { await video.play() } catch {
      video.muted = true // 等待加载太久，点击的激活过期：先静音播，给开声音的按钮
      syncSound()
      await video.play().catch(() => finish(false))
    }
  }
  const expanded = (on: boolean) => { if (on) layer.dataset.expanded = ''; else delete layer.dataset.expanded; lock(on) }

  // 每一帧盯着片子的时间：到第 782 帧开始收尾
  const watch = () => {
    const id = run
    const check = (time: number) => {
      if (id !== run || !open) return
      if (time >= BACK) ending()
      else next()
    }
    const next = () => {
      if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback((_, meta) => check(meta.mediaTime))
      else requestAnimationFrame(() => check(video.currentTime))
    }
    next()
  }

  // —— 接法一：逐帧无缝 ——
  const startExact = async () => {
    const gather = pearl!.gather(FIRST, reduce.matches ? 0 : 500 + Math.min(600, Math.abs(performance.now() / 1000 - FIRST) * 8), RECORDED)
    await Promise.all([gather, at(0)])
    if (!open) return
    const from = inStage(), to = full()
    place(video, to)
    video.style.opacity = '1'
    video.style.transform = offset(from, to)
    for (const [name, value] of Object.entries(edges(from.clip))) video.style.setProperty(name, value)
    layer.dataset.state = 'open'
    close.focus({ preventScroll: true })
    await play()
    const ms = reduce.matches ? 0 : (PUSH.until - PUSH.at) * 1000
    const delay = reduce.matches ? 0 : Math.max(0, PUSH.at - video.currentTime) * 1000
    animations.push(
      video.animate([{ transform: offset(from, to), ...edges(from.clip) }, { transform: 'none', ...edges(0) }], { duration: ms, delay, easing: EASE, fill: 'both' }),
      veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, delay, easing: EASE, fill: 'both' }),
    )
    setTimeout(() => { if (open && !leaving) expanded(true) }, delay)
  }

  // —— 接法二：当前配色的着色器推近，叠化进星球 ——
  const startPush = async () => {
    pearl?.aim()
    const ready = at(PLANET.time)
    const canvasBox = source.getBoundingClientRect(), box = stageBox(), to = full()
    const point = { x: box.left + box.width * PEARL.x, y: box.top + box.height * PEARL.y }
    const target = { x: to.left + to.width * PLANET.x, y: to.top + to.height * PLANET.y }
    const scale = (to.height * PLANET.size) / (box.height * PEARL.size)
    zoom.width = source.width
    zoom.height = source.height
    place(zoom, canvasBox)
    zoom.style.transformOrigin = `${point.x - canvasBox.left}px ${point.y - canvasBox.top}px`
    const context = zoom.getContext('2d')!
    pearl?.mirror((canvas) => { context.clearRect(0, 0, zoom.width, zoom.height); context.drawImage(canvas, 0, 0) })
    place(video, to)
    video.style.transform = 'none'
    video.style.removeProperty('--film-edge')
    video.style.removeProperty('--film-feather')
    video.style.opacity = '0'
    layer.dataset.state = 'open'
    close.focus({ preventScroll: true })
    const move = (k: number) => `translate(${(target.x - point.x) * k}px, ${(target.y - point.y) * k}px) scale(${1 + (scale - 1) * k})`
    const slow = reduce.matches
    const push = slow ? 0 : 1000, merge = slow ? 0 : 600
    // 先盖住 hero 文字（画布副本淡入），再推近；推近节奏照录屏：1 s 推、0.6 s 珍珠化星球
    const zooming = [
      zoom.animate([{ opacity: 0 }, { opacity: 1 }], { duration: slow ? 0 : 220, easing: 'ease-out', fill: 'forwards' }),
      zoom.animate([
        { transform: move(0), easing: 'cubic-bezier(.55, 0, .9, .45)' },
        { transform: move(.72), offset: push / (push + merge || 1), easing: 'cubic-bezier(.15, .55, .35, 1)' },
        { transform: move(1) },
      ], { duration: slow ? 0 : push + merge, fill: 'forwards' }),
    ]
    animations.push(
      ...zooming,
      veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: slow ? 0 : push, easing: 'ease-in', fill: 'forwards' }),
    )
    const [, merged] = await Promise.all([ready, new Promise((resolve) => setTimeout(resolve, push))])
    void merged
    if (!open) return
    const fade = video.animate([{ opacity: 0 }, { opacity: 1 }], { duration: merge, easing: 'ease-in-out', fill: 'forwards' })
    animations.push(fade)
    await fade.finished.catch(() => {})
    if (!open) return
    pearl?.mirror(null)
    zooming.forEach((animation) => animation.cancel())
    zoom.style.opacity = '0'
    video.style.opacity = '1'
    expanded(true)
    await play()
  }

  const ending = () => {
    if (leaving) return
    leaving = true
    expanded(false)
    if (!exact) { finish(false, 500); return }
    // 片框缩回舞台，着色器先停在末帧那一刻等着接
    pearl?.hold(LAST, RECORDED)
    const to = inStage(), from = full()
    const ms = Math.max(0, (video.duration - video.currentTime) * 1000)
    stop()
    place(video, from)
    animations.push(
      video.animate([{ transform: 'none', ...edges(0) }, { transform: offset(to, from), ...edges(to.clip) }], { duration: ms, easing: EASE, fill: 'forwards' }),
      veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: EASE, fill: 'forwards' }),
    )
  }

  const finish = (seamless: boolean, ms = 280) => {
    if (!open) return
    open = false
    run++
    expanded(false)
    pearl?.mirror(null)
    if (seamless) pearl?.hold(LAST, RECORDED)
    const done = () => {
      video.pause()
      stop()
      layer.style.opacity = ''
      veil.style.opacity = ''
      zoom.style.opacity = '0'
      layer.dataset.state = 'idle'
      if (exact) pearl?.release(RECORDED, seamless ? 900 : 400)
      trigger.focus({ preventScroll: true })
    }
    if (seamless) { video.pause(); requestAnimationFrame(done); return }
    const fade = layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce.matches ? 0 : ms, easing: 'ease-out', fill: 'forwards' })
    animations.push(fade)
    fade.finished.then(done, done)
  }

  const start = () => {
    if (open) return
    open = true
    leaving = false
    run++
    stop()
    load()
    video.muted = false
    syncSound()
    exact = !!pearl?.recorded()
    ;(exact ? startExact() : startPush()).then(() => { if (open) watch() })
  }

  trigger.hidden = false
  // 呼唤：hero 在视口里、指针不在珍珠上、没在播片时，每 3 s 来一遍：光沿外环扫到 ▶，▶ 闪，珍珠涌出三圈霓虹环
  let seen = false, hovering = false
  new IntersectionObserver(([entry]) => { seen = entry!.intersectionRatio >= .35 }, { threshold: .35 }).observe(stage)
  trigger.addEventListener('pointerenter', () => { hovering = true })
  trigger.addEventListener('pointerleave', () => { hovering = false })
  const call = () => {
    if (!seen || hovering || open || document.hidden || reduce.matches) return
    delete trigger.dataset.call
    void trigger.offsetWidth // 重新触发动画
    trigger.dataset.call = ''
  }
  setTimeout(() => { call(); setInterval(call, 3000) }, 800)
  for (const event of ['pointerenter', 'focus', 'touchstart']) trigger.addEventListener(event, () => load(), { once: true, passive: true })
  if (document.readyState === 'complete') warm()
  else addEventListener('load', warm, { once: true })
  trigger.addEventListener('click', start)
  close.addEventListener('click', () => finish(false))
  sound.addEventListener('click', () => { video.muted = !video.muted; syncSound() })
  video.addEventListener('ended', () => finish(exact))
  layer.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { event.preventDefault(); finish(false) }
    if (event.key === 'Tab') { // 焦点留在两个按钮之间
      event.preventDefault()
      ;(document.activeElement === close ? sound : close).focus()
    }
  })
  addEventListener('resize', () => {
    if (!open || leaving || layer.dataset.expanded === undefined) return
    stop()
    place(video, full())
    Object.assign(video.style, { transform: 'none', opacity: '1' })
    video.style.removeProperty('--film-edge')
    video.style.removeProperty('--film-feather')
    veil.style.opacity = '1'
  })
}

const hero = document.querySelector<HTMLElement>('.nacre-hero')
if (hero) film(hero, mountPearl(hero))
