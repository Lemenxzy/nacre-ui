# Quick start

> Import components into the app, apply a theme, build a first screen; and the rules for changing the library.

## Import

Clone the Nacre UI repository next to the application. From the application directory, add it as a local dependency and import components by package name.

```sh
git clone https://github.com/Lemenxzy/nacre-ui ../nacre-ui
nsh add --path ../nacre-ui
```

```tsx
import { Button, Dialog, TextField } from 'nacre-ui'
```

Chat and call components are available from `nacre-ui/chat` and `nacre-ui/call`.

## Theme

Set `"theme": "theme.json"` in the application’s `nsh.json`. From the application directory, generate the theme.

```sh
node ../nacre-ui/theme/theme-import.ts --app .
node ../nacre-ui/theme/theme-import.ts --app . --check
```

Use semantic tokens such as `bg-background` and `text-muted-foreground`. Override brand colors in the application’s `themes/app.json`.

Add `antialiased` to the root view of every window, for example `<View class="flex-1 bg-background antialiased">`. The default macOS font smoothing thickens light text on dark backgrounds and makes CJK strokes run together. Menus and dialogs in the window inherit the class; add it again at the root of each additional window.

## A first screen

```tsx
import { View, signal } from 'nsh'
import { Button, Field, TextField } from 'nacre-ui'

export function RemarkForm() {
  const remark = signal('')
  return (
    <View class="gap-3">
      <Field label="Remark" required>
        <TextField value={remark()} onChange={(v) => remark.set(v)} accessibilityLabel="Remark" />
      </Field>
      <Button variant="primary" disabled={!remark().trim()}>Save</Button>
    </View>
  )
}
```

NSH is not React: a component function runs once, and `signal` / `computed` / `effect` update it afterwards; read props as `props.x` in JSX, since destructuring loses reactivity.

## Changing the library

- A new component first gets examples and a docs page (`packages/ui/docs/pages/<key>.ts` + `<key>.examples.tsx`), then tests (`packages/ui/example/tests/<key>.test.tsx`, starting with `// covers:`).
- Then run:

```sh
node packages/ui/scripts/ui-exports.ts --check   # export manifest and test coverage
node packages/ui/scripts/ui-api.ts               # API tables
node packages/ui/scripts/ui-docs.ts              # docs Markdown and llms.txt
node packages/ui/scripts/ui-mcp.selftest.ts      # the MCP server reads complete data
nsh test packages/ui/example/tests/<key>.test.tsx
```
