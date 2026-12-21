import vertex from './shell.vert.glsl?raw'
import fragment from './shell.frag.glsl?raw'
import flow from './flow.frag.glsl?raw'

// A full-bleed triangle behind the two meshes, drawn into the same depth buffer.
const backdrop = `#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  gl_Position = vec4(p, .99, 1.);
}`

// One indexed strip per row. 65535 restarts the strip, so both grids fit in 16 bits.
function mesh(gl: WebGL2RenderingContext, width: number, height: number, sphere: boolean) {
  const vertices = new Float32Array((width + 1) * (height + 1) * 2)
  const indices = new Uint16Array(height * (2 * (width + 1) + 1))
  let i = 0, j = 0
  for (let y = 0; y <= height; y++) {
    for (let x = 0; x <= width; x++) {
      vertices[i++] = 2 * Math.PI * x / width
      vertices[i++] = Math.PI * (sphere ? y / height - .5 : 2 * y / height)
      if (y === height) continue
      indices[j++] = y * (width + 1) + x
      indices[j++] = (y + 1) * (width + 1) + x
    }
    if (y < height) indices[j++] = 65535
  }
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
  return () => {
    gl.bindVertexArray(vao)
    gl.drawElements(gl.TRIANGLE_STRIP, indices.length, gl.UNSIGNED_SHORT, 0)
  }
}

function link(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram()!
  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'WebGL')
  const location = (name: string) => gl.getUniformLocation(program, name)
  const time = location('time'), brand = location('brand'), chroma = location('chroma'), dark = location('dark')
  return {
    location,
    palette(rgb: number[], saturation: number, night: number) {
      gl.useProgram(program)
      gl.uniform3fv(brand, rgb)
      gl.uniform1f(chroma, saturation)
      gl.uniform1f(dark, night)
    },
    use(seconds: number) {
      gl.useProgram(program)
      gl.uniform1f(time, seconds)
    },
  }
}

/** 一组着色器配色：品牌色、饱和度、明暗（0 浅 1 深） */
export type Look = { rgb: number[]; chroma: number; night: number }

function renderer(gl: WebGL2RenderingContext) {
  const sky = link(gl, backdrop, flow)
  const object = link(gl, vertex, fragment)
  const resolution = sky.location('resolution'), center = sky.location('center'), pointer = sky.location('pointer')
  const tilt = object.location('tilt'), aspect = object.location('aspect'), pearl = object.location('pearl')
  let left = 0, bottom = 0, width = 1, height = 1
  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.CULL_FACE)
  const shell = mesh(gl, 156, 336, false)
  const ball = mesh(gl, 80, 56, true)
  let simpleShell: ReturnType<typeof mesh> | undefined
  return {
    /** 站点当前配色；给了 toward 就按 k（0–1）向它过渡 */
    palette(toward?: Look, k = 0) {
      const root = document.documentElement
      const hex = getComputedStyle(root).getPropertyValue('--n-brand').trim()
      let rgb = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
      let chroma = root.dataset.palette === 'neutral' ? .18 : 1
      let night = root.dataset.theme === 'light' ? 0 : 1
      if (toward && k > 0) {
        rgb = rgb.map((value, i) => value + (toward.rgb[i]! - value) * k)
        chroma += (toward.chroma - chroma) * k
        night += (toward.night - night) * k
      }
      for (const program of [sky, object]) program.palette(rgb, chroma, night)
    },
    layout(canvas: DOMRect, box: DOMRect) {
      const sx = gl.drawingBufferWidth / canvas.width, sy = gl.drawingBufferHeight / canvas.height
      width = Math.round(box.width * sx)
      height = Math.round(box.height * sy)
      left = Math.round((box.left - canvas.left) * sx)
      bottom = Math.round((canvas.bottom - box.bottom) * sy)
      sky.use(0)
      gl.uniform2f(resolution, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.uniform2f(center, (left + width / 2) / gl.drawingBufferWidth, (bottom + height / 2) / gl.drawingBufferHeight)
      object.use(0)
      gl.uniform1f(aspect, width / height)
    },
    draw(seconds: number, x: number, y: number, glow: number, light: boolean) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      sky.use(seconds)
      gl.uniform3f(pointer, x, y, glow)
      gl.bindVertexArray(null)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      object.use(seconds)
      gl.viewport(left, bottom, width, height)
      gl.uniform2f(tilt, (x - .5) * .7, (.5 - y) * .55)
      gl.uniform1i(pearl, 0)
      // The two parametric surfaces have opposite winding.
      gl.frontFace(gl.CW)
      if (light) simpleShell ??= mesh(gl, 116, 96, false)
      const drawShell = light ? simpleShell! : shell
      drawShell()
      gl.uniform1i(pearl, 1)
      gl.frontFace(gl.CCW)
      ball()
    },
  }
}

/** 外部（首页宣传片）接管画面用：把时间、指针、配色带到某一刻并停住，再交还继续动 */
export type PearlControl = {
  /** 当前站点配色是否就是录屏那一套（浅色、默认品牌色、完整网格） */
  recorded(): boolean
  /** 每画一帧回调一次（画完立刻读，WebGL 画布不必保留缓冲）；传 null 取消 */
  mirror(copy: ((canvas: HTMLCanvasElement) => void) | null): void
  /** 指针归中，光晕收起 */
  aim(): void
  gather(seconds: number, ms: number, look: Look): Promise<void>
  hold(seconds: number, look: Look): void
  release(look: Look, ms: number): void
}

