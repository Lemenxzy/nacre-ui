import { View, signal } from 'nsh'
import { Highlight, SearchField, TEXT_SIZE } from 'nacre-ui'
import { tx } from '../i18n'

export function HighlightUsage() {
  return (
    <View class="w-80 max-w-full">
      <Highlight
        lines={2}
        showFullText
        class={`${TEXT_SIZE.body} text-muted-foreground`}
        text={tx('港股开户需要准备身份证与地址证明', 'Opening an HK stock account requires an ID card and proof of address', '香港株の口座開設には身分証明書と住所証明が必要です', '港股開戶需要準備身份證與地址證明')}
        keyword={tx('开户', 'account', '口座開設', '開戶')}
      />
    </View>
  )
}

const faq = () => [
  tx('港股开户需要准备身份证与地址证明', 'Opening an HK stock account requires an ID card and proof of address', '香港株の口座開設には身分証明書と住所証明が必要です', '港股開戶需要準備身份證與地址證明'),
  tx('美股账户的资金何时到账', 'When do funds arrive in a US stock account', '米国株口座の資金はいつ着金しますか', '美股賬戶的資金何時到賬'),
  tx('资金转出后多久可以到银行卡', 'How long until withdrawn funds reach my bank card', '資金を出金してから銀行カードに届くまでの時間', '資金轉出後多久可以到銀行卡'),
  tx('如何修改绑定的手机号', 'How to change the linked phone number', '登録した電話番号を変更する方法', '如何修改綁定的手機號'),
]

export function HighlightSearch() {
  const keyword = signal(tx('资金', 'funds', '資金', '資金'))
  return (
    <View class="w-90 max-w-full gap-2">
      <SearchField value={keyword()} onChange={(v) => keyword.set(v)} placeholder={tx('搜索常见问题', 'Search FAQs', 'よくある質問を検索', '搜尋常見問題')} />
      <View class="gap-1.5">
        {faq().map((text) => (
          <Highlight class={`${TEXT_SIZE.small} text-muted-foreground`} text={text} keyword={keyword()} />
        ))}
      </View>
    </View>
  )
}

export function HighlightMatches() {
  return (
    <View class="w-80 max-w-full gap-2">
      <Highlight
        class={`${TEXT_SIZE.body} text-muted-foreground`}
        text={tx('VIP 客户升级为 vip 专线后由专人跟进', 'VIP customers moved to the vip line get a dedicated agent', 'VIP 顧客は vip 専用回線に切り替えた後、担当者がフォローします', 'VIP 客戶升級為 vip 專線後由專人跟進')}
        keyword="vip"
      />
      <Highlight
        class={`${TEXT_SIZE.body} text-muted-foreground`}
        text={tx('转入资金、转出资金都需要先完成认证', 'Transferring funds in or funds out requires verification first', '資金の入金も資金の出金も、先に認証が必要です', '轉入資金、轉出資金都需要先完成認證')}
        keyword={tx('资金', 'funds', '資金', '資金')}
      />
    </View>
  )
}
