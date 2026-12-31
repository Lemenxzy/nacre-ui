/** 字阶样张列的各档。字号和行高写在这里给人看，跟 tailwind.json 和排版指南对不对得上由 tests/type-scale.test.ts 查 */
export interface TypeStep { name: string; token: string; spec: string }

export const DESKTOP_SCALE = [
  { name: 'metric', token: 'metric', spec: '30 / 36' },
  { name: 'heading', token: 'heading', spec: '20 / 28' },
  { name: 'title', token: 'title', spec: '16 / 24' },
  { name: 'bodyLg', token: 'body-lg', spec: '14 / 20' },
  { name: 'body', token: 'body', spec: '13 / 20' },
  { name: 'small', token: 'small', spec: '12 / 16' },
  { name: 'smallLoose', token: 'small-loose', spec: '12 / 18' },
  { name: 'caption', token: 'caption', spec: '12 / 16' },
] as const satisfies readonly TypeStep[]

export const TOUCH_SCALE = [
  { name: 'large', token: 'm-large', spec: '28 / 34' },
  { name: 'heading', token: 'm-heading', spec: '20 / 26' },
  { name: 'title', token: 'm-title', spec: '17 / 24' },
  { name: 'bodyLg', token: 'm-body', spec: '16 / 24' },
  { name: 'body', token: 'm-body', spec: '16 / 24' },
  { name: 'small', token: 'm-small', spec: '14 / 20' },
  { name: 'smallLoose', token: 'm-small-loose', spec: '14 / 22' },
  { name: 'caption', token: 'm-caption', spec: '12 / 16' },
] as const satisfies readonly TypeStep[]
