import { useEffect, useState, type ReactNode } from 'react'
import {
  ActionForm, CarouselDots, DeviceItem, EmptyState, LeagueCard, MatchCard, NavItem, OtpField, RadioCard, ShowCard, Stage, ThmInput,
  useSteps,
} from '../../kit'
import {
  ActionFormModal, AlertBanner, DropdownItem, DropdownMenu, HeroClub, HeroMatch, HeroShow, LanguageSwitch, MessageDialog,
  ModalLayer, PaymentCardRow, SettingsSidebar, SiteFooter, SiteHeader, SubscriptionCard, TransactionsTable, WebClubCard,
  WebHero, WebModal, WebPlayerBar, WebPlayerHeader, WebRail, WebVideoCard, type AlertType, type SubscriptionState, type Transaction,
} from '../../kit/tds/web'
import { club, league, show, type ClubId, type ShowId } from '../../assets/thmanyah'
import './web.css'

// Thmanyah on the web, as a working desktop page at 1280: the TDS Web
// library (kit/tds/web) on top of the master parts. Scroll and the header
// turns black; the hero pages its slides; rails page with their arrows;
// cards open the web player (left to right, the rail grows on hover, the
// volume opens on hover). «الدخول» signs in through the Action Form modal
// (the test code is 123456); the avatar opens the menu, and the menu opens
// settings: the sidebar, alerts, the subscription card's states (change the
// plan in the container modal, cancel through the message dialog), the
// payment cards and the transactions table. Arabic, right to left, dark.

type Page = 'home' | 'sport' | 'shows' | 'club' | 'settings'
type Section = 'profile' | 'subscriptions' | 'devices' | 'general' | 'help'
type Overlay = null | 'login' | 'cancel' | 'plan' | 'signout' | 'country'
type PlayerState = { kind: 'video' | 'match'; title: string; cover: string; length: number }

const LINKS = ['الرئيسية', 'رياضة', 'برامج']
const LINK_PAGE: Page[] = ['home', 'sport', 'shows']

const SLIDES: { id: ShowId; meta: string[]; title: string; description: string }[] = [
  { id: 'fanjan', meta: ['بودكاست', 'حوار'], title: 'كيف نصنع وقتًا للقراءة في يوم مزدحم؟', description: 'حوار عن العادات الصغيرة التي تصنع قارئًا، وعن الكتب التي غيّرت طريقة تفكير ضيف الحلقة.' },
  { id: 'soqrat', meta: ['بودكاست', 'فلسفة'], title: 'لماذا نخاف من الملل؟', description: 'حوار طويل عن الملل وكيف صار الهروب منه عادة يومية، وما الذي نخسره حين لا نملّ أبدًا.' },
  { id: 'arbah', meta: ['بودكاست', 'مال وأعمال'], title: 'أرباح: كيف تبني عادة الادخار', description: 'خطوات عملية لادخار أول مبلغ، ومتى يكون الاستثمار خطوة صحيحة بعد الادخار.' },
]

const SHOWS: ShowId[] = ['fanjan', 'soqrat', 'arbah', 'jadi', 'tha-qal', 'sawalif-business', 'adam', 'wain-nakashat', 'murtadda', 'mansheet', 'riojay', 'kharij-al-taghtiya', 'thmanyah-asila', 'siyaq', 'tabkh-esterahat']
const FILMS: ShowId[] = ['book-of-sun', 'markab-farasan']

const CLUBS: { id: ClubId; color: string }[] = [
  { id: 'al-hilal', color: '#0e47a1' },
  { id: 'al-nassr', color: '#fedb00' },
  { id: 'al-ittihad', color: '#f6d80a' },
  { id: 'al-ahli', color: '#00653a' },
  { id: 'al-shabab', color: '#f2f2f2' },
  { id: 'al-qadsiah', color: '#b5121b' },
  { id: 'al-ettifaq', color: '#0f7a44' },
  { id: 'al-taawoun', color: '#f2c200' },
  { id: 'al-fateh', color: '#0b5d3a' },
]

const CONTINUE: { id: ShowId; title: string; left: string; progress: number }[] = [
  { id: 'soqrat', title: 'لماذا نخاف من الملل؟ حوار عن الوقت والانتباه', left: '34د', progress: 0.6 },
  { id: 'fanjan', title: 'كيف نصنع وقتًا للقراءة في يوم مزدحم؟', left: '12د', progress: 0.85 },
  { id: 'arbah', title: 'أرباح: كيف تبني عادة الادخار', left: '48د', progress: 0.3 },
  { id: 'jadi', title: 'جادي: ليلة الحسم في الدوري', left: '20د', progress: 0.5 },
  { id: 'tha-qal', title: 'ذا قال: ماذا بقي من الصحافة الورقية؟', left: '7د', progress: 0.92 },
]

