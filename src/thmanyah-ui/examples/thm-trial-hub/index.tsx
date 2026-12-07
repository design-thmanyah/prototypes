import { useState, type ReactNode } from 'react'
import { Collapse, Icon, LeadingVisual, ListItem, NavItem, Phone, SectionTitle, Stage, StatusBadge, Toast, UserInfo, tap, useSteps, type IconName } from '../../kit'
import { FilterTabs, GlassButton, NavBar, Sheet, SheetActions, SheetTop } from '../../kit/tds/mobile'
import { club } from '../../assets/thmanyah'
import './hub.css'

// Direction 1 taken further: «اشتراك ثمانية» is a benefits page of its own
// and «إدارة الاشتراك» is nested inside it. Four layouts of that page, each
// with its own pattern and behaviour, in one clickable prototype. Pick a
// layout beside the phone; each restarts on «حسابي».
//   tiles    a tinted hero number, a 2×2 grid of benefits that open sheets
//   list     one list that expands in place (YouTube Premium's pattern)
//   days     the trial as a strip of days; pick a day to see its matches
//   compare  a switch between the plan and no plan, row by row
// They also differ in how they reach «إدارة الاشتراك»: a card row at the
// foot, a text link at the foot, or a settings button in the nav.

type Layout = 'tiles' | 'list' | 'days' | 'compare'
type Page = 'account' | 'hub' | 'manage'
type ClubId = Parameters<typeof club>[0]

const LAYOUTS: { id: Layout; name: string; line: string; manage: string }[] = [
  { id: 'tiles', name: 'رقم وبلاطات', line: 'رقم كبير بلون ناديك, ثم شبكة مزايا تفتح كل واحدة منها ورقة.', manage: 'الإدارة: صف في آخر الصفحة' },
  { id: 'list', name: 'قائمة تتوسّع', line: 'قائمة واحدة بما استفدت منه, وكل صف يتوسّع في مكانه.', manage: 'الإدارة: رابط نصي في آخر الصفحة' },
  { id: 'days', name: 'أيام التجربة', line: 'شريط بأيام التجربة, اختر يومًا لترى مبارياته أو ما ينتظرك فيه.', manage: 'الإدارة: زر الإعدادات أعلى الصفحة' },
  { id: 'compare', name: 'مع الباقة وبدونها', line: 'مفتاح يبدّل الصفوف بين ما تحصل عليه الآن وما يبقى بدون اشتراك.', manage: 'الإدارة: صف في آخر الصفحة' },
]

const TRIAL = { days: 14, left: 9, first: 18 } // 18 to 31 May; today is day 5
const TODAY = TRIAL.days - TRIAL.left
const WATCHED = ['al-hilal', 'al-ittihad', 'al-ahli'] as const
const NEXT = { home: 'al-hilal', away: 'al-ittihad', title: 'الهلال ضد الاتحاد' } as const

type Benefit = { id: string; icon: IconName; title: string; stat: ReactNode; value: ReactNode; untried?: boolean; body: ReactNode; points: string[] }
const BENEFITS: Benefit[] = [
  { id: '4k', icon: 'quality', title: 'دقة 4K و HDR', stat: <><bdi>6</bdi> مباريات</>, value: <><bdi>6</bdi> مباريات</>, body: <>شاهدت <bdi>6</bdi> مباريات بأعلى دقة خلال تجربتك.</>, points: ['جودة قصوى محسّنة إلى 4K في جميع مباريات دوري روشن', 'صورة أوضح وألوان أعمق بتقنية HDR'] },
  { id: 'voice', icon: 'mic', title: 'معلّقك المفضّل', stat: <><bdi>5</bdi> مباريات</>, value: <><bdi>5</bdi> مباريات</>, body: <>اخترت التعليق في <bdi>5</bdi> مباريات خلال تجربتك.</>, points: ['اختر معلّقك المفضل أو أجواء الملعب', 'عرض أحداث المباراة أثناء المشاهدة'] },
  { id: 'devices', icon: 'devices', title: 'جهازان معًا', stat: 'استخدمتها مرتين', value: 'مرتان', body: 'شاهدت على جهازين بنفس الوقت مرتين خلال تجربتك.', points: ['مشاهدة على جهازين بنفس الوقت', 'مباراتان في شاشة واحدة, للأجهزة المدعومة'] },
  { id: 'radio', icon: 'volume-full', title: 'راديو ثمانية', stat: 'لم تجرّبه بعد', value: 'لم تجرّبه بعد', untried: true, body: 'اشتراك تطبيق «راديو ثمانية» ضمن باقتك, ولم تستخدمه حتى الآن.', points: ['اشتراك تطبيق «راديو ثمانية» ضمن الباقة'] },
]

