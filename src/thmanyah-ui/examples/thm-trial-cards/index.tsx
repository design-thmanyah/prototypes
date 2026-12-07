import { useRef, useState } from 'react'
import { Icon, LeadingVisual, ListItem, NavItem, Phone, Ring, SectionTitle, Stage, StatusBadge, Toast, UserInfo, tap, useSteps } from '../../kit'
import { FilterTabs, NavBar, Sheet, SheetActions, SheetTop } from '../../kit/tds/mobile'
import { club } from '../../assets/thmanyah'
import { FEATURES, Line, NEXT, TRIAL, TrialRail, Viz, type Feature } from '../thm-trial-benefits'
import './cards.css'

// Iteration 3 of thm-trial-benefits (the number beside a ring, then one
// large card per benefit) taken four ways. The benefits, their usage and
// their pictures are the same nine; what changes is how the cards are
// browsed. Pick a take beside the phone; each restarts on «حسابي».
//   rail     the snapping rail, now with a position marker that follows it
//   story    one full-width card at a time under story segments; tap to move
//   filter   the rail behind a filter: all, used, not tried yet
//   picker   one featured card, chosen from a strip of the nine benefits

type Take = 'rail' | 'story' | 'filter' | 'picker'
type Page = 'account' | 'hub' | 'manage'

const TAKES: { id: Take; name: string; line: string; how: string }[] = [
  { id: 'rail', name: 'شريط مع مؤشّر', line: 'نفس الشريط, مع نقاط تتبع موقعك وعدّاد «3 من 9».', how: 'السلوك: اسحب البطاقات أفقيًّا' },
  { id: 'story', name: 'بطاقة واحدة كالقصص', line: 'بطاقة بعرض الشاشة لكل ميزة, وأولها ملخّص تجربتك.', how: 'السلوك: اضغط يسار البطاقة للتالي ويمينها للسابق' },
  { id: 'filter', name: 'شريط مع تصفية', line: 'تبويبات تفصل ما استخدمته عمّا لم تجرّبه, وزر تجربة داخل البطاقة.', how: 'السلوك: بدّل التبويب ثم اسحب' },
  { id: 'picker', name: 'بطاقة مختارة وشريط أيقونات', line: 'بطاقة واحدة كبيرة, تختارها من شريط بالمزايا التسع.', how: 'السلوك: اضغط أيقونة لتبديل البطاقة' },
]

const USED = FEATURES.filter((f) => !f.untried)
const CARD = 264 + 8 // a rail card and its gap

export default function ThmTrialCards() {
  const [take, setTake] = useState<Take>('rail')
  return (
    <Stage width={940} height={952} compact={{ below: 940, width: 420, height: 1010 }} interactive specimen className="ttb ttc">
      {(_s, _rect, stage) => (
        <div className="ttb-stage" data-layout={stage}>
          <div className="ttb-pick" role="radiogroup" aria-label="النسخة">
            {TAKES.map((t, i) => (
              <div key={t.id} className="ttb-opt" data-on={take === t.id || undefined} {...tap(() => setTake(t.id))} role="radio" aria-checked={take === t.id}>
                <span className="ttb-opt__n"><bdi>{i + 1}</bdi></span>
                <span className="ttb-opt__text">
                  <span className="ttb-opt__name">{t.name}</span>
                  <span className="ttb-opt__line">{t.line}</span>
                  <span className="ttb-opt__path">{t.how}</span>
                </span>
              </div>
            ))}
          </div>
          <Phone width={400} dark className="ttb-phone">
            <App key={take} take={take} />
          </Phone>
        </div>
      )}
    </Stage>
  )
}

