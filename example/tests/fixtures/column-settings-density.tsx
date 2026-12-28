import { Text, View, mount, signal } from 'nsh'
import { ColumnSettingsButton } from 'nacre-ui'
import type { ColumnSettings, TableDensity, TableDensityValue } from 'nacre-ui'

/** 行高切换的持久化链路：density 从旧版本存下的 'dense' 读入，切换时记下 onDensityChange 收到的值 */
mount(() => {
  const settings = signal<ColumnSettings>({})
  const density = signal<TableDensity>('dense')
  const received = signal<TableDensityValue[]>([])
  return (
    <View class="flex-1 p-4 gap-3 bg-background">
      <ColumnSettingsButton columns={[{ key: 'id', title: '编号' }, { key: 'name', title: '姓名' }]} value={settings()} onChange={settings.set}
        onReset={() => settings.set({})} density={density()}
        onDensityChange={(next) => { received.update((list) => [...list, next]); density.set(next) }} />
      <Text testID="received">{`收到：${received().join(',')}`}</Text>
    </View>
  )
})
