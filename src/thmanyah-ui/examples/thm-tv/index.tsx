import {
  CarouselDots, Stage, TvButton, TvCard, TvHero, TvInfoBar, TvKeyboard, TvOption, TvQr, TvRail, TvRow, TvSheet, TvSidebar, TvToast,
  tvKeys, useSteps, type TvNavItem,
} from '../../kit'
import { useEffect, useRef, useState } from 'react'
import { club, show, type ShowId } from '../../assets/thmanyah'
import './tv.css'

// Thmanyah on TV, as a prototype you drive with the keyboard as a remote:
// the arrows move focus, Enter is OK, Escape or Backspace is Back. Built from
// the TDS TV library: the 80px sidebar that opens to a floating panel when
// focused, the hero with its carousel, rails whose focus dims everything
// around them, the Arabic search keyboard, two-pane settings, and the player
// with its info bar and option sheet. Click works too. Focus starts on
// «شاهد الآن»; press Left (the start edge is the right in Arabic, so the
// sidebar is reached with Right) to explore.

type Screen = 'home' | 'search' | 'sports' | 'shows' | 'settings' | 'player'

const NAV: TvNavItem[] = [
  { id: 'search', label: 'بحث', icon: 'search', iconOn: 'search-fill' },
  { id: 'home', label: 'رئيسية', icon: 'home', iconOn: 'home-fill' },
  { id: 'sports', label: 'رياضة', icon: 'goal', iconOn: 'goal-fill' },
  { id: 'shows', label: 'برامج', icon: 'tv' },
  { id: 'settings', label: 'الإعدادات', icon: 'settings', iconOn: 'settings-fill' },
]

const HEROES: { id: ShowId; meta: string[]; title: string }[] = [
  { id: 'fanjan', meta: ['برنامج', 'حوارات'], title: 'لماذا نخاف من الملل؟' },
  { id: 'soqrat', meta: ['برنامج', 'فكر'], title: 'ما أكثر فكرة تقلق الشاب السعودي' },
  { id: 'arbah', meta: ['برنامج', 'أعمال'], title: 'كيف تبني عادة الادخار' },
]

const POPULAR: { id: ShowId; title: string; meta: string[] }[] = [
  { id: 'fanjan', title: 'الألفة والتكرار أكبر عدو للخشوع في الصلاة', meta: ['102 دقيقة', 'قبل يومين'] },
  { id: 'soqrat', title: 'ما أكثر فكرة تقلق الشاب السعودي', meta: ['88 دقيقة', 'قبل أسبوع'] },
  { id: 'arbah', title: 'كيف تبني عادة الادخار من أول راتب', meta: ['64 دقيقة', 'قبل أسبوعين'] },
  { id: 'jadi', title: 'جادي: الحلقة الأخيرة من الموسم', meta: ['45 دقيقة', 'قبل شهر'] },
  { id: 'tha-qal', title: 'ذا قال: مع خالد عون', meta: ['72 دقيقة', 'قبل شهر'] },
]

const SHOWS: ShowId[] = ['fanjan', 'soqrat', 'arbah', 'jadi', 'tha-qal', 'mansheet', 'sawalif-business', 'adam']
const CLUBS = [
  { id: 'al-ahli' as const, color: '#008357' },
  { id: 'al-hilal' as const, color: '#0d3fae' },
  { id: 'al-ittihad' as const, color: '#1a1a1a' },
  { id: 'al-nassr' as const, color: '#f5c400' },
  { id: 'al-shabab' as const, color: '#ffffff' },
  { id: 'al-qadsiah' as const, color: '#cf1f2e' },
]

