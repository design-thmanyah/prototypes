import { useState, type ReactNode } from 'react'
import { Icon, LeadingVisual, ListItem, NavItem, Phone, Ring, SectionTitle, Stage, StatusBadge, Toast, UserInfo, tap, useSteps, type IconName } from '../../kit'
import { NavBar, Sheet, SheetActions, SheetTop } from '../../kit/tds/mobile'
import { club } from '../../assets/thmanyah'
import './benefits.css'

// «اشتراك ثمانية» as a hero number over the plan's benefits (layout 1 of
// thm-trial-hub), iterated four ways with no favourite team in it. The nine
// benefits are the premium plan's, as app.thmanyah.com/subscribe lists them
// (read 10 November 2026); each carries its own usage idea and a small
// picture of itself. Pick an iteration beside the phone; each restarts on
// «حسابي».
//   grid     used benefits as a 2-column grid, untried ones in a second group
//   bento    tiles sized by importance, each drawing its own usage
//   cards    one large card per benefit in a rail that snaps
//   check    the trial as a checklist: tried 7 of 9

type Layout = 'grid' | 'bento' | 'cards' | 'check'
type Page = 'account' | 'hub' | 'manage'
export type ClubId = Parameters<typeof club>[0]

const LAYOUTS: { id: Layout; name: string; line: string; hero: string }[] = [
  { id: 'grid', name: 'شبكة بمجموعتين', line: 'ما استخدمته في شبكة, وما لم تجرّبه في مجموعة تحتها.', hero: 'الأعلى: رقم كبير بلون الباقة المميزة' },
  { id: 'bento', name: 'بلاطات ترسم استخدامك', line: 'كل ميزة ترسم رقمها بطريقتها: شريط, أسماء المعلّقين, أحداث على الخط.', hero: 'الأعلى: ثلاثة أرقام متساوية' },
  { id: 'cards', name: 'بطاقة لكل ميزة', line: 'بطاقات كبيرة تُسحب أفقيًّا, في كل واحدة صورة الميزة ورقمها وشرحها.', hero: 'الأعلى: رقم مع حلقة أيام التجربة' },
  { id: 'check', name: 'قائمة التجربة', line: 'جرّبت 7 من 9: صف لكل ميزة, وزر «جرّبها» لما بقي.', hero: 'الأعلى: حلقة المزايا المجرَّبة' },
]

export const TRIAL = { days: 14, left: 9 }
export const NEXT = { home: 'al-hilal' as ClubId, away: 'al-ittihad' as ClubId, title: 'الهلال ضد الاتحاد' }

