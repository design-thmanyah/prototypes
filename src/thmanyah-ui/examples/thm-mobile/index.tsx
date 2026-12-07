import { useEffect, useRef, useState } from 'react'
import { CarouselDots, EmptyState, FollowButton, LeadingVisual, ListItem, NavItem, Phone, ShowCard, Stage, Toast, VideoBadge, tap, useSteps } from '../../kit'
import {
  AgeWarning, ArtMatchCard, FilterTabs, GlassAlert, GlassButton, GlassMenu, GlassPicker, HeroActions, HeroBadge, HeroContent,
  HeroMatchContent, HeroSection, HighlightedSection, LiveEventCard, MatchHero, MatchTimeline, MatchWidget, MessageSheet, MiniStandings,
  NavBar, Rail, ScrollEdge, Sheet, SheetActions, SheetTop, ShootoutHeader, TabBar, TabletTabBar, VideoCard, VoteCard,
  type StandingRow, type TabItem, type TimelineMark,
} from '../../kit/tds/mobile'
import { CLUBS, SHOWS, club, league, show, showLogo } from '../../assets/thmanyah'
import './mobile.css'

// TDS Mobile/Tablet as a working iPhone app. Nothing is scripted: the tab
// bar switches pages (and folds into its minimized state as you scroll),
// the search circle opens the glass search field and the results filter as
// you type, the live match clock runs into stoppage and full time, the poll
// takes a vote, the season pill opens a picker sheet, a card's more glyph
// opens an action sheet, the nav's more opens the glass menu, and signing
// out raises the glass alert. Beside the phone (wide only): the iPad tab
// bar and the home-screen match widget, both live too.

const TABS: TabItem[] = [
  { id: 'home', label: 'الرئيسية', icon: 'home', iconOn: 'home-fill' },
  { id: 'sport', label: 'الرياضة', icon: 'goal', iconOn: 'goal-fill' },
  { id: 'account', label: 'حسابي', icon: 'user', iconOn: 'user-fill' },
]

const RSL = league('roshn-saudi-league').src
const KINGS = league('kings-cup').src
const ITTIHAD = { name: 'الاتحاد', crest: club('al-ittihad').src }
const HILAL = { name: 'الهلال', crest: club('al-hilal').src }
const AHLI = { name: 'الأهلي', crest: club('al-ahli').src }
const NASSR = { name: 'النصر', crest: club('al-nassr').src }
const WEHDA = { name: 'الوحدة', crest: club('al-wehda').src }
const SHABAB = { name: 'الشباب', crest: club('al-shabab').src }

// The live match: الاتحاد (home) against الهلال, from 83:30 at four times
// speed, into stoppage («+6») and full time, then round again
const START = 83 * 60 + 30
const ADDED = 6
const END = (90 + ADDED) * 60
type Goal = { side: 'home' | 'away'; name: string; minute: number }
const GOALS: Goal[] = [
  { side: 'home', name: 'كريم بنزيما', minute: 12 },
  { side: 'home', name: 'موسى ديابي', minute: 58 },
  { side: 'away', name: 'سالم الدوسري', minute: 85 },
]
const EVENTS: TimelineMark[] = [
  { minute: 12, kind: 'goal', count: 1, label: 'هدف: كريم بنزيما' },
  { minute: 31, kind: 'key', label: 'فرصة خطيرة للهلال' },
  { minute: 45, kind: 'whistle', label: 'نهاية الشوط الأول' },
  { minute: 58, kind: 'goal', count: 2, label: 'هدف: موسى ديابي' },
  { minute: 64, kind: 'sub', label: 'تبديل في الاتحاد' },
  { minute: 85, kind: 'goal', count: 3, label: 'هدف: سالم الدوسري' },
]

const SEASONS = [
  { id: '26/27', label: 'موسم 2026/27' },
  { id: '25/26', label: 'موسم 2025/26' },
  { id: '24/25', label: 'موسم 2024/25' },
]