function App({ take }: { take: Take }) {
  const steps = useSteps()
  const [page, setPage] = useState<Page>('account')
  const [feature, setFeature] = useState<string | null>(null)
  const [at, setAt] = useState(0) // rail position, story step
  const [filter, setFilter] = useState('all')
  const [chosen, setChosen] = useState(FEATURES[0].id)
  const [cancel, setCancel] = useState(false)
  const [canceled, setCanceled] = useState(false)
  const [reminded, setReminded] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const rail = useRef<HTMLDivElement>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }
  const picked = FEATURES.find((f) => f.id === feature)
  const open = (id: string) => () => setFeature(id)
  const tryIt = (f: Feature) => say(f.id === 'radio' ? 'سنرسل لك رابط التطبيق' : 'سنذكّرك بتجربتها')
  // The rail scrolls right to left, so its offset is negative
  const onRail = () => setAt(Math.round(Math.abs(rail.current?.scrollLeft ?? 0) / CARD))

  const hero = (
    <div className="ttb-head">
      <span className="ttb-planlabel">الباقة المميزة <Icon name="subscription-premium" size={16} /></span>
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
  )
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
  const card = (f: Feature, action?: boolean) => (
    <div key={f.id} className="ttb-card" data-untried={f.untried || undefined} {...tap(open(f.id))}>
      <div className="ttb-card__art"><Viz id={f.id} big /></div>
      <span className="ttb-card__title">{f.title}</span>
      <span className="ttb-card__stat">{f.stat}</span>
      <span className="ttb-card__about">{f.about}</span>
      {action && f.untried && (
        <span className="thm-btn ttc-card__try" data-variant="tertiary" data-size="sm" {...tap(() => tryIt(f))} onClick={(e) => { e.stopPropagation(); tryIt(f) }}>{f.tryIt}</span>
      )}
    </div>
  )

  const shown = filter === 'used' ? USED : filter === 'new' ? FEATURES.filter((f) => f.untried) : FEATURES
  const featured = FEATURES.find((f) => f.id === chosen)!
  // The story: a summary first, then the nine benefits
  const steps10 = FEATURES.length + 1
  const story = at === 0 ? null : FEATURES[at - 1]

  return (
    <div className="ttb-app">
      <div className="ttb-scroll" key={page}>
        {page === 'account' && (
          <div className="ttb-account">
            <UserInfo name="عبدالرحمن" phone="+966 53 232 8624" initial="ع" subscribed />
            <div className="ttb-list">
              <NavItem icon="subscription" title="اشتراك ثمانية" value={canceled ? 'ملغي' : 'تجربة مجانية'} onPress={() => { setAt(0); setPage('hub') }} />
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

            {take === 'rail' && (
              <div className="ttb-body">
                {hero}
                <section className="ttb-block">
                  <SectionTitle size="sm" title="مزاياك" link={<><bdi>{Math.min(at + 1, FEATURES.length)}</bdi> من <bdi>{FEATURES.length}</bdi></>} />
                  <div className="ttb-rail" ref={rail} onScroll={onRail}>{FEATURES.map((f) => card(f))}</div>
                  <div className="ttc-dots" aria-hidden>
                    {FEATURES.map((f, i) => <span key={f.id} data-on={i === Math.min(at, FEATURES.length - 1) || undefined} />)}
                  </div>
                </section>
                {nextMatch}
                {manageRow}
              </div>
            )}

            {take === 'story' && (
              <div className="ttb-body">
                <div className="ttc-story">
                  <div className="ttc-segs" aria-hidden>
                    {Array.from({ length: steps10 }, (_, i) => <span key={i} data-on={i <= at || undefined} />)}
                  </div>
                  <div className="ttc-story__page" key={at}>
                    {story ? (
                      <>
                        <div className="ttc-story__art"><Viz id={story.id} big /></div>
                        <span className="ttc-story__title">{story.title}</span>
                        <span className="ttc-story__stat">{story.stat}</span>
                        <span className="ttc-story__about">{story.about}</span>
                        {story.untried && <span className="thm-btn ttc-story__try" data-variant="tertiary" data-size="sm" {...tap(() => tryIt(story))}>{story.tryIt}</span>}
                      </>
                    ) : (
                      <>
                        <span className="ttb-planlabel">الباقة المميزة <Icon name="subscription-premium" size={16} /></span>
                        <div className="ttc-story__sum">
                          <bdi className="ttc-story__big">8</bdi>
                          <span className="ttb-num__label">مباريات شاهدتها</span>
                          <span className="ttb-num__sub">في <bdi>12</bdi> ساعة مشاهدة, واستخدمت <bdi>{USED.length}</bdi> من <bdi>{FEATURES.length}</bdi> مزايا</span>
                        </div>
                        <TrialRail />
                      </>
                    )}
                  </div>
                  {/* Forward is the left half in Arabic, back the right */}
                  <span className="ttc-story__prev" {...tap(() => setAt((a) => Math.max(0, a - 1)), 'السابق')} />
                  <span className="ttc-story__next" {...tap(() => setAt((a) => (a + 1) % steps10), 'التالي')} />
                </div>
                {nextMatch}
                {manageRow}
              </div>
            )}

            {take === 'filter' && (
              <div className="ttb-body">
                {hero}
                <section className="ttb-block">
                  <FilterTabs
                    items={[{ id: 'all', label: <>الكل <bdi>{FEATURES.length}</bdi></> }, { id: 'used', label: <>استخدمتها <bdi>{USED.length}</bdi></> }, { id: 'new', label: <>لم تجرّبها <bdi>{FEATURES.length - USED.length}</bdi></> }]}
                    current={filter}
                    onSelect={setFilter}
                  />
                  <div className="ttb-rail" key={filter}>{shown.map((f) => card(f, true))}</div>
                </section>
                {nextMatch}
                {manageRow}
              </div>
            )}

            {take === 'picker' && (
              <div className="ttb-body">
                {hero}
                <section className="ttb-block">
                  <SectionTitle size="sm" title="مزاياك" />
                  <div className="ttc-strip" role="tablist" aria-label="المزايا">
                    {FEATURES.map((f) => (
                      <span key={f.id} className="ttc-chip" data-on={chosen === f.id || undefined} data-untried={f.untried || undefined} {...tap(() => setChosen(f.id), f.title)} role="tab" aria-selected={chosen === f.id}>
                        <Icon name={f.icon} size={24} />
                      </span>
                    ))}
                  </div>
                  <div className="ttc-feature" key={chosen} data-untried={featured.untried || undefined} {...tap(open(featured.id))}>
                    <div className="ttc-feature__art"><Viz id={featured.id} big /></div>
                    <span className="ttc-story__title">{featured.title}</span>
                    <span className="ttc-story__stat">{featured.stat}</span>
                    <span className="ttc-story__about">{featured.about}</span>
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
          onPrimary={() => { const f = picked; setFeature(null); if (f?.untried) tryIt(f) }}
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
