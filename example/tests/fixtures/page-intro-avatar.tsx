import { Text, View, host, mount, signal } from 'nsh'
import { Avatar, PageIntro } from 'nacre-ui'

/** 容器的宽和头像出不出现由用例定 */
const width = signal(800)
const shown = signal(true)
host.on('width', (data) => width.set((data as { width: number }).width))
host.on('avatar', (data) => shown.set((data as { shown: boolean }).shown))

mount(() => (
  <View class="flex-1 p-4 bg-background">
    <View style={{ width: width() }}>
      <PageIntro testID="intro" title="下午好，林嘉怡" leading={shown() ? <Avatar name="林嘉怡" size={28} /> : undefined} aside={<Text class="text-foreground">每 15 秒更新</Text>} />
    </View>
  </View>
))