function mount(stage: HTMLElement): PearlControl | undefined {
  const box = stage.querySelector<HTMLElement>('.shell-stage')!
  const canvas = box.querySelector('canvas')!
  const button = stage.querySelector<HTMLButtonElement>('[data-motion]')!
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
  // 首屏标记为 pending，不带背景图；确认画不了才切到 none 加载静态贝壳，能画的访客不多下 184 KB
  const fallback = () => { stage.dataset.shader = 'none' }
  if (!gl) { fallback(); return }
  let art: ReturnType<typeof renderer>
  try { art = renderer(gl) } catch { fallback(); return }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const pointer = matchMedia('(hover: hover) and (pointer: fine)')
  let paused = reduce.matches, visible = false
  let targetX = .5, targetY = .5, targetGlow = 0
  let x = .5, y = .5, glow = 0, elapsed = 0
  let frame = 0, last = 0, slowFrames = 0, light = false
  // held：宣传片接管期间不自己走；fade：交还后配色从 look 回到站点配色的剩余比例
  let held = false, fade = 0, fadeMs = 1, look: Look | undefined
  let copy: ((canvas: HTMLCanvasElement) => void) | null = null
  const draw = () => { art.draw(elapsed / 1000, x, y, glow, light); copy?.(canvas) }
  const fit = () => {
    const area = stage.getBoundingClientRect()
    if (!area.width || !area.height || gl.isContextLost()) return
    const scale = Math.min(window.devicePixelRatio, 2, (light ? 1080 : 2304) / Math.max(area.width, area.height))
    const width = Math.round(area.width * scale), height = Math.round(area.height * scale)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    art.layout(area, box.getBoundingClientRect())
  }
  const playing = () => !held && !paused && visible && !document.hidden && !gl.isContextLost()
    && !document.body.hasAttribute('data-search-modal-open')
  function tick(now: number) {
    frame = 0
    if (!playing()) return
    const interval = last ? now - last : 0
    if (!last || interval >= (light ? 32 : 15)) {
      const dt = Math.min(80, interval)
      // Below ~30 fps for 3 frames in a row: reduce both pixel count and mesh density.
      slowFrames = interval > 34 ? slowFrames + 1 : 0
      if (!light && slowFrames >= 3) {
        light = true
        fit()
      }
      last = now
      elapsed += dt
      const follow = 1 - Math.exp(-dt / 140)
      x += (targetX - x) * follow
      y += (targetY - y) * follow
      glow += (targetGlow - glow) * follow
      if (fade > 0) {
        fade = Math.max(0, fade - dt / fadeMs)
        art.palette(look, fade)
      }
      draw()
    }
    frame = requestAnimationFrame(tick)
  }
  const schedule = () => {
    const run = playing()
    if (run) {
      if (!frame) frame = requestAnimationFrame(tick)
    } else {
      cancelAnimationFrame(frame)
      frame = last = 0
    }
  }
  const sync = () => {
    const label = paused ? button.dataset.play! : button.dataset.pause!
    button.setAttribute('aria-label', label)
    button.title = label
    stage.dataset.shader = gl.isContextLost() ? 'none' : paused ? 'still' : 'live'
    schedule()
  }
  stage.addEventListener('pointermove', (e) => {
    if (paused || !pointer.matches || e.pointerType === 'touch') return
    const area = stage.getBoundingClientRect()
    targetX = (e.clientX - area.left) / area.width
    targetY = (area.bottom - e.clientY) / area.height
    targetGlow = 1
  })
  stage.addEventListener('pointerleave', () => { targetX = targetY = .5; targetGlow = 0 })
  button.addEventListener('click', () => { paused = !paused; sync() })
  reduce.addEventListener('change', () => { paused = reduce.matches; sync() })
  document.addEventListener('visibilitychange', schedule)
  new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ['data-search-modal-open'] })
  new IntersectionObserver(([entry]) => {
    visible = entry!.intersectionRatio >= .35
    schedule()
  }, { threshold: .35 }).observe(stage)
  const size = new ResizeObserver(() => { fit(); draw() })
  size.observe(stage)
  size.observe(box)
  new MutationObserver(() => { art.palette(); draw() }).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme', 'data-palette'],
  })
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    button.hidden = true
    sync()
  })
  const start = () => {
    button.hidden = false
    sync()
    fit()
    art.palette()
    draw()
  }
  canvas.addEventListener('webglcontextrestored', () => {
    art = renderer(gl)
    start()
  })
  start()

  const center = () => { x = y = targetX = targetY = .5; glow = targetGlow = 0 }
  return {
    recorded() {
      const root = document.documentElement
      return !light && root.dataset.theme === 'light' && (root.dataset.palette ?? 'whale') === 'whale'
    },
    mirror(next) { copy = next; if (next) draw() },
    aim() { targetX = targetY = .5; targetGlow = 0 },
    gather(seconds, ms, to) {
      held = true
      schedule()
      const from = { elapsed, x, y, glow }
      let begin: number | undefined
      return new Promise((resolve) => {
        const step = (now: number) => {
          begin ??= now
          const k = ms > 0 ? Math.min(1, (now - begin) / ms) : 1
          const s = k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2
          elapsed = from.elapsed + (seconds * 1000 - from.elapsed) * s
          x = from.x + (.5 - from.x) * s
          y = from.y + (.5 - from.y) * s
          glow = from.glow * (1 - s)
          art.palette(to, s)
          draw()
          if (k < 1) requestAnimationFrame(step)
          else { center(); resolve() }
        }
        requestAnimationFrame(step)
      })
    },
    hold(seconds, to) {
      held = true
      schedule()
      elapsed = seconds * 1000
      center()
      art.palette(to, 1)
      draw()
    },
    release(to, ms) {
      look = to
      fade = 1
      fadeMs = Math.max(1, ms)
      held = false
      last = 0
      sync()
      if (!playing()) { fade = 0; art.palette(); draw() }
    },
  }
}

export { mount as mountPearl }
