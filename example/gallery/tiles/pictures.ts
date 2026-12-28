import { tx } from '../../../docs/i18n'

/** 客户发来的几张图：画成 SVG，不往仓库里放照片，也没有真人和真单据 */
const image = (body: string) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320">${body}</svg>`)}`
const bar = (x: number, y: number, width: number, fill: string, height = 12) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${height / 2}" fill="${fill}"/>`

/** 证件：淡蓝底的卡片、头像剪影、几行字 */
const idCard = image(`<rect width="480" height="320" fill="#c9d6e8"/><rect x="50" y="44" width="380" height="232" rx="18" fill="#f7fafd"/><rect x="50" y="44" width="380" height="44" rx="18" fill="#5b86c4"/><rect x="50" y="70" width="380" height="18" fill="#5b86c4"/><rect x="78" y="112" width="104" height="132" rx="10" fill="#d5e0ee"/><circle cx="130" cy="160" r="25" fill="#8aa4c6"/><path d="M88 244c4-38 22-52 42-52s38 14 42 52z" fill="#8aa4c6"/>${bar(208, 122, 150, '#4c5f78')}${bar(208, 152, 186, '#b4c1d2')}${bar(208, 180, 120, '#b4c1d2')}${bar(208, 222, 170, '#4c5f78', 16)}`)
/** 银行回单：木桌面上的一张纸 */
const receipt = image(`<rect width="480" height="320" fill="#a98a6b"/><path d="M0 70h480M0 170h480M0 260h480" stroke="#9a7c5e" stroke-width="3"/><g transform="rotate(-5 240 160)"><path d="M140 18h200v284l-20-12-20 12-20-12-20 12-20-12-20 12-20-12-20 12-20-12-20 12z" fill="#fffdf8"/><circle cx="240" cy="62" r="20" fill="#3f9d77"/><path d="m231 62 7 7 12-14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${bar(176, 104, 128, '#5a554d', 16)}${bar(164, 146, 60, '#cfc8bc')}${bar(262, 146, 54, '#8d877c')}${bar(164, 176, 74, '#cfc8bc')}${bar(272, 176, 44, '#8d877c')}${bar(164, 206, 50, '#cfc8bc')}${bar(250, 206, 66, '#8d877c')}<circle cx="292" cy="246" r="24" fill="none" stroke="#c9564c" stroke-width="4" opacity=".7"/></g>`)
/** 报错截图：深色的交易页，中间一个提示框 */
const screenshot = image(`<rect width="480" height="320" fill="#1d2430"/><rect width="480" height="38" fill="#2a3342"/>${bar(20, 13, 90, '#5d6b80')}<path d="M20 236 70 210l44 14 52-60 48 22 56-74 52 30 50-46 68 26" fill="none" stroke="#3fb68b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity=".55"/>${bar(20, 270, 440, '#2a3342', 26)}<rect x="110" y="92" width="260" height="136" rx="16" fill="#f5f6f8"/><circle cx="240" cy="126" r="15" fill="#d9544d"/><path d="m234 120 12 12m0-12-12 12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>${bar(170, 156, 140, '#4a5160')}${bar(190, 178, 100, '#b9bec8')}${bar(200, 200, 80, '#5b86c4', 16)}`)

export const pictures = () => [
  { key: 'receipt', src: receipt, title: tx('银行回单.jpg', 'Bank receipt.jpg', '銀行の控え.jpg', '銀行回單.jpg') },
  { key: 'id', src: idCard, title: tx('身份证明.jpg', 'ID card.jpg', '本人確認書類.jpg', '身份證明.jpg') },
  { key: 'shot', src: screenshot, title: tx('下单报错.png', 'Order error.png', '注文エラー.png', '下單報錯.png') },
]
