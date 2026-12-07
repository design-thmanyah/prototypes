import { useRef, useState } from 'react'
import { Bar, Icon, Phone, Roll, Spinner, Stage, States, tap, useSteps } from '../../kit'
import { club } from '../../assets/thmanyah'
import '../thm-paywall/paywall.css'
import './proto.css'

// The paywall as a prototype: the same screen as thm-paywall, but nothing
// is scripted. Tap شاهد المباراة and the sheet rises; tap a plan and the
// pill's price rolls to it; tap the green pill and it shows a spinner, then
// تم الاشتراك, then the sheet drops and the match plays. The player's
// pause button really pauses. Tap the dimmed page or the grabber to close
// the sheet; tap back (the chevron) to start over, locked.
//
// What makes it a prototype, not a film (references/prototype.md):
// - <Stage interactive>: no script, no cursor, motion on.
// - The state is this component's own useState; the render reads it.
// - Every control is real: tap() makes it clickable, focusable and
//   keyboard-operable; useSteps() runs the pill's timed steps and cancels
//   them if the viewer backs out mid-way.
//
// The look is thm-paywall's (its stylesheet is imported as is), so a change
// to the film's screen reaches the prototype too.

type Plan = 'month' | 'year'
type Phase = 'idle' | 'pending' | 'done'

// The basic plan's real prices (app.thmanyah.com/subscribe)
const PRICE: Record<Plan, string> = { month: '35', year: '350' }

export default function ThmPaywallProto() {
  const [sheet, setSheet] = useState(false)
  const [plan, setPlan] = useState<Plan>('month')
  const [phase, setPhase] = useState<Phase>('idle')
  const [unlocked, setUnlocked] = useState(false)
  const [playing, setPlaying] = useState(true)
  const steps = useSteps()
  // A ref, not the phase: two taps in one frame both see phase as idle
  const busy = useRef(false)

  const subscribe = () => {
    if (busy.current) return
    busy.current = true
    steps([
      [0, () => setPhase('pending')],
      [1000, () => setPhase('done')],
      [1900, () => setSheet(false)],
      [2080, () => {
        setUnlocked(true)
        busy.current = false
      }],
    ])
  }

  const close = () => {
    if (phase === 'idle') setSheet(false)
  }

  const startOver = () => {
    steps([])
    busy.current = false
    setSheet(false)
    setPlan('month')
    setPhase('idle')
    setUnlocked(false)
    setPlaying(true)
  }

  return (
    <Stage width={440} height={660} compact={{ below: 440, width: 358, height: 580 }} interactive className="pw pwp">
      {(_s, _rect, layout) => (
        <Phone width={layout === 'compact' ? 326 : 360} dark className="pw-phone">
          <div className="pw-app">
            <div className="pw-page" data-dim={sheet || undefined} {...(sheet ? tap(close, 'إغلاق') : {})}>
              <header className="pw-nav">
                <span className="pw-round" {...tap(startOver, 'رجوع')}>
                  <Icon name="chevron-left" size={16} />
                </span>
                <span className="pw-round" aria-hidden>
                  <Icon name="share" size={16} />
                </span>
              </header>

              <div className="pw-player pwp-player" data-unlocked={unlocked || undefined} data-paused={(unlocked && !playing) || undefined}>
                <div className="pw-pitch pwp-pitch" aria-hidden />
                <span className="thm-live pw-live">
                  <i className="pw-dot" />
                  مباشر
                </span>
                <div className="pw-lock">
                  <span className="pw-lock-icon" aria-hidden>
                    <Icon name="lock" filled size={16} />
                  </span>
                  <span className="thm-btn pw-watch" {...tap(() => setSheet(true))}>
                    <Icon name="play" filled size={14} />
                    شاهد المباراة
                  </span>
                </div>
                <div className="pw-bar">
                  <span className="pwp-toggle" {...tap(() => setPlaying((p) => !p), playing ? 'إيقاف مؤقت' : 'تشغيل')}>
                    <Icon name={playing ? 'pause' : 'play'} filled size={16} />
                  </span>
                  <span className="pw-rail">
                    <i />
                  </span>
                  <Icon name="full-screen" size={16} />
                </div>
              </div>

              <div className="pw-match thm-live-wash">
                <div className="pw-team">
                  <img className="pw-crest" src={club('al-hilal').src} alt="" />
                  <span className="pw-club">الهلال</span>
                </div>
                <div className="pw-score">
                  <span className="pw-goals">
                    <bdi>2</bdi>
                    <span>-</span>
                    <bdi>1</bdi>
                  </span>
                  <span className="pw-minute" dir="ltr">67'</span>
                </div>
                <div className="pw-team">
                  <img className="pw-crest" src={club('al-nassr').src} alt="" />
                  <span className="pw-club">النصر</span>
                </div>
              </div>

              <div className="pw-feed" aria-hidden>
                {[148, 112, 168].map((w, i) => (
                  <div key={i} className="pw-event">
                    <Bar w={28} h={28} r={14} tone={2} />
                    <span className="pw-event-text">
                      <Bar w={w} h={8} r={4} tone={2} />
                      <Bar w={52} h={7} r={3.5} tone={1} />
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pw-sheet" data-open={sheet || undefined} aria-hidden={!sheet}>
              <span className="pw-grabber pwp-grabber" {...tap(close, 'إغلاق')} />
              <div className="pw-head">
                <div className="thm-display pw-title">لا تفوّت ولا مباراة</div>
                <p className="pw-line">كل مباريات دوري روشن مباشرة، على كل أجهزتك</p>
              </div>

              <div className="pw-plans" role="radiogroup">
                <PlanCard on={plan === 'year'} name="سنوي" price="350" save="شهرين" onPick={() => phase === 'idle' && setPlan('year')} />
                <PlanCard on={plan === 'month'} name="شهري" price="35" onPick={() => phase === 'idle' && setPlan('month')} />
              </div>

              <span className="thm-btn pw-cta" data-variant="subscribe" data-size="lg" data-phase={phase} {...tap(subscribe)}>
                <States
                  value={phase}
                  states={{
                    idle: (
                      <span className="pw-cta-face">
                        <span>اشترك بـ</span>
                        <span className="pw-price" dir="ltr">
                          <Roll>{PRICE[plan]}</Roll>
                        </span>
                        <span>ر.س</span>
                      </span>
                    ),
                    pending: (
                      <span className="pw-cta-face">
                        <Spinner size={18} />
                      </span>
                    ),
                    done: (
                      <span className="pw-cta-face">
                        <Icon name="check" size={16} />
                        تم الاشتراك
                      </span>
                    ),
                  }}
                />
              </span>

              <div className="pw-fine" aria-hidden>
                <Bar w={176} h={7} r={3.5} tone={1} />
                <Bar w={120} h={7} r={3.5} tone={1} />
              </div>
            </div>
          </div>
        </Phone>
      )}
    </Stage>
  )
}

function PlanCard({ on, name, price, save, onPick }: { on: boolean; name: string; price: string; save?: string; onPick: () => void }) {
  return (
    <div className="pw-plan pwp-plan" data-on={on || undefined} aria-checked={on} {...tap(onPick)} role="radio">
      <span className="pw-radio" aria-hidden />
      <span className="pw-plan-name">{name}</span>
      {save && (
        <span className="pw-save">
          <span>وفّر</span>
          <bdi>{save}</bdi>
        </span>
      )}
      <span className="pw-plan-price">
        <bdi>{price}</bdi>
        <span>ر.س</span>
      </span>
    </div>
  )
}
