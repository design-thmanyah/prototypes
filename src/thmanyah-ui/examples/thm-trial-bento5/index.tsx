import { useState, type ReactNode } from 'react'
import { Icon, NavItem, Phone, Stage, StatusBadge, Toast, UserInfo, tap, useSteps } from '../../kit'
import { FilterTabs, NavBar, Sheet, SheetActions, SheetTop } from '../../kit/tds/mobile'
import { FEATURES, Line, TrialRail, type Feature } from '../thm-trial-benefits'
import { Art } from '../thm-trial-final'
import './bento5.css'

// The bento of thm-trial-bento, given one system and then five ideas on it.
//
// The system, the same in every idea, so the eye always knows where to look:
//   a tile reads top to bottom: the benefit's name (small, at the start),
//   then its number with its unit on one baseline. Nothing else is required.
//   no icons anywhere: the name identifies the tile.
//   a picture is all or nothing: every benefit tile in an idea has one, in
//   the same slot under the number, or none has.
//   the page reads in four steps: what you watched, what the plan gave you
//   (grouped: picture quality, during the match), what is left to try, the
//   plan itself. Managing it is the pinned button.
//
// The five ideas:
//   type     numbers only, under two group titles
//   drawn    every tile draws its benefit with a piece of the player
//   open     a tile opens in place, across the grid, instead of a sheet
//   of8      every benefit measured against your 8 matches, as 8 pips
//   switch   a switch flips every tile to what the free plan gives

export type Idea = 'type' | 'drawn' | 'open' | 'of8' | 'switch'
type Page = 'account' | 'hub' | 'manage'

const IDEAS: { id: Idea; name: string; line: string; how: string }[] = [
  { id: 'type', name: 'أرقام فقط', line: 'بلاطات متطابقة تحت عنوانين: جودة الصورة, وأثناء المباراة.', how: 'السلوك: اضغط بلاطة لتفتح ورقة تفاصيلها' },
  { id: 'drawn', name: 'كل بلاطة ترسم ميزتها', line: 'تحت كل رقم قطعة من المشغّل نفسه, في المكان نفسه من كل بلاطة.', how: 'السلوك: اضغط بلاطة لتفتح ورقة تفاصيلها' },
  { id: 'open', name: 'بلاطة تنفتح في مكانها', line: 'الضغط يمدّ البلاطة بعرض الشبكة ويعرض صورتها وشرحها, بلا أوراق.', how: 'السلوك: بلاطة واحدة مفتوحة في كل مرة' },
  { id: 'of8', name: 'من مبارياتك الثماني', line: 'كل ميزة مقاسة بوحدة واحدة: في كم مباراة من الثماني استخدمتها.', how: 'السلوك: ثماني نقاط تمتلئ عند فتح الصفحة' },
  { id: 'switch', name: 'مع الباقة وبدونها', line: 'مفتاح يقلب كل البلاطات إلى ما تعطيه الباقة المجانية.', how: 'السلوك: بدّل المفتاح وشاهد الأرقام تتغيّر' },
]

// One benefit as a tile. `n` + `unit` is its number; `inMatches` is the same
// benefit counted in matches out of 8 (idea 4); `free` is what the free plan
// gives in its place (idea 5), in the plan's own words where it has them.
type Tile = { id: string; group: 'quality' | 'match'; name: ReactNode; n: number; unit: string; inMatches: number; free: string }
const TILES: Tile[] = [
  { id: '4k', group: 'quality', name: <>دقة <bdi>4K</bdi></>, n: 6, unit: 'مباريات', inMatches: 6, free: 'جودة منخفضة' },
  { id: 'hdr', group: 'quality', name: <>ألوان <bdi>HDR</bdi></>, n: 4, unit: 'مباريات', inMatches: 4, free: 'غير متاحة' },
  { id: 'voice', group: 'match', name: 'اختيار التعليق', n: 5, unit: 'مباريات', inMatches: 5, free: 'خيار وحيد' },
  { id: 'events', group: 'match', name: 'أحداث المباراة', n: 14, unit: 'حدثًا', inMatches: 7, free: 'غير متاحة' },
  { id: 'rewind', group: 'match', name: 'الرجوع في البث', n: 9, unit: 'مرات', inMatches: 5, free: 'غير متاح' },
  { id: 'devices', group: 'match', name: 'جهازان معًا', n: 3, unit: 'مباريات', inMatches: 3, free: 'جهاز واحد فقط' },
]
const MATCHES = 8
const UNTRIED = FEATURES.filter((f) => f.untried)

