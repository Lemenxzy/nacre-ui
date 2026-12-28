import { Text, View } from 'nsh'
import { Button, Card, SectionHeader } from 'nacre-ui'
import { Section } from './Section'

function Body() {
  return <Text class="text-body text-muted-foreground">卡片内容：一段说明文字，或一组字段。</Text>
}

/** 卡片三种变体 × 两档尺寸；tile 放在 plane 上（它只在灰底上成立），outline / muted 放在白底上 */
export function CardSection() {
  return (
    <Section title="卡片 Card / 区块标题 SectionHeader" testID="gallery-card">
      <View class="gap-3 p-(--space-section) rounded-xl border border-border bg-plane">
        <Text class="text-caption text-muted-foreground">tile：放在 plane 上</Text>
        <View class="flex-row flex-wrap gap-(--space-section)">
          <View class="flex-1">
            <Card variant="tile" testID="card-tile-md">
              <SectionHeader title="通知方式" hint="新消息到达时如何提醒" action={<Button size="sm" variant="secondary">编辑</Button>} />
              <Body />
            </Card>
          </View>
          <View class="flex-1">
            <Card variant="tile" size="sm" testID="card-tile-sm">
              <SectionHeader title="小号 sm" extra={<Text class="text-small text-muted-foreground">3</Text>} />
              <Body />
            </Card>
          </View>
        </View>
      </View>
      <Text class="text-caption text-muted-foreground">outline / muted：放在白底上</Text>
      <View class="flex-row flex-wrap gap-(--space-section)">
        <View class="flex-1">
          <Card testID="card-outline-md">
            <SectionHeader title="服务小记" action={<Button size="sm" variant="outline">新建</Button>} />
            <Body />
          </Card>
        </View>
        <View class="flex-1">
          <Card size="sm" testID="card-outline-sm">
            <SectionHeader title="outline sm" hint="右栏、记录详情" />
            <Body />
          </Card>
        </View>
        <View class="flex-1">
          <Card variant="muted" size="sm" testID="card-muted">
            <Body />
          </Card>
        </View>
      </View>
    </Section>
  )
}
