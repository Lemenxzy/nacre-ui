// 环形图和图例共用的选中规则：外面主动选的不被清掉，自己选的只清一次，指针移开回到键盘那一项
import { effect, signal, untracked } from 'nsh'
import { expect, test } from 'nsh/test'
import { createPick } from '../../src/chartPick'

type Key = string | null

let rested = 0
/** 一次脚本调用最多跑 2 秒，过了会被打断；慢机器上同样的步数要算几倍久，所以按时间让出，不按步数 */
async function rest() {
  if (Date.now() - rested < 100) return
  await new Promise((resolve) => setTimeout(resolve, 0))
  rested = Date.now()
}
/** 把先后全走一遍的用例只有计算，慢机器上要二十多秒，单条 30 秒的上限不够 */
const LONG = 120_000

/** 一个受控的组件：外面照着报的改 active。lag 是外面慢几步才跟上 */
function rig(lag = 0) {
  const active = signal<Key>(null)
  const keys = signal<readonly string[]>(['a', 'b'])
  const heard = signal(true)
  const told: Key[] = []
  const queue: Key[] = []
  const pick = createPick({
    active: () => active(),
    keys: () => keys(),
    heard: () => heard(),
    report: (key) => {
      told.push(key)
      if (lag) queue.push(key)
      else active.set(key)
    },
  })
  const catchUp = (left = 0) => {
    while (queue.length > left) active.set(queue.shift()!)
  }
  return { active, keys, heard, told, pick, catchUp }
}

test('外面当场照做：指针、键盘、外面改选、清空、恢复、撤下和恢复回调，任意四步的先后都对', async () => {
  const steps = ['point a', 'point b', 'leave', 'step a', 'step b', 'esc', 'blur', 'outer a', 'outer b', 'outer null', 'empty', 'restore', 'deaf', 'hear'] as const
  // 每条先后都用新的一个；放在 effect 里建，换下一个时旧的才会撤掉
  let made!: ReturnType<typeof rig>
  const turn = signal(0)
  effect(() => {
    turn()
    untracked(() => (made = rig()))
  })
  const walk = (list: readonly (typeof steps)[number][]) => {
    turn.set(turn() + 1)
    const { active, keys, heard: hears, told, pick } = made
    /** 照规则推的：现在亮着的归谁管，指针和键盘各在哪 */
    let ours = false
    let pointer: Key = null
    let keyboard: Key = null
    for (const step of list) {
      const [verb, arg] = step.split(' ')
      const key = arg === 'null' ? null : (arg ?? null)
      const [before, reports, live] = [active(), told.length, keys().length > 0]
      // 没有数据时指不到、也选不到
      if (!live && ['point', 'step', 'esc'].includes(verb)) continue
      let want: Key = before
      if (verb === 'point') {
        if (key !== pointer) want = pointer = key
      } else if (verb === 'step') {
        pointer = null
        want = keyboard = key
      } else if (verb === 'esc') {
        pointer = keyboard = null
        if (ours) want = null
      } else if (verb === 'outer') {
        want = key
        if (key !== before) ours = false
        if (key !== before && keyboard !== key) keyboard = null
      } else if (verb === 'restore') keys.set(['a', 'b'])
      else if (verb === 'hear') hears.set(true)
      else if (verb === 'deaf') {
        // 没人听了：亮着的留下，算外面的
        hears.set(false)
        ours = false
      }
      else {
        pointer = null
        if (verb !== 'leave') keyboard = null
        // 移出、失焦、撤数据、Esc 只清自己选的；外面选的留着
        if (ours) want = keyboard
      }
      // 没人听时指着、走到都不换
      if (!hears()) want = verb === 'outer' ? want : before
      if (verb === 'point') pick.point(key)
      if (verb === 'step' || verb === 'esc') pick.step(key)
      if (verb === 'leave') pick.point(null)
      if (verb === 'blur') pick.clear()
      if (verb === 'outer') active.set(key)
      if (verb === 'empty') keys.set([])
      if (verb !== 'outer' && want !== before) ours = true
      const heard = told.slice(reports)
      const right = active() === want && heard.length === (verb !== 'outer' && want !== before ? 1 : 0)
      if (pick.chosen() !== (ours && active() !== null)) throw new Error(`${list.join(' → ')}：走到「${step}」时 Esc ${ours ? '应当先取消它' : '不该占着'}`)
      if (!right) throw new Error(`${list.join(' → ')}：走到「${step}」时亮着 ${active()}，应当是 ${want}；这一步报了 ${JSON.stringify(heard)}`)
    }
  }
  let count = 0
  for (const a of steps)
    for (const b of steps) {
      for (const c of steps) for (const d of steps) {
        walk([a, b, c, d])
        count++
      }
      await rest()
    }
  expect(count).toBe(steps.length ** 4)
}, LONG)

