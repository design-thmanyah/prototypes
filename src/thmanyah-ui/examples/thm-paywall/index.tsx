import { Bar, Icon, Phone, Roll, Spinner, Stage, States, type Act } from '../../kit'
import { club } from '../../assets/thmanyah'
import './paywall.css'

// Thmanyah's app on an iPhone, dark and right to left: a live league match
// that the viewer isn't subscribed to. The finger taps the locked player,
// the subscription sheet rises, the yearly plan is picked (the price on the
// green pill rolls to it), the pill is pressed and confirms on itself, then
// the sheet drops away and the match plays. The loop resets with a cause:
// the phone's screen sleeps, and wakes on the opening frame.
//
// Beats: tap "شاهد المباراة" on the locked player; the sheet rises over the
// match card with the monthly plan selected; tap the yearly plan (radio and
// border move, the pill's price rolls 35 to 350); press the pill (spinner,
// then a check and تم الاشتراك on the same pill); the sheet drops, the lock
// lifts off the player and its live bar arrives; hold; the screen sleeps.
//
// What makes it read as Thmanyah (TDS):
// - A pure black page, the only colors the pitch, the real crests, the red LIVE
//   and the one green pill. The sheet is #1a1a1a with a hairline, 24 top.
// - The heading is Thmanyah Serif Display (a subscription heading); every
//   other word is Thmanyah Sans at 500 or 700.
// - Gold marks premium once: the yearly plan's saving.
// - Prices are Western digits in LTR runs beside ر.س, which the font draws as
//   the riyal symbol.
//
// Real strings: مباشر, the two clubs, the score and minute, شاهد المباراة,
// the heading, its line, the two plans and prices, the saving, the pill.
// Everything else is placeholder.

type Plan = 'month' | 'year'
type Phase = 'idle' | 'pending' | 'done'
type S = { sheet: boolean; plan: Plan; phase: Phase; unlocked: boolean; asleep: boolean }

const initial: S = { sheet: false, plan: 'month', phase: 'idle', unlocked: false, asleep: false }

// The basic plan's real prices (app.thmanyah.com/subscribe): 35 a month,
// and yearly saves two months
const PRICE: Record<Plan, string> = { month: '35', year: '350' }

// Where the finger rests between loops: the open foot of the screen
const REST = { wide: { x: 300, y: 600 }, compact: { x: 240, y: 520 } }

async function script(a: Act<S>) {
  await a.wait(1000)
  a.mark('watch')
  await a.click({ at: 'watch', x: 0.2, y: 0.55 })
  await a.set({ sheet: true })
  await a.wait(1500)

  a.mark('plan')
  await a.click({ at: 'plan-year', x: 0.55, y: 0.5 })
  await a.set({ plan: 'year' })
  await a.wait(1300)

  a.mark('subscribe')
  await a.click({ at: 'subscribe', x: 0.82, y: 0.55 })
  await a.set({ phase: 'pending' })
  await a.wait(1000)
  await a.set({ phase: 'done' })
  await a.wait(1000)

  a.mark('unlock')
  await a.set({ sheet: false })
  await a.wait(180)
  await a.set({ unlocked: true })
  a.mark('hold')
  await a.wait(2600)

  // The reset has a cause: the screen sleeps, and wakes on the first frame
  await a.set({ asleep: true })
  await a.wait(500)
  await a.snap({ sheet: false, plan: 'month', phase: 'idle', unlocked: false })
  await a.wait(250)
  // Back where it started, unseen, so the loop has no seam
  await a.move(REST[a.layout])
  await a.set({ asleep: false })
  await a.wait(400)
}

export default function ThmPaywall() {
  return (
    <Stage<S>
      width={440}
      height={660}
      compact={{ below: 440, width: 358, height: 580 }}
      initial={initial}
      poster={{ sheet: true, plan: 'year', phase: 'idle', unlocked: false, asleep: false }}
      script={script}
      cursor={{ at: REST, style: 'touch' }}
      className="pw"
    >
      {(s, _rect, layout) => (
        <Phone width={layout === 'compact' ? 326 : 360} dark className="pw-phone">
          <div className="pw-app">
            <div className="pw-page" data-dim={s.sheet || undefined}>
            <header className="pw-nav">
              <span className="pw-round" aria-hidden>
                <Icon name="chevron-left" size={16} />
              </span>
              <span className="pw-round" aria-hidden>
                <Icon name="share" size={16} />
              </span>
            </header>

            {/* The player: an abstract pitch, locked until the payoff */}
            <div className="pw-player" data-unlocked={s.unlocked || undefined}>
              <div className="pw-pitch" aria-hidden />
              <span className="thm-live pw-live">
                <i className="pw-dot" />
                مباشر
              </span>
              <div className="pw-lock">
                <span className="pw-lock-icon" aria-hidden>
                  <Icon name="lock" filled size={16} />
                </span>
                <span className="thm-btn pw-watch" data-variant="secondary" data-target="watch">
                  <Icon name="play" filled size={14} />
                  شاهد المباراة
                </span>
              </div>
              <div className="pw-bar">
                <Icon name="pause" filled size={16} />
                <span className="pw-rail">
                  <i />
                </span>
                <Icon name="full-screen" size={16} />
              </div>
            </div>

            {/* TDS mobile match card, live: the red wash and a red status pill */}
            <div className="pw-match thm-live-wash">
              <div className="pw-team">
                <img className="pw-crest" src={club('al-hilal').src} alt="" />
                <span className="pw-club">الهلال</span>
              </div>
              <div className="pw-score">
                {/* In reading order: the home side's goals on the right, beside its crest */}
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

            {/* The paywall sheet */}
            <div className="pw-sheet" data-open={s.sheet || undefined}>
              <span className="pw-grabber" aria-hidden />
              <div className="pw-head">
                <div className="thm-display pw-title">لا تفوّت ولا مباراة</div>
                <p className="pw-line">كل مباريات دوري روشن مباشرة، على كل أجهزتك</p>
              </div>

              <div className="pw-plans">
                <PlanCard target="plan-year" on={s.plan === 'year'} name="سنوي" price="350" save="شهرين" />
                <PlanCard target="plan-month" on={s.plan === 'month'} name="شهري" price="35" />
              </div>

              <span className="thm-btn pw-cta" data-variant="subscribe" data-size="lg" data-target="subscribe" data-phase={s.phase}>
                <States
                  value={s.phase}
                  states={{
                    idle: (
                      <span className="pw-cta-face">
                        <span>اشترك بـ</span>
                        <span className="pw-price" dir="ltr">
                          <Roll>{PRICE[s.plan]}</Roll>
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

            <div className="pw-sleep" data-on={s.asleep || undefined} aria-hidden />
          </div>
        </Phone>
      )}
    </Stage>
  )
}

function PlanCard({ target, on, name, price, save }: { target: string; on: boolean; name: string; price: string; save?: string }) {
  return (
    <div className="pw-plan" data-target={target} data-on={on || undefined}>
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