const TABLE: StandingRow[] = [
  { id: 'al-ittihad', rank: 1, crest: club('al-ittihad').src, name: 'الاتحاد', played: 29, record: [22, 4, 3], diff: 41, points: 70, form: '2 - 1', up: true },
  { id: 'al-hilal', rank: 2, crest: club('al-hilal').src, name: 'الهلال', played: 29, record: [21, 5, 3], diff: 44, points: 68 },
  { id: 'al-nassr', rank: 3, crest: club('al-nassr').src, name: 'النصر', played: 29, record: [20, 4, 5], diff: 36, points: 64 },
  { id: 'al-ahli', rank: 4, crest: club('al-ahli').src, name: 'الأهلي', played: 29, record: [17, 7, 5], diff: 22, points: 58 },
]

const CLIPS = [
  { id: 'c1', src: show('mansheet').src, title: 'أهداف الجولة 30 من دوري روشن في دقيقتين', meta: ['2:14', 'اليوم'] },
  { id: 'c2', src: show('tha-qal').src, title: 'كيف قلب الاتحاد المباراة في الشوط الثاني؟', meta: ['6:40', 'أمس'] },
  { id: 'c3', src: show('soqrat').src, title: 'تحليل: لماذا تأخر الهلال في الضغط العالي', meta: ['11:05', 'أمس'] },
]

const KICKS: ('scored' | 'missed')[][] = [
  ['scored', 'scored', 'missed', 'scored', 'scored'],
  ['scored', 'missed', 'scored', 'scored', 'missed'],
]

const pad = (n: number) => String(n).padStart(2, '0')
const clockOf = (g: number) => `${Math.floor(g / 60)}:${pad(g % 60)}`
const hms = (s: number) => `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`

export default function ThmMobile() {
  return (
    <Stage width={940} height={880} compact={{ below: 940, width: 420, height: 880 }} interactive className="tmo">
      {(_s, _rect, layout) => (
        <div className="tmo-stage" data-layout={layout}>
          <Phone width={400} dark className="tmo-phone">
            <App />
          </Phone>
          {layout !== 'compact' && <Side />}
        </div>
      )}
    </Stage>
  )
}

