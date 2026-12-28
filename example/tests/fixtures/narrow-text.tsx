import { View, mount } from 'nsh'
import { ChoiceChip } from 'nacre-ui'
import { ChatReplyReference } from 'nacre-ui/chat'

const NAME = '回复得又快又准确而且很有耐心'

/** 比文字窄的容器：字要留在控件里面，不能从边上冲出去 */
mount(() => (
  <View class="flex-1 bg-background p-6 gap-4 items-start">
    <View class="w-32"><ChoiceChip testID="chip" label={NAME} checked={false} onChange={() => {}} /></View>
    <View class="w-32 flex-row flex-wrap gap-2">
      <ChoiceChip testID="chip-wrap" label={NAME} checked onChange={() => {}} />
      <ChoiceChip testID="chip-short" label="短" checked={false} onChange={() => {}} />
    </View>
    <View class="w-40"><ChatReplyReference testID="reply" variant="composer" prefix="回复" author={NAME} preview="引用的原文" onPress={() => {}} onDismiss={() => {}} /></View>
  </View>
))