test('外面晚一步，在下一次之前跟上：任意五步的先后，报的和当场照做一样，最后也一样；之后外面改选的不清', async () => {
  const steps = ['point a', 'point b', 'leave', 'step a', 'step b', 'blur'] as const
  let made!: ReturnType<typeof rig>
  const turn = signal(0)
  effect(() => {
    const lag = turn() % 2
    untracked(() => (made = rig(lag)))
  })
  const run = (list: readonly string[], lag: number) => {
    turn.set(turn() + (turn() % 2 === (lag ? 1 : 0) ? 2 : 1))
    const { active, told, pick, catchUp } = made
    for (const step of list) {
      const [verb, key = null] = step.split(' ')
      if (verb === 'step') pick.step(key)
      else if (verb === 'blur') pick.clear()
      else pick.point(key)
      catchUp()
    }
    const [end, heard] = [active(), [...told]]
    const other = end === 'a' ? 'b' : 'a'
    active.set(other)
    pick.clear()
    catchUp()
    return JSON.stringify([end, heard, active() === other])
  }
  let count = 0
  const visit = (list: string[]) => {
    if (list.length < 5) return steps.forEach((step) => visit([...list, step]))
    const [usual, late] = [run(list, 0), run(list, 1)]
    if (late !== usual || !usual.endsWith('true]')) throw new Error(`${list.join(' → ')}：晚一步是 ${late}，当场照做是 ${usual}`)
    count++
  }
  for (const first of steps) {
    visit([first])
    await rest()
  }
  expect(count).toBe(steps.length ** 5)
}, LONG)

/**
 * 一个外面，中途能换做法，也能换成不受控。写法：
 * p甲 指针移到甲，移开 指针离开；点甲 指针按下去；离甲 图例上甲那一行失去焦点；静甲 指针没动、图形变了，下面成了甲；k甲 键盘走到甲；Esc；失焦；
 * 采纳 / 拒绝 / 拒选（只拒绝选中，撤销照做）/ 慢（先欠着，「跟」才照做一次）；没人听 / 有人听 撤下、恢复回调；
 * 外甲、外空 外面自己改；放手 不再给 active；只剩甲乙 换数据
 */
const NAMES: Record<string, Key> = { 甲: 'a', 乙: 'b', 丙: 'c', 空: null }
function stage(base: Key | undefined) {
  const given = signal<Key | undefined>(base)
  const keys = signal<readonly string[]>(['a', 'b', 'c'])
  const heard = signal(true)
  const told: Key[] = []
  const owed: Key[] = []
  let way = '采纳'
  const pick = createPick({
    active: () => given(),
    keys: () => keys(),
    heard: () => heard(),
    report: (key) => {
      if (!untracked(heard)) return
      told.push(key)
      // 不受控的只听着，不往回给
      if (untracked(given) === undefined) return
      if (way === '慢') owed.push(key)
      else if (way === '采纳' || (way === '拒选' && key === back)) given.set(key)
    },
  })
  /** 「拒选」照做的那个值：撤销该报的，由用例给 */
  let back: Key | undefined
  const act = (step: string, undoes?: Key) => {
    back = undoes
    const name = step.at(-1)!
    if (['采纳', '拒绝', '拒选', '慢'].includes(step)) way = step
    else if (step === '没人听' || step === '有人听') heard.set(step === '有人听')
    else if (step === '移开') pick.point(null)
    else if (step[0] === '静') pick.settle(NAMES[name]!)
    else if (step[0] === '点') pick.press(NAMES[name]!, true)
    else if (step[0] === '离') pick.blur(NAMES[name]!)
    else if (step === 'Esc') pick.step(null)
    else if (step === '失焦') pick.clear()
    else if (step === '放手') given.set(undefined)
    else if (step === '跟') given.set(owed.shift())
    else if (step.startsWith('只剩')) keys.set([...step.slice(2)].map((n) => NAMES[n]!))
    else if (step[0] === 'p') pick.point(NAMES[name]!)
    else if (step[0] === 'k') pick.step(NAMES[name]!)
    else given.set(NAMES[name]!)
  }
  return { pick, told, act }
}

