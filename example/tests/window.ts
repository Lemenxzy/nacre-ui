import { realPlatform } from 'nacre-ui/testing'
import type { App } from 'nsh/test'
import { open, test } from './app'

type Declare = (...args: Parameters<typeof test>) => void

const blank = await open('./fixtures/blank.tsx')
/** 有没有真窗口（`--target macos --headless` 也算）。整个文件只在开头问一次；截图因为别的原因失败会直接报错，不当成「没有」 */
export const realWindow = await realPlatform(blank)

/**
 * 只有真窗口里才测得到的用例：看画出来的像素、真的点按坐标、排出来的字。没有真窗口时标成「跳过」，单独数出来，
 * 不在用例里 `return`：那样一条没测也是绿的。
 *
 * 用例里要图就直接截，拍不到让它报错。截图不给路径，直接拿到图，不靠 `.nsh/shots` 建没建。
 */
export const windowTest: Declare = realWindow ? test : test.skip

/** 反过来，只有不画图时才测得到的用例（换成手机平台）。真窗口里标成「跳过」 */
export const headlessTest: Declare = realWindow ? test.skip : test

/**
 * 收起的途中，面还看得见。真窗口里收起的动画跟着系统走，停住时钟也停不下它，机器忙时可能已经放完：那里不拿它判红，
 * 只写一行，看日志的人知道这一条测到的是收完以后
 */
export const stillShows = (app: App, selector: string) => {
  const shown = app.shows(selector)
  if (!shown && realWindow) console.log(`没赶上收起的途中：${selector} 已经收完`)
  return shown || realWindow
}

/** 一步一步改宽度的用例：真窗口里换一次宽要三四百毫秒，隔三步走一步，不然撞上 30 秒的上限 */
export const stride = (step: number) => (realWindow ? step * 3 : step)

export const onWeb = blank.count('id:on-web') > 0

/** 点得中输入框，点一下焦点就进去：真窗口和网页都行。无头里点不中，`app.type` 直接把字交给它，不算在外面按了一下 */
export const pressesFields = realWindow || onWeb

/** 要模拟组字（`app.compose`）的用例。无头和真窗口都行，只有网页还不行，在那里标成「跳过」 */
export const composeTest: Declare = onWeb ? test.skip : test
