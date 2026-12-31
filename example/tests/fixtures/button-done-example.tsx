import { View, mount } from 'nsh'
import { ButtonDone, ButtonLoading } from '../../../docs/pages/button.examples'

mount(() => (
  <View class="flex-1 p-4 gap-3 bg-background">
    <ButtonLoading />
    <ButtonDone />
  </View>
))
