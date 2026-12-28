import { days as board, boardWords } from '../../../docs/dashboard'
import { tx } from '../../../docs/i18n'

/** 各格共用的几位客户和坐席：同一个人在每一格里都是同一个名字 */
export const customers = {
  grace: () => tx('周子晴', 'Grace Chow', '佐藤 美咲', '周子晴'),
  jason: () => tx('何俊杰', 'Jason Ho', '高橋 健', '何俊傑'),
  suki: () => tx('梁思琪', 'Suki Leung', '鈴木 結衣', '梁思琪'),
  owen: () => tx('马浩然', 'Owen Ma', '田中 蓮', '馬浩然'),
}
export const agent = () => tx('林嘉怡', 'Joyce Lin', '林 咲良', '林嘉怡')

/** 头像取色的种子，和名字一一对应 */
export const seed = { grace: 'c-grace', jason: 'c-jason', suki: 'c-suki', owen: 'c-owen', agent: 'agent:joyce' }

/** 今天和昨天：上午一忙响应就变慢，昨天忙在傍晚。会话量和各渠道取首页看板那一份，两处的数对得上 */
export const hours = Array.from({ length: 12 }, (_, i) => String(8 + i).padStart(2, '0'))
const waits = [[18, 24, 41, 66, 52, 29, 22, 35, 71, 48, 26, 19], [16, 21, 27, 33, 30, 24, 26, 34, 45, 69, 58, 27]]
export const days = board.map((day, i) => ({ chats: day.total, wait: waits[i]!, channels: day.byChannel }))
/** 名字和次序都取看板的，同一个渠道两处叫法一样 */
export const channelNames = () => boardWords(tx).channels