const NEW_EPISODES: { id: ShowId; title: string; state: 'default' | 'live' | 'upcoming' | 'watched'; meta: string[]; label?: string }[] = [
  { id: 'sawalif-business', title: 'سوالف بزنس: بث مباشر مع مؤسسي المتاجر الناشئة', state: 'live', meta: ['الآن'] },
  { id: 'murtadda', title: 'مرتدة: تحليل الجولة الثلاثين من دوري روشن', state: 'upcoming', meta: ['اليوم 21:00'], label: '02:14:09' },
  { id: 'adam', title: 'آدم: رحلة إلى أقدم المكتبات في العالم العربي', state: 'watched', meta: ['58 دقيقة', 'قبل يومين'] },
  { id: 'siyaq', title: 'سياق: كيف تُصنع الأخبار التي نقرؤها كل صباح؟', state: 'default', meta: ['44 دقيقة', 'قبل 3 أيام'] },
  { id: 'mansheet', title: 'مانشيت: أسبوع الاقتصاد في عشر دقائق', state: 'default', meta: ['11 دقيقة', 'قبل أسبوع'] },
]

const LATEST: { id: ShowId; title: string; description: string; meta: string[] }[] = [
  { id: 'thmanyah-asila', title: 'ثمانية أسئلة مع كاتب سعودي عن الكتابة والعزلة', description: 'أسئلة قصيرة وأجوبة طويلة عن البدايات، والكتاب الذي لم يُكتب بعد.', meta: ['قبل يوم', '36 دقيقة'] },
  { id: 'kharij-al-taghtiya', title: 'خارج التغطية: قرية في الجبال بلا شبكة جوال', description: 'رحلة إلى مكان ما زال الناس فيه يتواعدون بالساعة لا بالرسائل.', meta: ['قبل يومين', '24 دقيقة'] },
  { id: 'tabkh-esterahat', title: 'طبخ استراحات: كبسة الحاشي على الحطب', description: 'الوصفة كاملة من التتبيلة إلى التقديم، مع أسرار الطبخ على نار هادئة.', meta: ['قبل 4 أيام', '18 دقيقة'] },
  { id: 'riojay', title: 'ريوجاي: موسيقى من الشارع إلى المسرح', description: 'كيف انتقل فنان من حفلات الأصدقاء إلى أول جولة له خارج المملكة.', meta: ['قبل أسبوع', '41 دقيقة'] },
]

const MATCHES = [
  { home: 'al-ahli', away: 'al-ittihad', score: [2, 2] as [number, number], status: 'live' as const, label: "67'" },
  { home: 'al-hilal', away: 'al-nassr', status: 'upcoming' as const, label: '21:00' },
  { home: 'al-shabab', away: 'al-qadsiah', score: [1, 0] as [number, number], status: 'ft' as const, label: 'انتهت' },
  { home: 'al-ettifaq', away: 'al-taawoun', status: 'upcoming' as const, label: '18:30' },
  { home: 'al-fateh', away: 'al-hilal', status: 'upcoming' as const, label: '20:00' },
] satisfies { home: ClubId; away: ClubId; score?: [number, number]; status: 'live' | 'upcoming' | 'ft'; label: string }[]

const SECTIONS = [
  { id: 'profile', icon: 'user', label: 'إدارة الملف الشخصي' },
  { id: 'subscriptions', icon: 'subscription', label: 'إدارة الاشتراكات' },
  { id: 'devices', icon: 'devices', label: 'الأجهزة المتصلة' },
  { id: 'general', icon: 'settings', label: 'إعدادات عامة' },
  { id: 'help', icon: 'question-mark-circle', label: 'مركز المساعدة' },
] as const

const TRANSACTIONS: Transaction[] = [
  { date: '14 مارس 2026', total: 70, status: 'failed' },
  { date: '14 فبراير 2026', total: 35, was: 70, status: 'paid' },
  { date: '14 يناير 2026', voucher: true, status: 'paid' },
  { date: '14 ديسمبر 2025', total: 70, status: 'paid' },
  { date: '14 نوفمبر 2025', total: 70, status: 'refunded' },
]

