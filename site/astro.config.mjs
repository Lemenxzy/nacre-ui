import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'
import { unified } from '@astrojs/markdown-remark'
import { apiTables } from './scripts/api-tables.mjs'
import { groups, pages, pageAliases, pagePath } from './src/catalog.mjs'
import { defaultLocale, languages, language } from './src/language.ts'
import { paletteScript } from './scripts/site-tokens.mjs'

// Starlight 以 BCP 47 语言标签查找导航译文，路径前缀只用于路由。
const translated = (zh, ja, hk) => ({ 'zh-CN': zh, 'ja-JP': ja, 'zh-HK': hk })
const links = (entries) => entries.map((page) => ({ slug: pagePath(page) }))
const componentGroups = Object.entries(groups).map(([label, en]) => ({
  label: en,
  translations: Object.fromEntries(languages.map(({ lang }) => [lang, language(lang).groupName(label, en)])),
  collapsed: true,
  items: links(pages.filter((page) => page.kind === 'component' && page.group === label)),
})).filter((group) => group.items.length)

const sidebar = [
  {
    label: 'Guides', translations: translated('指南', 'ガイド', '指南'),
    items: links(pages.filter((page) => page.kind === 'guide' && page.key !== 'ai')),
  },
  { slug: 'guides/ai', label: 'AI & MCP', translations: translated('AI 与 MCP', 'AI と MCP', 'AI 與 MCP') },
  { slug: 'components', label: 'Component index', translations: translated('组件目录', 'コンポーネント一覧', '元件目錄') },
  ...componentGroups,
]

export default defineConfig({
  site: process.env.NACRE_SITE_ORIGIN,
  trailingSlash: 'always',
  redirects: Object.fromEntries([...pageAliases].flatMap(([oldKey, key]) =>
    languages.map(({ lang }) => [language(lang).url('components/' + oldKey).slice(0, -1), language(lang).url('components/' + key)]))),
  markdown: { processor: unified({ rehypePlugins: [apiTables] }) },
  vite: {
    resolve: { alias: { '@site': fileURLToPath(new URL('./src/components', import.meta.url)) } },
    // docs/ 里的 TS 不归本目录的 tsconfig 管，外层那份继承的文件要装了 NSH 才有；这里只去掉类型，不读 tsconfig
    esbuild: { tsconfigRaw: '{}' },
  },
  integrations: [starlight({
    title: 'Nacre UI', defaultLocale,
    locales: Object.fromEntries(languages.map(({ path, label, lang }) => [path, { label, lang }])),
    routeMiddleware: './src/route-data.ts',
    favicon: '/nacre.svg', credits: false, sidebar,
    // 顶栏的 GitHub 钮写在 Header 里；这里登记给手机侧栏菜单底部（窄屏有侧栏时顶栏放不下这颗）
    social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/Lemenxzy/nacre-ui' }],
    head: [{ tag: 'script', content: paletteScript }],
    components: { Header: './src/components/Header.astro', PageTitle: './src/components/PageTitle.astro' },
    expressiveCode: {
      getBlockLocale: ({ file }) => [file.url?.pathname, file.path].some((path) => path?.split('/').some(part => part === 'en' || part === 'ja')) ? 'en' : 'zh-CN',
    },
    customCss: ['./src/styles/site.css', './src/styles/iphone.css'],
  })],
})
