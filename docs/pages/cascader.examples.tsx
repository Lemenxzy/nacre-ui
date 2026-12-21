import { View, signal } from 'nsh'
import { Cascader, TouchCascader } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'
import { tx } from '../i18n'

const categories = (): CascaderNode[] => [
  { value: 'acct', label: tx('账户', 'Account', '口座', '帳戶'), children: [{ value: 'open', label: tx('开户', 'Account opening', '口座開設', '開戶'), children: [] }, { value: 'close', label: tx('销户', 'Account closure', '口座解約', '銷戶'), children: [] }] },
  { value: 'fund', label: tx('资金', 'Funds', '資金', '資金'), children: [{ value: 'in', label: tx('入金', 'Deposit', '入金', '入金'), children: [] }, { value: 'out', label: tx('出金', 'Withdrawal', '出金', '出金'), children: [] }] },
]

export function CascaderUsage() {
  const path = signal<string[]>([])
  return (
    <View class="w-60 max-w-full">
      <Cascader testID="demo-cascader" label={tx('分类', 'Category', 'カテゴリ', '分類')} tree={categories()} value={path()} onChange={(next) => path.set(next)} placeholder={tx('请选择分类', 'Choose a category', 'カテゴリを選択', '請選擇分類')} clearable />
    </View>
  )
}

export function CascaderStates() {
  return (
    <View class="w-60 max-w-full gap-2">
      <Cascader testID="demo-cascader-invalid" label={tx('分类', 'Category', 'カテゴリ', '分類')} tree={categories()} value={[]} onChange={() => {}} placeholder={tx('必填未选', 'Required', '必須・未選択', '必填未選')} invalid />
      <Cascader testID="demo-cascader-disabled" label={tx('分类', 'Category', 'カテゴリ', '分類')} tree={categories()} value={['fund', 'in']} onChange={() => {}} disabled />
    </View>
  )
}

const trade = (): CascaderNode[] => [
  {
    value: 'trade',
    label: tx('交易', 'Trading', '取引', '交易'),
    children: [
      { value: 'hk', label: tx('港股', 'HK stocks', '香港株', '港股'), children: [{ value: 'order-failed', label: tx('下单失败', 'Order failed', '注文失敗', '下單失敗'), children: [] }, { value: 'cancel', label: tx('撤单未成功', 'Cancellation failed', '取消失敗', '撤單未成功'), children: [] }] },
      { value: 'us', label: tx('美股', 'US stocks', '米国株', '美股'), children: [{ value: 'premarket', label: tx('盘前交易', 'Pre-market trading', 'プレマーケット取引', '盤前交易'), children: [] }, { value: 'fractional', label: tx('碎股', 'Fractional shares', '端株', '碎股'), children: [] }] },
    ],
  },
  { value: 'quote', label: tx('行情', 'Quotes', '相場', '行情'), children: [{ value: 'delay', label: tx('行情延迟', 'Delayed quotes', '相場の遅延', '行情延遲'), children: [] }, { value: 'level2', label: tx('Level 2 权限', 'Level 2 access', 'Level 2 権限', 'Level 2 權限'), children: [] }] },
]

export function CascaderDeep() {
  const path = signal<string[]>(['trade', 'hk', 'order-failed'])
  return (
    <View class="w-70 max-w-full">
      <Cascader testID="example-cascader-trade" label={tx('问题类型', 'Issue type', '問題の種類', '問題類型')} tree={trade()} value={path()} onChange={(next) => path.set(next)} clearable />
    </View>
  )
}

const trilingual = (): CascaderNode[] => [
  {
    value: 'security',
    label: tx('账户安全', 'Account security', 'アカウントのセキュリティ', '帳戶安全'),
    searchText: '账户安全\n帳戶安全\nAccount security',
    children: [
      { value: 'password', label: tx('重置密码', 'Reset password', 'パスワードの再設定', '重設密碼'), searchText: '重置密码\n重設密碼\nReset password', children: [] },
      { value: '2fa', label: tx('两步验证', 'Two-factor authentication', '2 段階認証', '兩步驗證'), searchText: '两步验证\n兩步驗證\nTwo-factor authentication', children: [] },
    ],
  },
]

export function CascaderSearchText() {
  const path = signal<string[]>([])
  return (
    <View class="w-70 max-w-full">
      <Cascader
        testID="example-cascader-trilingual"
        label={tx('咨询分类', 'Inquiry category', '問い合わせカテゴリ', '諮詢分類')}
        tree={trilingual()}
        value={path()}
        onChange={(next) => path.set(next)}
        placeholder={tx('试试搜 password', 'Try searching 密码', 'password で検索してみてください', '試試搜 password')}
        searchPlaceholder={tx('搜索中文、繁体或英文', 'Search in Simplified Chinese, Traditional Chinese or English', '簡体字・繁体字・英語で検索', '搜尋簡體、繁體或英文')}
      />
    </View>
  )
}

export function CascaderTouchPicker() {
  const value = signal<string[]>([])
  return <View><TouchCascader testID="demo-touch-tree" label={tx('问题分类', 'Issue category', '問い合わせ分類', '問題分類')}
    tree={[
      { value: 'fund', label: tx('资金', 'Funds', '資金', '資金'), children: [
        { value: 'in', label: tx('入金', 'Deposit', '入金', '入金'), children: [] },
        { value: 'out', label: tx('出金', 'Withdrawal', '出金', '出金'), children: [] },
      ] },
      { value: 'account', label: tx('账户', 'Account', '口座', '帳戶'), children: [] },
    ]} value={value()} onChange={(path) => value.set(path)} clearable /></View>
}
