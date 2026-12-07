import { useEffect, useState } from 'react'
import NumberFlow from '@number-flow/react'
import { useReducedMotion } from '../../kit/reduced-motion'
import { dur } from './dur'

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'
// The free plan breaks for ads about every 15 minutes of watching (an assumed
// cadence until we have the real one)
const EVERY = 15
const MAX = 60 // squares in the grid; past it each square stands for several breaks

// «فاصل»: one, two, three to ten, eleven up (accusative after a number)
const breaks = (n: number) => (n === 1 ? 'فاصل إعلاني واحد' : n === 2 ? 'فاصلان إعلانيان' : n <= 10 ? 'فواصل إعلانية' : 'فاصلًا إعلانيًا')

/**
 * The no-ads detail, its own picture: the ad breaks his watching would have
 * had on the free plan, as a grid of empty slots, each one a break that never
 * came. They land one by one after the number rolls, then sit still.
 */
export function NoAds({ minutes, when }: { minutes: number; when: string }) {
  const reduced = useReducedMotion()
  // Before he has watched: what one full match would have had (90 minutes)
  const ahead = minutes === 0
  const d = ahead ? { lt: false, n: 90 / EVERY, word: '' } : dur(minutes)
  const total = ahead ? 90 / EVERY : Math.max(1, Math.round(minutes / EVERY))
  const per = Math.ceil(total / MAX)            // breaks per square
  const squares = Math.ceil(total / per)
  const [n, setN] = useState(0)
  useEffect(() => { const id = setTimeout(() => setN(d.n), 320); return () => clearTimeout(id) }, [d.n])

  return (
    <>
      <span className="tfg-big">
        <span className="tfg-n tfg-n--lead tfg-flow" dir="rtl">{d.lt && <span className="tps-lt">&lt;</span>}<bdi dir="ltr">
          <NumberFlow value={n} locales="en-US" willChange spinTiming={{ duration: 900, easing: EASE_OUT }} transformTiming={{ duration: 600, easing: EASE_OUT }} />
        </bdi></span>
        <span>{ahead ? 'فواصل إعلانية لن تراها في المباراة الواحدة.' : <>{d.word} شاهدتها {when}, دون أن يقطعها إعلان.</>}</span>
      </span>

      <div className="tnb">
        <span className="tnb__head">
          {ahead
            ? <><b>مباراة كاملة, <bdi>90</bdi> دقيقة</b><span>لا يتوقف فيها البث مرة واحدة</span></>
            : <><b>{total > 2 && <><bdi>{total.toLocaleString('en-US')}</bdi>{' '}</>}{breaks(total)}</b><span>لم يقطع مشاهدتك</span></>}
        </span>
        <div className="tnb__grid" data-still={reduced || undefined}>
          {Array.from({ length: squares }, (_, i) => (
            <span key={i} className="tnb__slot" style={{ animationDelay: `${700 + i * Math.min(28, 900 / squares)}ms` }}>
              <i />
            </span>
          ))}
        </div>
        <span className="tnb__key"><span className="tnb__slot tnb__slot--key"><i /></span>{per === 1 ? 'فاصل كان سيأتي في الباقة المجانية' : <>كل مربع <bdi>{per}</bdi> فواصل كانت ستأتي في الباقة المجانية</>}</span>
      </div>

      <span className="tfg-note">في الباقة المجانية يتوقف البث لفاصل إعلاني كل ربع ساعة تقريبًا. في باقتك لا يتوقف, في المباريات والبرامج.</span>
    </>
  )
}
