import { View, mount } from 'nsh'
import { ChatMessageParts } from '../../../docs/pages/chat-message.examples'
import { applyInitialLocale } from '../../gallery/lang'

applyInitialLocale('zh-CN')
mount(() => <View class="flex-1 bg-background"><ChatMessageParts /></View>)
