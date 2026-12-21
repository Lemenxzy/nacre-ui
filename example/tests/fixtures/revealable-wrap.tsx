import { View, mount, signal } from 'nsh'
import { RevealableValue } from 'nacre-ui'

mount(() => {
  const masked = signal(true)
  const value = () => masked() ? 'c****@customer-relations.example.com' : 'chris@customer-relations.example.com'
  return (
    <View class="w-40">
      <RevealableValue testID="single" masked value={value()} />
      <RevealableValue testID="wrap" masked={masked()} value={value()} truncate={false}
        onToggle={() => masked.set(!masked())} copyable copyTestID="copy" />
    </View>
  )
})
