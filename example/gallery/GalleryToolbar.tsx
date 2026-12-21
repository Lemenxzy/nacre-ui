import type { JSX } from 'nsh'
import { Text, View, signal, windowSize } from 'nsh'
import { Button, FocusRegion, IconButton, Segmented, SelectMenu, SelectTrigger, getIconStyle, setIconStyle } from 'nacre-ui'
import { tx } from '../../docs/i18n'
import { DOC_LOCALES, LOCALE_LABELS, type DocLocale } from '../../docs/locale'
import { g, galleryLocale, setGalleryLocale } from './lang'
import { DENSITY_OPTIONS, PRESETS, RADIUS_OPTIONS, STYLE_OPTIONS, applyPreset, applyScheme, applySeed, applyStyle, preset, seed, styleOption } from './themes'

export type Scheme = 'system' | 'light' | 'dark'

/** 常用的三个维度并排显示。窄窗把品牌和风格移入同一个调节区，保留 F6 的区域顺序。 */
export function GalleryToolbar(props: { scheme?: Scheme; leading?: JSX.Element }) {
  const scheme = signal<Scheme>(props.scheme ?? 'system')
  const expanded = signal(false)
  const longLabels = () => galleryLocale() === 'en' || galleryLocale() === 'ja-JP'
  const compact = () => windowSize().width < (props.leading ? (longLabels() ? 1450 : 1100) : (longLabels() ? 1250 : 1050))
  const showLabels = () => compact() || windowSize().width >= (props.leading ? (longLabels() ? 1600 : 1360) : (longLabels() ? 1380 : 1140))
  let schemeFocus: (() => void) | undefined
  let presetFocus: (() => void) | undefined
  const reset = () => {
    applyPreset('neutral')
    applyStyle('standard')
    setIconStyle('uniform')
  }
  const presets = (
    <FocusRegion id="gallery-seeds" order={3} class="shrink-0" entry={() => compact() && !expanded() ? null : presetFocus}>
      <View testID="gallery-seeds" class="flex-row flex-wrap items-center gap-x-4 gap-y-2">
        <View class="flex-row items-center gap-2">
          <If when={showLabels()}><Text class="text-small text-muted-foreground">{g('品牌')}</Text></If>
          <View class="w-3 h-3 rounded-full bg-brand" />
          <Segmented testID="gallery-preset" focusRef={(focus) => (presetFocus = focus)} size="xs" accessibilityLabel={g('品牌')} value={preset()} onChange={(value) => applyPreset(value)} options={PRESETS.map((p) => ({ value: p.key, label: g(p.label) }))} />
        </View>
        <View class="flex-row items-center gap-2">
          <If when={showLabels()}><Text class="text-small text-muted-foreground">{g('风格')}</Text></If>
          <Segmented testID="gallery-style" size="xs" accessibilityLabel={g('风格')} value={styleOption()} onChange={(value) => value === 'custom' ? expanded.set(true) : applyStyle(value)} options={STYLE_OPTIONS.map((o) => ({ ...o, label: g(o.label) }))} />
        </View>
      </View>
    </FocusRegion>
  )
  return (
    <View testID="gallery-topbar" class="shrink-0 border-b border-border">
      <View class="flex-row flex-wrap items-center gap-x-3 gap-y-2 py-3 pr-4" classList={{ 'pl-2': !!props.leading, 'pl-4': !props.leading }}>
        {props.leading}
        <FocusRegion id="gallery-topbar" order={2} class="shrink-0" entry={() => schemeFocus}>
          <View class="flex-row items-center gap-2">
            <Text class="text-small text-muted-foreground">{g('外观')}</Text>
            <Segmented
              testID="gallery-scheme"
              focusRef={(focus) => (schemeFocus = focus)}
              size="xs"
              accessibilityLabel={g('外观')}
              value={scheme()}
              onChange={(value) => {
                scheme.set(value)
                applyScheme(value)
              }}
              options={[
                { value: 'system', label: g('跟随系统') },
                { value: 'light', label: g('浅色') },
                { value: 'dark', label: g('深色') },
              ]}
            />
          </View>
        </FocusRegion>
        <If when={!compact()}>{presets}</If>
        {props.leading ? null : <View class="flex-1" />}
        <View class="flex-row gap-2 items-center">
          <IconButton testID="gallery-tune" icon="sliders-horizontal" expanded={expanded()} label={g('风格种子')} onPress={() => expanded.set(!expanded())} />
          <SelectMenu
            testID="gallery-locale"
            accessibilityLabel={g('语言')}
            options={DOC_LOCALES.map((l) => ({ value: l, label: LOCALE_LABELS[l] }))}
            value={galleryLocale()}
            onChange={(value) => setGalleryLocale(value as DocLocale)}
            searchable={false}
            trigger={(open) => <SelectTrigger class="w-[108px]" size="sm" expanded={open()} value={LOCALE_LABELS[galleryLocale()]} accessibilityLabel={g('语言')} />}
          />
        </View>
      </View>
      <If when={expanded()}>
        <View class="gap-3 px-4 pb-3">
          <If when={compact()}>{presets}</If>
          <View class="flex-row flex-wrap gap-x-4 gap-y-2 items-center">
            <View class="flex-row items-center gap-2">
              <Text class="text-small text-muted-foreground">{g('图标')}</Text>
              <Segmented testID="gallery-icon-style" size="xs" accessibilityLabel={g('图标风格')} value={getIconStyle()} onChange={(value) => setIconStyle(value)} options={[{ value: 'uniform', label: g('等宽') }, { value: 'variable', label: g('变宽') }]} />
            </View>
            <View class="flex-row items-center gap-2">
              <Text class="text-small text-muted-foreground">{g('圆角')}</Text>
              <Segmented testID="gallery-radius" size="xs" accessibilityLabel={g('圆角')} value={seed().radius} onChange={(value) => applySeed({ radius: value })} options={RADIUS_OPTIONS.map((o) => ({ ...o, label: g(o.label) }))} />
            </View>
            <View class="flex-row items-center gap-2">
              <Text class="text-small text-muted-foreground">{g('密度')}</Text>
              <Segmented testID="gallery-density" size="xs" accessibilityLabel={g('密度')} value={seed().density} onChange={(value) => applySeed({ density: value })} options={DENSITY_OPTIONS.map((o) => ({ ...o, label: g(o.label) }))} />
            </View>
            <Button variant="ghost" size="xs" testID="gallery-seeds-reset" onPress={reset}>
              {tx('恢复默认风格', 'Reset styles', 'スタイルをリセット', '恢復預設風格')}
            </Button>
          </View>
        </View>
      </If>
    </View>
  )
}