const QUALITY = ['تلقائية', 'عالية', 'متوسطة', 'منخفضة']
const VOICES = [
  { name: 'فارس عوض', tag: 'عربـي' },
  { name: 'عبدالله الحربي', tag: 'عربـي' },
  { name: 'صوت الملعب فقط', tag: 'EN', subscription: true },
]
const LANGS = ['العربية', 'English']

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default function ThmTv() {
  const root = useRef<HTMLDivElement>(null)
  const steps = useSteps()
  const [screen, setScreen] = useState<Screen>('home')
  const [from, setFrom] = useState<Screen>('home')
  const [hero, setHero] = useState(0)
  const [query, setQuery] = useState('')
  const [lang, setLang] = useState(0)
  const [advanced, setAdvanced] = useState(true)
  const [pane, setPane] = useState<'language' | 'help'>('language')
  const [playing, setPlaying] = useState({ id: 'fanjan' as ShowId, title: '', live: false })
  const [at, setAt] = useState(0.42)
  const [sheet, setSheet] = useState<'quality' | 'voice' | null>(null)
  const [quality, setQuality] = useState(0)
  const [voice, setVoice] = useState(0)
  const [toast, setToast] = useState<string | null>(null)

  const say = (words: string) => {
    setToast(words)
    steps([[2200, () => setToast(null)]])
  }

  // Each screen lands focus where a TV app would: the hero's first button,
  // the keyboard's first key, the open settings row, the player's rail
  useEffect(() => {
    // The stage fits itself before its children settle, so land focus on
    // the next frame
    const id = requestAnimationFrame(() => land())
    return () => cancelAnimationFrame(id)
  }, [screen, sheet])
  const land = () => {
    const el = screen === 'player' && !sheet
      ? root.current?.querySelector<HTMLElement>('.thm-tv-info__seek')
      : root.current?.querySelector<HTMLElement>('[data-autofocus] [data-tv], [data-tv][data-autofocus]')
    el?.focus({ preventScroll: true })
    if (screen !== 'player') root.current?.querySelector('.thm-tv-main')?.scrollTo({ top: 0 })
  }

  // The player's clock
  useEffect(() => {
    if (screen !== 'player' || sheet) return
    const t = window.setInterval(() => setAt((a) => (playing.live ? 1 : Math.min(1, a + 1 / 3600))), 1000)
    return () => window.clearInterval(t)
  }, [screen, sheet, playing.live])

  const go = (s: Screen) => {
    setFrom(screen === 'player' ? from : screen)
    setScreen(s)
  }
  const play = (id: ShowId, title: string, live = false) => {
    setPlaying({ id, title, live })
    setAt(live ? 1 : 0.18)
    setSheet(null)
    go('player')
  }
  const back = () => {
    if (sheet) return setSheet(null)
    if (screen === 'player') return setScreen(from)
    if (screen !== 'home') return setScreen('home')
  }

  const h = HEROES[hero]
  const results = SHOWS.filter((id) => show(id).nameAr.includes(query.trim()))

  return (
    <Stage interactive width={960} height={540} className="ttv">
      {() => (
        <div ref={root} className="thm-tv" data-screen={screen} tabIndex={-1} onKeyDown={tvKeys({ onBack: back })}>
          {screen !== 'player' && (
            <TvSidebar items={NAV} current={screen} onSelect={(id) => go(id as Screen)} user="أحلام محمد" initial="أ" />
          )}

          {screen === 'home' && (
            <div className="thm-tv-main">
              <div className="thm-tv-page">
                <TvHero
                  art={show(h.id).src}
                  logo={show(h.id).logo}
                  meta={h.meta}
                  title={h.title}
                  onNext={() => setHero((i) => (i + 1) % HEROES.length)}
                  dots={<CarouselDots size="lg" at={hero === 0 ? 0 : 1} />}
                  actions={
                    <>
                      <span data-autofocus><TvButton icon="play-fill" onPress={() => play(h.id, h.title)}>شاهد الآن</TvButton></span>
                      <TvButton onPress={() => go('shows')}>المزيد من التفاصيل</TvButton>
                    </>
                  }
                />
                <div className="thm-tv-rails">
                  <TvRail title="الأكثر شعبية">
                    {POPULAR.map((p) => (
                      <TvCard key={p.id} src={show(p.id).src} title={p.title} meta={p.meta} subscription onOpen={() => play(p.id, p.title)} />
                    ))}
                  </TvRail>
                  <TvRail title="أكمل المشاهدة">
                    {POPULAR.slice(0, 4).map((p, i) => (
                      <TvCard key={p.id} src={show(p.id).src} title={p.title} progress={[0.62, 0.3, 0.84, 0.12][i]} onOpen={() => play(p.id, p.title)} />
                    ))}
                  </TvRail>
                  <TvRail title="الأندية">
                    {CLUBS.map((c) => <TvCard key={c.id} kind="club" src={club(c.id).src} title={club(c.id).nameAr} color={c.color} onOpen={() => say(`تابعت ${club(c.id).nameAr}`)} />)}
                  </TvRail>
                  <TvRail title="برامج ثمانية">
                    {SHOWS.map((id) => <TvCard key={id} kind="show" src={show(id).src} title={show(id).nameAr} onOpen={() => go('shows')} />)}
                  </TvRail>
                </div>
              </div>
            </div>
          )}

          {(screen === 'shows' || screen === 'sports') && (
            <div className="thm-tv-main">
              <div className="thm-tv-page">
                <TvHero
                  variant="show"
                  art={show(screen === 'sports' ? 'mansheet' : 'fanjan').src}
                  logo={show(screen === 'sports' ? 'mansheet' : 'fanjan').logo}
                  meta={screen === 'sports' ? ['برنامج', 'رياضة', '2025'] : ['برنامج', 'حوارات', '2025']}
                  description="حوارات طويلة مع ضيوف يستحقون الوقت، عن الأفكار والناس والتجارب التي تغيّر طريقة تفكيرنا."
                  actions={
                    <>
                      <span data-autofocus><TvButton wide icon="play-fill" onPress={() => play(screen === 'sports' ? 'mansheet' : 'fanjan', 'الحلقة الأولى')}>شاهد الآن</TvButton></span>
                      <TvButton wide icon="library" onPress={() => root.current?.querySelector<HTMLElement>('.thm-tv-rails [data-tv]')?.focus()}>شاهد الحلقات</TvButton>
                      <TvButton wide icon="play-outline" onPress={() => say('الإعلان التشويقي')}>الإعلانات والمزيد</TvButton>
                    </>
                  }
                />
                <div className="thm-tv-rails">
                  <TvRail title="الموسم الأول">
                    {POPULAR.map((p, i) => <TvCard key={p.id} src={show(p.id).src} title={`الحلقة ${i + 1}: ${p.title}`} meta={p.meta} onOpen={() => play(p.id, p.title)} />)}
                  </TvRail>
                  <TvRail title="قد يعجبك">
                    {SHOWS.slice(2).map((id) => <TvCard key={id} kind="show" src={show(id).src} title={show(id).nameAr} onOpen={() => play(id, show(id).nameAr)} />)}
                  </TvRail>
                </div>
              </div>
            </div>
          )}

          {screen === 'search' && (
            <div className="thm-tv-main ttv-search">
              <div className="ttv-search__keys">
                <span className="ttv-search__query" data-empty={!query || undefined}>{query || 'ابحث عن برنامج'}<i /></span>
                <div data-autofocus>
                  <TvKeyboard onKey={(k) => (k === 'delete' ? setQuery((q) => q.slice(0, -1)) : k === 'lang' ? say('لوحة المفاتيح الإنجليزية') : setQuery((q) => q + k))} />
                </div>
              </div>
              <div className="ttv-search__results">
                <span className="thm-tv-rail__title">{query ? (results.length ? 'النتائج' : 'لا نتائج') : 'الأكثر بحثًا'}</span>
                <div className="ttv-grid">
                  {(query ? results : SHOWS.slice(0, 6)).map((id) => <TvCard key={id} kind="show" src={show(id).src} title={show(id).nameAr} onOpen={() => play(id, show(id).nameAr)} />)}
                </div>
              </div>
            </div>
          )}

          {screen === 'settings' && (
            <div className="thm-tv-main ttv-settings">
              <div className="ttv-settings__list">
                <span className="ttv-settings__title">الإعدادات</span>
                <TvRow icon="subscription" title="إدارة الاشتراك" subtitle="الباقة المميزة" onPress={() => say('تنتهي باقتك في 1 ديسمبر')} />
                <TvRow icon="goal" title="الوضع المتقدم" subscription toggle on={advanced} onPress={() => setAdvanced((v) => !v)} />
                <span data-autofocus><TvRow icon="translate" title="اللغة" value={LANGS[lang]} open={pane === 'language'} onPress={() => { setPane('language'); root.current?.querySelector<HTMLElement>('.ttv-settings__pane [data-tv]')?.focus() }} /></span>
                <TvRow icon="help" title="مركز المساعدة" open={pane === 'help'} onPress={() => setPane('help')} />
                <TvRow icon="shield-check" title="سياسة الخصوصية" onPress={() => say('thmanyah.com/privacy')} />
                <TvRow icon="power" title="تسجيل الخروج" onPress={() => say('سجّلت الخروج (تجربة)')} />
              </div>
              <div className="ttv-settings__pane">
                {pane === 'language' ? (
                  <>
                    <span className="thm-tv-rail__title ttv-dim">اللغة</span>
                    {LANGS.map((l, i) => <TvOption key={l} name={l} applied={lang === i} onPress={() => { setLang(i); say(`اللغة: ${l}`) }} />)}
                  </>
                ) : (
                  <div className="ttv-help">
                    <TvQr value="thmanyah.com/help" />
                    <span className="ttv-help__title">امسح الرمز للتواصل معنا</span>
                    <span className="ttv-help__body">افتح الكاميرا في جوالك ووجّهها إلى الرمز، وفريقنا يرد عليك خلال يوم.</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {screen === 'player' && (
            <div className="ttv-player" data-sheet={sheet || undefined}>
              <img className="ttv-player__video" src={show(playing.id).src} alt="" />
              <TvInfoBar
                title={playing.title || show(playing.id).nameAr}
                at={at}
                mode={playing.live ? 'live' : 'vod'}
                time={playing.live ? undefined : `${clock(at * 3600)} / 60:00`}
                onTitle={() => say(show(playing.id).nameAr)}
                onSeek={setAt}
                pills={[
                  { icon: 'quality', label: QUALITY[quality], onPress: () => setSheet('quality') },
                  { icon: 'mic', label: VOICES[voice].name, onPress: () => setSheet('voice') },
                ]}
              />
              {sheet === 'quality' && (
                <TvSheet title="الجودة">
                  {QUALITY.map((q, i) => (
                    <span key={q} data-autofocus={i === quality || undefined}>
                      <TvOption name={q} applied={quality === i} onPress={() => { setQuality(i); setSheet(null) }} />
                    </span>
                  ))}
                </TvSheet>
              )}
              {sheet === 'voice' && (
                <TvSheet title="الصوت والتعليق">
                  {VOICES.map((v, i) => (
                    <span key={v.name} data-autofocus={i === voice || undefined}>
                      <TvOption name={v.name} tag={v.tag} subscription={v.subscription} applied={voice === i} onPress={() => { setVoice(i); setSheet(null) }} />
                    </span>
                  ))}
                </TvSheet>
              )}
            </div>
          )}

          <div className="ttv-toast"><TvToast show={!!toast}>{toast}</TvToast></div>
          <span className="ttv-hint" aria-hidden>الأسهم للتنقل · Enter للاختيار · Esc للرجوع</span>
        </div>
      )}
    </Stage>
  )
}
