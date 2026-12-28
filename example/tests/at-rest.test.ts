// 加载中的按钮按下去不能有反应。缩放的类带 motion-safe: 前缀，曾经漏在外面：底色不变，整颗按钮照样缩一下
import { expect, test } from 'nsh/test'
import { atRest } from '../../src/atRest'
import { FOCUS_OUTLINE, PRESS, PRESS_ICON } from '../../src/motion'

const classes = (value: string) => value.split(/\s+/).filter(Boolean)

test('加载中去掉悬停、按下的换底和缩放，静止的底色与焦点环留着', () => {
  expect(classes(atRest(`bg-primary hover:bg-primary-hover active:bg-primary-pressed ${PRESS} disabled:opacity-40 ${FOCUS_OUTLINE}`))).toEqual(['bg-primary', 'disabled:opacity-40', ...classes(FOCUS_OUTLINE)])
  expect(classes(atRest(`${PRESS_ICON} active:opacity-70 group-hover:opacity-100`))).toEqual(['group-hover:opacity-100'])
})
