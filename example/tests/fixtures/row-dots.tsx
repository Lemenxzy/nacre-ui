import { Text, View, mount, signal } from 'nsh'
import { Avatar, Badge, Button, Icon, ListRow, Popover, PresenceDot } from 'nacre-ui'

const picked = signal('b')
const details = signal(false)

/** 列表行里的头像叠着状态点：行悬停、选中时底变了，点外面那一圈要跟着变 */
mount(() => (
  <View class="flex-1 bg-background p-4 gap-1">
    <Each of={['a', 'b', 'c']} key={(id) => id}>
      {(id) => (
        <ListRow
          testID={`row-${id()}`}
          selected={picked() === id()}
          onPress={() => picked.set(id())}
          content={
            <View class="flex-row items-center gap-3">
              {/* c 的头像自己也能点：它也是一个 group，行的悬停不能认错 */}
              <Avatar
                name="林嘉怡"
                size={36}
                onPress={id() === 'c' ? () => {} : undefined}
                badge={<PresenceDot testID={`dot-${id()}`} variant="overlay" kind={id() === 'a' ? 'online' : 'offline'} accessibilityLabel="状态" />}
              />
              <Text>会话 {id()}</Text>
              <View>
                <Icon name="bell" size={16} color="muted-foreground" />
                <View class="absolute -top-1 -right-1"><Badge testID={`badge-${id()}`} variant="overlay" accessibilityLabel="有新内容" /></View>
              </View>
              <If when={id() === 'b'}>
                <Popover
                  open={details()}
                  onOpenChange={(open) => details.set(open)}
                  trigger={<Button testID="open-details" size="xs" onPress={() => details.set(true)}>资料</Button>}
                >
                  <PresenceDot testID="dot-in-popover" variant="overlay" kind="online" accessibilityLabel="浮层里" />
                </Popover>
              </If>
            </View>
          }
        />
      )}
    </Each>
  </View>
))
