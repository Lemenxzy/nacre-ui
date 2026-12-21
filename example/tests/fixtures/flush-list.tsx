import { Text, View, mount, signal } from 'nsh'
import { ListRow, Segmented, TEXT_SIZE } from 'nacre-ui'

/** 列表栏的两件：贴边行（选中淡底）、铺满的分段（230 宽的栏里四段不截断） */
const picked = signal('a')
const filter = signal<'all' | 'on' | 'todo' | 'closed'>('all')

const keys = ['all', 'on', 'todo', 'closed'] as const
const labels = {
  en: ['All', 'Active', 'Pending', 'Closed'],
  ja: ['すべて', '対応中', '要対応', '終了済み'],
}

mount(() => (
  <View class="flex-1 bg-background">
    <View testID="column" class="w-57.5 py-3 px-4">
      <Segmented
        testID="seg"
        fill
        options={[{ value: 'all', label: '全部' }, { value: 'on', label: '在线' }, { value: 'todo', label: '待办' }, { value: 'closed', label: '已关闭' }]}
        value={filter()}
        onChange={(v) => filter.set(v)}
      />
    </View>
    {Object.entries(labels).map(([language, texts]) => (
      <View class="w-57.5 px-4 py-1">
        <Segmented
          fill
          testID={`seg-${language}`}
          options={keys.map((value, i) => ({ value, label: texts[i] }))}
          value={filter()}
          onChange={(v) => filter.set(v)}
        />
        <View class="flex-row opacity-0">
          {texts.map((text, i) => (
            <Text testID={`natural-${language}-${keys[i]}`} class={`${TEXT_SIZE.small} font-medium shrink-0`}>{text}</Text>
          ))}
        </View>
      </View>
    ))}
    <View testID="rows" class="w-80">
      <Each of={['a', 'b']}>
        {(id) => <ListRow flush testID={`row-${id()}`} height={64} selected={picked() === id()} onPress={() => picked.set(id())} content={<Text>{`行 ${id()}`}</Text>} />}
      </Each>
    </View>
  </View>
))
