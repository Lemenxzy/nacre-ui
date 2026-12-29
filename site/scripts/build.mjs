import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { EXAMPLE_CODE } from '../../docs/generated/examples.ts'
import { EXAMPLE_CODE_I18N } from '../../docs/generated/examples-i18n.ts'
import { DEFAULT_GALLERY_LOCALE, DOC_LOCALES, LOCALE_LABELS, proseIsEnglish } from '../../docs/locale.ts'
import { structureTokens, touchStructureTokens } from '../../src/style.ts'
import { groupLabels } from '../../docs/groups.ts'
import { pages, pagePath } from '../src/catalog.mjs'

const site = fileURLToPath(new URL('..', import.meta.url))
const ui = dirname(site)
const docs = join(ui, 'docs')
const runtime = join(site, 'public/runtime')
const [mode] = process.argv.slice(2)
if (mode && !['--runtime-only', '--docs-only'].includes(mode)) throw new Error('Unknown build mode: ' + mode)

if (mode !== '--docs-only') {
  const stage = realpathSync(mkdtempSync(join(tmpdir(), 'nacre-runtime-')))
  try {
    const app = join(stage, 'example')
    mkdirSync(app)
    const example = join(ui, 'example')
    const manifest = JSON.parse(readFileSync(join(example, 'nsh.json'), 'utf8'))
    manifest.id = 'dev.nacre.playground'
    manifest.web = { host: 'host.js', history: false }
    manifest.capabilities = { application: true, clipboard: true, host: ['nacre.page', 'nacre.ready', 'nacre.palette', 'nacre.doc', 'nacre.size', 'nacre.tiles'] }
    manifest.theme = relative(app, join(ui, 'theme.json'))
    manifest.dependencies['nacre-ui'].path = relative(app, ui)
    const lock = JSON.parse(readFileSync(join(example, 'nsh.lock'), 'utf8'))
    lock.packages.find((item) => item.name === 'nacre-ui').path = relative(app, ui)
    writeFileSync(join(app, 'nsh.json'), JSON.stringify(manifest))
    writeFileSync(join(app, 'nsh.lock'), JSON.stringify(lock))
    // NSH 只打包应用目录内的图片。保留 player、example 和库源码的相对位置，
    // 让手机首页的 Logo、珍珠和缩略图与原生端共用同一组资源。
    for (const name of ['gallery', 'assets', 'Gallery.tsx']) cpSync(join(example, name), join(app, name), { recursive: true })
    // docs 也要复制：示例会引 example/assets 里的视频，经符号链接进来的文件按真实路径找素材，会落到应用目录外面
    cpSync(join(ui, 'docs'), join(stage, 'docs'), { recursive: true })
    for (const name of ['theme', 'src', 'text.ts', 'exports.json']) symlinkSync(join(ui, name), join(stage, name))
    cpSync(join(site, 'player'), join(stage, 'site/player'), { recursive: true })
    writeFileSync(join(app, 'App.tsx'), "import '../site/player/App'\n")
    cpSync(join(site, 'player/host.js'), join(app, 'host.js'))
    writeFileSync(join(app, 'tsconfig.json'), JSON.stringify({ extends: './.nsh/tsconfig.json' }))
    execFileSync('nsh', ['check', app], { stdio: 'inherit' })
    execFileSync('nsh', ['package', app, '--target', 'web', '-o', stage], { stdio: 'inherit' })
    const releases = readdirSync(stage).filter((name) => existsSync(join(stage, name, 'index.html')))
    if (releases.length !== 1) throw new Error('Expected one NSH web package')
    rmSync(runtime, { recursive: true, force: true })
    cpSync(join(stage, releases[0]), runtime, { recursive: true })
  } finally { rmSync(stage, { recursive: true, force: true }) }
}

const attr = (value) => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
/** 带浮层的页（菜单、弹窗、选择框）和通知给示例留出展开的地方；手机示例按一屏高 */
const OVERLAY_GROUPS = new Set(['浮层', '菜单', '输入与选择'])
const OVERLAY_PAGES = new Set(['toast'])
/**
 * 组件页正文：每个示例标题下先放现场渲染（nacre-example，滚到附近才起运行时），源码收进「查看代码」默认折叠。
 * 只改站点页面；docs/md、llms.txt 给 AI 读的仍是完整代码。
 */
