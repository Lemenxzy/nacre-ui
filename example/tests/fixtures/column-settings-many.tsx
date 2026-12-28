import { View, mount, signal } from 'nsh'
import { ColumnSettingsButton } from 'nacre-ui'
import type { ColumnSettings, TableDensity } from 'nacre-ui'

mount(() => {
  const settings = signal<ColumnSettings>({})
  const density = signal<TableDensity>('default')
  const columns = Array.from({ length: 28 }, (_, i) => ({ key: `c${i}`, title: `列 ${i + 1}` }))
  return (
    <View class="flex-1 p-4 bg-background">
      <ColumnSettingsButton columns={columns} value={settings()} onChange={settings.set} onReset={() => settings.set({})} density={density()} onDensityChange={(next) => density.set(next)} />
    </View>
  )
})