function App() {
  const steps = useSteps()
  const [toast, setToast] = useState<string | null>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }

  const [tab, setTab] = useState('home')
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState('')
  const [minimized, setMinimized] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)

  // Sheets, menu, alert
  const [seasonSheet, setSeasonSheet] = useState(false)
  const [season, setSeason] = useState('26/27')
  const [pickedSeason, setPickedSeason] = useState('26/27')
  const [clipSheet, setClipSheet] = useState<string | null>(null)
  const [message, setMessage] = useState(false)
  const [menu, setMenu] = useState(false)
  const [alert, setAlert] = useState(false)

  // Home
  const [filter, setFilter] = useState('matches')
  const [slide, setSlide] = useState(0)
  const [muted, setMuted] = useState(true)
  const [reminded, setReminded] = useState<Record<string, boolean>>({})
  const [countdown, setCountdown] = useState(5 * 3600 + 12 * 60 + 40)
  const remind = (id: string, what: string) => {
    const on = !reminded[id]
    setReminded((r) => ({ ...r, [id]: on }))
    say(on ? `بنذكّرك قبل ${what}` : 'ألغينا التذكير')
  }

  // Sport: the live clock
  const [game, setGame] = useState(START)
  useEffect(() => {
    const id = window.setInterval(() => setGame((g) => (g >= END + 60 ? START : g + 1)), 250)
    const cd = window.setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000)
    return () => {
      window.clearInterval(id)
      window.clearInterval(cd)
    }
  }, [])
  const minute = game / 60
  const over = game >= END
  // Full time holds for 15 seconds, then the match replays from 83:30
  const goals = GOALS.filter((g) => g.minute <= minute)
  const score: [number, number] = [goals.filter((g) => g.side === 'home').length, goals.filter((g) => g.side === 'away').length]
  const [voted, setVoted] = useState<string>()
  const [poll, setPoll] = useState(true)
  const [kicks, setKicks] = useState(0)
  const [notify, setNotify] = useState(false)
  const [following, setFollowing] = useState<Record<string, boolean>>({ 'al-ittihad': true })

  const go = (id: string) => {
    setSearching(false)
    setQuery('')
    setMenu(false)
    setTab(id)
    setMinimized(false)
    scroller.current?.scrollTo({ top: 0 })
  }
  const onScroll = () => {
    const top = scroller.current?.scrollTop ?? 0
    if (!searching) setMinimized(top > 160)
  }

  const page = searching ? 'search' : tab
  const q = query.trim()
  const clubHits = CLUBS.filter((c) => c.league === 'saudi' && (!q || c.nameAr.includes(q))).slice(0, q ? 8 : 4)
  const showHits = SHOWS.filter((s) => s.kind === 'show' && (!q || s.nameAr.includes(q))).slice(0, q ? 6 : 4)
  const clip = CLIPS.find((c) => c.id === clipSheet)

  return (
    <div className="tmo-app">
      <div className="tmo-scroll" ref={scroller} onScroll={onScroll} key={page}>
        {page === 'home' && (
          <>
            <HeroSection
              page="home"
              height={600}
              cover={filter === 'shows' ? show('soqrat').src : undefined}
              crop={filter === 'shows'}
              tint={filter === 'shows' ? undefined : slide === 0 ? 'linear-gradient(160deg, #6b5a00 0%, #1d1a06 45%, #000 80%)' : 'linear-gradient(160deg, #0a3a7a 0%, #08162b 45%, #000 80%)'}
              nav={<NavBar safe={62} edge={false} tabs={<FilterTabs items={[{ id: 'matches', label: 'مباريات' }, { id: 'shows', label: 'برامج' }]} current={filter} onSelect={setFilter} />} />}
              muted={muted}
              onMute={() => setMuted((m) => !m)}
            >
              {filter === 'matches' ? (
                <HeroMatchContent
                  home={slide === 0 ? AHLI : HILAL}
                  away={slide === 0 ? ITTIHAD : NASSR}
                  badge={<HeroBadge><bdi>{hms(countdown)}</bdi></HeroBadge>}
                  meta={slide === 0 ? <>اليوم | <bdi>9:00</bdi> م . مباشر في <bdi>7:00</bdi> م</> : <>السبت | <bdi>9:30</bdi> م . مباشر في <bdi>8:00</bdi> م</>}
                  round={slide === 0 ? 'الجولة 30، الدور الثاني' : 'الجولة 31، الدور الثاني'}
                  mark={RSL}
                  action={<HeroActions kind={reminded[`hero${slide}`] ? 'reminder-set' : 'reminder'} onAction={() => remind(`hero${slide}`, 'المباراة')} />}
                  dots={<CarouselDots at={slide} onPrev={() => setSlide(0)} onNext={() => setSlide(1)} />}
                />
              ) : (
                <HeroContent state="live" logo={showLogo('soqrat').src} meta={['برنامج', 'حوارات']} title="الحلقة 214: لماذا نخاف من الملل؟" onAction={() => say('بدأ التشغيل')} episode onMore={() => say('فتحنا صفحة البرنامج')} />
              )}
            </HeroSection>
            <div className="tmo-rails">
              <Rail title="مباريـات اليـوم">
                <ArtMatchCard home={ITTIHAD} away={HILAL} mark={RSL} live score={score} clock={clockOf(Math.min(game, 90 * 60))} className="tmo-art" data-club="ittihad" onOpen={() => go('sport')} />
                <ArtMatchCard home={AHLI} away={WEHDA} mark={RSL} when={<>السبت | 9:00 م</>} reminded={reminded.card} className="tmo-art" data-club="ahli" onRemind={() => remind('card', 'الأهلي والوحدة')} onOpen={() => say('المباراة تبدأ السبت')} />
                <ArtMatchCard home={SHABAB} away={NASSR} mark={RSL} when={<>الأحد | 8:30 م</>} reminded={reminded.card2} className="tmo-art" data-club="shabab" onRemind={() => remind('card2', 'الشباب والنصر')} onOpen={() => say('المباراة تبدأ الأحد')} />
              </Rail>
              <Rail title="حلقات قادمة">
                <LiveEventCard cover={show('fanjan').src} className="tmo-event" title="فنجان: ليش صرنا نشتري أكثر مما نحتاج؟" live onOpen={() => say('بدأ البث المباشر')} />
                <LiveEventCard cover={show('arbah').src} className="tmo-event" title="أرباح: كيف تبني أول محفظة استثمارية" when={<>الخميس | 8:00 م</>} reminded={reminded.ep} onRemind={() => remind('ep', 'الحلقة')} onOpen={() => say('الحلقة تنزل الخميس')} />
              </Rail>
              <Rail title="أبرز اللقطات">
                {CLIPS.map((c) => (
                  <VideoCard key={c.id} className="tmo-clip" src={c.src} title={c.title} meta={c.meta} badge={<VideoBadge kind="play" />} onOpen={() => say('بدأ التشغيل')} onMore={() => setClipSheet(c.id)} />
                ))}
              </Rail>
            </div>
          </>
        )}

        {page === 'sport' && (
          <>
            <div className="tmo-sticky">
              <NavBar
                variant="season"
                safe={62}
                season={season}
                onSeason={() => { setPickedSeason(season); setSeasonSheet(true) }}
                onBack={() => go('home')}
                actions={<>
                  <GlassButton icon="share" label="شارك" onPress={() => say('نسخنا رابط المباراة')} />
                  <GlassButton icon="more" label="المزيد" onPress={() => setMenu((m) => !m)} data-target="more" />
                </>}
              />
            </div>
            <MatchHero
              state={over ? 'finished' : 'live'}
              home={ITTIHAD}
              away={HILAL}
              score={score}
              round={<>الجولة 30 . دوري روشن السعودي</>}
              date="الأربعاء 1 يونيو"
              badge={over ? 'منتهية' : clockOf(game)}
              venue="ملعب الإنماء"
              scorers={{ home: goals.filter((g) => g.side === 'home').map((g) => ({ name: g.name, minute: String(g.minute) })), away: goals.filter((g) => g.side === 'away').map((g) => ({ name: g.name, minute: String(g.minute) })) }}
              onWatch={() => say('بدأ البث المباشر')}
              onHighlights={() => say('بدأ الملخص')}
              onReplay={() => say('بدأت الإعادة')}
            />
            <section className="tmo-block">
              <span className="tmo-block__title">مجريات المباراة</span>
              <MatchTimeline state={over ? 'full' : 'live'} minute={minute} added={minute > 90 ? ADDED : undefined} clock={clockOf(game)} events={EVENTS} onEvent={(i) => say(EVENTS.filter((e) => e.minute <= minute || over)[i]?.label ?? '')} />
            </section>
            {poll && (
              <div className="tmo-pad">
                <VoteCard
                  votes={6325 + (voted ? 1 : 0)}
                  options={[{ id: 'home', crest: ITTIHAD.crest }, { id: 'draw', label: 'تعادل' }, { id: 'away', crest: HILAL.crest }]}
                  voted={voted}
                  results={{ home: 75, draw: 9, away: 16 }}
                  onVote={setVoted}
                  onClose={() => setPoll(false)}
                />
              </div>
            )}
            <HighlightedSection title="ترتيب دوري روشن" height={300}>
              <MiniStandings rows={TABLE} highlight="al-ittihad" onSelect={(id) => say(`فتحنا صفحة ${TABLE.find((r) => r.id === id)?.name}`)} />
            </HighlightedSection>
            <section className="tmo-block">
              <span className="tmo-block__title">نصف نهائي كأس الملك · ركلات الترجيح</span>
              <ShootoutHeader home={NASSR} away={AHLI} mark={KINGS} kicks={[KICKS[0].slice(0, Math.ceil(kicks / 2)), KICKS[1].slice(0, Math.floor(kicks / 2))]} />
              <span className="thm-btn tmo-kick" data-variant="tertiary" data-size="sm" data-cursor="hand" {...tap(() => setKicks((k) => (k >= 10 ? 0 : k + 1)))}>
                {kicks >= 10 ? 'أعد الركلات' : 'الركلة التالية'}
              </span>
            </section>
            <Rail title="ملخصات الجولة">
              {CLIPS.map((c) => (
                <VideoCard key={c.id} className="tmo-clip" src={c.src} title={c.title} meta={c.meta} onOpen={() => say('بدأ التشغيل')} onMore={() => setClipSheet(c.id)} />
              ))}
            </Rail>
            <div className="tmo-foot" />
          </>
        )}

        {page === 'account' && (
          <>
            <div className="tmo-sticky">
              <NavBar variant="profile" safe={62} title="أحلام محمد" actions={<GlassButton icon="settings" label="الإعدادات" onPress={() => say('الإعدادات قريبًا')} />} />
            </div>
            <div className="tmo-list">
              <NavItem icon="bell" title="التنبيهات" value={notify ? 'مفعّلة' : 'متوقفة'} onPress={() => setMessage(true)} />
              <NavItem icon="translate" title="اللغة" value="العربية" onPress={() => say('العربية هي لغة التطبيق')} />
              <NavItem icon="shield" title="الرقابة الأبوية" subtitle={<AgeWarning rating="R18">محتوى للكبار فقط.</AgeWarning>} onPress={() => say('فعّل الرقابة من الإعدادات')} />
              <NavItem icon="log-out" title="سجّل الخروج" onPress={() => setAlert(true)} />
            </div>
          </>
        )}

        {page === 'search' && (
          <div className="tmo-search">
            <span className="tmo-search__title">{q ? `نتائج «${q}»` : 'اكتشف'}</span>
            {clubHits.length === 0 && showHits.length === 0 ? (
              <EmptyState icon="search" title="ما لقينا شيء" body="جرّب اسم نادٍ أو برنامج ثاني." action="امسح البحث" onAction={() => setQuery('')} />
            ) : (
              <>
                {clubHits.length > 0 && <span className="tmo-search__label">الأندية</span>}
                {clubHits.map((c) => (
                  <ListItem key={c.id} lead={<LeadingVisual type="club" src={c.src} />} title={c.nameAr} subtitle="دوري روشن السعودي" onOpen={() => say(`فتحنا صفحة ${c.nameAr}`)} trailing={<FollowButton following={following[c.id]} onClick={() => setFollowing((f) => ({ ...f, [c.id]: !f[c.id] }))} />} />
                ))}
                {showHits.length > 0 && <span className="tmo-search__label">البرامج</span>}
                <div className="tmo-search__shows">
                  {showHits.map((s) => <ShowCard key={s.id} src={s.src} alt={s.nameAr} width={112} onOpen={() => say(`فتحنا ${s.nameAr}`)} />)}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {page === 'home' && <div className="tmo-topedge"><ScrollEdge edge="top" /></div>}

      <div className="tmo-tabbar">
        <TabBar
          items={TABS}
          current={tab}
          onSelect={go}
          minimized={minimized}
          searching={searching}
          query={query}
          onQuery={setQuery}
          onSearch={() => { setMenu(false); setSearching(true); setMinimized(false) }}
          onCloseSearch={() => { setSearching(false); setQuery('') }}
          onExpand={() => { setMinimized(false); scroller.current?.scrollTo({ top: 0, behavior: 'smooth' }) }}
        />
      </div>

      {menu && <span className="tmo-catch" onClick={() => setMenu(false)} aria-hidden />}
      <GlassMenu
        className="tmo-menu"
        open={menu && page === 'sport'}
        origin="top-end"
        items={[
          { id: 'cast', label: 'اعرض على الشاشة', icon: 'cast' },
          { id: 'calendar', label: 'أضف للتقويم', icon: 'calendar' },
          { id: 'alerts', label: notify ? 'أوقف التنبيهات' : 'فعّل التنبيهات', icon: 'bell' },
          { id: 'stats', label: 'شوف الإحصائيات', icon: 'statistics' },
        ]}
        onSelect={(id) => {
          setMenu(false)
          if (id === 'alerts') { setNotify((n) => !n); say(notify ? 'أوقفنا التنبيهات' : 'بننبهك مع كل هدف') }
          else say({ cast: 'نبحث عن شاشة قريبة', calendar: 'أضفنا المباراة لتقويمك', stats: 'الإحصائيات قريبًا' }[id] ?? '')
        }}
      />

      <Sheet open={seasonSheet} onClose={() => setSeasonSheet(false)} label="اختر الموسم">
        <SheetTop title="الموسم" onGrabber={() => setSeasonSheet(false)} onClose={() => setSeasonSheet(false)} />
        <div className="tmo-sheet-body">
          <GlassPicker className="tmo-picker" items={SEASONS} value={pickedSeason} onSelect={setPickedSeason} />
        </div>
        <SheetActions primary="اعرض الموسم" onPrimary={() => { setSeason(pickedSeason); setSeasonSheet(false); say(`نعرض موسم ${pickedSeason}`) }} />
      </Sheet>

      <Sheet open={!!clip} onClose={() => setClipSheet(null)} glass label="خيارات المقطع">
        <SheetTop title={clip?.title} titleStart onGrabber={() => setClipSheet(null)} onClose={() => setClipSheet(null)} flatClose />
        <div className="tmo-sheet-body">
          <GlassMenu
            className="tmo-sheet-menu"
            items={[
              { id: 'save', label: 'احفظ للمشاهدة لاحقًا', icon: 'bookmark' },
              { id: 'share', label: 'شارك المقطع', icon: 'share' },
              { id: 'hide', label: 'ما يهمني هذا المحتوى', icon: 'eye-off' },
            ]}
            onSelect={(id) => {
              setClipSheet(null)
              say({ save: 'حفظناه في قائمتك', share: 'نسخنا رابط المقطع', hide: 'بنقلل من هذا المحتوى' }[id] ?? '')
            }}
          />
        </div>
        <div className="tmo-sheet-end" />
      </Sheet>

      <Sheet open={message} onClose={() => setMessage(false)} variant="floating" scrim={45} label="التنبيهات">
        <MessageSheet
          icon="bell"
          title="لا تفوّتك الأهداف"
          description="نرسل لك تنبيه مع كل هدف وفي نهاية كل مباراة لأنديتك المفضّلة."
          primary={notify ? 'أوقف التنبيهات' : 'فعّل التنبيهات'}
          secondary="مو الحين"
          onPrimary={() => { setNotify((n) => !n); setMessage(false); say(notify ? 'أوقفنا التنبيهات' : 'فعّلنا التنبيهات') }}
          onSecondary={() => setMessage(false)}
          onClose={() => setMessage(false)}
        />
      </Sheet>

      <GlassAlert
        open={alert}
        title="تبي تسجّل الخروج؟"
        description="بتحتاج تدخل رقمك مرة ثانية عشان تكمّل المشاهدة."
        cancel="تراجع"
        confirm="سجّل الخروج"
        onCancel={() => setAlert(false)}
        onConfirm={() => { setAlert(false); say('سجّلت الخروج') }}
      />

      <Toast show={!!toast} className="tmo-toast">{toast ?? ''}</Toast>
    </div>
  )
}

function Side() {
  const [padTab, setPadTab] = useState('home')
  const [widget, setWidget] = useState<'default' | 'opta'>('default')
  const [left, setLeft] = useState(9 * 60 + 27)
  useEffect(() => {
    const id = window.setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <div className="tmo-side">
      <div className="tmo-side__group">
        <span className="tmo-side__label">شريط التبويب على iPad</span>
        <div className="tmo-pad">
          <TabletTabBar current={padTab} onSelect={setPadTab} />
        </div>
      </div>
      <div className="tmo-side__group">
        <span className="tmo-side__label">ودجت المباراة على الشاشة الرئيسية · اضغطه</span>
        <div className="tmo-home">
          <MatchWidget
            home={ITTIHAD}
            away={AHLI}
            mark={RSL}
            variant={widget}
            caption={widget === 'default' ? 'يبدأ الشوط الثاني بعد' : 'استراحة'}
            countdown={`${Math.floor(left / 60)}:${pad(left % 60)}`}
            score={[2, 2]}
            timeline={<MatchTimeline minute={45} events={EVENTS.filter((e) => e.minute <= 45)} />}
            onOpen={() => setWidget((w) => (w === 'default' ? 'opta' : 'default'))}
          />
        </div>
      </div>
    </div>
  )
}
