import { open as openApp } from 'nsh/test'
import type { App, OpenOptions } from 'nsh/test'

export { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from 'nsh/test'

/** 会改变画面的步骤，做完都要让应用时间再走 {@link QUIET} */
const STEPS = ['press', 'longPress', 'rightClick', 'hover', 'type', 'submit', 'clear', 'compose', 'paste', 'scroll', 'wheel', 'drag', 'dragAndHold', 'drop', 'dropFiles', 'touch', 'chooseMenuItem', 'closeMenu', 'back', 'setViewport', 'setColorScheme'] as const
/** 毫秒。不跳过它：画面空闲以后才到点的定时器（收尾、换场、补焦点）也要跑到，「应该不出现」的断言才看得见它们 */
const QUIET = 100

type Step = (...args: unknown[]) => Promise<void>

/**
 * 组件用例都从这里打开应用，不直接用 `nsh/test` 的 `open`：默认带手动时钟，和机器快慢无关。
 *
 * 系统时钟下，一步（按、点、输入）做完只等 100 毫秒没有新画面、最多 2 秒，就当画面好了；慢机器一帧超过 100 毫秒，
 * 下一步就抢在表格换行、浮层铺行之前。这里的一步要等引擎空闲、想要的帧都画完、有头有尾的动画都走完，
 * 再让应用时间走满 100 毫秒，才算完；引擎真忙，最多等 30 秒，再不完这一步报错。`app.wait`、`waitFor`、`waitUntil` 走的也是应用时间。
 *
 * - 看中间过程（动画走到一半、加载提示还没出来）：`app.clock!.pause()` 再 `runFor(毫秒)`，不靠抢时间。
 * - 自己掌握时间，一步做完不多走：写 `clock: {}`。
 * - 用户可能连着很快按的地方：这里每一步都等画面停下，两下按键之间的缝测不到，要停住时钟另写一条。
 * - 只有真窗口（或只有无头）才测得到的：用 `window.ts` 的 `windowTest`、`headlessTest`，标成跳过；不在用例里 `return`，那样没测也是绿的。
 * - 确实要真实时间（量帧、等真的网络）：写 `clock: null` 和 `realTime: '原因'`，没有原因就报错。
 *
 * 一个用例开两个应用时，各走各的时间：只动乙，甲的定时器不走，要等甲就对甲调 `wait`。
 */
export async function open(entry: string, { realTime, ...options }: OpenOptions & { realTime?: string } = {}): Promise<App> {
  if (options.clock === null && !realTime?.trim()) throw new Error("clock: null 用的是真实时间，慢机器上会抢跑：去掉它；确实要用的，旁边写上 realTime: '原因'")
  if (options.clock !== undefined) return openApp(entry, options)
  const app = await openApp(entry, { ...options, clock: {} })
  const clock = app.clock!, keyboard = app.keyboard
  const pause = clock.pause.bind(clock), resume = clock.resume.bind(clock)
  let paused = false
  clock.pause = () => { pause(); paused = true }
  clock.resume = () => { resume(); paused = false }
  const settle = (target: object, name: string) => {
    const step = (Reflect.get(target, name) as Step).bind(target)
    Reflect.set(target, name, async (...args: unknown[]) => {
      await step(...args)
      if (!paused) await clock.runFor(QUIET)
    })
  }
  for (const name of STEPS) settle(app, name)
  settle(keyboard, 'press')
  Object.defineProperties(app, { clock: { value: clock }, keyboard: { value: keyboard } })
  return app
}