function liveExamples(body, page, { lang, en, t }) {
  if (page.kind !== 'component') return body
  const byTitle = new Map(page.examples.map((example) => [en ? example.en : example.title, example]))
  const out = []
  let pending
  let fence = false
  let source
  for (const line of body.split('\n')) {
    if (source && line !== '```') continue
    const heading = /^#{2,3} (.+)$/.exec(line)
    if (heading && !fence) pending = byTitle.get(heading[1].trim())
    if (!fence && pending && line.startsWith('```tsx')) {
      const device = pending.device ?? page.device
      const floor = device === 'touch' ? 640 : OVERLAY_GROUPS.has(page.group) || OVERLAY_PAGES.has(page.key) ? 320 : 0
      out.push('<nacre-example data-component="' + attr(page.key) + '" data-example="' + attr(pending.fn) + '" data-title="' + attr(en ? pending.en : pending.title) + '" data-lang="' + lang + '"' + (device === 'touch' ? ' data-device="touch"' : '') + (floor ? ' data-min-height="' + floor + '"' : '') + '></nacre-example>', '')
      out.push('<details class="code-fold"><summary>' + t('查看代码', 'View code', 'コードを表示', '查看程式碼') + '</summary>', '')
      const id = page.key + '/' + pending.fn
      source = lang === 'zh-HK' || lang === 'ja-JP' ? EXAMPLE_CODE_I18N[lang][id] ?? EXAMPLE_CODE[id] : undefined
      fence = true
      pending = undefined
      out.push(line)
      if (source) out.push(source.trimEnd())
      continue
    }
    out.push(line)
    if (fence && line === '```') {
      out.push('', '</details>')
      fence = false
      source = undefined
    }
  }
  return out.join('\n')
}

// 介绍页的两支视频：30 秒组件导览、宣传片（片中 HUD 由 Nacre UI 组件录制）
const PROMO_VIDEOS = { tour: 'PMmUAB5CSRU', film: 'D2VXMJIqcu4' }
function promoEmbed(id, title, caption) {
  // 用 YouTube 官方嵌入代码的域名和权限：youtube-nocookie 不带登录状态，走代理的访客会被要求登录确认不是机器人。
  return '<figure class="promo-embed"><div class="promo-frame"><iframe src="https://www.youtube.com/embed/' + id + '" title="' + attr(title)
    + '" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>'
    + '<figcaption>' + attr(caption) + '</figcaption></figure>'
}

