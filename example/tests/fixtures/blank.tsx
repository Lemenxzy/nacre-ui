import { View, mount, platform } from 'nsh'

/** 空的一页，`tests/window.ts` 开它来看自己跑在哪；标识里是平台 */
mount(() => <View testID={`on-${platform.os}`} class="flex-1" />)
