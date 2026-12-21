import { Text, View, mount } from 'nsh'
import { Button, ICONS, Icon, getIconStyle, setIconStyle } from 'nacre-ui'
import { ChatBubble } from 'nacre-ui/chat'
import { CallPanelHeader } from 'nacre-ui/call'
import theme from 'nacre-ui/theme.json'
import preset from 'nacre-ui/tailwind.json'

mount(() => (
  <View class="flex-1 bg-background">
    <CallPanelHeader title="Support" />
    <ChatBubble side="incoming"><Text>Message received</Text></ChatBubble>
    <Icon name="bell" accessibilityLabel="Notifications" />
    <Button testID="switch" onPress={() => setIconStyle('variable')}>Change icon style</Button>
    <Text>{getIconStyle()}</Text>
    <Text>{theme.cssVars.light.primary}</Text>
    <Text>{String(preset.radius.sm)}</Text>
    <Text>{ICONS.bell.size.width + ' × ' + ICONS.bell.size.height}</Text>
  </View>
))
