import {
  ActionForm, CardContent, Caption, CarouselDots, Checkbox, ClubCard, CompletionCard, DeviceItem, EmptyState, EventTally,
  FilterBar, FilterChip, FollowButton, Icon, LeadingVisual, LeagueCard, ListItem, MatchCard, MetaLine, MomentCard, NavItem,
  OptionItem, OtpField, PeriodMarker, PlaybackControls, PlayerBar, PlayerHeader, Radio, RadioCard, RefCard, SearchField,
  SectionTitle, ShowCard, Stage, StatusBadge, ThmAvatar, ThmBadge, ThmInput, Thumbnail, TimelineEvent, Toast, TopTenRank,
  UserInfo, VideoBadge, WatchButton, tap, useSteps,
} from '../../kit'
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { club, league, show } from '../../assets/thmanyah'
import './components.css'

// The TDS components in kit/tds/, rebuilt from the TDS Master File in Figma,
// as a working prototype: every control responds to a real click, tap or
// key. Filters filter, switches switch, fields take typing, the player plays
// and seeks, the live clock runs. Arabic, right to left, dark. A catalog,
// not a composition: look a part up here, then compose from a Thmanyah gold
// (thm-player, thm-paywall).

function Tile({ label, wide, pair, children }: { label: string; wide?: boolean; pair?: boolean; children: ReactNode }) {
  return (
    <section className="tds-tile" data-wide={wide || undefined} data-pair={pair || undefined}>
      <span className="tds-label">{label}</span>
      <div className="tds-body">{children}</div>
    </section>
  )
}

const ITTIHAD = club('al-ittihad').src
const HILAL = club('al-hilal').src
const NASSR = club('al-nassr').src
const AHLI = club('al-ahli').src

const LENGTH = 5400 // the match's length on the player, in seconds
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

const FILTERS = ['الكل', 'مباريات', 'بودكاست', 'أفلام']
const SPORTS = ['كرة القدم', 'دوري روشن', 'كأس الملك']
const QUALITY = ['قصوى', 'عالية', 'تلقائية']
const AUDIO = [
  { name: 'العربية', tag: 'عربـي' },
  { name: 'الإنجليزية', tag: 'EN' },
]
const RAILS = [show('fanjan').src, show('soqrat').src, show('arbah').src]