/** 每一行：做了什么；依次报出去什么；最后亮着哪一项，星号是归自己、Esc 撤得掉。原来外面亮着甲，开头写「放手」的是一直不受控 */
const SCENES: [why: string, steps: string, told: string, end: string][] = [
  ['先拒绝再采纳', '拒绝 p乙 移开 采纳 p乙', '乙甲乙', '乙*'],
  ['先拒绝再采纳，移开', '拒绝 p乙 移开 采纳 p乙 移开', '乙甲乙空', '空'],
  ['先拒绝再采纳，按 Esc，移开时不再报', '拒绝 p乙 移开 采纳 p乙 Esc 移开 失焦', '乙甲乙空', '空'],
  ['先拒绝再采纳，失焦', '拒绝 k乙 失焦 采纳 k乙 失焦', '乙甲乙空', '空'],
  ['先拒绝再采纳，后面每一轮也都是空', '拒绝 p乙 移开 采纳 p乙 移开 p乙 Esc 移开 k乙 失焦', '乙甲乙空乙空乙空', '空'],
  ['拒绝过两轮再采纳', '拒绝 p乙 移开 p乙 移开 采纳 p乙 移开', '乙甲乙甲乙空', '空'],
  ['拒绝过两项再采纳', '拒绝 p乙 p丙 移开 采纳 p乙 移开', '乙丙甲乙空', '空'],
  ['指着没动，换了一项才采纳', '拒绝 p乙 采纳 p丙 移开', '乙丙空', '空'],
  ['先拒绝，再慢一拍采纳', '拒绝 p乙 移开 慢 p乙 跟 移开 跟', '乙甲乙空', '空'],
  ['先采纳再拒绝：甲已经被换掉过，不还原', '采纳 p乙 移开 拒绝 p乙 移开', '乙空乙空', '空'],
  ['先采纳再拒绝：外面又自己给了甲，报回甲', '采纳 p乙 移开 外甲 拒绝 p乙 移开', '乙空乙甲', '甲'],
  ['采纳了乙、拒绝了丙：亮着的乙是自己选的', '采纳 p乙 拒绝 p丙', '乙丙', '乙*'],
  ['采纳了乙、拒绝了丙，撤销只报一次', '采纳 p乙 拒选 p丙 移开 失焦', '乙丙空', '空'],
  ['先拒绝再采纳，接着又换回甲：这个甲是自己选的', '拒绝 p乙 移开 采纳 k乙 k甲', '乙甲乙甲', '甲*'],
  ['先拒绝再采纳，接着又换回甲，按 Esc', '拒绝 p乙 移开 采纳 k乙 k甲 Esc 失焦', '乙甲乙甲空', '空'],
  ['先拒绝再采纳，指针经过乙、甲再移开', '拒绝 p乙 移开 采纳 p乙 p甲 移开', '乙甲乙甲空', '空'],
  ['拒绝着指过乙再指甲：甲一直是外面的，移开不清', '拒绝 p乙 p甲 移开 失焦', '乙甲', '甲'],
  ['拒绝之后外面自己换成丙：把丙报回去，不占 Esc，只报一次', '拒绝 p乙 外丙 移开 失焦', '乙丙', '丙'],
  ['键盘停在甲，拒绝乙之后外面自己换成丙：移开时甲已经作废，把丙报回去', 'k甲 拒绝 p乙 外丙 移开 失焦', '乙丙', '丙'],
  ['同上，外面换成丙之前恢复了采纳', 'k甲 拒绝 p乙 采纳 外丙 移开 失焦', '乙丙', '丙'],
  ['同上，不移开，是指着的乙没了', 'k甲 拒绝 p乙 外丙 只剩甲丙 移开 失焦', '乙丙', '丙'],
  ['同上，以后再指乙、移开就灭，不回到作废的甲', 'k甲 拒绝 p乙 采纳 外丙 移开 p乙 移开', '乙丙乙空', '空'],
  ['拒绝乙之后外面自己换成丙，指针没动、下面成了甲：不抢', '拒绝 p乙 采纳 外丙 静甲 移开 失焦', '乙丙', '丙'],
  ['刷新后下面成了甲，外面也选回甲：直接移进乙，照常报乙', '采纳 p乙 外甲 静甲 p乙 移开', '乙乙空', '空'],
  ['刷新后下面成了甲，外面选着丙：在甲里挪动不抢，移进乙照常报', '采纳 p乙 外丙 静甲 p甲 p乙', '乙乙', '乙*'],
  ['刷新后下面成了甲，外面选着丙又清空了：在甲里挪一点就亮甲', '采纳 p乙 外丙 静甲 外空 p甲 移开', '乙甲空', '空'],
  ['外面选着丙，刷新后下面从空处变成甲：点它就亮甲，移开就灭', '采纳 p空 外丙 静甲 点甲 移开', '甲空', '空'],
  ['指着的乙没了又补回来，外面选着丙：再指到乙算新指的', '采纳 p乙 只剩甲丙 外丙 只剩甲乙丙 p乙', '乙空乙', '乙*'],
  ['键盘走到乙，清单跟着滚动，不动的指针下面换成了丙：还是乙', '采纳 p丙 k乙 静甲 静丙', '丙乙', '乙*'],
  ['失焦以后指针没动、下面换成了丙：不亮，动一下才算', '采纳 p乙 失焦 静丙 Esc', '乙空', '空'],
  ['拒绝乙之后外面换成丙，刷新后下面什么也没有：移开把丙报回去', '拒绝 p乙 外丙 静空 移开 失焦', '乙丙', '丙'],
  ['外面换成丙以后真的移到甲：照常换', '拒绝 p乙 采纳 外丙 p甲 移开', '乙甲空', '空'],
  ['外面一直是甲、谁也不答应：走到乙、指过丙再移开，只把甲报回去，不再去要乙', '拒绝 k乙 p丙 移开 失焦', '乙丙甲', '甲'],
  ['采纳之后外面自己换成丙', '采纳 p乙 外丙 移开 失焦', '乙', '丙'],
  ['慢一拍：移开时还没跟，跟上以后回到甲', '慢 p乙 移开 跟 跟', '乙甲', '甲'],
  ['慢一拍：指着乙等它亮，别的行失去焦点，不收回', '慢 p乙 离甲 跟 移开 跟', '乙空', '空'],
  ['慢一拍：在下一次之前跟上', '慢 p乙 跟 p丙 跟 移开 跟', '乙丙空', '空'],
  ['攒着两次没跟，第一项才亮就移开：停在中间那一项', '慢 p乙 p丙 跟 移开 跟 跟', '乙丙乙', '乙'],
  ['停在中间那一项以后，再指一下别的、移开就灭', '慢 p乙 p丙 跟 移开 跟 跟 p丙 跟 移开 跟', '乙丙乙丙空', '空'],
  ['攒着来回三次才跟：最后亮的分不清是谁的，留着', '慢 p乙 p丙 p乙 跟 跟 跟 移开', '乙丙乙', '乙'],
  ['没人听：指着不亮；外面自己给了乙，不占 Esc，移开也不动', '没人听 p乙 外乙', '', '乙'],
  ['选了乙以后没人听了：乙留下，算外面的，不占 Esc，移开也不动', '采纳 k乙 没人听 失焦', '乙', '乙'],
  ['没人听了又有人听：留下的乙还是外面的', '采纳 k乙 没人听 有人听 失焦', '乙', '乙'],
  ['又有人听以后再选，照样能撤', '采纳 k乙 没人听 有人听 k丙', '乙丙', '丙*'],
  ['报了还没跟就没人听了：不再撤', '慢 k乙 没人听 失焦 跟', '乙', '乙'],
  ['不受控', '放手 p乙', '乙', '乙*'],
  ['不受控，移开', '放手 p乙 移开', '乙空', '空'],
  ['不受控，中途由外面给了甲', '放手 p乙 外甲 移开', '乙', '甲'],
  ['不受控，中途由外面给了甲，又不给了：原来那一项不会自己亮回来', '放手 p乙 外甲 移开 放手', '乙', '空'],
  ['外面拒绝着，忽然不管了：指着的亮起来，移开就灭', '拒绝 p乙 放手 移开', '乙空', '空'],
  ['外面拒绝过、已经移开，再不管：什么也不亮', '拒绝 p乙 移开 放手', '乙甲', '空'],
  ['换数据时选着的没了', '采纳 k乙 只剩甲丙 失焦', '乙空', '空'],
  ['拒绝着换数据，请求的那一项没了', '拒绝 k乙 只剩甲丙 失焦', '乙甲', '甲'],
  ['换了数据又换回来，再选还能撤', '采纳 k乙 只剩甲丙 只剩甲乙丙 k乙 失焦', '乙空乙空', '空'],
]
test('外面中途换做法、换数据、从不受控变成受控：每次报什么都写死', () => {
  const show = (key: Key) => Object.keys(NAMES).find((name) => NAMES[name] === key)!
  const got = SCENES.map(([why, steps, told]) => {
    let list = steps.split(' ')
    const free = list[0] === '放手'
    if (free) list = list.slice(1)
    const { pick, told: heard, act } = stage(free ? undefined : 'a')
    // 「拒选」照做撤销：这些用例里撤销都写在最后
    for (const step of list) act(step, told ? NAMES[told.at(-1)!] : undefined)
    return [why, steps, heard.map(show).join(''), show(pick.active()) + (pick.chosen() ? '*' : '')]
  })
  expect(got).toEqual(SCENES.map((scene) => [...scene]))
})