if (mode !== '--runtime-only') {
  // NSH 要求打包资源位于原生应用内，站点构建从同一份资源复制到原有 URL。
  cpSync(join(ui, 'example/assets/site'), join(site, 'public'), { recursive: true })
  if (!existsSync(join(runtime, 'index.html'))) throw new Error('Build the NSH runtime before the documentation')
  // 目录的小画面从刚打好的运行时录制，运行时没变就沿用上次的
  // 用到这里才载入：只打运行时的机器没有装浏览器依赖
  const { recordTiles } = await import('./tiles.mjs')
  // 多半时间在等画面自己走完，不怎么占处理器，多开几个窗口更快
  await recordTiles({ langs: DOC_LOCALES, jobs: 12 })
  const content = join(site, 'src/content/docs')
  rmSync(content, { recursive: true, force: true })
  function write(route, title, description, body, hub = false) {
    const path = join(content, route)
    mkdirSync(dirname(path), { recursive: true })
    const front = ['---', 'title: ' + JSON.stringify(title), 'description: ' + JSON.stringify(description)]
    if (hub) front.push('template: splash', 'pagefind: false')
    writeFileSync(path, [...front, '---', '', body].join('\n'))
  }
  // Vite 只在站点内编译共享的纯函数和语言数据，避免读取宿主应用的 NSH tsconfig。
  mkdirSync(content, { recursive: true })
  cpSync(join(ui, 'src/style.ts'), join(content, '_style.ts'))
  const locales = DOC_LOCALES.map(lang => ({ lang, label: LOCALE_LABELS[lang], en: proseIsEnglish(lang) }))
  writeFileSync(join(content, '_locales.json'), JSON.stringify({ defaultLocale: DEFAULT_GALLERY_LOCALE, locales, groupLabels }))
  writeFileSync(join(content, '_tokens.json'), JSON.stringify({ desktop: structureTokens(), touch: touchStructureTokens() }))
  const { languages, language } = await import('../src/language.ts')
  // Only the three examples mounted by player/App.tsx belong in the homepage.
  const samples = ['select/InviteCard', 'segmented/TrafficReport', 'button/ReplyEditor'].map((id) => {
    const [key, fn] = id.split('/')
    const zh = EXAMPLE_CODE[id]
    if (!zh) throw new Error('Missing homepage sample ' + id)
    return { key, fn, code: Object.fromEntries(languages.map(({ lang }) => [lang, EXAMPLE_CODE_I18N[lang][id] ?? zh])) }
  })
  writeFileSync(join(content, '_samples.json'), JSON.stringify(samples))
  for (const { lang } of languages) {
    const locale = language(lang)
    const { prefix, en, url, t } = locale
    for (const page of pages) {
      const markdown = readFileSync(join(docs, 'md', en ? 'en' : '', page.key + '.md'), 'utf8')
      const [, title, description, body] = /^# ([^\n]+)\n\n> ([^\n]+)\n\n([\s\S]*)$/.exec(markdown) ?? []
      if (!title || !description || !body) throw new Error('Missing document header: ' + page.key)
      const related = body.replace(/^(?:- )(.+?)[（(]([\w-]+)[）)]$/gm, (line, label, key) => {
        const target = pages.find((item) => item.key === key)
        return target ? '- [' + label.trim() + '](' + url(pagePath(target)) + ')' : line
      })
      const reference = en && /[\u3400-\u9fff]/.test(related.split('## API\n')[1]?.split('\n## ')[0] ?? '')
        ? related.replace('## API\n', '## API\n\nProperty descriptions follow the Chinese source comments.\n')
        : related
      // 介绍页在网页里多两支视频；llms.txt 和应用内文档共用的正文不放 iframe。
      const promo = page.key === 'intro' ? [
        promoEmbed(PROMO_VIDEOS.tour, t('Nacre UI 30 秒介绍视频', 'Nacre UI 30-second tour', 'Nacre UI 30 秒紹介動画', 'Nacre UI 30 秒介紹影片'),
          t('30 秒导览：同一套组件在 macOS 与手机上的样子。', 'The 30-second tour: the same components on macOS and on a phone.', '30 秒ツアー：同じコンポーネントを macOS とスマートフォンで。', '30 秒導覽：同一套元件在 macOS 與手機上的樣子。')),
        promoEmbed(PROMO_VIDEOS.film, t('Nacre UI 宣传片', 'Nacre UI film', 'Nacre UI 紹介映像', 'Nacre UI 宣傳片'),
          t('宣传片：片中的 HUD 界面由 Nacre UI 组件实时录制。', 'The film: its HUD panels were recorded from live Nacre UI components.', '紹介映像：劇中の HUD は Nacre UI コンポーネントをそのまま録画したものです。', '宣傳片：片中的 HUD 介面由 Nacre UI 元件即時錄製。')),
      ].join('\n\n') + '\n\n' : ''
      write(prefix + pagePath(page) + '.md', title, description, description + '\n\n' + promo + liveExamples(reference, page, locale))
    }
    const hubs = [
      ['index', 'Home', t('Nacre UI 组件库', 'Nacre UI components', 'Nacre UI コンポーネント', 'Nacre UI 元件庫'),
        t('Nacre UI 是用 TSX 编写的 NSH 组件库。NSH 的 Rust 引擎为桌面与触控界面提供原生体验。',
          'Nacre UI components are written in TSX. NSH’s Rust engine powers native interfaces for desktop and touch.',
          'Nacre UI は TSX で書かれた NSH コンポーネント集です。Rust 製の NSH がデスクトップとタッチ端末でネイティブな操作感を実現します。',
          'Nacre UI 是以 TSX 編寫的 NSH 元件庫。NSH 的 Rust 引擎為桌面與觸控介面提供原生體驗。')],
      ['components/index', 'Catalog', t('组件目录', 'Components', 'コンポーネント一覧', '元件目錄'),
        t('按用途浏览组件、示例和 API。', 'Browse components, examples and API references by purpose.', '用途別にコンポーネント、使用例、API を探せます。', '按用途瀏覽元件、範例和 API。')],
      ['playground/index', 'Playground', t('交互画廊', 'Playground', 'ギャラリー', '互動畫廊'),
        t('在浏览器中运行 Nacre UI 的桌面与触控画廊。', 'Run the Nacre UI desktop and touch galleries in your browser.', 'ブラウザーで Nacre UI のデスクトップとタッチの操作を試せます。', '在瀏覽器中試用 Nacre UI 的桌面與觸控畫廊。')],
    ]
    for (const [route, component, title, summary] of hubs) {
      write(prefix + route + '.mdx', title, summary,
        'import Hub from "@site/' + component + '.astro"\n\n<Hub />\n', true)
    }
  }
  execFileSync(process.execPath, [join(site, 'node_modules/astro/bin/astro.mjs'), 'build'], { cwd: site, stdio: 'inherit' })
  const dist = join(site, 'dist')
  // 无语言前缀的入口直接提供英文 HTML，保留旧链接里的查询、章节锚点和无 JS 访问。
  // 在 Pagefind 索引之后写入，搜索和站点地图只收录带语言前缀的页面。
  const primary = join(dist, language(DEFAULT_GALLERY_LOCALE).prefix)
  for (const entry of readdirSync(primary)) cpSync(join(primary, entry), join(dist, entry), { recursive: true })
  // 首页的 AI 入口和「复制给 AI」读取同一套生成物，保留 llms.txt 中的相对路径。
  for (const file of ['llms.txt', 'llms.en.txt', 'llms-full.txt', 'llms-full.en.txt', 'md', 'generated/catalog.json', 'tokens.md']) {
    cpSync(join(docs, file), join(dist, file), { recursive: true })
  }
  cpSync(join(ui, 'skills/csp-ui/SKILL.md'), join(dist, 'skills/csp-ui/SKILL.md'))
}
