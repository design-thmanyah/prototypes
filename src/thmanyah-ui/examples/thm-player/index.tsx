import { Bar, Collapse, Icon, Roll, States, Stage, Window, type Act } from '../../kit'
import { show } from '../../assets/thmanyah'
import './player.css'

// Thmanyah's web app, dark and right to left: a show's page. The cursor
// presses the show's white pill, the latest episode starts, and the
// mini-player rises at the foot of the column with its scrubber filling
// from the right. After a hold the cursor closes the mini-player, which is
// the loop's reset: the row stops, the pill comes back.
//
// Beats: the pill is pressed and turns to Pause on itself; the first row
// lights (its title goes strong, an equalizer replaces its duration); the
// mini-player opens from below and pushes nothing (it docks over the list's
// filler rows); its scrubber eases to where the listener left off and the
// elapsed time rolls on, a second at a time; the cursor closes it.
//
// What makes it read as Thmanyah (TDS):
// - A pure black page; layers are white alphas, cards #1a1a1a with a
//   hairline. The only color is the show's cover.
// - The one white pill is the action, and it is what the cursor presses;
//   the heart beside it is a frosted tertiary pill. Green would mean
//   "subscribe", so it isn't here.
// - List rows sit straight on black, no dividers, 8px covers; the
//   mini-player is a 16px card.
// - The sidebar and the lights are on the right; the row's cover leads on
//   the right, its duration ends on the left. The scrubber does not
//   mirror: media time runs left to right on every player, elapsed on
//   the left. Times are LTR runs inside the Arabic.
//
// Real strings: the show, its line, the pill, two episodes and their
// details, the mini-player's title and times. The rest is placeholder.

type S = { playing: boolean; mini: boolean; t: number }

const initial: S = { playing: false, mini: false, t: 0 }

// Where the listener left off, in seconds, and the episode's length
const RESUME = 2724
const LENGTH = 6130

// Where the cursor rests between loops: open column, clear of every row
const REST = { wide: { x: 210, y: 210 }, compact: { x: 70, y: 120 } }

const clock = (s: number) => {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const mm = h ? String(m).padStart(2, '0') : String(m)
  return `${h ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`
}

async function script(a: Act<S>) {
  await a.wait(900)
  a.mark('listen')
  // Aimed at the pill's empty end, clear of its label
  await a.move({ at: 'listen', x: 0.12, y: 0.62 })
  await a.wait(250)
  await a.click()
  await a.set({ playing: true })
  await a.wait(320)
  await a.set({ mini: true })
  await a.wait(500)
  for (let t = 1; t <= 5; t++) {
    await a.wait(600)
    a.put({ t })
  }
  a.mark('hold')
  await a.wait(1400)
  // The reset has a cause: the listener closes the player
  await a.move('mini-close')
  await a.wait(250)
  await a.click()
  await a.set({ mini: false, playing: false })
  await a.wait(500)
  // Back where it started, so the loop has no seam
  await a.move('rest')
  await a.wait(300)
  await a.snap({ t: 0 })
}

// The show's real poster (4:5, its title drawn in): the only color here
const COVER = show('fanjan').src

const EPISODES = [
  { title: 'لماذا نخاف من الملل؟', meta: 'قبل يومين', length: '102 دقيقة' },
  { title: 'عن الكتابة والصبر', meta: 'قبل أسبوع', length: '88 دقيقة' },
  null,
  null,
]

