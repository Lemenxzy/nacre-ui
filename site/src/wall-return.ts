/** 从组件页回到卡片墙时要还原的样子。分类在地址的 # 里 */
type Wall = { key: string; query: string; sort: string; hash: string; y: number }

const VISIT = 'nacre-wall'
const RETURN = 'nacre-wall-return'
const read = (): Wall | undefined => {
  try { return JSON.parse(sessionStorage.getItem(VISIT) ?? 'null') ?? undefined } catch { return undefined }
}

/** 点开一张卡之前记下来：历史里一份给后退，会话里一份给组件页的返回链接 */
export function rememberWall(wall: Wall) {
  history.replaceState({ ...history.state, gallery: wall }, '')
  try { sessionStorage.setItem(VISIT, JSON.stringify(wall)) } catch { /* 存不了就只剩后退能还原 */ }
}

/** 卡片墙打开时要还原的样子：后退、前进回来的，或从组件页的返回链接来的 */
export function wallToRestore(): Wall | undefined {
  if (history.state?.gallery) return history.state.gallery
  try {
    if (!sessionStorage.getItem(RETURN)) return undefined
    sessionStorage.removeItem(RETURN)
  } catch { return undefined }
  return read()
}

/**
 * 后退一步是不是卡片墙。直接看历史里的上一条：只看来源页和历史条数会认错，
 * 新标签里打开的卡片，看过文档再后退，来源页是卡片墙、历史也有两条，前面却没有页面可退。读不到历史的浏览器才那样看
 */
function wallIsBehind(wall: string): boolean {
  const { navigation } = window
  const back = navigation?.currentEntry ? navigation.entries()[navigation.currentEntry.index - 1]?.url : history.length > 1 ? document.referrer : ''
  return !!back && new URL(back).origin === location.origin && new URL(back).pathname === wall
}

/**
 * 组件页的返回链接。上一页就是卡片墙时等于后退，历史里不多一条；
 * 中间换过语言、看过文档的，去卡片墙并还原；直接打开分享链接的，去卡片墙
 */
export function leaveForWall(link: HTMLAnchorElement) {
  const wall = read()
  if (wall) link.hash = wall.hash
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (wallIsBehind(link.pathname)) {
      event.preventDefault()
      history.back()
    } else if (wall) sessionStorage.setItem(RETURN, '1')
  })
}
