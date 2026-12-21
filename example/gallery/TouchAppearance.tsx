import { View, signal } from 'nsh'
import { Icon, TouchGroup, TouchRow, TouchSheet } from 'nacre-ui'
import { tx } from '../../docs/i18n'
import { DOC_LOCALES, LOCALE_LABELS } from '../../docs/locale'
import { g, galleryLocale, setGalleryLocale } from './lang'
import { applyPreset, applyScheme, applySeed, applyStyle, DENSITY_OPTIONS, PRESETS, preset, RADIUS_OPTIONS, scheme, seed, STYLE_OPTIONS, styleOption } from './themes'

const modes = [
  { value: 'system', label: '跟随系统' },
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
] as const
const swatch = (color: string) => <View class="h-5 w-5 rounded-full" style={{ backgroundColor: color }} />
const labelOf = (options: readonly { value: string; label: string }[], value: string) => g(options.find(o => o.value === value)!.label)

export function TouchAppearance(props: { close: () => void }) {
  const section = signal('')
  const back = () => section.set('')
  const choose = (apply: () => void) => { apply(); back() }
  return <TouchSheet open testID="touch-appearance" title={g(section() || '外观')} contentHeight={320} onClose={props.close}
    left={section()
      ? { testID: 'appearance-back', back: true, label: tx('返回', 'Back', '戻る', '返回'), onPress: back }
      : { testID: 'appearance-close', label: tx('关闭', 'Close', '閉じる', '關閉'), onPress: props.close }}>
    <TouchGroup>
      <If when={!section()}>
        <TouchRow testID="appearance-mode" label={g('外观')} detail={labelOf(modes, scheme())} chevron leading={<Icon name="sun-moon" />} onPress={() => section.set('外观')} />
        <TouchRow testID="appearance-palette" label={g('品牌')} detail={g(PRESETS.find(p => p.key === preset())!.label)} chevron
          leading={swatch(PRESETS.find(p => p.key === preset())!.swatch)} onPress={() => section.set('品牌')} />
        <TouchRow testID="appearance-style" label={g('风格')} detail={labelOf(STYLE_OPTIONS, styleOption())} chevron leading={<Icon name="sliders-horizontal" />} onPress={() => section.set('风格')} />
        <TouchRow testID="appearance-radius" label={g('圆角')} detail={labelOf(RADIUS_OPTIONS, seed().radius)} chevron leading={<Icon name="circle-dot" />} onPress={() => section.set('圆角')} />
        <TouchRow testID="appearance-density" label={g('密度')} detail={labelOf(DENSITY_OPTIONS, seed().density)} chevron leading={<Icon name="columns" />} onPress={() => section.set('密度')} />
        <TouchRow testID="appearance-language" label={g('语言')} detail={LOCALE_LABELS[galleryLocale()]} chevron leading={<Icon name="globe" />} onPress={() => section.set('语言')} />
      </If>
      <If when={section() === '外观'}>
        <Each of={modes}>{o => <TouchRow testID={'mode-' + o().value} label={g(o().label)} checked={scheme() === o().value} onPress={() => choose(() => applyScheme(o().value))} />}</Each>
      </If>
      <If when={section() === '品牌'}>
        <Each of={PRESETS}>{o => <TouchRow testID={'palette-' + o().key} label={g(o().label)} checked={preset() === o().key}
          leading={swatch(o().swatch)} onPress={() => choose(() => applyPreset(o().key))} />}</Each>
      </If>
      <If when={section() === '风格'}>
        <Each of={STYLE_OPTIONS.filter(o => o.value !== 'custom')}>{o => <TouchRow testID={'style-' + o().value} label={g(o().label)} checked={styleOption() === o().value} onPress={() => choose(() => applyStyle(o().value))} />}</Each>
      </If>
      <If when={section() === '圆角'}>
        <Each of={RADIUS_OPTIONS}>{o => <TouchRow testID={'radius-' + o().value} label={g(o().label)} checked={seed().radius === o().value} onPress={() => choose(() => applySeed({ radius: o().value }))} />}</Each>
      </If>
      <If when={section() === '密度'}>
        <Each of={DENSITY_OPTIONS}>{o => <TouchRow testID={'density-' + o().value} label={g(o().label)} checked={seed().density === o().value} onPress={() => choose(() => applySeed({ density: o().value }))} />}</Each>
      </If>
      <If when={section() === '语言'}>
        <Each of={DOC_LOCALES}>{locale => <TouchRow testID={'language-' + locale()} label={LOCALE_LABELS[locale()]} checked={galleryLocale() === locale()} onPress={() => choose(() => setGalleryLocale(locale()))} />}</Each>
      </If>
    </TouchGroup>
  </TouchSheet>
}
