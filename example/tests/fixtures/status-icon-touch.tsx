import { View, mount, signal } from 'nsh'
import { Button, Field, TextField, TouchPageSheet, TouchSheet } from 'nacre-ui'

/** 手机上从报错的字段里拉起的两种面板 */
const sheet = signal(false)
const page = signal(false)

mount(() => (
  <View class="flex-1 gap-3 p-4 bg-background">
    <TextField testID="ref-wrong" accessibilityLabel="对照：出错" invalid />
    <Field label="原因" error="请填写原因" errorTestID="error">
      <View class="gap-2">
        <TextField testID="text" />
        <Button testID="sheet-open" onPress={() => sheet.set(true)}>选择</Button>
        <TouchSheet open={sheet()} onClose={() => sheet.set(false)} title="选择" contentHeight={80}>
          <TextField testID="sheet-text" accessibilityLabel="面板里的" />
        </TouchSheet>
        <Button testID="page-open" onPress={() => page.set(true)}>新建</Button>
        <TouchPageSheet open={page()} onOpenChange={page.set} title="新建">
          <TextField testID="page-text" accessibilityLabel="整页面板里的" />
        </TouchPageSheet>
      </View>
    </Field>
  </View>
))
