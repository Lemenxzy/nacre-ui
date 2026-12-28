import { Text, View, mount, signal } from 'nsh'
import { Card, CopyButton, CopyText, DescriptionItem, DescriptionList, RevealableValue, TEXT_SIZE, ToastHost } from 'nacre-ui'

// 点着复制、查看明文的几种写法：读屏名、命中区、失败提示、空值，旧名放在最后
const body = (text: string) => <Text class={`${TEXT_SIZE.small} tabular-nums text-foreground`}>{text}</Text>

mount(() => {
  const masked = signal(true)
  const asked = signal('')
  const refused = signal(0)
  const phone = () => (masked() ? '+852 6****67' : '+852 61234567')
  return (
    <View class="flex-1 bg-background p-4 gap-6 items-start">
      <View class="gap-3 items-start">
        <CopyText value="1000000001" accessibilityLabel="客户 ID" testID="named">{body('1000000001')}</CopyText>
        <CopyText value="H10000001" testID="bare"><Text class={`${TEXT_SIZE.caption} text-foreground`}>H10000001</Text></CopyText>
        <CopyText value="#101" accessibilityLabel="会话 #101" testID="whole">{body('#101')}</CopyText>
        <CopyText value="T20261101002" testID="caller" onError={() => refused.update((n) => n + 1)}>{body('T20261101002')}</CopyText>
        <CopyButton value="C001" testID="button" class="self-end" />
      </View>
      <DescriptionList density="compact" testID="tight-copy">
        <DescriptionItem label="会话编号" value="C001" copyValue="C001" copyTestID="tight-1" />
        <DescriptionItem label="客户编号" value="M002" copyValue="M002" copyTestID="tight-2" class="self-start" />
        <DescriptionItem label="脱敏号码" value="138****5678" copyValue="138****5678" masked copyTestID="tight-masked" />
      </DescriptionList>
      <DescriptionList testID="roomy-copy">
        <DescriptionItem label="会话编号" value="C101" copyValue="C101" copyTestID="roomy-1" />
        <DescriptionItem label="客户编号" value="M102" copyValue="M102" copyTestID="roomy-2" />
        <DescriptionItem label="工单" copyValue="T103" copyTestID="roomy-3"><Text class={`${TEXT_SIZE.caption} text-foreground`}>T103</Text></DescriptionItem>
        <DescriptionItem label="手机号" value="+852 9123 4567" copyValue="+852 9123 4567" copyLabel="复制号码" copyTestID="roomy-old" />
        <DescriptionItem label="邮箱" value="lin@example.com" copyValue="lin@example.com" copyLabel="复制 lin@example.com" copyTestID="roomy-whole" />
      </DescriptionList>
      <View class="gap-4 items-start">
        <RevealableValue testID="phone" copyTestID="phone-copy" copyable value={phone()} masked={masked()} onChange={(next) => { asked.set(`要${next ? '脱敏' : '明文'}`); masked.set(next) }} />
        <RevealableValue testID="line" copyTestID="line-copy" copyable copyMode="text" value={phone()} masked={masked()} onChange={(next) => masked.set(next)} />
        <RevealableValue testID="state" value="chris@example.com" masked={false} variant="indicator" onChange={() => asked.set('不该问')} textSize="body" class="ml-2" />
        <View testID="state-empty"><RevealableValue value="" masked={false} variant="indicator" /></View>
        <RevealableValue testID="busy" value="c****@example.com" masked loading onChange={() => asked.set('不该问')} />
        <RevealableValue testID="plain" copyTestID="plain-copy" copyable value="+852 3000 1234" masked={false} />
      </View>
      <View class="w-80">
        <DescriptionList layout="tiles">
          <DescriptionItem label="证券账号" value="20000001" testID="tile-value" />
          <DescriptionItem label="推荐人" value="" testID="tile-empty" />
        </DescriptionList>
      </View>
      <DescriptionList><DescriptionItem label="结束时间" value="" testID="white-empty" /></DescriptionList>
      <Card variant="muted" size="sm"><DescriptionList><DescriptionItem label="结束时间" value="" testID="grey-empty" /></DescriptionList></Card>
      <Text testID="muted-sample" class={`${TEXT_SIZE.small} text-muted-foreground`}>说明色</Text>
      <View class="gap-3 items-start">
        <CopyText value="1000000001" label="复制客户 ID" testID="old-label">{body('1000000001')}</CopyText>
        <CopyText value="1000000001" label="复制，1000000001" testID="old-whole">{body('1000000001')}</CopyText>
        <CopyText value="1000000001" label="复制客户 ID" accessibilityLabel="会员号" testID="both-label">{body('1000000001')}</CopyText>
        <RevealableValue testID="old" copyTestID="old-copy" copyable hoverCopy value={phone()} masked={masked()} onToggle={() => { asked.set('旧写法'); masked.set(!masked()) }} textClass={TEXT_SIZE.body} />
        <RevealableValue testID="old-state" value="c****@example.com" masked indicator textClass={`${TEXT_SIZE.small} text-muted-foreground`} />
        <RevealableValue testID="both" value="c****@example.com" masked variant="indicator" indicator={false} onChange={() => asked.set('新名')} onToggle={() => asked.set('旧名')} textSize="small" textClass={TEXT_SIZE.title} />
      </View>
      <Text testID="asked" class={`${TEXT_SIZE.small} text-foreground`}>{asked()}</Text>
      <Text testID="refused" class={`${TEXT_SIZE.small} text-foreground`}>{`没成 ${refused()} 次`}</Text>
      <ToastHost />
    </View>
  )
})
