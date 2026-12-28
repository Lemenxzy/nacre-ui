import { Storage, Text, View, mount, signal } from 'nsh'
import { Button, LoadMore } from 'nacre-ui'

/** 第 1、3 次加载失败，第 2 次成功。重试时有的页面让失败标记留到结果回来（keep），有的一按就清掉（reset） */
let keep = false
void Storage.getItem('case').then((v) => { keep = v === 'keep' })
const tries = signal(0)
const away = signal(0)
const loading = signal(false)
const failed = signal(false)
const load = () => {
  const fails = tries() % 2 === 0
  tries.set(tries() + 1)
  loading.set(true)
  if (!keep) failed.set(false)
  setTimeout(() => {
    loading.set(false)
    failed.set(fails)
  }, 200)
}

mount(() => (
  <View class="flex-1 p-4 gap-3 bg-background">
    <Button testID="before">前面的按钮</Button>
    <LoadMore testID="more" loading={loading()} failed={failed()} onLoad={load} />
    <Button testID="after" onPress={() => away.set(away() + 1)}>后面的按钮</Button>
    <Text testID="tries">{String(tries())}</Text>
    <Text testID="away">{String(away())}</Text>
  </View>
))