const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default function ThmWeb() {
  const steps = useSteps()
  const [toast, setToast] = useState<string | null>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[2000, () => setToast(null)]])
  }

  const [page, setPage] = useState<Page>('home')
  const [clubId, setClubId] = useState<ClubId>('al-ittihad')
  const [scrolled, setScrolled] = useState(false)
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null)
  const go = (p: Page) => {
    setPage(p)
    setMenu(false)
    scroller?.scrollTo({ top: 0 })
  }

  // Account
  const [user, setUser] = useState<{ initial: string; name: string } | null>(null)
  const [menu, setMenu] = useState(false)
  const [lang, setLang] = useState<'ar' | 'en'>('ar')
  const [overlay, setOverlay] = useState<Overlay>(null)
  const [email, setEmail] = useState('')
  const [codeSent, setCodeSent] = useState(false)
  const [otp, setOtp] = useState('')
  const [otpError, setOtpError] = useState(false)
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  const closeLogin = () => { setOverlay(null); setCodeSent(false); setOtp(''); setOtpError(false) }
  const verify = (code: string) => {
    if (code !== '123456') return setOtpError(true)
    setUser({ initial: 'ع', name: 'عبدالرحمن' })
    closeLogin()
    say('أهلًا عبدالرحمن، سجّلت دخولك')
  }

  // Search
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const q = query.trim()
  const showHits = q ? SHOWS.filter((id) => show(id).nameAr.includes(q)) : []
  const clubHits = q ? CLUBS.filter((c) => club(c.id).nameAr.includes(q)) : []
  const closeSearch = () => { setSearchOpen(false); setQuery('') }

  // Hero carousel
  const [slide, setSlide] = useState(0)
  const nextSlide = () => setSlide((s) => (s + 1) % SLIDES.length)

  // Player
  const [player, setPlayer] = useState<PlayerState | null>(null)
  const [playing, setPlaying] = useState(true)
  const [at, setAt] = useState(0.2)
  const [live, setLive] = useState(true)
  const [volume, setVolume] = useState(0.7)
  const [muted, setMuted] = useState(false)
  const open = (p: PlayerState, start = 0.2) => {
    setPlayer(p)
    setAt(start)
    setPlaying(true)
    setLive(p.kind === 'match')
  }
  useEffect(() => {
    if (!player || !playing) return
    const id = window.setInterval(() => {
      if (!(player.kind === 'match' && live)) setAt((a) => Math.min(1, a + 1 / player.length))
    }, 1000)
    return () => window.clearInterval(id)
  }, [player, playing, live])
  useEffect(() => {
    if (!player) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setPlayer(null) }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [player])
  const playShow = (id: ShowId, title: string, start = 0.2) => open({ kind: 'video', title, cover: show(id).src, length: 33 * 60 + 12 }, start)
  const playMatch = (home: ClubId, away: ClubId) => open({ kind: 'match', title: `مباراة ${club(home).nameAr} ضد ${club(away).nameAr}`, cover: show('jadi').src, length: 95 * 60 })

  // Settings
  const [section, setSection] = useState<Section>('subscriptions')
  const [done, setDone] = useState(6)
  const [country, setCountry] = useState('')
  const [profileSaved, setProfileSaved] = useState(false)
  const [sub, setSub] = useState<SubscriptionState>('subscribed')
  const [plan, setPlan] = useState<'basic' | 'premium'>('basic')
  const [draftPlan, setDraftPlan] = useState<'basic' | 'premium'>('basic')
  const [defaultCard, setDefaultCard] = useState<'visa' | 'mada'>('visa')
  const [cards, setCards] = useState<('visa' | 'mada')[]>(['visa', 'mada'])
  const [cardMenu, setCardMenu] = useState<'visa' | 'mada' | null>(null)
  const [alert, setAlert] = useState<{ type: AlertType; title: string; description?: string } | null>({ type: 'error', title: 'ما قدرنا نجدد اشتراكك.', description: 'فيه مشكلة في بطاقتك (Visa - 0439)' })
  const [rows, setRows] = useState(TRANSACTIONS)
  const [devices, setDevices] = useState(['تلفزيون الصالة', 'iPad'])
  const [autoplay, setAutoplay] = useState(true)
  const [notify, setNotify] = useState(false)
  const failing = alert?.type === 'error'
  const renew = () => {
    setRows((r) => [{ date: '4 نوفمبر 2026', total: plan === 'premium' ? 70 : 35, status: 'paid' }, ...r])
    setAlert({ type: 'success', title: 'جدّدنا اشتراكك.', description: 'دفعنا من بطاقتك مدى (7781) وأرسلنا الفاتورة إلى بريدك.' })
  }
  const retry = () => {
    setAlert({ type: 'warning', title: 'نحاول نجدد اشتراكك...', description: 'لا تغلق الصفحة، ما ياخذ إلا ثواني.' })
    steps([[1400, () => (defaultCard === 'mada' ? renew() : setAlert({ type: 'error', title: 'ما قدرنا نجدد اشتراكك.', description: 'فيه مشكلة في بطاقتك (Visa - 0439)' }))]])
  }
  const makeDefault = (card: 'visa' | 'mada') => {
    setDefaultCard(card)
    setCardMenu(null)
    if (card === 'mada' && failing) {
      setAlert({ type: 'info', title: 'صارت بطاقة مدى (7781) هي الافتراضية.', description: 'أعد المحاولة لتجديد اشتراكك بها.' })
    } else say('حدّثنا البطاقة الافتراضية')
  }
  const openSettings = (s: Section) => {
    setSection(s)
    go('settings')
  }

  const crest = (id: ClubId) => club(id).src

  const header = (
    <SiteHeader
      className="tw-header"
      links={LINKS}
      active={page === 'settings' || page === 'club' ? undefined : LINK_PAGE.indexOf(page)}
      scrolled={scrolled || page === 'settings'}
      user={user ?? undefined}
      menuOpen={menu}
      searchOpen={searchOpen}
      searchValue={query}
      onLogo={() => go('home')}
      onLink={(i) => go(LINK_PAGE[i])}
      onLogin={() => setOverlay('login')}
      onAvatar={() => setMenu((m) => !m)}
      onSearch={() => setSearchOpen(true)}
      onSearchChange={setQuery}
      onSearchSubmit={() => q && say(`ابحث عن «${q}»`)}
      onSearchCancel={closeSearch}
      searchResults={q && (
            <DropdownMenu width={383}>
              {showHits.length + clubHits.length === 0 && <span className="tw-empty">ما لقينا شيئًا لـ«{q}»</span>}
              {showHits.slice(0, 4).map((id) => (
                <DropdownItem key={id} icon="series" label={show(id).nameAr} onSelect={() => { closeSearch(); playShow(id, `${show(id).nameAr}: الحلقة الأخيرة`) }} />
              ))}
              {clubHits.slice(0, 4).map((c) => (
                <DropdownItem key={c.id} crest={crest(c.id)} label={club(c.id).nameAr} onSelect={() => { closeSearch(); setClubId(c.id); go('club') }} />
              ))}
            </DropdownMenu>
      )}
      menu={menu && (
        <DropdownMenu onClose={() => setMenu(false)}>
          <DropdownItem icon="settings" label="الإعدادات" onSelect={() => openSettings('profile')} />
          <DropdownItem icon="subscription" label="إدارة الاشتراكات" onSelect={() => openSettings('subscriptions')} />
          <DropdownItem icon="devices" label="الأجهزة المتصلة" onSelect={() => openSettings('devices')} />
          <DropdownItem icon="globe" label="اللغة" end={<LanguageSwitch value={lang} onChange={(l) => { setLang(l); if (l === 'en') say('النسخة الإنجليزية قريبًا') }} />} />
          <DropdownItem icon="log-out" label="سجّل الخروج" onSelect={() => { setMenu(false); setOverlay('signout') }} />
        </DropdownMenu>
      )}
    />
  )

  const footer = (
    <SiteFooter
      onLink={(i) => say(['عن ثمانية', 'التواصل', 'تفعيل القسائم', 'سياسة الخصوصية', 'شروط الاستخدام', 'اسأل ثمانية'][i])}
      onLanguage={() => say('النسخة الإنجليزية قريبًا')}
      onSocial={(id) => say(`ثمانية على ${id === 'x' ? 'إكس' : id === 'youtube' ? 'يوتيوب' : id === 'facebook' ? 'فيسبوك' : 'إنستقرام'}`)}
    />
  )

  const showsRail = (title: string) => (
    <WebRail title={title} link="عرض الكل" onLink={() => go('shows')} arrowHeight={236}>
      {SHOWS.map((id) => (
        <ShowCard key={id} web width={189} src={show(id).src} alt={show(id).nameAr} onOpen={() => playShow(id, `${show(id).nameAr}: الحلقة الأخيرة`)} />
      ))}
    </WebRail>
  )
  const clubsRail = (
    <WebRail title="الأندية" arrowHeight={142}>
      {CLUBS.map((c) => (
        <WebClubCard key={c.id} crest={crest(c.id)} name={club(c.id).nameAr} color={c.color} onOpen={() => { setClubId(c.id); go('club') }} />
      ))}
    </WebRail>
  )
  const matchesRail = (title: string) => (
    <WebRail title={title} link="عرض الكل" onLink={() => go('sport')}>
      {MATCHES.map((m, i) => (
        <span key={i} className="tw-match">
          <MatchCard
            size="web"
            home={{ name: club(m.home).nameAr, crest: crest(m.home) }}
            away={{ name: club(m.away).nameAr, crest: crest(m.away) }}
            score={'score' in m ? m.score : undefined}
            status={m.status}
            label={m.label}
            date="الأربعاء 4 نوفمبر"
            league="دوري روشن السعودي"
            onOpen={() => (m.status === 'upcoming' ? say(`ذكّرناك بمباراة ${club(m.home).nameAr} و${club(m.away).nameAr}`) : playMatch(m.home, m.away))}
          />
        </span>
      ))}
    </WebRail>
  )
  const episodesRail = (
    <WebRail title="حلقات جديدة" arrowHeight={179}>
      {NEW_EPISODES.map((e) => (
        <WebVideoCard
          key={e.id}
          src={show(e.id).src}
          title={e.title}
          state={e.state}
          meta={e.meta}
          label={e.label}
          onOpen={() => (e.state === 'upcoming' ? say('ذكّرناك بالحلقة قبل موعدها') : e.state === 'live' ? open({ kind: 'match', title: e.title, cover: show(e.id).src, length: 3600 }) : playShow(e.id, e.title))}
        />
      ))}
    </WebRail>
  )

  const slideShow = SLIDES[slide]
  let content: ReactNode
  if (page === 'home') {
    content = (
      <>
        <WebHero cover={show(slideShow.id).src} coverPosition="50% 30%" dots={<CarouselDots at={slide / (SLIDES.length - 1)} onPrev={() => setSlide((s) => (s + SLIDES.length - 1) % SLIDES.length)} onNext={nextSlide} />}>
          <HeroShow
            key={slideShow.id}
            logo={show(slideShow.id).logo}
            logoAlt={show(slideShow.id).nameAr}
            meta={slideShow.meta}
            title={slideShow.title}
            description={slideShow.description}
            onWatch={() => playShow(slideShow.id, slideShow.title, 0)}
            onNext={nextSlide}
          />
        </WebHero>
        <div className="tw-main">
          {user && (
            <WebRail title="أكمل المشاهدة" arrowHeight={179}>
              {CONTINUE.map((c) => (
                <WebVideoCard key={c.id} src={show(c.id).src} title={c.title} state="continue" label={c.left} progress={c.progress} onOpen={() => playShow(c.id, c.title, c.progress)} />
              ))}
            </WebRail>
          )}
          {matchesRail('مباريات اليوم')}
          {episodesRail}
          {showsRail('برامج ثمانية')}
          {clubsRail}
          <section className="tw-latest">
            <span className="tw-h2">أحدث الحلقات</span>
            <div className="tw-latest__grid">
              {LATEST.map((l) => (
                <WebVideoCard key={l.id} layout="horizontal" src={show(l.id).src} title={l.title} description={l.description} meta={l.meta} onOpen={() => playShow(l.id, l.title, 0)} />
              ))}
            </div>
          </section>
        </div>
      </>
    )
  } else if (page === 'sport') {
    content = (
      <>
        <WebHero page="match" cover={show('jadi').src} coverPosition="50% 20%">
          <HeroMatch
            status="live"
            home={{ name: 'الأهلي', crest: crest('al-ahli'), score: 2 }}
            away={{ name: 'الاتحاد', crest: crest('al-ittihad'), score: 2 }}
            meta="دوري روشن السعودي · الجولة 30 · الأربعاء، 4 نوفمبر"
            onWatch={() => playMatch('al-ahli', 'al-ittihad')}
          />
        </WebHero>
        <div className="tw-main">
          {matchesRail('مباريات الجولة')}
          {clubsRail}
          <WebRail title="البطولات" arrowHeight={282} arrows={false}>
            {(['roshn-saudi-league', 'kings-cup', 'saudi-super-cup', 'first-division', 'italian-super-cup'] as const).map((id) => (
              <LeagueCard key={id} className="tw-league" width={188} src={league(id).src} name={league(id).nameAr} season="2025 - 2026" onOpen={() => say(`صفحة ${league(id).nameAr}`)} />
            ))}
          </WebRail>
        </div>
      </>
    )
  } else if (page === 'shows') {
    content = (
      <>
        <WebHero page="show" cover={show('murtadda').src} coverPosition="50% 25%">
          <HeroShow
            live
            logo={show('murtadda').logo}
            logoAlt="مرتدة"
            meta={['برنامج', 'رياضة', '2025']}
            subscribers
            description="برنامج رياضي يومي يقرأ ما وراء النتيجة: الأرقام، القرارات، والقصص التي لا تظهر في الملخص."
            onWatch={() => open({ kind: 'match', title: 'مرتدة: البث المباشر', cover: show('murtadda').src, length: 3600 })}
          />
        </WebHero>
        <div className="tw-main">
          {showsRail('كل البرامج')}
          <WebRail title="أفلام" arrows={false}>
            {FILMS.map((id) => (
              <ShowCard key={id} web width={162} style={{ aspectRatio: '2 / 3' }} src={show(id).src} alt={show(id).nameAr} onOpen={() => playShow(id, show(id).nameAr, 0)} />
            ))}
          </WebRail>
          {episodesRail}
        </div>
      </>
    )
  } else if (page === 'club') {
    const c = CLUBS.find((x) => x.id === clubId)!
    content = (
      <>
        <WebHero page="club" glow={`${c.color}66`}>
          <HeroClub crest={crest(clubId)} name={club(clubId).nameAr} />
        </WebHero>
        <div className="tw-main">
          {matchesRail(`مباريات ${club(clubId).nameAr}`)}
          {episodesRail}
          {clubsRail}
        </div>
      </>
    )
  } else {
    content = (
      <div className="tw-settings">
        <SettingsSidebar
          className="tw-sidebar"
          user={{ name: user?.name ?? 'عبدالرحمن', phone: '+966556989440', initial: 'أ', subscribed: sub === 'subscribed' }}
          completion={done < 8 ? { done, total: 8, eyebrow: `قربت تخلص، باقي ${8 - done === 1 ? 'خطوة' : 'خطوتين'} بس!`, title: 'أضف دولتك لإكمال ملفك.' } : undefined}
          sections={SECTIONS.map((s) => ({ ...s, dot: s.id === 'subscriptions' && failing }))}
          selected={section}
          onUser={() => setSection('profile')}
          onCompletion={() => setOverlay('country')}
          onSelect={(id) => setSection(id as Section)}
          onFooter={(i) => (i === 0 ? say('شروط الاستخدام') : setSection('help'))}
        />
        <div className="tw-panel">
          {section === 'profile' && (
            <>
              <span className="tw-h1">إدارة الملف الشخصي</span>
              {!country ? (
                <AlertBanner type="info" title="ملفك ناقص خطوتين." description="أضف دولتك لنقترح عليك المباريات والبرامج القريبة منك." primary="أضف دولتك" onPrimary={() => setOverlay('country')} />
              ) : profileSaved && <AlertBanner type="success" title="حفظنا تغييراتك." description={`دولتك: ${country}`} />}
              <div className="tw-list">
                <NavItem icon="user" title="الاسم" value={user?.name ?? 'عبدالرحمن'} onPress={() => say('تعديل الاسم')} />
                <NavItem icon="phone" title="رقم الجوال" value={<bdi>+966556989440</bdi>} onPress={() => say('تعديل رقم الجوال')} />
                <NavItem icon="location" title="الدولة" value={country || 'غير محددة'} onPress={() => setOverlay('country')} />
              </div>
            </>
          )}
          {section === 'subscriptions' && (
            <>
              <span className="tw-h1">إدارة الاشتراكات</span>
              {alert && (
                <AlertBanner
                  key={alert.type + alert.title}
                  type={alert.type}
                  title={alert.title}
                  description={alert.description}
                  secondary={alert.type === 'error' || alert.type === 'info' ? 'أعد المحاولة' : undefined}
                  primary={alert.type === 'error' ? 'حدّث طريقة الدفع' : undefined}
                  onSecondary={retry}
                  onPrimary={() => makeDefault('mada')}
                />
              )}
              <SubscriptionCard
                state={sub}
                plan={plan}
                renews="يتجدد اشتراكك في 31 مايو 2026."
                note="إذا جددت اشتراكك الآن: يبدأ اشتراكك الجديد بـ 35 ر.س فور انتهاء الاشتراك الحالي في 31 مايو 2026."
                onChangePlan={() => { setDraftPlan(plan); setOverlay('plan') }}
                onCancel={() => setOverlay('cancel')}
                onSubscribe={() => { setSub('subscribed'); setAlert({ type: 'success', title: 'رجع اشتراكك.', description: 'يتجدد تلقائيًا في 31 مايو 2026.' }) }}
              />
              <span className="tw-h2">طرق الدفع</span>
              <div className="tw-cards">
                {cards.map((card) => (
                  <div key={card} className="tw-card-row">
                    <PaymentCardRow
                      brand={card === 'visa' ? 'VISA' : 'mada'}
                      last4={card === 'visa' ? '0439' : '7781'}
                      status={defaultCard === card ? 'default' : card === 'visa' && failing ? 'expired' : undefined}
                      onMore={() => setCardMenu((m) => (m === card ? null : card))}
                    />
                    {cardMenu === card && (
                      <DropdownMenu className="tw-card-menu" width={220} onClose={() => setCardMenu(null)}>
                        <DropdownItem icon="check" label="اجعلها الافتراضية" selected={defaultCard === card} onSelect={() => makeDefault(card)} />
                        <DropdownItem icon="trash" label="احذف البطاقة" onSelect={() => {
                          setCardMenu(null)
                          if (defaultCard === card) return say('اختر بطاقة افتراضية غيرها أولًا')
                          setCards((c) => c.filter((x) => x !== card))
                          say('حذفنا البطاقة')
                        }} />
                      </DropdownMenu>
                    )}
                  </div>
                ))}
              </div>
              <span className="tw-h2">سجل المدفوعات</span>
              <TransactionsTable rows={rows} onDownload={(i) => say(`نزّلنا فاتورة ${rows[i].date}`)} />
            </>
          )}
          {section === 'devices' && (
            <>
              <span className="tw-h1">الأجهزة المتصلة</span>
              <div className="tw-list tw-list--loose">
                <DeviceItem current device="desktop" name="Chrome على Mac" />
                {devices.map((d) => (
                  <DeviceItem key={d} device={d === 'iPad' ? 'tablet' : 'tv'} name={d} meta="آخر نشاط قبل يومين" onRemove={() => { setDevices((l) => l.filter((x) => x !== d)); say(`أزلنا ${d}`) }} />
                ))}
              </div>
            </>
          )}
          {section === 'general' && (
            <>
              <span className="tw-h1">إعدادات عامة</span>
              <div className="tw-list">
                <NavItem icon="play" title="شغّل الحلقة التالية تلقائيًا" toggle on={autoplay} onPress={() => setAutoplay((v) => !v)} />
                <NavItem icon="bell" title="نبّهني قبل المباريات" toggle on={notify} onPress={() => setNotify((v) => !v)} />
                <NavItem icon="globe" title="اللغة" value={lang === 'ar' ? 'العربية' : 'English'} onPress={() => { setLang((l) => (l === 'ar' ? 'en' : 'ar')); say('بدّلنا اللغة') }} />
              </div>
            </>
          )}
          {section === 'help' && (
            <EmptyState icon="question-mark-circle" title="نساعدك؟" body="اكتب لنا سؤالك ونرد عليك خلال يوم عمل." action="تواصل معنا" onAction={() => say('فتحنا محادثة مع الدعم')} />
          )}
        </div>
      </div>
    )
  }

  return (
    <Stage interactive width={1280} height={800} className="tw">
      {() => (
        <div className="tw-frame">
          <div className="tw-scroll" ref={setScroller} onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 8)}>
            <div className="tw-sticky">{header}</div>
            {content}
            {footer}
          </div>


          {player && (
            <div className="tw-player">
              <img className="tw-player__art" src={player.cover} alt="" />
              <span className="tw-player__fade" />
              <WebPlayerHeader title={player.title} onBack={() => setPlayer(null)} onAction={(a) => (a === 'close' ? setPlayer(null) : say('صورة داخل صورة'))} />
              {!playing && <span className="tw-player__paused">متوقف مؤقتًا</span>}
              <WebPlayerBar
                kind={player.kind}
                at={at}
                playing={playing}
                live={live}
                volume={volume}
                muted={muted}
                time={`${clock(at * player.length)} / ${clock(player.length)}`}
                onSeek={(v) => { setAt(v); setLive(false) }}
                onPlayPause={() => setPlaying((p) => !p)}
                onRewind={() => { setLive(false); setAt((a) => Math.max(0, a - 15 / player.length)) }}
                onForward={() => setAt((a) => Math.min(1, a + 15 / player.length))}
                onBackToLive={() => { setLive(true); setAt(1) }}
                onVolume={(v) => { setVolume(v); setMuted(v === 0) }}
                onMute={() => setMuted((m) => !m)}
                onAction={(a) => say(a === 'quality' ? 'الجودة: تلقائية' : 'ملء الشاشة')}
              />
            </div>
          )}

          <ModalLayer open={overlay === 'login'} onClose={closeLogin}>
            <ActionFormModal onClose={closeLogin}>
              {!codeSent ? (
                <ActionForm
                  size="lg"
                  title="سجّل دخولك"
                  description="اكتب بريدك الإلكتروني ونرسل لك رمز الدخول."
                  field={<ThmInput type="email" size="lg" value={email} placeholder="ana@thmanyah.com" onChange={setEmail} onSubmit={() => emailOk && setCodeSent(true)} />}
                  action="أرسل الرمز"
                  ready={emailOk}
                  onAction={() => setCodeSent(true)}
                  secondary="تراجع"
                  onSecondary={closeLogin}
                />
              ) : (
                <ActionForm
                  size="lg"
                  title="اكتب رمز الدخول"
                  description={<>أرسلناه إلى <bdi>{email}</bdi>. الرمز للتجربة: 123456</>}
                  field={<OtpField digits={otp} error={otpError ? 'الرمز غير صحيح، جرّب مرة ثانية.' : undefined} onChange={(d) => { setOtp(d); setOtpError(false) }} onComplete={verify} />}
                  action="تحقق"
                  ready={otp.length === 6 && !otpError}
                  onAction={() => verify(otp)}
                  secondary="غيّر البريد"
                  onSecondary={() => { setCodeSent(false); setOtp(''); setOtpError(false) }}
                />
              )}
            </ActionFormModal>
          </ModalLayer>

          <ModalLayer open={overlay === 'cancel'} onClose={() => setOverlay(null)}>
            <MessageDialog
              icon="warning"
              title="متأكد تبي تلغي اشتراكك؟"
              body="يبقى اشتراكك فعّالًا حتى 31 مايو 2026، وبعدها تتوقف المباريات والحلقات الحصرية."
              primary="ألغِ الاشتراك"
              danger
              secondary="تراجع"
              onPrimary={() => { setSub('canceled'); setOverlay(null); setAlert(null); say('ألغينا اشتراكك') }}
              onSecondary={() => setOverlay(null)}
              onClose={() => setOverlay(null)}
            />
          </ModalLayer>

          <ModalLayer open={overlay === 'signout'} onClose={() => setOverlay(null)}>
            <MessageDialog
              alignment="center"
              icon="log-out"
              title="تسجّل خروجك؟"
              body="تقدر ترجع متى ما بغيت ببريدك الإلكتروني."
              primary="سجّل الخروج"
              secondary="تراجع"
              onPrimary={() => { setUser(null); setOverlay(null); go('home'); say('سجّلت خروجك') }}
              onSecondary={() => setOverlay(null)}
            />
          </ModalLayer>

          <ModalLayer open={overlay === 'plan'} onClose={() => setOverlay(null)}>
            <WebModal
              title="غيّر خطة اشتراكك"
              description="تبدأ الخطة الجديدة من تاريخ التجديد القادم، 31 مايو 2026."
              line
              primary="احفظ الخطة"
              secondary="تراجع"
              ready={draftPlan !== plan}
              onPrimary={() => { setPlan(draftPlan); setOverlay(null); say(draftPlan === 'premium' ? 'صارت خطتك المميزة' : 'صارت خطتك الأساسية') }}
              onSecondary={() => setOverlay(null)}
              onClose={() => setOverlay(null)}
            >
              <div className="tw-stack" role="radiogroup">
                <RadioCard checked={draftPlan === 'basic'} label="الأساسية" hint={<>35 ر.س في الشهر · جهاز واحد بدقة <bdi>1080p</bdi></>} onSelect={() => setDraftPlan('basic')} />
                <RadioCard checked={draftPlan === 'premium'} label="المميزة" hint={<>70 ر.س في الشهر · جهازان بدقة <bdi>4K</bdi> و<bdi>HDR</bdi></>} onSelect={() => setDraftPlan('premium')} />
              </div>
            </WebModal>
          </ModalLayer>

          <ModalLayer open={overlay === 'country'} onClose={() => setOverlay(null)}>
            <WebModal
              title="أضف دولتك"
              description="نستخدمها لنقترح عليك المباريات والبرامج القريبة منك."
              primary="احفظ التغييرات"
              secondary="تراجع"
              ready={!!country.trim()}
              onPrimary={() => { setDone(8); setProfileSaved(true); setOverlay(null); setSection('profile'); say('حفظنا دولتك') }}
              onSecondary={() => setOverlay(null)}
              onClose={() => setOverlay(null)}
            >
              <ThmInput label="الدولة" value={country} placeholder="السعودية" icon="location" onChange={setCountry} />
            </WebModal>
          </ModalLayer>

          <div className="tw-toast" data-show={toast ? '' : undefined} aria-live="polite">{toast}</div>
        </div>
      )}
    </Stage>
  )
}
