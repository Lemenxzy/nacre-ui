import { effect, signal, untracked } from 'nsh'

type Key = string | null
export type ChartPick = ReturnType<typeof createPick>

/**
 * 图和图例里「哪一项亮着」的规则，环形图和图例共用。
 *
 * - **亮着哪一项**以外面给的 `active` 为准，不给才用自己记的。
 * - **只记两样**：最近报出去、外面还没照着亮的那一项（`asked`）；亮着的是不是照自己报的亮的（`ours`）。
 *   外面为什么没照着亮，是不答应还是慢，不去猜：以前靠先后倒推，每补一种顺序又漏一种。
 * - **指针和键盘各停在哪一项**：谁后动听谁的。指针移开回到键盘那一项；外面改选后，键盘那一项作废。
 * - **指针移进另一项就选它**，在原处挪动不算。「另一项」和它此刻真的压着的比（`under`），不和它上次选的比（`pointed`）：
 *   换了数据，图形会在指针下面变成别的；外面正选着的不能因此换掉，可是压着谁已经变了，得记下来。
 * - **用户没有再指、再走、再点**，只是移开、失焦、哪一项没了、图形停下：亮着的是自己的或者空着才换；
 *   是外面给的就不换，报过还没照着亮也不行，那只够把亮着的原样报回去。
 * - **撤销**：移出、失焦、按 Esc、数据撤走，都不再指着哪一项时撤，撤了两样都清掉，所以只有一次。
 *   亮着的是自己的，报 null；不是自己的、只是报过还没照着亮，把亮着的那一项报回去，值和 `active` 一样也报，
 *   外面晚一步才照做的话能还原；两样都没有就不报。外面自己给的，任何时候都不清
 *
 * 换来的是两种分不清：外面攒着几次才跟上，最后亮的可能不认作自己的，移开后还亮着，再指一下别的、移开就灭；
 * 外面没答应的那一项，还指着时外面自己又给了它，会当成迟到的，移开时清掉。这两种写在 charts.md，用例里也有
 *
 * `heard` 说有没有人听报的（默认有）：`active` 由外面给、又没人听时，指着哪一项都不会亮，不当成报过；
 * 中途没人听了，亮着的就算外面的
 */
export function createPick(from: { active: () => Key | undefined; keys: () => readonly string[]; report: (key: Key) => void; heard?: () => boolean }) {
  const asked = signal<Key>(null)
  const ours = signal<Key>(null)
  const active = () => {
    const given = from.active()
    return given === undefined ? asked() ?? ours() : given
  }
  const unheard = () => from.active() !== undefined && from.heard?.() === false
  let pointed: Key = null
  let keyed: Key = null
  /** 指针压着哪一项，null 是图里的空处；undefined 是不在图里，或者刚用过键盘、刚失焦：一动就算新指的 */
  let under: Key | undefined
  /** 上一次看到亮着的 */
  let seen = untracked(active)

  const free = () => {
    asked.set(null)
    ours.set(null)
  }
  /** 亮着的变了没有；变成最近报的那一项，就是自己的 */
  const follow = () => {
    const now = untracked(active)
    if (now === seen) return
    seen = now
    const wanted = untracked(asked)
    if (wanted !== null && now === wanted) {
      ours.set(now)
      asked.set(null)
      return
    }
    ours.set(null)
    if (keyed !== now) keyed = null
  }
  /** 用户没再选时，图能不能自己换：外面给的不能 */
  const mine = () => {
    follow()
    return untracked(active) === null || untracked(ours) !== null
  }
  const ask = (key: Key) => {
    if (untracked(unheard)) return free()
    // 亮着的就是它：不用等谁照做，只是不要前一次报的了
    asked.set(key === untracked(active) ? null : key)
    if (key === null) ours.set(null)
    from.report(key)
    follow()
  }
  const choose = (key: string) => {
    follow()
    if (key !== (untracked(asked) ?? untracked(active))) ask(key)
  }
  const undo = () => {
    follow()
    if (untracked(ours) !== null) ask(null)
    else if (untracked(asked) !== null) ask(untracked(active))
  }
  /** 有自己报过、还没撤的 */
  const busy = () => untracked(asked) !== null || untracked(ours) !== null
  const fallBack = () => {
    // 先问这一句：外面刚改选过的话，它会让键盘那一项作废
    const may = mine()
    const key = pointed ?? keyed
    // 正停在报过的那一项上：接着等
    if (key !== null && key === untracked(asked)) return
    if (key !== null && may && busy()) choose(key)
    else undo()
  }

  /** 指针选了这一项，null 是移开了 */
  const take = (key: Key) => {
    under = pointed = key
    if (key === null) fallBack()
    else choose(key)
  }

  effect(() => {
    active()
    const keys = from.keys()
    const deaf = unheard()
    untracked(() => {
      follow()
      if (deaf) free()
      if (pointed !== null && !keys.includes(pointed)) pointed = null
      if (keyed !== null && !keys.includes(keyed)) keyed = null
      if (under != null && !keys.includes(under)) under = null
      const last = asked() ?? ours()
      if (last !== null && !keys.includes(last)) fallBack()
    })
  })

  return {
    active,
    /**
     * 指针移到哪一项，null 是没指着。在同一项里挪动不算，不会把外面刚改选的抢回来。
     * was 是挪动之前的位置，照现在的图形压着哪一项：图形正在变时，和上次记的可能不是同一项
     */
    point(key: Key, was?: Key) {
      if (was !== undefined && under !== undefined) under = was
      const moved = key !== under
      under = key
      if (key === null ? pointed !== null : moved || (key !== pointed && mine())) take(key)
    },
    /** 指针没动，是图形变了、行挪了，它下面换了一项。外面正选着别的就不抢，只记下现在压着谁；刚用过键盘、刚失焦，指针不动就不算指着 */
    settle(key: Key) {
      if (under === undefined) return
      under = key
      if (key !== pointed && mine()) take(key)
    },
    /** 点了这一项，或者按了回车：外面刚改选过、指针没挪，也选回来。指针点的，移开照样灭 */
    press: (key: string, pointer: boolean) => (pointer ? take(key) : choose(key)),
    /** 亮着的是自己的。只有这时才占用 Esc，撤一次就不是了：外面不管答不答应，下一下都归所在的对话框 */
    chosen: () => ours() !== null && ours() === active(),
    /** 键盘移到哪一项，null 是按 Esc 撤销 */
    step(key: Key) {
      follow()
      pointed = null
      under = undefined
      keyed = key
      if (key === null) undo()
      else choose(key)
    },
    /** 这一项得到焦点。是指针点出来的就不算键盘选的，移开照样灭 */
    focus(key: string) {
      if (key === under) take(key)
      else this.step(key)
    },
    /** 这一项失去焦点；指针还指着别的就听指针的 */
    blur(key: string) {
      if (keyed === key) keyed = null
      fallBack()
    },
    /** 整块失去焦点 */
    clear() {
      pointed = null
      under = undefined
      keyed = null
      fallBack()
    },
  }
}
