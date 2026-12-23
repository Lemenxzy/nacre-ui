import { Button, PaneHeader } from 'nacre-ui'
import { View, mount, signal } from 'nsh'

/** TitleSelect 的边界：英文带下伸部的 16 号标题；当前值暂时不在选项里（选项异步更新中）时留宽不丢 */
mount(() => {
  const value = signal('hk')
  return (
    <View class="gap-3 p-4 bg-background flex-1">
      <View class="w-90 border border-border">
        <PaneHeader
          testID="ts"
          size="panel"
          titleSelect={{
            testID: 'ts-title',
            accessibilityLabel: 'Hotline',
            value: value(),
            options: [
              { value: 'hk', label: 'Hong Kong' },
              { value: 'sg', label: 'Singapore' },
            ],
            onChange: (next) => value.set(next),
          }}
          detail="312"
        />
      </View>
      <Button testID="ts-unknown" onPress={() => value.set('pending')}>unknown</Button>
    </View>
  )
})