// The premium plan's nine benefits. `stat` is the short usage, `line` the
// sentence in the sheet, `about` the plan's own words from the subscribe page.
export type Feature = { id: string; icon: IconName; title: string; tag?: string; stat: ReactNode; line: ReactNode; about: string; untried?: boolean; tryIt?: string }
export const FEATURES: Feature[] = [
  { id: '4k', icon: 'quality', title: 'دقة 4K', tag: '4K', stat: <><bdi>6</bdi> من <bdi>8</bdi> مباريات</>, line: <>شاهدت <bdi>6</bdi> من مبارياتك الـ<bdi>8</bdi> بدقة محسّنة إلى <bdi>4K</bdi>.</>, about: 'شاهد جميع مباريات دوري روشن بدقة صورة محسّنة إلى 4K, على الشاشات والأجهزة المتوافقة.' },
  { id: 'voice', icon: 'mic', title: 'المعلّق أو صوت الملعب', stat: <>فارس عوض في <bdi>3</bdi> مباريات</>, line: <>اخترت التعليق في <bdi>5</bdi> مباريات, وأكثر من سمعت فارس عوض.</>, about: 'اختر معلّقك المفضل بين خيارات التعليق أو صوت الملعب.' },
  { id: 'events', icon: 'goal', title: 'أحداث المباراة', stat: <>انتقلت إلى <bdi>14</bdi> حدثًا</>, line: <>انتقلت إلى <bdi>14</bdi> حدثًا من شريط المشغّل, منها <bdi>9</bdi> أهداف.</>, about: 'ارجع لما فاتك, وانتقل لأهم أحداث المباراة مباشرة من شريط المشغّل أو قائمة الأحداث, دون مغادرة المشاهدة.' },
  { id: 'hdr', icon: 'quality', title: 'ألوان HDR', tag: 'HDR', stat: <><bdi>4</bdi> مباريات</>, line: <>شاهدت <bdi>4</bdi> مباريات مباشرة بتقنية <bdi>HDR</bdi>.</>, about: 'تجربة مشاهدة استثنائية نقدمها لك بتقنية HDR في المباريات المباشرة.' },
  { id: 'ads', icon: 'block', title: 'بدون إعلانات', stat: <><bdi>12</bdi> ساعة متواصلة</>, line: <>شاهدت <bdi>12</bdi> ساعة دون أي إعلان رقمي.</>, about: 'كل مبارياتك وبرامجك بدون إعلانات رقمية.' },
  { id: 'rewind', icon: 'rewind-15', title: 'الرجوع في البث', stat: <><bdi>9</bdi> مرات</>, line: <>رجعت في البث المباشر <bdi>9</bdi> مرات لتعيد لقطة.</>, about: 'ارجع في البث المباشر متى أردت, ثم عد إلى اللحظة الحالية بضغطة.' },
  { id: 'devices', icon: 'devices', title: 'جهازان بنفس الوقت', stat: 'مرتان', line: 'شاهدت على جهازين بنفس الوقت مرتين.', about: 'تابع المباريات على جهازين في نفس الوقت وبنفس الاشتراك.' },
  { id: 'multi', icon: 'split', title: 'مباراتان في شاشة واحدة', stat: 'لم تجرّبها بعد', untried: true, line: 'لم تشاهد مباراتين معًا حتى الآن.', about: 'شاهد أكثر من مباراة في الوقت نفسه على شاشة الجوال أو الجهاز اللوحي, على الأجهزة المدعومة فقط.', tryIt: 'جرّبها في مباريات الخميس' },
  { id: 'radio', icon: 'volume-full', title: 'راديو ثمانية', stat: 'لم تجرّبه بعد', untried: true, line: 'اشتراك «راديو ثمانية» ضمن باقتك, ولم تستخدمه حتى الآن.', about: 'اشتراك تطبيق «راديو ثمانية» ضمن الباقة المميزة.', tryIt: 'حمّل راديو ثمانية' },
]
const USED = FEATURES.filter((f) => !f.untried)
const UNTRIED = FEATURES.filter((f) => f.untried)

