import { open, test } from './app'
import { realPlatform } from 'nacre-ui/testing'

/**
 * 要真的画面或真的手势才量得到的用例，在文件最外层 `const shotTest = await realTest('./fixtures/x.tsx', 'macos')`，再用它声明。
 * 无头、或者不是这个系统时报成跳过，不显示通过；真窗口里截图失败会直接报错，不当成跳过。
 * `entry` 里要有 `<Text testID="os">{platform.os}</Text>`
 */
export async function realTest(entry: string, os: 'ios' | 'macos' | 'web'): Promise<typeof test | typeof test.skip> {
  // 不写 platform：真机上只认它自己的系统
  const app = await open(entry, { host: {} })
  const real = (await realPlatform(app)) && app.texts('id:os').join() === os
  return real ? test : test.skip
}