export default function ThmTrialBento5() {
  const [idea, setIdea] = useState<Idea>('type')
  return (
    <Stage width={940} height={952} compact={{ below: 940, width: 420, height: 1010 }} interactive specimen className="ttb ttf ttv">
      {(_s, _rect, stage) => (
        <div className="ttb-stage" data-layout={stage}>
          <div className="ttb-pick" role="radiogroup" aria-label="الفكرة">
            {IDEAS.map((d, i) => (
              <div key={d.id} className="ttb-opt" data-on={idea === d.id || undefined} {...tap(() => setIdea(d.id))} role="radio" aria-checked={idea === d.id}>
                <span className="ttb-opt__n"><bdi>{i + 1}</bdi></span>
                <span className="ttb-opt__text">
                  <span className="ttb-opt__name">{d.name}</span>
                  <span className="ttb-opt__line">{d.line}</span>
                  <span className="ttb-opt__path">{d.how}</span>
                </span>
              </div>
            ))}
          </div>
          <Phone width={400} dark className="ttb-phone">
            <App key={idea} idea={idea} />
          </Phone>
        </div>
      )}
    </Stage>
  )
}

export function App({ idea }: { idea: Idea }) {
  const steps = useSteps()
  const [page, setPage] = useState<Page>('account')
  const [feature, setFeature] = useState<string | null>(null)
  const [opened, setOpened] = useState<string | null>(null)
  const [plan, setPlan] = useState('with')
  const [cancel, setCancel] = useState(false)
  const [canceled, setCanceled] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }
  const picked = FEATURES.find((f) => f.id === feature)
  const tryIt = (f: Feature) => say(f.id === 'radio' ? 'سنرسل لك رابط التطبيق' : 'سنذكّرك بتجربتها')
  const free = idea === 'switch' && plan === 'without'
  // Idea 3 opens a tile where it stands; the others open its sheet
  const press = (id: string) => (idea === 'open' ? setOpened((o) => (o === id ? null : id)) : setFeature(id))

  const tile = (t: Tile) => {
    const f = FEATURES.find((x) => x.id === t.id)!
    const on = idea === 'open' && opened === t.id
    return (
      <div key={t.id} className="ttv-tile" data-open={on || undefined} data-free={free || undefined} {...tap(() => press(t.id))} aria-expanded={idea === 'open' ? on : undefined}>
        {idea === 'drawn' && <Draw id={t.id} />}
        <span className="ttv-name">{t.name}</span>
        {free ? (
          <span className="ttv-free" key="free">{t.free}</span>
        ) : idea === 'of8' ? (
          <>
            <span className="ttv-num"><bdi className="ttv-n">{t.inMatches}</bdi><span className="ttv-unit">من <bdi>{MATCHES}</bdi></span></span>
            <span className="ttv-pips" aria-hidden>{Array.from({ length: MATCHES }, (_, i) => <span key={i} data-on={i < t.inMatches || undefined} style={{ animationDelay: `${i * 40}ms` }} />)}</span>
          </>
        ) : (
          <span className="ttv-num" key="num"><bdi className="ttv-n">{t.n}</bdi><span className="ttv-unit">{t.unit}</span></span>
        )}
        {on && (
          <div className="ttv-more">
            <Art id={t.id} wide />
            <span className="ttv-more__line">{f.line}</span>
            <span className="ttv-more__about">{f.about}</span>
          </div>
        )}
      </div>
    )
  }
  const group = (g: Tile['group'], title: string) => (
    <>
      {idea === 'type' && <span className="ttv-group">{title}</span>}
      {TILES.filter((t) => t.group === g).map(tile)}
    </>
  )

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
            <div className="ttv-grid" data-idea={idea}>
              {idea === 'switch' && (
                <div className="ttv-switch">
                  <FilterTabs items={[{ id: 'with', label: 'مع المميزة' }, { id: 'without', label: 'بالباقة المجانية' }]} current={plan} onSelect={setPlan} />
                </div>
              )}

              {/* 1. What you watched: the same anatomy, one size up */}
              <div className="ttv-tile ttv-lead" data-free={free || undefined}>
                <span className="ttv-name">مشاهداتك في التجربة</span>
                <span className="ttv-num"><bdi className="ttv-n">{MATCHES}</bdi><span className="ttv-unit">مباريات</span></span>
                <span className="ttv-sub" key={String(free)}>{free ? <>في <bdi>12</bdi> ساعة, مع إعلانات رقمية</> : <>في <bdi>12</bdi> ساعة بلا إعلانات</>}</span>
              </div>

              {/* 2. What the plan gave you */}
              {group('quality', 'جودة الصورة')}
              {group('match', 'أثناء المباراة')}

              {/* 3. What is left to try */}
              <div className="ttv-tile ttv-untried">
                <span className="ttv-name">لم تجرّبها بعد</span>
                <span className="ttv-untried__row">
                  {UNTRIED.map((f) => <span key={f.id} className="thm-btn" data-variant="tertiary" data-size="sm" {...tap(() => setFeature(f.id))}>{f.title}</span>)}
                </span>
              </div>

              {/* 4. The plan */}
              <div className="ttv-tile ttv-plan">
                <span className="ttv-plan__name">الباقة المميزة <Icon name="subscription-premium" size={16} /></span>
                {canceled ? <span className="ttv-sub">ملغية, وتبقى مزاياك حتى <bdi>31</bdi> مايو.</span> : <TrialRail />}
              </div>
            </div>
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

      {page === 'hub' && (
        <div className="ttb-foot ttv-foot">
          <span className="thm-btn" data-variant="tertiary" data-size="lg" {...tap(() => setPage('manage'))}>إدارة الاشتراك</span>
        </div>
      )}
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
          {picked && <Art id={picked.id} wide />}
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
          <span className="ttb-sheet__about">بعد <bdi>31</bdi> مايو ستفقد مزايا الباقة المميزة.</span>
        </div>
        <SheetActions primary="إبقاء الاشتراك" secondary="إلغاء الاشتراك" onPrimary={() => setCancel(false)} onSecondary={() => { setCancel(false); setCanceled(true); say('تم إلغاء الاشتراك') }} fill />
      </Sheet>

      <Toast show={!!toast} className="ttb-toast">{toast ?? ''}</Toast>
    </div>
  )
}

