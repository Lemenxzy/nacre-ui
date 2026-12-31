import { expect, test } from 'nsh/test'
import tailwind from '../../tailwind.json' with { type: 'json' }
import { doc } from '../../docs/pages/guide-typography'
import { DESKTOP_SCALE, TOUCH_SCALE } from '../gallery/typeScale'

const sizes = tailwind.fontSize as unknown as Record<string, [number, number]>
const spec = (token: string) => {
  const [size, line] = sizes[token]!
  return `${size} / ${Math.round(size * line)}`
}

test('字阶样张写的字号和行高就是主题里的', () => {
  for (const step of [...DESKTOP_SCALE, ...TOUCH_SCALE]) expect(`${step.token} ${step.spec}`).toBe(`${step.token} ${spec(step.token)}`)
})

test('排版指南的表和样张一致，中英文都是', () => {
  for (const markdown of [doc.markdown, doc.en!.markdown]) {
    for (const step of DESKTOP_SCALE) {
      if (step.name === 'metric') continue
      const phone = TOUCH_SCALE.find((item) => item.name === step.name)!
      expect(markdown).toContain(`| \`${step.name}\` | ${step.spec} | ${phone.spec} |`)
    }
    expect(markdown).toMatch(/`text-metric`[（ (]+30 \/ 36/)
    expect(markdown).toMatch(/`text-m-large`[（ (]+28 \/ 34/)
  }
})