/**
 * 外面怎么乱来都要守住的几条，按「亮着的到底是谁放上去的」核对，不看图自己怎么记：
 * 1. Esc 最多用掉一下：撤过以后、再指或再走之前，不占 Esc，也不再报。
 * 2. 外面自己给的（图没请求过，不是空）不清也不换：用户没有再指、再走、再点，只是移开、失焦、哪一行没了、数据刷新、图形停下，
 *    最多把它原样报回去，不占 Esc。
 * 3. 图报的、外面当场照做的，一定撤得掉：占一下 Esc，撤时报一次空。
 * 4. 没人听时不占 Esc。
 * 5. 外面当场照做时，指针移进另一项，亮的就是它：不管之前刷新过、撤过哪一项、外面改选过什么。
 */
const STEPS = ['p甲', 'p乙', 'p丙', '移开', 'k甲', 'k乙', 'Esc', '失焦', '外甲', '外丙', '外空', '采纳', '拒绝', '拒选', '慢', '跟', '没人听', '有人听'] as const
/** 用户没在选，图却会重新算一遍的：离甲 那一行失去焦点；撤甲、补回 换数据；静甲 指针没动、图形停下后下面是甲；微动 在原处挪了一点，没换项 */
const PASSIVE = ['移开', '失焦', '离甲', '离乙', '撤甲', '撤乙', '补回', '静甲', '静乙', '静空', '微动'] as const
/** 图形正在变，指针没动、下面已经是另一项，还没停下，图不知道 */
const SHIFTS = ['变甲', '变乙', '变空'] as const
/** 点甲 指针按下去；行甲 图例那一行得到焦点 */
const MORE = ['点甲', '点乙', '行甲', '行乙'] as const
type Step = (typeof STEPS)[number] | (typeof PASSIVE)[number] | (typeof SHIFTS)[number] | (typeof MORE)[number]
function world(base: Key) {
  const given = signal<Key>(base)
  const heard = signal(true)
  const keys = signal<readonly string[]>(['a', 'b', 'c'])
  const told: Key[] = []
  const owed: Key[] = []
  let way: Step = '采纳'
  /** 指针压着哪一项，null 是图里的空处；undefined 是不在图里，或者刚按过键：一动就算新指的 */
  let at: Key | undefined
  /** 失焦以后还没动过：一动也算新指的 */
  let anew = false
  /** 图形变了还没告诉图。图例的行没有动画，不会这样，所以这时不试「行」 */
  let shifted = false
  /** 上一步真的做了：指针不在图里就没有「静」，没有的项指不到 */
  let did = true
  /** 亮着的是谁放上去的；sure 是图报的时候当场照做的 */
  let by: '外面' | '图' = '外面'
  let sure = false
  /** 图最近报的、还没亮过的。外面自己又给了它，和迟到的分不清，算图的 */
  let waiting: Key = null
  /** 撤过以后还没再指、再走 */
  let quiet = false
  const light = (key: Key, who: typeof by, atOnce = false) => {
    if (key === untracked(given)) return
    by = who === '图' || (key !== null && key === waiting) ? '图' : '外面'
    sure = atOnce && key !== null
    if (key === waiting) waiting = null
    given.set(key)
  }
  const pick = createPick({
    active: () => given(),
    keys: () => keys(),
    heard: () => heard(),
    report: (key) => {
      told.push(key)
      waiting = key === untracked(given) ? null : key
      // 撤了：外面不理的话，留着的就算外面的
      if (key === null) [sure, by] = [false, '外面']
      if (way === '慢') owed.push(key)
      else if (way === '采纳' || (way === '拒选' && (key === null || key === 'a'))) light(key, '图', true)
    },
  })
  const go = (step: Step): string | undefined => {
    const verb = step[0]!
    const key = step === '微动' ? at ?? null : NAMES[step.at(-1)!] ?? null
    const [before, lit, whose, certain, was] = [told.length, untracked(given), by, sure, at]
    const undoing = step === 'Esc' || step === '失焦'
    const chooses = ['p', 'k', '点', '行'].includes(verb)
    did = !(
      (step === 'Esc' && !pick.chosen()) ||
      ((chooses || verb === '静' || verb === '变') && key !== null && !untracked(keys).includes(key)) ||
      (['静', '变', '微'].includes(verb) && at === undefined) ||
      (step === '微动' && (at === null || anew)) ||
      (verb === '行' && shifted)
    )
    if (!did) return
    // 图报的都当场照做，也没有欠着的：这时移进另一项，一定亮它
    const prompt = way === '采纳' && waiting === null && !owed.length && untracked(heard)
    const enters = verb === 'p' && key !== was
    // 空着的时候图形停下，等于重新指着；失焦以后要先动过
    if (chooses || (['静', '微'].includes(verb) && lit === null && !anew)) quiet = false
    if (verb === 'p' || verb === '点' || verb === '静' || verb === '变') at = key
    // 键盘走到指针压着的那一行，当成指针点出来的
    if (verb === 'k' || step === '移开' || step === 'Esc' || (verb === '行' && key !== was)) at = undefined
    if (verb === '变') shifted = true
    else if (at === undefined || ['p', '点', '静', '微'].includes(verb)) shifted = false
    if (verb === '撤' && at === key) at = null
    if (undoing || verb === 'p' || verb === '点') anew = step === '失焦'
    if (step === '移开') pick.point(null)
    else if (verb === '变') return
    else if (verb === 'p' || step === '微动') pick.point(key, was)
    else if (verb === '离') pick.blur(key!)
    else if (verb === '撤') keys.set(untracked(keys).filter((k) => k !== key))
    else if (step === '补回') keys.set(['a', 'b', 'c'])
    else if (verb === '静') pick.settle(key)
    else if (verb === '点') pick.press(key!, true)
    else if (verb === '行') pick.focus(key!)
    else if (step === 'Esc') pick.step(null)
    else if (step === '失焦') pick.clear()
    else if (step === '跟') owed.length && light(owed.shift()!, '图')
    else if (step === '没人听') {
      ;[sure, waiting, by] = [false, null, '外面']
      heard.set(false)
    } else if (step === '有人听') heard.set(true)
    else if (step[0] === 'k') pick.step(key)
    else if (step[0] === '外') light(key, '外面')
    else way = step
    const said = told.slice(before)
    const claims = pick.chosen()
    if (said.length > 1) return '一步报了不止一次'
    if (quiet && (said.length || claims)) return '撤过以后又报了，或者还占着 Esc'
    if (claims && !untracked(heard)) return '没人听还占着 Esc'
    if (claims && by === '外面') return '外面自己给的占着 Esc'
    if (sure && !claims) return '当场照做的撤不掉'
    if (whose === '外面' && lit !== null && said[0] === null) return '清掉了外面自己给的'
    if (enters && prompt && untracked(given) !== key) return '指针移进去了，亮的却不是它'
    if (whose === '外面' && lit !== null && said.length && (PASSIVE as readonly Step[]).includes(step) && said[0] !== lit) return '用户没再选，外面自己给的被换掉了'
    if (undoing) {
      if (whose === '外面' && said.length && said[0] !== lit) return '报回去的不是外面亮着的'
      if (certain && said[0] !== null) return '当场照做的没有报空'
      ;[quiet, waiting, by] = [true, null, '外面']
    }
  }
  return { go, told, given, by: () => by, did: () => did }
}
const walker = () => {
  let made!: ReturnType<typeof world>
  let start: Key = null
  const turn = signal(0)
  effect(() => {
    turn()
    untracked(() => (made = world(start)))
  })
  /** stop：走完一步看一眼，说停就不往下走 */
  return (base: Key, list: readonly Step[], stop?: (at: number, now: ReturnType<typeof world>) => boolean) => {
    start = base
    turn.set(turn() + 1)
    for (const [at, step] of ([...list, '失焦', '失焦'] as Step[]).entries()) {
      const wrong = made.go(step)
      if (!wrong && stop?.(at, made)) return
      if (wrong) throw new Error(`原来 ${base}，${list.join(' ')}，走到「${step}」：${wrong}；亮着 ${made.given()}，报过 ${JSON.stringify(made.told)}`)
    }
  }
}
test('外面随时换做法（采纳、拒绝、只拒选中、攒着）、自己改选、撤下回调，任意四步：Esc 最多用掉一下，外面给的不清', async () => {
  const walk = walker()
  let count = 0
  for (const a of STEPS)
    for (const b of STEPS) {
      for (const c of STEPS) for (const d of STEPS) for (const base of [null, 'a']) {
        walk(base, [a, b, c, d])
        count++
      }
      await rest()
    }
  expect(count).toBe(18 ** 4 * 2)
}, LONG)

