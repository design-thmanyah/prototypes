import { Bar, Icon, Notification, Phone, Roll, Stage, States, type Act } from '../../kit'
import { club } from '../../assets/thmanyah'
import './reminder.css'

// Thmanyah's app on an iPhone, dark and right to left: today's matches. The
// finger taps ذكّرني on the next match and the pill turns to سنذكّرك; the
// card's countdown rolls down to kickoff; at zero the card goes live (score,
// red minute pill, red wash) and Thmanyah's banner drops in: بدأت المباراة.
// The finger taps the banner and the app opens the match, playing. The loop
// resets with a cause: the screen sleeps and wakes on the opening frame.
//
// It follows the paywall demo (thm-paywall): the same phone, page and reset,
// so the two read as one journey, subscribe, then never miss kickoff.
//
// What makes it read as Thmanyah (TDS):
// - A pure black page; the colors are the real crests, the pitch and red for
//   LIVE only. No green pill here: the reminder is a frosted tertiary pill.
// - TDS mobile match cards: 12px, white-6% and a hairline, the red wash once
//   the match is live.
// - The banner's icon is the mark from the font (ش.ث), never drawn.
// - Times and scores are Western digits in LTR runs.
//
// Real strings: المباريات, اليوم, the two clubs, تبدأ بعد and the countdown,
// ذكّرني / سنذكّرك, the banner's title and line, مباشر. The rest is filler.

type S = { reminded: boolean; left: number; banner: boolean; page: 'list' | 'match'; asleep: boolean }

const COUNTDOWN = 5
const initial: S = { reminded: false, left: COUNTDOWN, banner: false, page: 'list', asleep: false }

// Where the finger rests between loops: the open foot of the screen
const REST = { wide: { x: 300, y: 600 }, compact: { x: 240, y: 520 } }

const mmss = (s: number) => `00:${String(s).padStart(2, '0')}`

async function script(a: Act<S>) {
  await a.wait(900)
  a.mark('remind')
  await a.click({ at: 'remind', x: 0.25, y: 0.55 })
  await a.set({ reminded: true })

  // The clock runs down to kickoff, a second at a time
  for (let left = COUNTDOWN - 1; left >= 0; left--) {
    await a.wait(800)
    a.put({ left })
  }
  a.mark('kickoff')
  await a.wait(250)
  await a.set({ banner: true })
  await a.wait(1600)

  a.mark('open')
  await a.click({ at: 'banner', x: 0.5, y: 0.5 })
  await a.set({ banner: false, page: 'match' })
  a.mark('hold')
  await a.wait(2600)

  // The reset has a cause: the screen sleeps, and wakes on the first frame
  await a.set({ asleep: true })
  await a.wait(500)
  await a.snap({ reminded: false, left: COUNTDOWN, banner: false, page: 'list' })
  await a.move(REST[a.layout])
  await a.wait(250)
  await a.set({ asleep: false })
  await a.wait(400)
}

