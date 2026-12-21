import { cleanup, effect, reduceMotion, signal, token } from 'nsh'
import { withAlpha } from 'nacre-ui'
import gallery from '../../docs/gallery.json'

export const { rates, series } = gallery
export const hours = series.map((_, index) => String(index).padStart(2, '0') + ':00')

export function pearlLight() {
  const tint = (name: 'chart-1' | 'chart-3' | 'brand', opacity: number) => withAlpha(String(token(name)), opacity)
  return `linear-gradient(120deg, ${tint('chart-1', 0.07)} 0%, ${tint('chart-3', 0.05)} 37%, ${tint('brand', 0.12)} 65%, ${tint('chart-1', 0.04)} 97%)`
}

export function createDashboard(active: () => boolean) {
  const moving = signal(!reduceMotion())
  const hour = signal(15)
  const hover = signal<number | null>(null)
  const index = () => hover() ?? hour()
  const total = () => series[index()]!
  const rate = () => rates[index()]!
  const solved = () => Math.round(total() * rate() / 100)
  effect(() => {
    if (!active() || !moving() || hover() !== null) return
    const timer = setInterval(() => hour.update(n => (n + 1) % hours.length), 1400)
    cleanup(() => clearInterval(timer))
  })
  return { moving, toggle: () => moving.set(!moving()), hover, index, total, rate, solved }
}
