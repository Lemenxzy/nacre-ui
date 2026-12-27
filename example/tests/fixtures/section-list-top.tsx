import { Text, View, mount, signal } from 'nsh'
import { SectionList } from 'nacre-ui'
import type { SectionListHandle } from 'nacre-ui'

type Row = { id: number; day: string }
const make = (count: number, day = '今天'): Row[] => Array.from({ length: count }, (_, id) => ({ id, day: id < 6 ? day : '昨天' }))
const items = signal<Row[]>(make(30))
const opened = signal<number | null>(0)
let handle: SectionListHandle | undefined

/** 滚动停下后组头吸顶态的各种来路：键盘、代码滚动、换数据 */
mount(() => (
  <View class="flex-1 bg-background">
    <View class="flex-row gap-2 h-8">
      <View testID="top" onPress={() => handle?.scrollToTop()}><Text>top</Text></View>
      <View testID="reveal" onPress={() => handle?.reveal(0)}><Text>reveal</Text></View>
      <View testID="swap" onPress={() => items.set(make(3, '周一'))}><Text>swap</Text></View>
      <View testID="open0" onPress={() => opened.set(0)}><Text>open0</Text></View>
      <View testID="open9" onPress={() => opened.set(9)}><Text>open9</Text></View>
    </View>
    <SectionList testID="s" items={items()} section={(row) => row.day} layout="preview" opened={opened()} keyScope="page" onOpen={(_, i) => opened.set(i)} handle={(h) => (handle = h)}
      renderRow={(row) => ({ content: <Text class="h-12">{`row ${row.id}`}</Text> })} />
  </View>
))