export default function ThmPlayer() {
  return (
    <Stage<S>
      width={760}
      height={440}
      compact={{ below: 760, width: 358, height: 358 }}
      initial={initial}
      poster={{ playing: true, mini: true, t: 5 }}
      script={script}
      cursor={{ at: REST }}
      className="tp"
    >
      {(s, _rect, layout) => (
        <>
        <Window url="thmanyah.com/podcasts/fenjan" className="tp-win" sidebarWidth={176} sidebar={layout === 'compact' ? undefined : <Side />}>
          <div className="tp-body">
            <header className="tp-show">
              <img className="tp-cover tp-cover--lg" src={COVER} alt="" />
              <div className="tp-show-text">
                <h1 className="tp-show-title">فنجان</h1>
                <p className="tp-show-line">حوارات طويلة مع ضيوف يستحقون الوقت</p>
                <div className="tp-actions">
                  <span className="thm-btn tp-listen" data-target="listen" data-cursor="hand">
                    <States
                      value={s.playing ? 'pause' : 'play'}
                      states={{
                        play: (
                          <span className="tp-listen-face">
                            <Icon name="play" filled size={14} />
                            استمع
                          </span>
                        ),
                        pause: (
                          <span className="tp-listen-face">
                            <Icon name="pause" filled size={14} />
                            إيقاف
                          </span>
                        ),
                      }}
                    />
                  </span>
                  <span className="thm-btn" data-variant="tertiary" data-size="icon" aria-hidden>
                    <Icon name="heart" size={16} />
                  </span>
                </div>
              </div>
            </header>

            <div className="tp-list" data-docked={s.mini || undefined}>
              {EPISODES.map((e, i) =>
                e ? (
                  <div key={i} className="tp-row" data-on={(i === 0 && s.playing) || undefined}>
                    <img className="tp-cover tp-cover--sm" src={COVER} alt="" />
                    <div className="tp-row-text">
                      <span className="tp-row-title">{e.title}</span>
                      <span className="tp-row-meta">{e.meta}</span>
                    </div>
                    <span className="tp-row-end">
                      <States
                        value={i === 0 && s.playing ? 'eq' : 'len'}
                        align="end"
                        states={{ len: <span className="tp-row-len">{e.length}</span>, eq: <Equalizer /> }}
                      />
                    </span>
                  </div>
                ) : (
                  <div key={i} className="tp-row tp-row--filler">
                    <Bar w={44} h={44} r={8} tone={2} />
                    <span className="tp-row-text">
                      <Bar w={[170, 140][i - 2]} h={8} r={4} tone={2} />
                      <Bar w={64} h={7} r={3.5} tone={1} />
                    </span>
                    <Bar w={56} h={7} r={3.5} tone={1} />
                  </div>
                ),
              )}
            </div>

            <div className="tp-dock">
              <Collapse open={s.mini} reveal="drop" from="below">
                <div className="tp-mini">
                  <img className="tp-cover tp-cover--xs" src={COVER} alt="" />
                  <div className="tp-mini-text">
                    <span className="tp-mini-title">لماذا نخاف من الملل؟</span>
                    <span className="tp-mini-show">فنجان</span>
                  </div>
                  <div className="tp-mini-track">
                    <span className="tp-time" dir="ltr">
                      <Roll>{clock(RESUME + s.t)}</Roll>
                    </span>
                    <span className="tp-scrub">
                      <i className="tp-scrub-fill" style={{ width: s.mini ? `${((RESUME + s.t) / LENGTH) * 100}%` : 0 }} />
                    </span>
                    <span className="tp-time tp-time--faint" dir="ltr">{clock(LENGTH)}</span>
                  </div>
                  <span className="tp-mini-play" aria-hidden>
                    <Icon name="pause" filled size={14} />
                  </span>
                  <span className="tp-mini-close" data-target="mini-close" data-cursor="hand">
                    <Icon name="close" size={16} />
                  </span>
                </div>
              </Collapse>
            </div>
          </div>
        </Window>
        <span data-target="rest" style={{ position: 'absolute', left: REST[layout].x, top: REST[layout].y }} />
        </>
      )}
    </Stage>
  )
}

function Side() {
  return (
    <nav className="tp-side">
      <div className="tp-mark">
        <span className="thm-wordmark" role="img" aria-label="ثمانية" />
      </div>
      <div className="tp-nav">
        <Icon name="home" size={16} />
        <Bar w={52} h={7} r={3.5} tone={2} />
      </div>
      <div className="tp-nav" data-active>
        <Icon name="mic" size={16} />
        البودكاست
      </div>
      <div className="tp-nav">
        <Icon name="terms" size={16} />
        <Bar w={44} h={7} r={3.5} tone={2} />
      </div>
      <div className="tp-nav">
        <Icon name="trophy" size={16} />
        <Bar w={58} h={7} r={3.5} tone={2} />
      </div>
      <div className="tp-nav tp-nav--search">
        <Icon name="search" size={16} />
        <Bar w={40} h={7} r={3.5} tone={1} />
      </div>
    </nav>
  )
}

// Three bars where the duration was: the row is the one playing
function Equalizer() {
  return (
    <span className="tp-eq" aria-hidden>
      <i />
      <i />
      <i />
    </span>
  )
}
