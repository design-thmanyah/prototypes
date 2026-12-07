import { useState, type ReactNode } from 'react'
import { Icon, LeadingVisual, ListItem, NavItem, Phone, SectionTitle, Stage, StatusBadge, Toast, UserInfo, tap, useSteps, type IconName } from '../../kit'
import { NavBar, Sheet, SheetActions, SheetTop } from '../../kit/tds/mobile'
import { club } from '../../assets/thmanyah'
import './directions.css'

// Where does "what you used" live during the free trial? Three answers as
// one clickable prototype. Pick a direction beside the phone, then start
// from «حسابي» as a subscriber would:
//   hub   a benefits page of its own («اشتراك ثمانية»); managing the plan
//         is a page nested inside it (YouTube Premium's model)
//   one   one page: usage, benefits, plan details and cancel together
//         (Talabat pro's page, and the earlier still)
//   card  the value sits on «حسابي» as a card; «إدارة الاشتراك» stays
//         administrative and the usage returns when cancelling
// Nothing is scripted: every control on these paths is real.

type Dir = 'hub' | 'one' | 'card'
type Page = 'account' | 'hub' | 'manage'

const DIRS: { id: Dir; name: string; line: string; path: string }[] = [
  { id: 'hub', name: 'صفحة مزايا, والإدارة داخلها', line: 'صفحة «اشتراك ثمانية» تعرض ما شاهدته ومزاياك, وإدارة الاشتراك صفحة داخلها.', path: 'حسابي ← اشتراك ثمانية ← إدارة الاشتراك' },
  { id: 'one', name: 'صفحة واحدة', line: 'المشاهدات والمزايا وتفاصيل الباقة والإلغاء في صفحة واحدة.', path: 'حسابي ← إدارة الاشتراك' },
  { id: 'card', name: 'بطاقة في حسابي', line: 'القيمة تظهر في «حسابي» مباشرة, وصفحة الإدارة تبقى كما هي, وتعود الأرقام عند الإلغاء.', path: 'حسابي ← البطاقة أو إدارة الاشتراك' },
]

const TRIAL = { days: 14, left: 9 }
const WATCHED = ['al-hilal', 'al-ittihad', 'al-ahli'] as const
const NEXT = { home: 'al-hilal', away: 'al-ittihad', title: 'الهلال ضد الاتحاد' } as const

type Benefit = { id: string; icon: IconName; title: string; stat: ReactNode; untried?: boolean; body: ReactNode; points: string[] }
const BENEFITS: Benefit[] = [
  { id: '4k', icon: 'quality', title: 'دقة 4K و HDR', stat: <><bdi>6</bdi> مباريات</>, body: <>شاهدت <bdi>6</bdi> مباريات بأعلى دقة خلال تجربتك.</>, points: ['جودة قصوى محسّنة إلى 4K في جميع مباريات دوري روشن', 'صورة أوضح وألوان أعمق بتقنية HDR'] },
  { id: 'voice', icon: 'mic', title: 'معلّقك المفضّل', stat: <><bdi>5</bdi> مباريات</>, body: <>اخترت التعليق في <bdi>5</bdi> مباريات خلال تجربتك.</>, points: ['اختر معلّقك المفضل أو أجواء الملعب', 'عرض أحداث المباراة أثناء المشاهدة'] },
  { id: 'devices', icon: 'devices', title: 'جهازان معًا', stat: 'استخدمتها مرتين', body: 'شاهدت على جهازين بنفس الوقت مرتين خلال تجربتك.', points: ['مشاهدة على جهازين بنفس الوقت', 'مباراتان في شاشة واحدة, للأجهزة المدعومة'] },
  { id: 'radio', icon: 'volume-full', title: 'راديو ثمانية', stat: 'لم تجرّبه بعد', untried: true, body: 'اشتراك تطبيق «راديو ثمانية» ضمن باقتك, ولم تستخدمه حتى الآن.', points: ['اشتراك تطبيق «راديو ثمانية» ضمن الباقة'] },
]

