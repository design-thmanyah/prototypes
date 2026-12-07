import type { ReactNode } from 'react'
import { Icon, LeadingVisual, ListItem, Phone, SectionTitle, Stage, StatusBadge } from '../../kit'
import { NavBar } from '../../kit/tds/mobile'
import { club } from '../../assets/thmanyah'
import './trial.css'

// «إدارة الاشتراك» during the free trial, as a still of two states side by
// side (the way the Figma section lays its states out). Both keep the page
// as it is today (plan card, status rows, cancel) and add one block under
// the plan card:
//   active: what the subscriber watched in the trial, each line tied to
//           something the plan pays for
//   low:    no numbers (a zero argues for cancelling); this week's matches
//           before the trial ends, each with a reminder
// The trial panel inside the plan card gains the days left and a rail.

const TRIAL = { days: 14, left: 9 }

const WATCHED = ['al-hilal', 'al-ittihad', 'al-ahli'] as const

const WEEK = [
  { home: 'al-hilal', away: 'al-nassr', title: 'الهلال ضد النصر', day: 'الخميس', date: 28, time: '9:00' },
  { home: 'al-ittihad', away: 'al-ahli', title: 'الاتحاد ضد الأهلي', day: 'الجمعة', date: 29, time: '9:00' },
  { home: 'al-shabab', away: 'al-ettifaq', title: 'الشباب ضد الاتفاق', day: 'السبت', date: 30, time: '6:30' },
] as const

// The first fixture the trial no longer covers (it ends 31 May)
const NEXT = { home: 'al-hilal', away: 'al-ittihad', title: 'الهلال ضد الاتحاد', day: 'الخميس', time: '9:00' } as const

export default function ThmTrialUsage() {
  return (
    <Stage width={940} height={1000} compact={{ below: 940, width: 420, height: 1000 }} specimen className="ttu">
      {(_s, _rect, layout) => (
        <div className="ttu-stage">
          <State label="تجربة مجانية · استخدام نشط">
            <Screen />
          </State>
          {layout !== 'compact' && (
            <State label="تجربة مجانية · استخدام قليل">
              <Screen low />
            </State>
          )}
        </div>
      )}
    </Stage>
  )
}

function State({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="ttu-state">
      <span className="ttu-state__label">{label}</span>
      <Phone width={400} dark>{children}</Phone>
    </div>
  )
}

function Screen({ low }: { low?: boolean }) {
  return (
    <div className="ttu-app">
      <NavBar safe={62} title="إدارة الاشتراك" onBack={() => {}} />
      <div className="ttu-body">
        <div className="ttu-plan">
          <div className="ttu-plan__head">
            <span className="ttu-plan__name">
              الباقة المميزة
              <Icon name="subscription-premium" size={20} className="ttu-plan__seal" />
            </span>
            <span className="ttu-plan__desc">مشاهدة بدقة <bdi>4K</bdi> وتقنية <bdi>HDR</bdi> ومزايا إضافية.</span>
          </div>
          <div className="ttu-trial">
            <span className="ttu-trial__left">باقي <bdi>{TRIAL.left}</bdi> أيام من تجربتك المجانية</span>
            <span className="ttu-rail"><span style={{ width: `${(TRIAL.left / TRIAL.days) * 100}%` }} /></span>
            <span className="ttu-trial__note">بعدها سيُخصم منك <bdi>70</bdi> ر.س شهريًّا.</span>
          </div>
        </div>

        {low ? (
          <section className="ttu-block">
            <SectionTitle size="sm" title="مباريات هذا الأسبوع" />
            <div className="ttu-week">
              {WEEK.map((m) => (
                <ListItem
                  key={m.title}
                  lead={
                    <span className="ttu-pair">
                      <LeadingVisual type="club" bare size="md" src={club(m.home).src} />
                      <LeadingVisual type="club" bare size="md" src={club(m.away).src} />
                    </span>
                  }
                  title={m.title}
                  subtitle={<>{m.day} <bdi>{m.date}</bdi> مايو | <bdi>{m.time}</bdi> م</>}
                  trailing={<span className="thm-btn" data-variant="tertiary" data-size="sm">ذكّرني</span>}
                />
              ))}
            </div>
          </section>
        ) : (
          <section className="ttu-block">
            <SectionTitle size="sm" title="مشاهداتك حتى الآن" />
            <div className="ttu-usage">
              <div className="ttu-hero">
                <span className="ttu-hero__text">
                  <bdi className="ttu-hero__num">8</bdi>
                  <span className="ttu-hero__label">مباريات شاهدتها</span>
                </span>
                <span className="ttu-crests">
                  {WATCHED.map((id) => <LeadingVisual key={id} type="club" bare src={club(id).src} />)}
                </span>
              </div>
              <div className="ttu-lines">
                <Line label={<>بدقة <bdi>4K</bdi></>}><bdi>6</bdi> مباريات</Line>
                <Line label="بمعلّقك المفضّل"><bdi>5</bdi> مباريات</Line>
                <Line label="مدة المشاهدة"><bdi>12</bdi> ساعة</Line>
              </div>
            </div>
            <div className="ttu-next">
              <SectionTitle size="xs" low title="أول مباراة في اشتراكك" />
              <ListItem
                size="md"
                lead={
                  <span className="ttu-pair">
                    <LeadingVisual type="club" bare size="md" src={club(NEXT.home).src} />
                    <LeadingVisual type="club" bare size="md" src={club(NEXT.away).src} />
                  </span>
                }
                title={NEXT.title}
                subtitle={<>{NEXT.day} <bdi>4</bdi> يونيو | <bdi>{NEXT.time}</bdi> م</>}
                trailing={<span className="thm-btn" data-variant="tertiary" data-size="sm">ذكّرني</span>}
              />
            </div>
          </section>
        )}

        <div className="ttu-details">
          <Line label="حالة الاشتراك"><StatusBadge status="success" size="sm">تجربة مجانية</StatusBadge></Line>
          <Line label="تنتهي التجربة في"><bdi>31</bdi> مايو <bdi>2026</bdi></Line>
          <Line label="طريقة الدفع">
            <span className="ttu-pay"><span className="ttu-store"><Icon name="apple" size={14} /></span><bdi>App Store</bdi></span>
          </Line>
        </div>
      </div>

      <div className="ttu-foot">
        <span className="thm-btn" data-variant="tertiary" data-size="lg">إلغاء الاشتراك</span>
      </div>
    </div>
  )
}

function Line({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="ttu-line">
      <span className="ttu-line__label">{label}</span>
      <span className="ttu-line__value">{children}</span>
    </div>
  )
}
