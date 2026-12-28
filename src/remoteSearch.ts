import { effect, signal } from 'nsh'
import type { ComboboxProps } from './Combobox'

/**
 * 远程搜索打过字、结果还没回来时，列表里挂着的是上一次搜索的选项：变淡、选不中，回车不会选到上一次的第一个（component-standard 9.14）。
 * 刚打开时的加载、后台重取不算：还没打过字，列出来的就是能选的
 */
export function createRemoteSearch(props: Pick<ComboboxProps, 'onSearch' | 'loading'>): { stale: () => boolean; search: (query: string) => void } {
  const asked = signal(false)
  let waiting = false
  effect(() => {
    const loading = props.loading === true
    if (waiting && !loading) asked.set(false)
    waiting = loading
  })
  return {
    stale: () => asked() && props.loading === true,
    search: (query) => {
      if (!props.onSearch) return
      props.onSearch(query)
      asked.set(true)
    },
  }
}
