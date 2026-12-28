import { View, mount } from 'nsh'
import { SegmentBar } from 'nacre-ui'

mount(() => (
  <View class="flex-1 p-4 gap-6 bg-background">
    <View style={{ width: 402 }}>
      <SegmentBar
        accessibilityLabel="构成"
        segments={[
          { testID: 'seg-a', label: '在线', tone: 'brand', value: 300, text: '5h' },
          { testID: 'seg-b', label: '小休', tone: 'brand', soft: true, value: 100, text: '1h 40m' },
          { testID: 'seg-c', label: '挂起', tone: 'neutral', value: 0, text: '0s' },
        ]}
      />
    </View>
    <View style={{ width: 300 }}>
      <SegmentBar accessibilityLabel="空" segments={[{ testID: 'seg-empty-a', label: '在线', tone: 'brand', value: 0, text: '–' }]} />
    </View>
  </View>
))
