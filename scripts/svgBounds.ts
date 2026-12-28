// 图标连描边在内的外框。只认图标里用到的写法：path、circle、rect、line，没有 transform
type Box = { left: number; top: number; right: number; bottom: number }

/** 把一条 path 走一遍，曲线按 1/32 取点；端点在画布里、弧顶在外面的也量得到 */
function pathPoints(d: string): [number, number][] {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? []
  const points: [number, number][] = []
  let i = 0, x = 0, y = 0, startX = 0, startY = 0, controlX = 0, controlY = 0, command = '', previous = ''
  // 圆弧的两个标志位可以和后面的数连写（`0 01-2`），按一位取
  const flag = () => {
    const token = tokens[i]!
    if (token.length > 1) tokens[i] = token.slice(1)
    else i++
    return token[0] === '1'
  }
  const number = () => Number(tokens[i++])
  const at = (t: number, ...p: number[]): number => (p.length === 1 ? p[0]! : at(t, ...p.slice(1).map((v, n) => p[n]! + (v - p[n]!) * t)))
  const curve = (xs: number[], ys: number[]) => {
    for (let n = 1; n <= 32; n++) points.push([at(n / 32, ...xs), at(n / 32, ...ys)])
  }
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i]!)) command = tokens[i++]!
    const upper = command.toUpperCase()
    const [ox, oy] = command === upper ? [0, 0] : [x, y]
    if (upper === 'Z') [x, y] = [startX, startY]
    else if (upper === 'M' || upper === 'L') {
      ;[x, y] = [ox + number(), oy + number()]
      if (upper === 'M') [startX, startY, command] = [x, y, command === 'M' ? 'L' : 'l']
    } else if (upper === 'H') x = ox + number()
    else if (upper === 'V') y = oy + number()
    else if (upper === 'C' || upper === 'S') {
      const [ax, ay] = upper === 'C' ? [ox + number(), oy + number()] : 'CS'.includes(previous) ? [2 * x - controlX, 2 * y - controlY] : [x, y]
      ;[controlX, controlY] = [ox + number(), oy + number()]
      const [bx, by] = [ox + number(), oy + number()]
      curve([x, ax, controlX, bx], [y, ay, controlY, by])
      ;[x, y] = [bx, by]
    } else if (upper === 'Q') {
      ;[controlX, controlY] = [ox + number(), oy + number()]
      const [bx, by] = [ox + number(), oy + number()]
      curve([x, controlX, bx], [y, controlY, by])
      ;[x, y] = [bx, by]
    } else if (upper === 'A') {
      const [rx, ry] = [number(), number()]
      number()
      const [large, sweep] = [flag(), flag()]
      const [bx, by] = [ox + number(), oy + number()]
      // 椭圆先压成圆再求圆心（SVG 规范 F.6.5，图标里没有带旋转的弧）
      const [dx, dy] = [(x - bx) / 2 / rx, (y - by) / 2 / ry]
      const half = dx * dx + dy * dy
      const scale = Math.max(1, Math.sqrt(half))
      const [px, py] = [rx * scale, ry * scale]
      const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (scale * scale) / half - 1))
      const [cx, cy] = [(x + bx) / 2 + (k * dy * rx), (y + by) / 2 - (k * dx * ry)]
      const from = Math.atan2((y - cy) / py, (x - cx) / px)
      let turn = Math.atan2((by - cy) / py, (bx - cx) / px) - from
      if (sweep && turn < 0) turn += 2 * Math.PI
      if (!sweep && turn > 0) turn -= 2 * Math.PI
      for (let n = 1; n <= 32; n++) points.push([cx + px * Math.cos(from + (turn * n) / 32), cy + py * Math.sin(from + (turn * n) / 32)])
      ;[x, y] = [bx, by]
    } else throw new Error('不认得的 path 命令 ' + command)
    previous = upper
    points.push([x, y])
  }
  return points
}

export function svgBounds(svg: string): Box {
  const root = /<svg\b[^>]*>/.exec(svg)?.[0] ?? ''
  const attribute = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1]
  const box: Box = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity }
  const add = (x: number, y: number, edge: number) => {
    box.left = Math.min(box.left, x - edge)
    box.top = Math.min(box.top, y - edge)
    box.right = Math.max(box.right, x + edge)
    box.bottom = Math.max(box.bottom, y + edge)
  }
  for (const [tag, name] of svg.matchAll(/<(path|circle|rect|line)\b[^>]*>/g)) {
    const inherited = (key: string) => attribute(tag, key) ?? attribute(root, key)
    const edge = (inherited('stroke') ?? 'none') === 'none' ? 0 : Number(inherited('stroke-width') ?? 1) / 2
    const value = (key: string) => Number(attribute(tag, key) ?? 0)
    if (name === 'path') for (const [x, y] of pathPoints(attribute(tag, 'd') ?? '')) add(x, y, edge)
    else if (name === 'circle') for (const side of [-1, 1]) add(value('cx') + side * value('r'), value('cy') + side * value('r'), edge)
    else if (name === 'line') for (const n of [1, 2]) add(value('x' + n), value('y' + n), edge)
    else for (const n of [0, 1]) add(value('x') + n * value('width'), value('y') + n * value('height'), edge)
  }
  return box
}