test('外面给了一项图没请求过的：之前不管怎么选、答不答应，之后用户没再选，任意两件被动的事都换不掉它', async () => {
  const walk = walker()
  const before = ['k甲', 'k乙', 'p甲', 'p乙', '点乙', '移开', '采纳', '拒绝', '慢'] as const
  const given = { 外甲: 'a', 外乙: 'b', 外丙: 'c' } as const
  let count = 0
  for (const a of before)
    for (const b of before) {
      for (const c of before)
        for (const outer of ['外甲', '外乙', '外丙'] as const)
          for (const x of PASSIVE)
            for (const y of PASSIVE)
              walk(null, [a, b, c, outer as Step, x, y], (at, now) => {
                // 正等着它、或者本来就亮着它：不算没请求过的
                if (at === 3) return now.by() !== '外面' || now.given() !== given[outer]
                // 有一步没做成（指针不在图里、那一项没了）的不算
                if (at > 3 && at < 6 && !now.did()) return true
                if (at === 5) count++
                if (at > 3 && now.given() !== given[outer]) throw new Error(`${[a, b, c, outer, x, y].join(' ')}：外面给的换成了 ${now.given()}`)
                return false
              })
      await rest()
    }
  expect(count).toBeGreaterThan(100_000)
}, LONG)

