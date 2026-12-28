# ChartFrame

> Wrap any chart in it so that loading, empty, failed and not ready take the same space and the page does not jump.

Status: experimental, Components: ChartFrame

## Import

```tsx
import { ChartFrame } from 'nacre-ui'
```

## Loading, empty, failed, not ready

ChartFrame wraps any chart; every state takes the same space, so the page does not jump. A failure can be retried; empty means there is no data, pending means it has not been produced yet, and description says when it will be. When a filter changes or data refreshes, stay on ready so the chart morphs from the old data to the new.

```tsx
import { ChartFrame, LineChart, Segmented } from 'nacre-ui'
import type { ChartState } from 'nacre-ui'
import { View, signal } from 'nsh'

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]

export function ChartFrameUsage() {
  const state = signal<ChartState>('loading')
  return (
    <View class="w-110 max-w-full gap-3">
      <Segmented<ChartState>
        testID="frame-state"
        value={state()}
        onChange={(value) => state.set(value)}
        options={[
          { value: 'loading', label: 'Loading' },
          { value: 'empty', label: 'No data' },
          { value: 'error', label: 'Error' },
          { value: 'pending', label: 'Not ready' },
          { value: 'ready', label: 'Chart' },
        ]}
      />
      <ChartFrame testID="frame-usage" class="h-44" state={state()} onRetry={() => state.set('ready')} description={state() === 'pending' ? 'The previous day is ready at 09:00' : undefined}>
        <LineChart labels={HOUR_LABELS} series={[{ key: 'today', label: 'Today', values: CHATS }]} area accessibilityLabel="Chats today" describe={(i) => `${HOUR_LABELS[i]} ${CHATS[i]}`} />
      </ChartFrame>
    </View>
  )
}
```

## Do / Don’t

**Do**

- Stay on ready when a filter changes or data refreshes, so the chart morphs from the old data to the new
- Keep empty and not ready apart, and use description to say when the data will be there

**Don’t**

- Go back to loading on every refresh (the chart flashes)

## API

### ChartFrame

| Prop | Type | Default | Description |
|---|---|---|---|
| `state` * | `ChartState` | — | The chart inside is created only on `ready`. When a filter changes or data refreshes there is already a chart, so stay on `ready` and it morphs from the old data to the new. |
| `onRetry` | `() => void` | — | Retries loading. The button shows on `error`. Leave it out for no button. |
| `retrying` | `boolean` | — | The retry is in flight. |
| `title` | `string` | — | Title of the current state. Defaults to built-in text. |
| `description` | `string` | — | One line under the title, such as when the data will be ready. Used on `empty` and `pending`. |
| `class` | `string` | `'flex-1'` | The height has to come from outside (a class or the parent), so every state takes the same space and the page does not jump. Defaults to flex-1. |
| `testID` | `string` | — | Test identifier for the root. Each state is `${testID}-loading`, `-error`, `-empty` or `-pending`. |
| `children` * | `JSX.Element` | — | The chart itself, created only on `ready`. |

\* required

## Related

- Charts overview (charts)
- EmptyState (empty-state)
- Skeleton (skeleton)
