import type { ReactNode } from 'react'
import { Phone, Stage } from '../../kit'
import { App, STATES } from '../thm-trial-tiles'
import { CASES, MetricsPhone } from '../thm-trial-metrics'
import './board.css'

// Every frame of the «اشتراك ثمانية» work on one board, for Figma: the page
// in its six states, the eight benefit sheets, the eight metering cases, and
// the manage page with its cancel sheet. Each phone is a live instance of
// the prototype held in one state; nothing here is drawn twice.

const SHEETS: { id: string; name: string }[] = [
  { id: 'k4', name: 'دقة 4K' }, { id: 'hdr', name: 'ألوان HDR' }, { id: 'voice', name: 'اختيار التعليق' }, { id: 'events', name: 'أحداث المباراة' },
  { id: 'rewind', name: 'الرجوع في البث' }, { id: 'devices', name: 'جهازان معًا' }, { id: 'multi', name: 'مباراتان في شاشة' }, { id: 'radio', name: 'راديو ثمانية' },
]
const ACTIVE = STATES.find((s) => s.id === 'active')!

function Frame({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
  return (
    <figure className="tbd-frame">
      <figcaption className="tbd-label">{label}</figcaption>
      <Phone width={400} dark className="ttb-phone">{children}</Phone>
      {note && <p className="tbd-note">{note}</p>}
    </figure>
  )
}

function Row({ title, line, children }: { title: string; line: string; children: ReactNode }) {
  return (
    <section className="tbd-row">
      <header className="tbd-head">
        <span className="tbd-title">{title}</span>
        <span className="tbd-line">{line}</span>
      </header>
      <div className="tbd-frames">{children}</div>
    </section>
  )
}

export default function ThmTrialBoard() {
  return (
    <Stage width={3720} height={4560} interactive specimen className="ttb ttf ttl ttm tbd">
      {() => (
        <div className="tbd-board">
          <Row title="حالات الصفحة" line="الصفحة نفسها في ست حالات: من لم يشاهد شيئًا إلى من انتهى اشتراكه.">
            {STATES.map((s) => <Frame key={s.id} label={s.name} note={s.line}><App s={s} initialPage="hub" /></Frame>)}
          </Row>
          <Row title="أوراق المزايا" line="كل بلاطة تفتح ورقتها: عرض الميزة كما في صفحة الاشتراك, ثم ما يخصّه منها.">
            {SHEETS.map((x) => <Frame key={x.id} label={x.name}><App s={ACTIVE} initialPage="hub" initialSheet={x.id === 'k4' ? '4k' : x.id} /></Frame>)}
          </Row>
          <Row title="حالات القياس" line="كيف يتغيّر ما يراه المشترك حين يختلف ما يمكن قياسه.">
            {CASES.map((c) => <Frame key={c.id} label={c.name} note={c.line}><MetricsPhone c={c} /></Frame>)}
          </Row>
          <Row title="إدارة الاشتراك" line="خلف زر «إدارة الاشتراك»: تفاصيل الباقة, ثم تأكيد الإلغاء.">
            <Frame label="إدارة الاشتراك"><App s={ACTIVE} initialPage="manage" /></Frame>
            <Frame label="تأكيد الإلغاء"><App s={ACTIVE} initialPage="manage" initialCancel /></Frame>
          </Row>
        </div>
      )}
    </Stage>
  )
}