test('外面当场照做：指、走、按 Esc、失焦、外面改选、换数据、图形停下或正在变，任意四步之后，指针移进另一项，亮的就是它', async () => {
  const walk = walker()
  const steps = ['p甲', 'p乙', '移开', 'k甲', 'Esc', '失焦', '外甲', '外丙', '外空', '静甲', '静乙', '静空', '变甲', '变空', '撤乙', '补回', '微动'] as const
  let count = 0
  for (const a of steps)
    for (const b of steps) {
      for (const c of steps)
        for (const d of steps)
          for (const e of ['p甲', 'p乙', 'p丙'] as const) walk(null, [a, b, c, d, e], (at, now) => {
            if (at < 4) return !now.did()
            if (at === 4 && now.did()) count++
            return true
          })
      await rest()
    }
  expect(count).toBeGreaterThan(50_000)
}, LONG)

// 分四条走，每条起点不同：没过时看得出是哪个起点
for (const start of [20261225, 20261226, 20261227, 20261228]) test(`同样这些，加上换数据、图形停下、行的焦点，随机走 5 万次、每次 14 步，也守得住（起点 ${start}）`, async () => {
  const walk = walker()
  const all = [...STEPS, ...MORE, ...SHIFTS, ...PASSIVE.slice(2)]
  let seed = start
  const next = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff
    return (seed >>> 8) / 0x800000
  }
  for (let round = 0; round < 100; round++) {
    for (let k = 0; k < 500; k++) walk(next() < 0.5 ? 'a' : null, Array.from({ length: 14 }, () => all[Math.floor(next() * all.length)]!))
    await rest()
  }
}, LONG)

