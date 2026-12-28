/**
 * 加载中的按钮不响应悬停和按下：从组件自己的类里去掉换底、变淡和缩放（缩放写成 `motion-safe:active:…`，带前缀的也算），静止的样子和焦点环照常。
 * 调用方传的 class 不经过这里：行尾悬停才显现的操作，加载时还要看得见。
 */
export const atRest = (own: string): string => own.replace(/(^|\s)(?:\S+:)?(?:hover|active):\S+/g, '')