export default function ThmTrialBenefits() {
  const [layout, setLayout] = useState<Layout>('grid')
  return (
    <Stage width={940} height={952} compact={{ below: 940, width: 420, height: 1010 }} interactive specimen className="ttb">
      {(_s, _rect, stage) => (
        <div className="ttb-stage" data-layout={stage}>
          <div className="ttb-pick" role="radiogroup" aria-label="النسخة">
            {LAYOUTS.map((l, i) => (
              <div key={l.id} className="ttb-opt" data-on={layout === l.id || undefined} {...tap(() => setLayout(l.id))} role="radio" aria-checked={layout === l.id}>
                <span className="ttb-opt__n"><bdi>{i + 1}</bdi></span>
                <span className="ttb-opt__text">
                  <span className="ttb-opt__name">{l.name}</span>
                  <span className="ttb-opt__line">{l.line}</span>
                  <span className="ttb-opt__path">{l.hero}</span>
                </span>
              </div>
            ))}
          </div>
          <Phone width={400} dark className="ttb-phone">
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
  const [feature, setFeature] = useState<string | null>(null)
  const [cancel, setCancel] = useState(false)
  const [canceled, setCanceled] = useState(false)
  const [reminded, setReminded] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }
  const picked = FEATURES.find((f) => f.id === feature)
  const open = (id: string) => () => setFeature(id)
  const planLabel = <span className="ttb-planlabel">الباقة المميزة <Icon name="subscription-premium" size={16} /></span>

  const nextMatch = (
    <section className="ttb-block">
      <SectionTitle size="sm" title="أول مباراة في اشتراكك" />
      <ListItem
        size="md"
        lead={<span className="ttb-pair"><LeadingVisual type="club" bare size="md" src={club(NEXT.home).src} /><LeadingVisual type="club" bare size="md" src={club(NEXT.away).src} /></span>}
        title={NEXT.title}
        subtitle={<>الخميس <bdi>4</bdi> يونيو | <bdi>9:00</bdi> م</>}
        trailing={<span className="thm-btn" data-variant="tertiary" data-size="sm" {...tap(() => { setReminded((r) => !r); say(reminded ? 'تم إلغاء التذكير' : 'سنذكّرك قبل المباراة') })}>{reminded ? 'سنذكّرك' : 'ذكّرني'}</span>}
      />
    </section>
  )
  const manageRow = <NavItem prominent icon="settings" title="إدارة الاشتراك" subtitle="الباقة والدفع والإلغاء" onPress={() => setPage('manage')} />

  return (
    <div className="ttb-app">
      <div className="ttb-scroll" key={page}>
        {page === 'account' && (
          <div className="ttb-account">
            <UserInfo name="عبدالرحمن" phone="+966 53 232 8624" initial="ع" subscribed />
            <div className="ttb-list">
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
            <div className="ttb-sticky"><NavBar safe={62} title="اشتراك ثمانية" onBack={() => setPage('account')} /></div>

            {layout === 'grid' && (
              <div className="ttb-body">
                <div className="ttb-gold">
                  {planLabel}
                  <div className="ttb-num">
                    <bdi className="ttb-num__n">8</bdi>
                    <span className="ttb-num__text"><span className="ttb-num__label">مباريات شاهدتها</span><span className="ttb-num__sub">في <bdi>12</bdi> ساعة مشاهدة</span></span>
                  </div>
                  <TrialRail />
                </div>
                <section className="ttb-block">
                  <SectionTitle size="sm" title="استخدمتها في تجربتك" />
                  <div className="ttb-grid">
                    {USED.map((f) => <Tile key={f.id} f={f} onOpen={open(f.id)} />)}
                  </div>
                </section>
                <section className="ttb-block">
                  <SectionTitle size="sm" title="لم تجرّبها بعد" />
                  <div className="ttb-grid">
                    {UNTRIED.map((f) => <Tile key={f.id} f={f} onOpen={open(f.id)} />)}
                  </div>
                </section>
                {nextMatch}
                {manageRow}
              </div>
            )}

            {layout === 'bento' && (
              <div className="ttb-body">
                <div className="ttb-head">
                  {planLabel}
                  <div className="ttb-cells">
                    <Cell n="8" label="مباريات" />
                    <Cell n="12" label="ساعة مشاهدة" />
                    <Cell n="7" label="مزايا استخدمتها" />
                  </div>
                  <TrialRail />
                </div>
                <section className="ttb-block">
                  <SectionTitle size="sm" title="مزاياك" />
                  <div className="ttb-bento">
                    {FEATURES.map((f) => {
                      const wide = f.id === '4k' || f.id === 'voice' || f.id === 'events'
                      return (
                        <div key={f.id} className="ttb-btile" data-wide={wide || undefined} data-untried={f.untried || undefined} {...tap(open(f.id))}>
                          <span className="ttb-btile__top"><Icon name={f.icon} size={20} /><span className="ttb-btile__title">{f.title}</span></span>
                          {wide && <Viz id={f.id} />}
                          <span className="ttb-btile__stat">{f.stat}</span>
                        </div>
                      )
                    })}
                  </div>
                </section>
                {nextMatch}
                {manageRow}
              </div>
            )}

            {layout === 'cards' && (
              <div className="ttb-body">
                <div className="ttb-head">
                  {planLabel}
                  <div className="ttb-ringrow">
                    <div className="ttb-num">
                      <bdi className="ttb-num__n">8</bdi>
                      <span className="ttb-num__text"><span className="ttb-num__label">مباريات شاهدتها</span><span className="ttb-num__sub">في <bdi>12</bdi> ساعة مشاهدة</span></span>
                    </div>
                    <span className="ttb-ring">
                      <Ring value={TRIAL.left / TRIAL.days} size={64} stroke={4} />
                      <span className="ttb-ring__text"><bdi>{TRIAL.left}</bdi><small>أيام</small></span>
                    </span>
                  </div>
                  <span className="ttb-note">باقي <bdi>{TRIAL.left}</bdi> أيام من تجربتك المجانية, بعدها سيُخصم منك <bdi>70</bdi> ر.س شهريًّا.</span>
                </div>
                <section className="ttb-block">
                  <SectionTitle size="sm" title="مزاياك" />
                  <div className="ttb-rail">
                    {FEATURES.map((f) => (
                      <div key={f.id} className="ttb-card" data-untried={f.untried || undefined} {...tap(open(f.id))}>
                        <div className="ttb-card__art"><Viz id={f.id} big /></div>
                        <span className="ttb-card__title">{f.title}</span>
                        <span className="ttb-card__stat">{f.stat}</span>
                        <span className="ttb-card__about">{f.about}</span>
                      </div>
                    ))}
                  </div>
                </section>
                {nextMatch}
                {manageRow}
              </div>
            )}

            {layout === 'check' && (
              <div className="ttb-body">
                <div className="ttb-head">
                  {planLabel}
                  <div className="ttb-ringrow">
                    <span className="ttb-num__text">
                      <span className="ttb-tried">جرّبت <bdi>{USED.length}</bdi> من <bdi>{FEATURES.length}</bdi> مزايا</span>
                      <span className="ttb-num__sub">في <bdi>8</bdi> مباريات و<bdi>12</bdi> ساعة مشاهدة</span>
                    </span>
                    <span className="ttb-ring">
                      <Ring value={USED.length / FEATURES.length} size={64} stroke={4} />
                      <span className="ttb-ring__text"><bdi>{USED.length}/{FEATURES.length}</bdi></span>
                    </span>
                  </div>
                  <TrialRail />
                </div>
                <div className="ttb-checks">
                  {FEATURES.map((f) => (
                    <div key={f.id} className="ttb-check" data-untried={f.untried || undefined} {...tap(open(f.id))}>
                      <span className="ttb-check__mark">{!f.untried && <Icon name="check" size={14} />}</span>
                      <span className="ttb-check__text">
                        <span className="ttb-check__title">{f.title}</span>
                        {!f.untried && <span className="ttb-check__stat">{f.stat}</span>}
                      </span>
                      {f.untried ? <span className="thm-btn" data-variant="tertiary" data-size="sm">جرّبها</span> : <Icon name="chevron-right" size={20} className="ttb-check__chev" />}
                    </div>
                  ))}
                </div>
                {nextMatch}
                {manageRow}
              </div>
            )}
          </>
        )}

        {page === 'manage' && (
          <>
            <div className="ttb-sticky"><NavBar safe={62} title="إدارة الاشتراك" onBack={() => setPage('hub')} /></div>
            <div className="ttb-body" data-fixed-foot>
              <div className="ttb-plan">
                <div className="ttb-plan__head">
                  <span className="ttb-plan__name">الباقة المميزة <Icon name="subscription-premium" size={20} /></span>
                  <span className="ttb-plan__desc">مشاهدة بدقة <bdi>4K</bdi> وتقنية <bdi>HDR</bdi> ومزايا إضافية.</span>
                </div>
                <div className="ttb-plan__trial"><TrialRail /></div>
              </div>
              <div className="ttb-details">
                <Line label="حالة الاشتراك">{canceled ? <StatusBadge size="sm">ملغي</StatusBadge> : <StatusBadge status="success" size="sm">تجربة مجانية</StatusBadge>}</Line>
                <Line label={canceled ? 'ينتهي في' : 'تنتهي التجربة في'}><bdi>31</bdi> مايو <bdi>2026</bdi></Line>
                <Line label="الباقة"><bdi>70</bdi> ر.س شهريًّا</Line>
                <Line label="طريقة الدفع"><span className="ttb-pay"><span className="ttb-store"><Icon name="apple" size={14} /></span><bdi>App Store</bdi></span></Line>
              </div>
            </div>
          </>
        )}
      </div>

      {page === 'manage' && (
        <div className="ttb-foot">
          <span className="thm-btn" data-variant="tertiary" data-size="lg" {...tap(() => (canceled ? (setCanceled(false), say('تم تفعيل الاشتراك')) : setCancel(true)))}>
            {canceled ? 'فعّل الاشتراك' : 'إلغاء الاشتراك'}
          </span>
        </div>
      )}

      {/* One benefit: its picture, how much of it the trial used, what it is */}
      <Sheet open={!!picked} onClose={() => setFeature(null)} label={picked?.title}>
        <SheetTop title={picked?.title} onGrabber={() => setFeature(null)} onClose={() => setFeature(null)} flatClose />
        <div className="ttb-sheet">
          <div className="ttb-sheet__art">{picked && <Viz id={picked.id} big />}</div>
          <span className="ttb-sheet__line">{picked?.line}</span>
          <span className="ttb-sheet__about">{picked?.about}</span>
        </div>
        <SheetActions
          primary={picked?.untried ? picked.tryIt : 'تمام'}
          secondary={picked?.untried ? 'ليس الآن' : undefined}
          onPrimary={() => { const tried = picked?.untried; setFeature(null); if (tried) say('سنذكّرك بتجربتها') }}
          onSecondary={() => setFeature(null)}
          fill
        />
      </Sheet>

      <Sheet open={cancel} onClose={() => setCancel(false)} label="إلغاء الاشتراك">
        <SheetTop title="متأكد من إلغاء الاشتراك؟" onGrabber={() => setCancel(false)} onClose={() => setCancel(false)} flatClose />
        <div className="ttb-sheet">
          <span className="ttb-sheet__line">شاهدت <bdi>8</bdi> مباريات في تجربتك, منها <bdi>6</bdi> بدقة <bdi>4K</bdi>.</span>
          <span className="ttb-sheet__about">بعد <bdi>31</bdi> مايو ستفقد مزايا الباقة المميزة, وأول مباراة بعدها {NEXT.title} يوم الخميس <bdi>4</bdi> يونيو.</span>
        </div>
        <SheetActions primary="إبقاء الاشتراك" secondary="إلغاء الاشتراك" onPrimary={() => setCancel(false)} onSecondary={() => { setCancel(false); setCanceled(true); say('تم إلغاء الاشتراك') }} fill />
      </Sheet>

      <Toast show={!!toast} className="ttb-toast">{toast ?? ''}</Toast>
    </div>
  )
}

/** A benefit drawing itself: the same picture small in a tile and big in a card or sheet. */
export function Viz({ id, big }: { id: string; big?: boolean }) {
  const f = FEATURES.find((x) => x.id === id)!
  let art: ReactNode
  if (id === '4k') {
    // Eight matches, six of them in 4K
    art = <span className="ttb-v-ratio">{Array.from({ length: 8 }, (_, i) => <span key={i} data-on={i < 6 || undefined} />)}</span>
  } else if (id === 'voice') {
    // The three choices the player offers; the most picked one is lit
    art = (
      <span className="ttb-v-chips">
        <span data-on>فارس عوض</span>
        <span>مشاري القرني</span>
        <span>صوت الملعب</span>
      </span>
    )
  } else if (id === 'events') {
    // A match's rail with its events on it (time runs left to right)
    art = (
      <span className="ttb-v-line" dir="ltr">
        {[12, 31, 45, 58, 64, 85].map((m, i) => <span key={m} className="ttb-v-line__tick" data-goal={i === 0 || i === 3 || i === 5 || undefined} style={{ left: `${(m / 90) * 100}%` }} />)}
      </span>
    )
  } else if (id === 'hdr') {
    art = <span className="ttb-v-hdr"><span /><span /><i>HDR</i></span>
  } else if (id === 'ads') {
    art = <span className="ttb-v-big"><bdi>0</bdi><small>إعلانات</small></span>
  } else if (id === 'rewind') {
    art = <span className="ttb-v-rewind" dir="ltr"><span className="ttb-v-rewind__fill" /><span className="ttb-v-rewind__thumb" /><span className="ttb-v-rewind__live" /></span>
  } else if (id === 'devices') {
    art = <span className="ttb-v-icons"><Icon name="tv" size={big ? 40 : 24} /><Icon name="mobile" size={big ? 32 : 20} /></span>
  } else if (id === 'multi') {
    art = <span className="ttb-v-multi"><span /><span /></span>
  } else {
    art = <span className="ttb-v-icons"><Icon name={f.icon} size={big ? 40 : 24} /></span>
  }
  return <span className="ttb-viz" data-big={big || undefined} data-id={id} aria-hidden>{art}</span>
}

function Tile({ f, onOpen }: { f: Feature; onOpen: () => void }) {
  return (
    <div className="ttb-tile" data-untried={f.untried || undefined} {...tap(onOpen)}>
      <span className="ttb-tile__top">
        <Icon name={f.icon} size={24} />
        {f.tag && <bdi className="ttb-tag">{f.tag}</bdi>}
      </span>
      <span className="ttb-tile__title">{f.title}</span>
      <span className="ttb-tile__stat">{f.untried ? f.tryIt : f.stat}</span>
    </div>
  )
}

function Cell({ n, label }: { n: string; label: ReactNode }) {
  return (
    <span className="ttb-cell">
      <bdi className="ttb-cell__n">{n}</bdi>
      <span className="ttb-cell__label">{label}</span>
    </span>
  )
}

export function TrialRail() {
  return (
    <div className="ttb-trial">
      <span className="ttb-trial__left">باقي <bdi>{TRIAL.left}</bdi> أيام من تجربتك المجانية</span>
      <span className="ttb-rail-bar"><span style={{ width: `${(TRIAL.left / TRIAL.days) * 100}%` }} /></span>
      <span className="ttb-trial__note">بعدها سيُخصم منك <bdi>70</bdi> ر.س شهريًّا.</span>
    </div>
  )
}

export function Line({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="ttb-line">
      <span className="ttb-line__label">{label}</span>
      <span className="ttb-line__value">{children}</span>
    </div>
  )
}