test('外面不管亮着哪一项（不受控）：任意四步，报的和最后亮的，都和外面原来空着、当场照做一样', () => {
  const steps = ['p甲', 'p乙', '移开', 'k甲', 'k乙', 'Esc', '失焦']
  let made!: ReturnType<typeof stage>[]
  const turn = signal(0)
  effect(() => {
    turn()
    untracked(() => (made = [stage(undefined), stage(null)]))
  })
  const visit = (list: string[]) => {
    if (list.length < 4) return steps.forEach((step) => visit([...list, step]))
    turn.set(turn() + 1)
    const [free, held] = made.map(({ pick, told, act }) => {
      const seen = list.map((step) => {
        act(step)
        return [pick.active(), pick.chosen()]
      })
      return JSON.stringify([seen, told])
    })
    if (free !== held) throw new Error(`${list.join(' ')}：不受控 ${free}，当场照做 ${held}`)
  }
  visit([])
})

test('外面没照做的那一项，后来外面自己又给了它：和迟到的分不清，当迟到的算', () => {
  const given = signal<Key>('a')
  const told: Key[] = []
  const pick = createPick({ active: () => given(), keys: () => ['a', 'b'], report: (key) => told.push(key) })
  pick.step('b')
  given.set('b')
  expect(pick.chosen()).toBe(true)
  pick.clear()
  expect(told).toEqual(['b', null])
})