export default function ThmComponents() {
  const steps = useSteps()
  const [toast, setToast] = useState<string | null>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }

  // The live match clock and the player both run on one second tick
  const [matchClock, setMatchClock] = useState(67 * 60 + 12)
  const [playing, setPlaying] = useState(true)
  const [at, setAt] = useState(0.74)
  const [live, setLive] = useState(false)
  useEffect(() => {
    const id = window.setInterval(() => {
      setMatchClock((c) => c + 1)
      if (playing) setAt((a) => Math.min(1, a + 1 / LENGTH))
    }, 1000)
    return () => window.clearInterval(id)
  }, [playing])

  const [quality, setQuality] = useState(0)
  const [subs, setSubs] = useState(false)
  const [filter, setFilter] = useState(0)
  const [filter2, setFilter2] = useState(1)
  const [chips, setChips] = useState<number[]>([1])
  const [audio, setAudio] = useState(0)
  const [stadium, setStadium] = useState(true)
  const [slide, setSlide] = useState(0)
  const [following, setFollowing] = useState<string[]>(['league'])
  const [picked, setPicked] = useState<string[]>(['hilal'])

  const [phone, setPhone] = useState('')
  const [codeSent, setCodeSent] = useState(false)
  const [otp, setOtp] = useState('')
  const [otpError, setOtpError] = useState(false)
  const [name, setName] = useState('')

  const [remember, setRemember] = useState(true)
  const [terms, setTerms] = useState(false)
  const [plan, setPlan] = useState<'monthly' | 'yearly'>('monthly')
  const [method, setMethod] = useState<'mada' | 'card'>('mada')
  const [query, setQuery] = useState('')

  const [uhd, setUhd] = useState(true)
  const [alerts, setAlerts] = useState(5)
  const [done, setDone] = useState(6)
  const [devices, setDevices] = useState(['تلفزيون الصالة', 'iPad'])
  const [saved, setSaved] = useState(false)

  const digits = phone.replace(/\D/g, '')
  const shownSecond = Math.round(at * LENGTH)
  const results = query.trim()
    ? ['فنجان', 'سقراط', 'أرباح', 'جادي', 'ذا قال'].filter((x) => x.includes(query.trim()))
    : []

  return (
    <Stage interactive width={760} height={3760} className="tds">
      {() => (
        <div className="tds-grid">
          <Tile label="Section Title" wide>
            <SectionTitle size="lg" title="مباريات اليوم" link="عرض الكل" onLink={() => say('عرض كل المباريات')} />
            <SectionTitle size="md" title="أكمل المشاهدة" subtitle="من حيث توقفت" />
            <SectionTitle
              size="sm"
              title="بودكاستات مقترحة"
              button={following.includes('pods') ? 'تتابعها' : 'تابع'}
              buttonIcon={following.includes('pods') ? 'check' : 'plus'}
              onButton={() => setFollowing((f) => (f.includes('pods') ? f.filter((x) => x !== 'pods') : [...f, 'pods']))}
            />
            <SectionTitle size="sm" low title="آخر الحلقات" />
          </Tile>

          <Tile label="Match Card · mobile" wide pair>
            <MatchCard home={{ name: 'الاتحاد', crest: ITTIHAD }} away={{ name: 'الهلال', crest: HILAL }} score={[2, 1]} status="live" label={clock(matchClock)} date="الخميس 7 نوفمبر" league="دوري روشن السعودي" onOpen={() => say('فتح مباراة الاتحاد والهلال')} />
            <MatchCard home={{ name: 'النصر', crest: NASSR }} away={{ name: 'الأهلي', crest: AHLI }} score={[0, 0]} status="ft" label="انتهت" date="الأربعاء 6 نوفمبر" league="كأس الملك" onOpen={() => say('ملخص مباراة النصر والأهلي')} />
          </Tile>

          <Tile label="Match Card · web and tablet" wide>
            <MatchCard size="web" home={{ name: 'الاتحاد', crest: ITTIHAD }} away={{ name: 'الهلال', crest: HILAL }} status="upcoming" label="21:00" date="الجمعة 8 نوفمبر" league="دوري روشن السعودي" onOpen={() => say('ذكّرني بالمباراة')} />
            <MatchCard size="tablet" home={{ name: 'النصر', crest: NASSR }} away={{ name: 'الأهلي', crest: AHLI }} score={[1, 1]} status="live" label={clock(matchClock + 1500)} date="الخميس 7 نوفمبر" league="كأس الملك" onOpen={() => say('فتح مباراة النصر والأهلي')} />
          </Tile>

          <Tile label="Player · press play, drag the rail, try the settings" wide>
            <div className="tds-video">
              <PlayerHeader title="مباراة الاتحاد والشباب" subscription onBack={() => say('رجوع')} onAction={(a) => say(a === 'close' ? 'إغلاق المشغل' : a === 'airplay' ? 'AirPlay' : 'صورة داخل صورة')} />
              <PlaybackControls
                playing={playing}
                onPlayPause={() => setPlaying((p) => !p)}
                onRewind={() => { setLive(false); setAt((a) => Math.max(0, a - 15 / LENGTH)) }}
                onForward={() => setAt((a) => Math.min(1, a + 15 / LENGTH))}
              />
              {subs ? <Caption>ضيفي هذه الحلقة كاتب وباحث في السياسات الدولية.</Caption> : <span />}
              <PlayerBar
                mode={live ? 'live' : 'behind'}
                at={at}
                time={clock(shownSecond)}
                onSeek={(v) => { setLive(false); setAt(v) }}
                onBackToLive={() => { setLive(true); setAt(1) }}
                onSetting={(i) => (i === 0 ? setQuality((q) => (q + 1) % QUALITY.length) : i === 2 ? setSubs((v) => !v) : say('المعلق: فارس عوض'))}
                onMore={() => say('المزيد من الخيارات')}
                settings={[
                  { icon: 'quality', label: QUALITY[quality], hdr: quality === 0 },
                  { icon: 'volume-half', label: 'فارس عوض' },
                  { icon: 'translate', label: subs ? 'العربية' : 'مغلقة' },
                ]}
              />
            </div>
          </Tile>

          <Tile label="Thumbnail and content">
            <Thumbnail src={show('soqrat').src} badge={<VideoBadge kind="live" />} onOpen={() => say('تشغيل البث')} />
            <CardContent title="لماذا نخاف من الملل؟ حوار عن الوقت والانتباه" description="حوار طويل عن الملل وكيف صار الهروب منه عادة يومية." meta={['قبل يومين', '102 دقيقة']} subscription onMore={() => say('أضف للقائمة، شارك، نزّل')} />
          </Tile>

          <Tile label="Video state badges">
            <div className="tds-row">
              <VideoBadge kind="play" />
              <VideoBadge kind="live" />
              <VideoBadge kind="continue" label="34د" progress={0.6} />
              <VideoBadge kind="upcoming" label="23:59:59" />
            </div>
            <Thumbnail src={show('arbah').src} corner={16} badge={<VideoBadge kind="continue" label="34د" progress={0.6} />} onOpen={() => say('أكمل من 34:10')} />
            <CardContent compact title="أرباح: كيف تبني عادة الادخار" onMore={() => say('خيارات الحلقة')} />
          </Tile>

          <Tile label="Show, moment, top 10 · the dots page the rail">
            <div className="tds-row tds-row--end">
              <ShowCard src={RAILS[slide]} width={128} onOpen={() => say('فتح البرنامج')} />
              <MomentCard src={show('jadi').src} width={120} views="40K مشاهدة" title="لحظة الهدف الثاني" onOpen={() => say('تشغيل اللحظة')} />
              <span className="tds-top">
                <TopTenRank n={1} size="sm" />
                <ShowCard src={show('tha-qal').src} width={96} onOpen={() => say('الأول في السعودية اليوم')} />
              </span>
            </div>
            <CarouselDots at={slide === 0 ? 0 : 1} onPrev={() => setSlide((s) => (s + RAILS.length - 1) % RAILS.length)} onNext={() => setSlide((s) => (s + 1) % RAILS.length)} />
          </Tile>

          <Tile label="League and club · pick your clubs">
            <div className="tds-row tds-row--end">
              <LeagueCard src={league('roshn-saudi-league').src} width={130} name="دوري روشن" season="2025" onOpen={() => say('فتح الدوري')} />
              {[['hilal', HILAL, 'الهلال'], ['ittihad', ITTIHAD, 'الاتحاد']].map(([id, src, n]) => (
                <ClubCard key={id} src={src} name={n} selected={picked.includes(id)} onOpen={() => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))} />
              ))}
            </div>
            <ClubCard grid src={NASSR} name="النصر" selected={picked.includes('nassr')} onOpen={() => setPicked((p) => (p.includes('nassr') ? p.filter((x) => x !== 'nassr') : [...p, 'nassr']))} />
          </Tile>

          <Tile label="Filter">
            <FilterBar items={FILTERS} selected={filter} live={[1]} onSelect={setFilter} />
            <FilterBar items={FILTERS} selected={filter2} filled onSelect={setFilter2} />
            <div className="tds-row">
              {SPORTS.map((s, i) => (
                <FilterChip key={s} selected={chips.includes(i)} onToggle={() => setChips((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]))}>{s}</FilterChip>
              ))}
            </div>
          </Tile>

          <Tile label="Option Item">
            {AUDIO.map((a, i) => (
              <OptionItem key={a.tag} name={a.name} tag={a.tag} selected={audio === i} onChange={() => setAudio(i)} />
            ))}
            <OptionItem name="صوت الملعب" type="toggle" selected={stadium} subscription onChange={setStadium} />
            <OptionItem name="4K" type="toggle" disabled />
            <OptionItem name="الجودة التلقائية" type="icon" icon="quality" onChange={() => setQuality(2)} />
          </Tile>

          <Tile label="Action Form · type a 9-digit number">
            {!codeSent ? (
              <ActionForm
                title="أدخل رقم جوالك"
                description="نرسل لك رمز تحقق في رسالة نصية."
                field={<ThmInput type="phone" value={phone} placeholder="5XX XXX XXX" onChange={(v) => setPhone(v.replace(/[^\d ]/g, '').slice(0, 11))} onSubmit={() => digits.length === 9 && setCodeSent(true)} />}
                action="أرسل الرمز"
                ready={digits.length === 9}
                onAction={() => setCodeSent(true)}
              />
            ) : (
              <ActionForm
                title="أدخل رمز التحقق"
                description={<>أرسلناه إلى <bdi>+966 {phone}</bdi>. الرمز للتجربة: 123456</>}
                field={<OtpField digits={otp} error={otpError ? 'رمز خاطئ. يُرجى المحاولة مُجددًا' : undefined} onChange={(d) => { setOtp(d); setOtpError(false) }} onComplete={(d) => (d === '123456' ? say('تم التحقق') : setOtpError(true))} />}
                note={<>صلاحية رمز التفعيل:<bdi className="tds-faint">-2:00</bdi></>}
                action="تحقق"
                ready={otp.length === 6 && !otpError}
                onAction={() => (otp === '123456' ? say('تم التحقق') : setOtpError(true))}
                secondary="غيّر الرقم"
                onSecondary={() => { setCodeSent(false); setOtp(''); setOtpError(false) }}
              />
            )}
          </Tile>

          <Tile label="Input · label, hint, error">
            <ThmInput
              label="اسمك الكريم"
              value={name}
              placeholder="ادخل اسمك هنا من فضلك"
              icon="user"
              hint="يظهر اسمك في ملفك فقط."
              error={name.trim() === 'أحلام' ? 'هذا الاسم مستخدم، جرّب اسمًا آخر.' : undefined}
              onChange={setName}
            />
            <ThmInput label="البريد الإلكتروني" type="email" value="ana@thmanyah.com" disabled />
            <span className="tds-faint tds-note">جرّب «أحلام» لترى حالة الخطأ.</span>
          </Tile>

          <Tile label="Buttons" wide>
            <div className="tds-row">
              <span className="thm-btn" data-size="lg" {...tap(() => say('شاهد الآن'))}>شاهد الآن</span>
              <span className="thm-btn" {...tap(() => say('استمع'))}>استمع</span>
              <span className="thm-btn" data-variant="tertiary" {...tap(() => setSaved((s) => !s))}>{saved ? 'في قائمتك' : 'أضف للقائمة'}</span>
              <span className="thm-btn" data-variant="ghost" {...tap(() => say('لاحقًا'))}>لاحقًا</span>
              <span className="thm-btn" data-variant="danger" data-size="sm" {...tap(() => say('أُزيل'))}>إزالة</span>
              <span className="thm-btn" data-variant="disabled" data-size="sm" aria-disabled>متابعة</span>
              <span className="thm-btn" data-variant="subscribe" data-size="sm" {...tap(() => say('صفحة الاشتراك'))}>اشترك الآن</span>
              <span className="thm-btn" data-variant="tertiary-outline" data-size="icon" {...tap(() => say('نُسخ الرابط'), 'شارك')}><Icon name="share" size={20} /></span>
            </div>
            <div className="tds-row">
              <WatchButton progress={at} onClick={() => setPlaying(true)}>أكمل الحلقة 2</WatchButton>
            </div>
          </Tile>

          <Tile label="Badges and toasts">
            <div className="tds-row">
              <ThmBadge>جديد</ThmBadge>
              <ThmBadge color="red">مباشر</ThmBadge>
              <ThmBadge color="white" size="sm">4K</ThmBadge>
              <ThmBadge color="black" square size="sm">HDR</ThmBadge>
            </div>
            <div className="tds-row">
              <StatusBadge>قيد المراجعة</StatusBadge>
              <StatusBadge status="success" size="sm">مدفوع</StatusBadge>
              <StatusBadge status="danger" size="sm">فشل الدفع</StatusBadge>
              <StatusBadge status="warning" size="sm">ينتهي قريبًا</StatusBadge>
            </div>
            <div className="tds-row tds-toasts">
              <Toast show>تمت الإضافة إلى قائمتك</Toast>
              <Toast show data-tone="black" data-size="lg" action={<span {...tap(() => say('تم التراجع'))}>تراجع</span>}>حُذفت الحلقة</Toast>
            </div>
          </Tile>

          <Tile label="Checkbox, radio, search">
            <div className="tds-row">
              <Checkbox checked={remember} onChange={setRemember}>تذكرني</Checkbox>
              <Checkbox checked={terms} onChange={setTerms}>أوافق على الشروط</Checkbox>
            </div>
            <div className="tds-row" role="radiogroup">
              <Radio checked={plan === 'monthly'} label="شهري" hint="35 ر.س كل شهر" onSelect={() => setPlan('monthly')} />
              <Radio checked={plan === 'yearly'} label="سنوي" hint="وفّر شهرين" onSelect={() => setPlan('yearly')} />
            </div>
            <div className="tds-stack" role="radiogroup">
              <RadioCard checked={method === 'mada'} label="مدى" logos={<span className="tds-logo">mada</span>} onSelect={() => setMethod('mada')} />
              <RadioCard checked={method === 'card'} label="بطاقة ائتمانية" logos={<><span className="tds-logo">VISA</span><span className="tds-logo">MC</span></>} onSelect={() => setMethod('card')} />
            </div>
            <SearchField value={query} onChange={setQuery} onSubmit={() => say(`ابحث عن «${query}»`)} />
            {query.trim() && (
              <div className="tds-results">
                {results.length ? results.map((r) => <span key={r} className="tds-result" {...tap(() => say(`فتح ${r}`))}>{r}</span>) : <span className="tds-faint">لا نتائج لـ«{query}»</span>}
              </div>
            )}
          </Tile>

          <Tile label="List Item">
            <ListItem lead={<LeadingVisual type="club" src={HILAL} />} title="الهلال" subtitle="دوري روشن السعودي" onOpen={() => say('صفحة الهلال')}
              trailing={<FollowButton following={following.includes('hilal')} onClick={() => setFollowing((f) => (f.includes('hilal') ? f.filter((x) => x !== 'hilal') : [...f, 'hilal']))} />} />
            <ListItem lead={<LeadingVisual type="league" src={league('roshn-saudi-league').src} />} title="دوري روشن السعودي" subtitle="18 فريقًا" onOpen={() => say('صفحة الدوري')}
              trailing={<FollowButton following={following.includes('league')} onClick={() => setFollowing((f) => (f.includes('league') ? f.filter((x) => x !== 'league') : [...f, 'league']))} />} />
            <ListItem lead={<LeadingVisual type="player" rating={8.2} />} title="سالم الدوسري" number="29" subtitle="جناح" onOpen={() => say('صفحة اللاعب')} trailing={<EventTally events={[{ kind: 'goal', minute: "34'" }, { kind: 'yellow', minute: "61'" }]} />} />
            <ListItem size="md" lead={<LeadingVisual type="player" size="md" rating={5.8} />} title="لاعب بديل" subtitle="وسط" trailing={<span className="tds-row"><RefCard /><RefCard type="double" /></span>} />
          </Tile>

          <Tile label="Timeline">
            <TimelineEvent kind="goal" minute="14'" primary="سالم الدوسري" secondary="صاحب التمريرة" side="start" />
            <TimelineEvent kind="yellow" minute="27'" primary="كريم بنزيما" side="end" />
            <PeriodMarker>الشوط الأول</PeriodMarker>
            <TimelineEvent kind="substitution" minute="61'" primary="اللاعب البديل" secondary="اللاعب المستبدل" side="end" />
            <TimelineEvent kind="own-goal" minute="78'" primary="اسم اللاعب" secondary="هدف عكسي" side="start" />
          </Tile>

          <Tile label="Settings">
            <UserInfo name="عبدالرحمن" phone="+966556989440" initial="ع" progress={done / 8} onOpen={() => say('الملف الشخصي')} />
            <CompletionCard done={done} total={8} eyebrow={done < 8 ? `قربت تخلص، باقي ${8 - done === 1 ? 'خطوة' : 'خطوتين'} بس!` : 'اكتمل ملفك'} title={done < 8 ? 'أضف بريدك الإلكتروني لإكمال ملفك' : 'شكرًا لك'} onOpen={() => setDone((d) => Math.min(8, d + 1))} />
            <NavItem icon="user" title="الحساب" subtitle="الاسم والجوال والبريد" onPress={() => say('الحساب')} />
            <NavItem icon="globe" title="اللغة" value="العربية" onPress={() => say('اللغة')} />
            <NavItem icon="quality" title="جودة 4K" subscription toggle on={uhd} onPress={() => setUhd((v) => !v)} />
            <NavItem icon="bell" title="التنبيهات" count={alerts || undefined} value={alerts ? undefined : 'لا جديد'} onPress={() => setAlerts(0)} />
            <DeviceItem current name="iPhone 15" />
            {devices.map((d) => (
              <DeviceItem key={d} device={d === 'iPad' ? 'tablet' : 'tv'} name={d} meta="آخر نشاط قبل يومين" onRemove={() => setDevices((list) => list.filter((x) => x !== d))} />
            ))}
          </Tile>

          <Tile label="Avatars and metadata">
            <div className="tds-row">
              {(['green', 'fuchsia', 'yellow', 'maroon', 'blue', 'coral', 'violet', 'sea', 'taupe'] as const).map((c, i) => (
                <ThmAvatar key={c} color={c} size={36} initial={'أبتثجحخدذ'[i]} />
              ))}
            </div>
            <MetaLine items={['برنامج', 'ثقافة', '2025']} subscribers />
            <MetaLine items={['فلم', 'دراما', '2س 23د']} />
          </Tile>

          <Tile label="Empty State" wide>
            {saved ? (
              <div className="tds-row tds-row--center">
                <ShowCard src={show('soqrat').src} width={96} onOpen={() => say('فتح البرنامج')} />
                <span className="thm-btn" data-variant="tertiary" data-size="sm" {...tap(() => setSaved(false))}>أزل من القائمة</span>
              </div>
            ) : (
              <EmptyState icon="bookmark" title="ما حفظت شيئًا بعد" body="احفظ الحلقات والمباريات لتجدها هنا متى رجعت لها." action="أضف «سقراط»" onAction={() => setSaved(true)} />
            )}
          </Tile>

          {/* The stage is scaled, so a fixed toast inside it would sit at the
              sheet's foot; this one goes to the page, under the viewport */}
          {createPortal(
            <div className="tds-toast-dock" data-show={toast ? '' : undefined} aria-live="polite">{toast}</div>,
            document.body,
          )}
        </div>
      )}
    </Stage>
  )
}