// Layout 3: what each trial day holds. Past days: what was watched.
// Coming days: the fixture, with a reminder.
type Match = { home: ClubId; away: ClubId; title: string; note: ReactNode }
const m = (home: ClubId, away: ClubId, title: string, note: ReactNode): Match => ({ home, away, title, note })
const K4 = <>شاهدتها بدقة <bdi>4K</bdi></>
const DAYS: Record<number, Match[]> = {
  1: [m('al-hilal', 'al-fateh', 'الهلال ضد الفتح', K4), m('al-ahli', 'al-taawoun', 'الأهلي ضد التعاون', 'شاهدتها بمعلّقك المفضّل')],
  2: [m('al-ittihad', 'al-shabab', 'الاتحاد ضد الشباب', K4)],
  3: [m('al-nassr', 'al-ettifaq', 'النصر ضد الاتفاق', K4), m('al-qadsiah', 'al-khaleej', 'القادسية ضد الخليج', 'شاهدتها على جهازين')],
  4: [m('al-hilal', 'damac', 'الهلال ضد ضمك', K4)],
  5: [m('al-ahli', 'al-riyadh', 'الأهلي ضد الرياض', K4), m('al-ittihad', 'al-fayha', 'الاتحاد ضد الفيحاء', K4)],
  11: [m('al-hilal', 'al-nassr', 'الهلال ضد النصر', <><bdi>9:00</bdi> م</>)],
  12: [m('al-ittihad', 'al-ahli', 'الاتحاد ضد الأهلي', <><bdi>9:00</bdi> م</>)],
  13: [m('al-shabab', 'al-ettifaq', 'الشباب ضد الاتفاق', <><bdi>6:30</bdi> م</>)],
}

// Layout 4: each row with the plan (and how much of it was used) and without
const COMPARE: { label: string; withPlan: string; used?: ReactNode; without: string }[] = [
  { label: 'الجودة', withPlan: '4K و HDR', used: <>في <bdi>6</bdi> مباريات</>, without: 'جودة منخفضة' },
  { label: 'الإعلانات', withPlan: 'بدون إعلانات رقمية', without: 'يتضمن إعلانات رقمية' },
  { label: 'التعليق', withPlan: 'معلّقك المفضّل أو أجواء الملعب', used: <>في <bdi>5</bdi> مباريات</>, without: 'خيار وحيد للتعليق الصوتي' },
  { label: 'الأجهزة', withPlan: 'جهازان بنفس الوقت', used: 'مرتان', without: 'جهاز واحد فقط' },
  { label: 'راديو ثمانية', withPlan: 'ضمن الباقة', without: 'غير متاح' },
]

export default function ThmTrialHub() {
  const [layout, setLayout] = useState<Layout>('tiles')
  return (
    <Stage width={940} height={952} compact={{ below: 940, width: 420, height: 1010 }} interactive specimen className="tth">
      {(_s, _rect, stage) => (
        <div className="tth-stage" data-layout={stage}>
          <div className="tth-pick" role="radiogroup" aria-label="التخطيط">
            {LAYOUTS.map((l, i) => (
              <div key={l.id} className="tth-opt" data-on={layout === l.id || undefined} {...tap(() => setLayout(l.id))} role="radio" aria-checked={layout === l.id}>
                <span className="tth-opt__n"><bdi>{i + 1}</bdi></span>
                <span className="tth-opt__text">
                  <span className="tth-opt__name">{l.name}</span>
                  <span className="tth-opt__line">{l.line}</span>
                  <span className="tth-opt__path">{l.manage}</span>
                </span>
              </div>
            ))}
          </div>
          <Phone width={400} dark className="tth-phone">
            <App key={layout} layout={layout} />
          </Phone>
        </div>
      )}
    </Stage>
  )
}