export default function ThmReminder() {
  return (
    <Stage<S>
      width={440}
      height={660}
      compact={{ below: 440, width: 358, height: 580 }}
      initial={initial}
      poster={{ reminded: true, left: 0, banner: true, page: 'list', asleep: false }}
      script={script}
      cursor={{ at: REST, style: 'touch' }}
      className="rm"
    >
      {(s, _rect, layout) => {
        const live = s.left === 0
        return (
          <Phone width={layout === 'compact' ? 326 : 360} dark className="rm-phone">
            <div className="rm-app">
              {/* Today's matches */}
              <div className="rm-page" data-on={s.page === 'list' || undefined}>
                <div className="rm-head">
                  <div className="rm-title">المباريات</div>
                  <div className="rm-days">
                    <span className="rm-day" data-on>
                      اليوم
                    </span>
                    <span className="rm-day">
                      <Bar w={34} h={7} r={3.5} tone={2} />
                    </span>
                    <span className="rm-day">
                      <Bar w={44} h={7} r={3.5} tone={2} />
                    </span>
                  </div>
                </div>

                <div className="rm-card" data-live={live || undefined}>
                  <div className="rm-teams">
                    <Team club="al-hilal" />
                    <div className="rm-mid">
                      <States
                        value={live ? 'live' : 'soon'}
                        states={{
                          soon: (
                            <span className="rm-mid-stack">
                              <span className="rm-clock" dir="ltr">
                                <Roll>{mmss(s.left)}</Roll>
                              </span>
                              <span className="rm-caption">تبدأ بعد</span>
                            </span>
                          ),
                          live: (
                            <span className="rm-mid-stack">
                              <Score home={0} away={0} />
                              <span className="rm-minute" dir="ltr">1'</span>
                            </span>
                          ),
                        }}
                      />
                    </div>
                    <Team club="al-nassr" />
                  </div>
                  <div className="rm-foot">
                    <Bar w={92} h={7} r={3.5} tone={2} />
                    <span className="thm-btn rm-bell" data-variant="tertiary" data-size="sm" data-target="remind" data-on={s.reminded || undefined}>
                      <States
                        value={s.reminded ? 'on' : 'off'}
                        states={{
                          off: (
                            <span className="rm-bell-face">
                              <Icon name="bell" size={16} />
                              ذكّرني
                            </span>
                          ),
                          on: (
                            <span className="rm-bell-face">
                              <Icon name="bell" filled size={16} />
                              سنذكّرك
                            </span>
                          ),
                        }}
                      />
                    </span>
                  </div>
                </div>

                {[0, 1, 2].map((i) => (
                  <div key={i} className="rm-card rm-card--filler" aria-hidden>
                    <div className="rm-teams">
                      <FillerTeam w={[40, 48, 36][i]} />
                      <span className="rm-mid-stack">
                        <Bar w={52} h={12} r={6} tone={3} />
                        <Bar w={36} h={7} r={3.5} tone={1} />
                      </span>
                      <FillerTeam w={[46, 38, 44][i]} />
                    </div>
                  </div>
                ))}
              </div>

              {/* The match, opened from the banner, already playing */}
              <div className="rm-page" data-on={s.page === 'match' || undefined}>
                <header className="rm-nav">
                  <span className="rm-round" aria-hidden>
                    <Icon name="chevron-left" size={16} />
                  </span>
                  <span className="rm-round" aria-hidden>
                    <Icon name="share" size={16} />
                  </span>
                </header>
                <div className="rm-player">
                  <div className="rm-pitch" aria-hidden />
                  <span className="thm-live rm-live">
                    <i className="rm-dot" />
                    مباشر
                  </span>
                  <div className="rm-bar">
                    <Icon name="pause" filled size={16} />
                    <span className="rm-rail">
                      <i />
                    </span>
                    <Icon name="full-screen" size={16} />
                  </div>
                </div>
                <div className="rm-card rm-card--match" data-live>
                  <div className="rm-teams">
                    <Team club="al-hilal" />
                    <span className="rm-mid-stack">
                      <Score home={0} away={0} />
                      <span className="rm-minute" dir="ltr">1'</span>
                    </span>
                    <Team club="al-nassr" />
                  </div>
                </div>
                <div className="rm-feed" aria-hidden>
                  {[148, 112].map((w, i) => (
                    <div key={i} className="rm-event">
                      <Bar w={28} h={28} r={14} tone={2} />
                      <span className="rm-event-text">
                        <Bar w={w} h={8} r={4} tone={2} />
                        <Bar w={52} h={7} r={3.5} tone={1} />
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Thmanyah's banner, dropping in over the app at kickoff */}
              <div className="rm-banner" data-on={s.banner || undefined}>
                <Notification
                  banner
                  data-target="banner"
                  icon={<span className="thm-logo rm-app-icon">ش.ث</span>}
                  title="بدأت المباراة"
                  body="الهلال × النصر، شاهدها الآن مباشرة"
                  time="الآن"
                />
              </div>

              <div className="rm-sleep" data-on={s.asleep || undefined} aria-hidden />
            </div>
          </Phone>
        )
      }}
    </Stage>
  )
}

function Team({ club: id }: { club: 'al-hilal' | 'al-nassr' }) {
  const { src, nameAr } = club(id)
  return (
    <div className="rm-team">
      <img className="rm-crest" src={src} alt="" />
      <span className="rm-club">{nameAr}</span>
    </div>
  )
}

function FillerTeam({ w }: { w: number }) {
  return (
    <div className="rm-team">
      <Bar w={44} h={44} r={22} tone={2} />
      <Bar w={w} h={8} r={4} tone={2} />
    </div>
  )
}

// In reading order: the home side's goals on the right, beside its crest
function Score({ home, away }: { home: number; away: number }) {
  return (
    <span className="rm-score">
      <bdi>{home}</bdi>
      <span>-</span>
      <bdi>{away}</bdi>
    </span>
  )
}
