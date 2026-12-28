import { View, mount } from 'nsh'
import { FormActions, TouchComposer } from 'nacre-ui'

/** 新名和旧名一起给，给的正好相反：听新名的 */
mount(() => (
  <View class="p-4 gap-4 flex-1 bg-background">
    <FormActions submitTestID="form" loading={false} busy onSubmit={() => {}} />
    <View testID="note-box">
      <TouchComposer testID="note" label="小记" placeholder="写点什么" expanded value="" canSubmit submitLabel="保存" onChange={() => {}} onSubmit={() => {}}
        loading={false} submitting variant="plain" titled />
    </View>
  </View>
))