export default function ThmTrialDirections() {
  const [dir, setDir] = useState<Dir>('hub')
  return (
    <Stage width={940} height={952} compact={{ below: 940, width: 420, height: 1010 }} interactive specimen className="ttd">
      {(_s, _rect, layout) => (
        <div className="ttd-stage" data-layout={layout}>
          <div className="ttd-pick" role="radiogroup" aria-label="الاتجاه">
            {DIRS.map((d, i) => (
              <div key={d.id} className="ttd-opt" data-on={dir === d.id || undefined} {...tap(() => setDir(d.id))} role="radio" aria-checked={dir === d.id}>
                <span className="ttd-opt__n"><bdi>{i + 1}</bdi></span>
                <span className="ttd-opt__text">
                  <span className="ttd-opt__name">{d.name}</span>
                  <span className="ttd-opt__line">{d.line}</span>
                  <span className="ttd-opt__path">{d.path}</span>
                </span>
              </div>
            ))}
          </div>
          <Phone width={400} dark className="ttd-phone">
            {/* A new direction is a fresh app: back on «حسابي», nothing open */}
            <App key={dir} dir={dir} />
          </Phone>
        </div>
      )}
    </Stage>
  )
}

function App({ dir }: { dir: Dir }) {
  const steps = useSteps()
  const [page, setPage] = useState<Page>('account')
  const [benefit, setBenefit] = useState<string | null>(null)
  const [cancel, setCancel] = useState(false)
  const [recap, setRecap] = useState(false)
  const [canceled, setCanceled] = useState(false)
  const [reminded, setReminded] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }
  const remind = () => {
    setReminded((r) => !r)
    say(reminded ? 'تم إلغاء التذكير' : 'سنذكّرك قبل المباراة')
  }
  const picked = BENEFITS.find((b) => b.id === benefit)
  const rich = dir === 'one'

  const status = canceled ? <StatusBadge size="sm">ملغي</StatusBadge> : <StatusBadge status="success" size="sm">تجربة مجانية</StatusBadge>
  const cancelButton = (
    <span className="thm-btn" data-variant="tertiary" data-size="lg" {...tap(() => (canceled ? (setCanceled(false), say('تم تفعيل الاشتراك')) : setCancel(true)))}>
      {canceled ? 'فعّل الاشتراك' : 'إلغاء الاشتراك'}
    </span>
  )
  const nextMatch = (
    <ListItem
      size="md"
      lead={<Pair home={NEXT.home} away={NEXT.away} />}
      title={NEXT.title}
      subtitle={<>الخميس <bdi>4</bdi> يونيو | <bdi>9:00</bdi> م</>}
      trailing={<span className="thm-btn" data-variant="tertiary" data-size="sm" {...tap(remind)}>{reminded ? 'سنذكّرك' : 'ذكّرني'}</span>}
    />
  )
  const benefits = (
    <section className="ttd-block">
      <SectionTitle size="sm" title="مزاياك" />
      <div className="ttd-rail">
        {BENEFITS.map((b) => (
          <div key={b.id} className="ttd-tile" data-untried={b.untried || undefined} {...tap(() => setBenefit(b.id))}>
            <Icon name={b.icon} size={24} />
            <span className="ttd-tile__title">{b.title}</span>
            <span className="ttd-tile__stat">{b.stat}</span>
          </div>
        ))}
      </div>
    </section>
  )

  return (
    <div className="ttd-app">
      <div className="ttd-scroll" key={page}>
        {page === 'account' && (
          <div className="ttd-account">
            <UserInfo name="عبدالرحمن" phone="+966 53 232 8624" initial="ع" subscribed />
            {dir === 'card' && (
              <div className="ttd-card" {...tap(() => setRecap(true), 'تجربتك حتى الآن')}>
                <div className="ttd-card__top">
                  <span className="ttd-card__plan">الباقة المميزة <Icon name="subscription-premium" size={16} /></span>
                  <span className="ttd-card__left">باقي <bdi>{TRIAL.left}</bdi> أيام من التجربة</span>
                </div>
                <Hero />
                <div className="ttd-cells">
                  <Cell n="6" label={<>بدقة <bdi>4K</bdi></>} />
                  <Cell n="5" label="بمعلّقك المفضّل" />
                  <Cell n="12" label="ساعة مشاهدة" />
                </div>
              </div>
            )}
            <div className="ttd-list">
              <NavItem
                icon="subscription"
                title={dir === 'hub' ? 'اشتراك ثمانية' : 'إدارة الاشتراك'}
                value={canceled ? 'ملغي' : 'تجربة مجانية'}
                onPress={() => setPage(dir === 'hub' ? 'hub' : 'manage')}
              />
              <NavItem icon="translate" title="اللغة" value="العربية" aria-hidden />
              <NavItem icon="bell" title="التنبيهات" aria-hidden />
              <NavItem icon="devices" title="الأجهزة المتصلة" aria-hidden />
              <NavItem icon="help" title="مركز المساعدة" aria-hidden />
            </div>
          </div>
        )}

        {page === 'hub' && (
          <>
            <div className="ttd-sticky"><NavBar safe={62} title="اشتراك ثمانية" onBack={() => setPage('account')} /></div>
            <div className="ttd-body">
              <div className="ttd-hubhero">
                <span className="ttd-card__plan">الباقة المميزة <Icon name="subscription-premium" size={16} /></span>
                <Hero big />
                <TrialRail />
              </div>
              {benefits}
              <section className="ttd-block">
                <SectionTitle size="sm" title="أول مباراة في اشتراكك" />
                {nextMatch}
              </section>
              <NavItem
                prominent
                icon="settings"
                title="إدارة الاشتراك"
                subtitle={<>الباقة والدفع والإلغاء</>}
                onPress={() => setPage('manage')}
              />
            </div>
          </>
        )}

        {page === 'manage' && (
          <>
            <div className="ttd-sticky"><NavBar safe={62} title="إدارة الاشتراك" onBack={() => setPage(dir === 'hub' ? 'hub' : 'account')} /></div>
            <div className="ttd-body" data-fixed-foot={!rich || undefined}>
              <div className="ttd-plan">
                <div className="ttd-plan__head">
                  <span className="ttd-plan__name">الباقة المميزة <Icon name="subscription-premium" size={20} /></span>
                  <span className="ttd-plan__desc">مشاهدة بدقة <bdi>4K</bdi> وتقنية <bdi>HDR</bdi> ومزايا إضافية.</span>
                </div>
                <div className="ttd-plan__trial"><TrialRail /></div>
              </div>
              {rich && (
                <>
                  <section className="ttd-block">
                    <SectionTitle size="sm" title="مشاهداتك حتى الآن" />
                    <div className="ttd-usage">
                      <Hero />
                      <Line label="مدة المشاهدة"><bdi>12</bdi> ساعة</Line>
                    </div>
                  </section>
                  {benefits}
                  <section className="ttd-block">
                    <SectionTitle size="sm" title="أول مباراة في اشتراكك" />
                    {nextMatch}
                  </section>
                </>
              )}
              <div className="ttd-details">
                <Line label="حالة الاشتراك">{status}</Line>
                <Line label={canceled ? 'ينتهي في' : 'تنتهي التجربة في'}><bdi>31</bdi> مايو <bdi>2026</bdi></Line>
                <Line label="الباقة"><bdi>70</bdi> ر.س شهريًّا</Line>
                <Line label="طريقة الدفع">
                  <span className="ttd-pay"><span className="ttd-store"><Icon name="apple" size={14} /></span><bdi>App Store</bdi></span>
                </Line>
              </div>
              {rich && <div className="ttd-inline-foot">{cancelButton}</div>}
            </div>
          </>
        )}
      </div>

      {page === 'manage' && !rich && <div className="ttd-foot">{cancelButton}</div>}

      {/* A benefit: what it is and how much of it the trial used */}
      <Sheet open={!!picked} onClose={() => setBenefit(null)} label={picked?.title}>
        <SheetTop title={picked?.title} onGrabber={() => setBenefit(null)} onClose={() => setBenefit(null)} flatClose />
        <div className="ttd-sheet">
          <span className="ttd-sheet__lead">{picked?.body}</span>
          <div className="ttd-points">
            {picked?.points.map((p) => (
              <span key={p} className="ttd-point"><Icon name="check" size={16} />{p}</span>
            ))}
          </div>
        </div>
        <SheetActions primary="تمام" onPrimary={() => setBenefit(null)} fill />
      </Sheet>

      {/* The card's detail: the same numbers, one tap from «حسابي» */}
      <Sheet open={recap} onClose={() => setRecap(false)} label="تجربتك حتى الآن">
        <SheetTop title="تجربتك حتى الآن" onGrabber={() => setRecap(false)} onClose={() => setRecap(false)} flatClose />
        <div className="ttd-sheet">
          <div className="ttd-usage">
            <Hero />
            <Line label={<>بدقة <bdi>4K</bdi></>}><bdi>6</bdi> مباريات</Line>
            <Line label="بمعلّقك المفضّل"><bdi>5</bdi> مباريات</Line>
            <Line label="مدة المشاهدة"><bdi>12</bdi> ساعة</Line>
          </div>
          <section className="ttd-block">
            <SectionTitle size="xs" low title="أول مباراة في اشتراكك" />
            {nextMatch}
          </section>
        </div>
        <SheetActions primary="تمام" secondary="إدارة الاشتراك" onPrimary={() => setRecap(false)} onSecondary={() => { setRecap(false); setPage('manage') }} fill />
      </Sheet>

      {/* Cancelling: the usage comes back at the moment it matters */}
      <Sheet open={cancel} onClose={() => setCancel(false)} label="إلغاء الاشتراك">
        <SheetTop title="متأكد من إلغاء الاشتراك؟" onGrabber={() => setCancel(false)} onClose={() => setCancel(false)} flatClose />
        <div className="ttd-sheet">
          <span className="ttd-sheet__lead">شاهدت <bdi>8</bdi> مباريات في تجربتك, منها <bdi>6</bdi> بدقة <bdi>4K</bdi>. بعد <bdi>31</bdi> مايو ستفقد مزايا الباقة المميزة.</span>
          <section className="ttd-block">
            <SectionTitle size="xs" low title="أول مباراة ستفوتك" />
            <ListItem size="md" lead={<Pair home={NEXT.home} away={NEXT.away} />} title={NEXT.title} subtitle={<>الخميس <bdi>4</bdi> يونيو | <bdi>9:00</bdi> م</>} />
          </section>
        </div>
        <SheetActions
          primary="إبقاء الاشتراك"
          secondary="إلغاء الاشتراك"
          onPrimary={() => setCancel(false)}
          onSecondary={() => { setCancel(false); setCanceled(true); say('تم إلغاء الاشتراك') }}
          fill
        />
      </Sheet>

      <Toast show={!!toast} className="ttd-toast">{toast ?? ''}</Toast>
    </div>
  )
}