function App({ layout }: { layout: Layout }) {
  const steps = useSteps()
  const [page, setPage] = useState<Page>('account')
  const [benefit, setBenefit] = useState<string | null>(null)
  const [open, setOpen] = useState<string | null>('matches')
  const [day, setDay] = useState(TODAY)
  const [plan, setPlan] = useState<'with' | 'without'>('with')
  const [cancel, setCancel] = useState(false)
  const [canceled, setCanceled] = useState(false)
  const [reminded, setReminded] = useState<Record<string, boolean>>({})
  const [toast, setToast] = useState<string | null>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }
  const remind = (id: string) => {
    const on = !reminded[id]
    setReminded((r) => ({ ...r, [id]: on }))
    say(on ? 'سنذكّرك قبل المباراة' : 'تم إلغاء التذكير')
  }
  const reminder = (id: string) => (
    <span className="thm-btn" data-variant="tertiary" data-size="sm" {...tap(() => remind(id))}>{reminded[id] ? 'سنذكّرك' : 'ذكّرني'}</span>
  )
  const picked = BENEFITS.find((b) => b.id === benefit)
  const toManage = () => setPage('manage')

  const nextMatch = (
    <section className="tth-block">
      <SectionTitle size="sm" title="أول مباراة في اشتراكك" />
      <ListItem size="md" lead={<Pair home={NEXT.home} away={NEXT.away} />} title={NEXT.title} subtitle={<>الخميس <bdi>4</bdi> يونيو | <bdi>9:00</bdi> م</>} trailing={reminder('next')} />
    </section>
  )
  const manageRow = <NavItem prominent icon="settings" title="إدارة الاشتراك" subtitle="الباقة والدفع والإلغاء" onPress={toManage} />
  const planLabel = <span className="tth-planlabel">الباقة المميزة <Icon name="subscription-premium" size={16} /></span>

  return (
    <div className="tth-app">
      <div className="tth-scroll" key={page}>
        {page === 'account' && (
          <div className="tth-account">
            <UserInfo name="عبدالرحمن" phone="+966 53 232 8624" initial="ع" subscribed />
            <div className="tth-list">
              <NavItem icon="subscription" title="اشتراك ثمانية" value={canceled ? 'ملغي' : 'تجربة مجانية'} onPress={() => setPage('hub')} />
              <NavItem icon="translate" title="اللغة" value="العربية" aria-hidden />
              <NavItem icon="bell" title="التنبيهات" aria-hidden />
              <NavItem icon="devices" title="الأجهزة المتصلة" aria-hidden />
              <NavItem icon="help" title="مركز المساعدة" aria-hidden />
            </div>
          </div>
        )}

        {page === 'hub' && (
          <>
            <div className="tth-sticky">
              <NavBar
                safe={62}
                title="اشتراك ثمانية"
                onBack={() => setPage('account')}
                actions={layout === 'days' ? <GlassButton icon="settings" label="إدارة الاشتراك" onPress={toManage} /> : undefined}
              />
            </div>

            {layout === 'tiles' && (
              <div className="tth-body">
                <div className="tth-tint">
                  {planLabel}
                  <Hero big />
                  <TrialRail />
                </div>
                <section className="tth-block">
                  <SectionTitle size="sm" title="مزاياك" />
                  <div className="tth-grid">
                    {BENEFITS.map((b) => (
                      <div key={b.id} className="tth-tile" data-untried={b.untried || undefined} {...tap(() => setBenefit(b.id))}>
                        <Icon name={b.icon} size={24} />
                        <span className="tth-tile__title">{b.title}</span>
                        <span className="tth-tile__stat">{b.stat}</span>
                      </div>
                    ))}
                  </div>
                </section>
                {nextMatch}
                {manageRow}
              </div>
            )}

            {layout === 'list' && (
              <div className="tth-body">
                <div className="tth-head">
                  {planLabel}
                  <TrialRail />
                </div>
                <section className="tth-block">
                  <SectionTitle size="sm" title="استفدت حتى الآن" />
                  <div className="tth-acc">
                    <AccRow id="matches" icon="matches" title="مباريات شاهدتها" value={<bdi>8</bdi>} open={open} onToggle={setOpen}>
                      <span className="tth-acc__body">أكثر ما تابعت خلال تجربتك:</span>
                      <span className="tth-crests">{WATCHED.map((id) => <LeadingVisual key={id} type="club" bare size="md" src={club(id).src} />)}</span>
                    </AccRow>
                    {BENEFITS.map((b) => (
                      <AccRow key={b.id} id={b.id} icon={b.icon} title={b.title} value={b.value} faint={b.untried} open={open} onToggle={setOpen}>
                        <span className="tth-acc__body">{b.body}</span>
                      </AccRow>
                    ))}
                  </div>
                </section>
                {nextMatch}
                <span className="tth-link" {...tap(toManage)}>إدارة الاشتراك</span>
              </div>
            )}

            {layout === 'days' && (
              <div className="tth-body">
                <div className="tth-head">
                  {planLabel}
                  <span className="tth-daytitle">اليوم <bdi>{TODAY}</bdi> من <bdi>{TRIAL.days}</bdi></span>
                  <span className="tth-daysub"><bdi>8</bdi> مباريات شاهدتها حتى الآن, وبعد التجربة سيُخصم منك <bdi>70</bdi> ر.س شهريًّا.</span>
                </div>
                <div className="tth-strip" role="tablist" aria-label="أيام التجربة">
                  {Array.from({ length: TRIAL.days }, (_, i) => i + 1).map((d) => (
                    <div key={d} className="tth-day" data-on={day === d || undefined} data-past={d <= TODAY || undefined} data-today={d === TODAY || undefined} data-has={!!DAYS[d] || undefined} {...tap(() => setDay(d))} role="tab" aria-selected={day === d}>
                      <bdi className="tth-day__n">{TRIAL.first + d - 1}</bdi>
                      <span className="tth-day__mark" />
                    </div>
                  ))}
                </div>
                <section className="tth-block" key={day}>
                  <SectionTitle
                    size="sm"
                    title={<><bdi>{TRIAL.first + day - 1}</bdi> مايو{day === TODAY ? ' · اليوم' : day === TRIAL.days ? ' · آخر يوم في التجربة' : ''}</>}
                  />
                  {DAYS[day] ? (
                    <div className="tth-daylist">
                      {DAYS[day].map((x) => (
                        <ListItem key={x.title} size="md" lead={<Pair home={x.home} away={x.away} />} title={x.title} subtitle={x.note} trailing={day > TODAY ? reminder(`d${day}`) : undefined} />
                      ))}
                    </div>
                  ) : (
                    <span className="tth-empty">{day <= TODAY ? 'لم تشاهد مباريات في هذا اليوم' : 'لا توجد مباريات في هذا اليوم'}</span>
                  )}
                </section>
                {nextMatch}
              </div>
            )}

            {layout === 'compare' && (
              <div className="tth-body">
                <div className="tth-head">
                  {planLabel}
                  <Hero />
                  <TrialRail />
                </div>
                <section className="tth-block">
                  <FilterTabs items={[{ id: 'with', label: 'مع المميزة' }, { id: 'without', label: 'بدون اشتراك' }]} current={plan} onSelect={(id) => setPlan(id as 'with' | 'without')} />
                  <div className="tth-compare" data-plan={plan}>
                    {COMPARE.map((c) => (
                      <div key={c.label} className="tth-crow">
                        <span className="tth-crow__label">{c.label}</span>
                        <span className="tth-crow__value" key={plan}>
                          <span className="tth-crow__main">{plan === 'with' ? c.withPlan : c.without}</span>
                          {plan === 'with' && c.used && <span className="tth-crow__used">{c.used}</span>}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
                {nextMatch}
                {manageRow}
              </div>
            )}
          </>
        )}

        {page === 'manage' && (
          <>
            <div className="tth-sticky"><NavBar safe={62} title="إدارة الاشتراك" onBack={() => setPage('hub')} /></div>
            <div className="tth-body" data-fixed-foot>
              <div className="tth-plan">
                <div className="tth-plan__head">
                  <span className="tth-plan__name">الباقة المميزة <Icon name="subscription-premium" size={20} /></span>
                  <span className="tth-plan__desc">مشاهدة بدقة <bdi>4K</bdi> وتقنية <bdi>HDR</bdi> ومزايا إضافية.</span>
                </div>
                <div className="tth-plan__trial"><TrialRail /></div>
              </div>
              <div className="tth-details">
                <Line label="حالة الاشتراك">{canceled ? <StatusBadge size="sm">ملغي</StatusBadge> : <StatusBadge status="success" size="sm">تجربة مجانية</StatusBadge>}</Line>
                <Line label={canceled ? 'ينتهي في' : 'تنتهي التجربة في'}><bdi>31</bdi> مايو <bdi>2026</bdi></Line>
                <Line label="الباقة"><bdi>70</bdi> ر.س شهريًّا</Line>
                <Line label="طريقة الدفع"><span className="tth-pay"><span className="tth-store"><Icon name="apple" size={14} /></span><bdi>App Store</bdi></span></Line>
              </div>
            </div>
          </>
        )}
      </div>

      {page === 'manage' && (
        <div className="tth-foot">
          <span className="thm-btn" data-variant="tertiary" data-size="lg" {...tap(() => (canceled ? (setCanceled(false), say('تم تفعيل الاشتراك')) : setCancel(true)))}>
            {canceled ? 'فعّل الاشتراك' : 'إلغاء الاشتراك'}
          </span>
        </div>
      )}

      <Sheet open={!!picked} onClose={() => setBenefit(null)} label={picked?.title}>
        <SheetTop title={picked?.title} onGrabber={() => setBenefit(null)} onClose={() => setBenefit(null)} flatClose />
        <div className="tth-sheet">
          <span className="tth-sheet__lead">{picked?.body}</span>
          <div className="tth-points">
            {picked?.points.map((p) => <span key={p} className="tth-point"><Icon name="check" size={16} />{p}</span>)}
          </div>
        </div>
        <SheetActions primary="تمام" onPrimary={() => setBenefit(null)} fill />
      </Sheet>

      <Sheet open={cancel} onClose={() => setCancel(false)} label="إلغاء الاشتراك">
        <SheetTop title="متأكد من إلغاء الاشتراك؟" onGrabber={() => setCancel(false)} onClose={() => setCancel(false)} flatClose />
        <div className="tth-sheet">
          <span className="tth-sheet__lead">شاهدت <bdi>8</bdi> مباريات في تجربتك, منها <bdi>6</bdi> بدقة <bdi>4K</bdi>. بعد <bdi>31</bdi> مايو ستفقد مزايا الباقة المميزة.</span>
          <section className="tth-block">
            <SectionTitle size="xs" low title="أول مباراة ستفوتك" />
            <ListItem size="md" lead={<Pair home={NEXT.home} away={NEXT.away} />} title={NEXT.title} subtitle={<>الخميس <bdi>4</bdi> يونيو | <bdi>9:00</bdi> م</>} />
          </section>
        </div>
        <SheetActions primary="إبقاء الاشتراك" secondary="إلغاء الاشتراك" onPrimary={() => setCancel(false)} onSecondary={() => { setCancel(false); setCanceled(true); say('تم إلغاء الاشتراك') }} fill />
      </Sheet>

      <Toast show={!!toast} className="tth-toast">{toast ?? ''}</Toast>
    </div>
  )
}

function AccRow({ id, icon, title, value, faint, open, onToggle, children }: { id: string; icon: IconName; title: string; value: ReactNode; faint?: boolean; open: string | null; onToggle: (id: string | null) => void; children: ReactNode }) {
  const on = open === id
  return (
    <div className="tth-accrow" data-open={on || undefined}>
      <div className="tth-accrow__head" {...tap(() => onToggle(on ? null : id))} aria-expanded={on}>
        <span className="tth-accrow__lead"><Icon name={icon} size={24} />{title}</span>
        <span className="tth-accrow__end">
          <span className="tth-accrow__value" data-faint={faint || undefined}>{value}</span>
          <Icon name="chevron-down" size={20} className="tth-accrow__chev" />
        </span>
      </div>
      <Collapse open={on}><div className="tth-accrow__more">{children}</div></Collapse>
    </div>
  )
}

function Hero({ big }: { big?: boolean }) {
  return (
    <div className="tth-hero" data-big={big || undefined}>
      <span className="tth-hero__text">
        <bdi className="tth-hero__num">8</bdi>
        <span className="tth-hero__label">مباريات شاهدتها</span>
      </span>
      <span className="tth-crests">{WATCHED.map((id) => <LeadingVisual key={id} type="club" bare size={big ? 'lg' : 'md'} src={club(id).src} />)}</span>
    </div>
  )
}

function TrialRail() {
  return (
    <div className="tth-trial">
      <span className="tth-trial__left">باقي <bdi>{TRIAL.left}</bdi> أيام من تجربتك المجانية</span>
      <span className="tth-rail-bar"><span style={{ width: `${(TRIAL.left / TRIAL.days) * 100}%` }} /></span>
      <span className="tth-trial__note">بعدها سيُخصم منك <bdi>70</bdi> ر.س شهريًّا.</span>
    </div>
  )
}

function Pair({ home, away }: { home: ClubId; away: ClubId }) {
  return (
    <span className="tth-pair">
      <LeadingVisual type="club" bare size="md" src={club(home).src} />
      <LeadingVisual type="club" bare size="md" src={club(away).src} />
    </span>
  )
}

function Line({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="tth-line">
      <span className="tth-line__label">{label}</span>
      <span className="tth-line__value">{children}</span>
    </div>
  )
}
