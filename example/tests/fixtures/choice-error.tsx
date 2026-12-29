import { View, mount, signal } from 'nsh'
import { ChoiceList, Field } from 'nacre-ui'

/** 没选对的是整块，不是搜索框 */
mount(() => {
  const value = signal<string[]>([])
  return (
    <View class="flex-1 bg-background p-4">
      <Field label="所属团队" error="至少选一个">
        <ChoiceList testID="teams" mode="multiple" value={value()} onChange={(next) => value.set(next)} height={152} placeholder="搜索团队" emptyText="没有团队"
          options={[{ value: 'hk', label: '香港团队' }, { value: 'sg', label: '新加坡团队' }]} />
      </Field>
    </View>
  )
})
