import { defineConfig } from '@playwright/test'

const external = process.env.NACRE_TEST_URL
// GitLab 上按任务号取端口：跑机一直开着，被取消的任务会留下没关的预览服务，占住固定端口，后面的任务一条都跑不了
const job = Number(process.env.CI_JOB_ID)
const port = job ? 20000 + job % 10000 : 4386
const baseURL = external || `http://127.0.0.1:${port}`
// CI（GitLab 与 GitHub 都设 CI=true）跑在没接显示器的 macOS 机器上：Chromium 拿不到屏幕刷新信号（CVDisplayLink 失败），
// 画廊 iframe 里的点击要等「两帧不动」才发，时快时慢。CI 上单路跑、放宽超时、失败重试一次（报告里记成 flaky，不吞掉）
const ci = !!process.env.CI
export default defineConfig({
  testDir: './tests',
  workers: ci ? 1 : 2,
  retries: ci ? 1 : 0,
  timeout: ci ? 120_000 : 45_000,
  expect: { timeout: ci ? 30_000 : 12_000 },
  reporter: [['list'], ['junit', { outputFile: 'test-results/results.xml' }]],
  use: { baseURL, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  webServer: external ? undefined : {
    command: `npm run preview -- --host 127.0.0.1 --port ${port}`,
    url: baseURL, reuseExistingServer: false,
  },
})