test('Esc 先取消的只有自己选的、外面也照着亮的：外面不答应、还没跟上、自己又改回去的都不占', () => {
  const told: Key[] = []
  const fixed = createPick({ active: () => 'a', keys: () => ['a', 'b'], report: (key) => told.push(key) })
  const seen = [fixed.chosen()]
  for (const act of [() => fixed.step('b'), () => fixed.step('a'), () => fixed.point('b'), () => fixed.point(null)]) {
    act()
    seen.push(fixed.chosen())
  }
  expect([seen, told]).toEqual([[false, false, false, false, false], ['b', 'a', 'b', 'a']])

  const slow = rig(1)
  slow.pick.step('a')
  expect(slow.pick.chosen()).toBe(false)
  slow.catchUp()
  expect(slow.pick.chosen()).toBe(true)
  // 又要换成 b、外面还没换：亮着的 a 仍是自己选的
  slow.pick.step('b')
  expect([slow.active(), slow.pick.chosen()]).toEqual(['a', true])
  // 已经要取消了，迟到的 b 不用再取消一次
  slow.pick.step(null)
  slow.catchUp(1)
  expect([slow.active(), slow.pick.chosen()]).toEqual(['b', false])
  slow.catchUp()
  expect([slow.active(), slow.told]).toEqual([null, ['a', 'b', null]])
  slow.pick.step('a')
  slow.catchUp()
  slow.active.set('b')
  expect(slow.pick.chosen()).toBe(false)
})

test('外面不给 active：自己记着，报的一样', () => {
  const told: Key[] = []
  const keys = signal<readonly string[]>(['a', 'b'])
  const pick = createPick({ active: () => undefined, keys: () => keys(), report: (key) => told.push(key) })
  pick.step('a')
  pick.point('b')
  pick.point(null)
  expect([pick.active(), pick.chosen(), told]).toEqual(['a', true, ['a', 'b', 'a']])
  keys.set(['b'])
  pick.clear()
  expect([pick.active(), told]).toEqual([null, ['a', 'b', 'a', null]])
})

test('图形变了、指针没动：下面换成别的一项就跟着换；外面正选着别的就不抢', () => {
  const { active, pick } = rig()
  pick.point('a')
  pick.settle('b')
  expect(active()).toBe('b')
  active.set('a')
  pick.settle('a')
  pick.settle('b')
  expect(active()).toBe('a')
})

test('图例的行：键盘走到的，指针移开后回到它；点出来的焦点，移开就灭；换行时先得到后失去也不乱', () => {
  const { active, told, pick } = rig()
  pick.focus('a')
  pick.point('b')
  pick.point(null)
  expect(active()).toBe('a')
  pick.focus('b')
  pick.blur('a')
  expect(active()).toBe('b')
  pick.blur('b')
  expect(told).toEqual(['a', 'b', 'a', 'b', null])
  pick.point('a')
  pick.focus('a')
  pick.point(null)
  expect(active()).toBe(null)
})

test('外面改选后，指针没挪：在原处动一动不抢回来，点一下才选回来', () => {
  const { active, pick } = rig()
  pick.point('a')
  active.set('b')
  pick.point('a')
  expect(active()).toBe('b')
  pick.press('a', true)
  expect(active()).toBe('a')
})