function Hero({ big }: { big?: boolean }) {
  return (
    <div className="ttd-hero" data-big={big || undefined}>
      <span className="ttd-hero__text">
        <bdi className="ttd-hero__num">8</bdi>
        <span className="ttd-hero__label">مباريات شاهدتها</span>
      </span>
      <span className="ttd-crests">
        {WATCHED.map((id) => <LeadingVisual key={id} type="club" bare size={big ? 'lg' : 'md'} src={club(id).src} />)}
      </span>
    </div>
  )
}

function TrialRail() {
  return (
    <div className="ttd-trial">
      <span className="ttd-trial__left">باقي <bdi>{TRIAL.left}</bdi> أيام من تجربتك المجانية</span>
      <span className="ttd-rail-bar"><span style={{ width: `${(TRIAL.left / TRIAL.days) * 100}%` }} /></span>
      <span className="ttd-trial__note">بعدها سيُخصم منك <bdi>70</bdi> ر.س شهريًّا.</span>
    </div>
  )
}

function Pair({ home, away }: { home: Parameters<typeof club>[0]; away: Parameters<typeof club>[0] }) {
  return (
    <span className="ttd-pair">
      <LeadingVisual type="club" bare size="md" src={club(home).src} />
      <LeadingVisual type="club" bare size="md" src={club(away).src} />
    </span>
  )
}

function Cell({ n, label }: { n: string; label: ReactNode }) {
  return (
    <span className="ttd-cell">
      <bdi className="ttd-cell__n">{n}</bdi>
      <span className="ttd-cell__label">{label}</span>
    </span>
  )
}

function Line({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="ttd-line">
      <span className="ttd-line__label">{label}</span>
      <span className="ttd-line__value">{children}</span>
    </div>
  )
}
