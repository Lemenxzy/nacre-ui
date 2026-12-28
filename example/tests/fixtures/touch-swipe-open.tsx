import { View, mount } from 'nsh'
import { SwipeRowOpen } from '../../../docs/pages/touch-swipe-row.examples'
import { applyInitialLocale } from '../../gallery/lang'

applyInitialLocale('zh-CN')
mount(() => <View class="flex-1 bg-background p-4"><SwipeRowOpen /></View>)
