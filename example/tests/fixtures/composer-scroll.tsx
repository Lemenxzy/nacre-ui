import { Scroll, View, mount } from 'nsh'
import { ComposerFrame } from 'nacre-ui/chat'

// 滚动区里的内容比它矮，本来滚不动；最后一项是占位字放不下的输入框
mount(() => (
  <View class="flex-1 bg-background">
    <Scroll testID="scroll" style={{ height: 120 }}>
      <View style={{ height: 40 }} />
      <View style={{ width: 160 }}>
        <ComposerFrame testID="last" accessibilityLabel="消息" placeholder="输入回复，按回车发送，按住 Shift 再按回车换行" value="" onChange={() => {}} onSend={() => {}} />
      </View>
    </Scroll>
  </View>
))