/**
 * Idea 2: each benefit as a picture, kept apart from the tile's words. Every
 * picture is the same thing in the same place: a small match frame at the
 * top of the tile, like a thumbnail, with one wordless mark of the benefit
 * on it. Nothing in it can be read as a row, a value or a control: the only
 * letters are the format tags (4K, HDR), which are marks, not copy.
 */
function Draw({ id }: { id: string }) {
  let mark: ReactNode
  if (id === '4k') mark = <bdi className="ttv-p-tag">4K</bdi>
  else if (id === 'hdr') mark = <><span className="ttv-p-flat" /><span className="ttv-p-handle" /><bdi className="ttv-p-tag" data-corner>HDR</bdi></>
  // Sound: a level meter, the commentary's voice
  else if (id === 'voice') mark = <span className="ttv-p-levels">{[10, 18, 28, 16, 34, 22, 12, 26, 14].map((h, i) => <span key={i} style={{ height: h }} />)}</span>
  // A match's rail with its events on it (time runs left to right)
  else if (id === 'events') mark = <span className="ttv-p-rail" dir="ltr">{[7, 31, 45, 58, 72].map((m, i) => <span key={m} className="ttv-p-dot" data-goal={i === 0 || i === 3 || undefined} style={{ left: `${(m / 90) * 100}%` }} />)}</span>
  // Behind live: the thumb pulled back from the red live point
  else if (id === 'rewind') mark = <span className="ttv-p-rail" dir="ltr"><span className="ttv-p-played" /><span className="ttv-p-thumb" /><span className="ttv-p-live" /></span>
  // The same match on a second, smaller screen
  else mark = <span className="ttv-p-phone" />
  return <span className="ttv-pic" data-id={id} aria-hidden>{mark}</span>
}
