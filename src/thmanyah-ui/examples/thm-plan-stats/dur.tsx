import type { ReactNode } from 'react'

// Watched time is always hours, rounded down, the unit alone beside the
// number. Under an hour the figure is «less than 1», the sign as large as the
// digit. In Arabic the sign leads, so it sits on the right of the number and
// mirrors (Unicode marks < as a mirrored character): read from the right,
// «أقل من 1 ساعة». The digit itself stays an isolated LTR run.
export type Dur = { lt: boolean; n: number; word: string }
const hourWord = (n: number) => (n === 1 ? 'ساعة' : n === 2 ? 'ساعتان' : n <= 10 ? 'ساعات' : 'ساعة')
export function dur(min: number): Dur {
  if (min < 60) return { lt: true, n: 1, word: 'ساعة' }
  const n = Math.floor(min / 60)
  return { lt: false, n, word: hourWord(n) }
}
/** The tile's figure: the number (with «<» under an hour), then the unit */
export const DurNum = ({ min }: { min: number }) => {
  const d = dur(min)
  return (
    <span className="tfg-tile__num">
      <span className="tfg-n" dir="rtl">{d.lt && <span className="tps-lt">&lt;</span>}<bdi dir="ltr">{d.n.toLocaleString('en-US')}</bdi></span>
      <span className="tfg-unit">{d.word}</span>
    </span>
  )
}
export const durText = (min: number): ReactNode => {
  const d = dur(min)
  return <><span dir="rtl">{d.lt ? '<' : ''}<bdi dir="ltr">{d.n.toLocaleString('en-US')}</bdi></span> {d.word}</>
}
