import { useState, type ReactNode } from 'react'
import { Icon, NavItem, OptionItem, Phone, Stage, StatusBadge, Toast, UserInfo, tap, useSteps } from '../../kit'
import { MatchTimeline, NavBar, Sheet, SheetActions, SheetTop, type TimelineMark } from '../../kit/tds/mobile'
import { FEATURES, Line, TRIAL, TrialRail, type Feature } from '../thm-trial-benefits'
import { Art } from '../thm-trial-final'
import './bento.css'

// «اشتراك ثمانية» restructured as one bento: every fact on the page is a
// tile, and every fact appears once. No tally over a rail, no counters, no
// section repeating another. The plan, tile by tile:
//
//   Tile     Span   Kind       The one thing                     Words
//   watched  2 × 1  stat       8                                 مباريات شاهدتها · 12 ساعة بلا إعلانات
//   4k       1 × 2  component  the quality menu, «قصوى» checked  6 مباريات بدقة 4K
//   voice    1 × 1  stat       5                                 مباريات بتعليق اخترته
//   hdr      1 × 1  stat       4                                 مباريات مباشرة بألوان HDR
//   events   2 × 1  component  the match strip with its events   14 حدثًا انتقلت إليه
//   rewind   1 × 1  stat       9                                 مرات رجعت في البث
//   devices  1 × 1  object     a television and a phone          مرتان على جهازين
//   untried  2 × 1  statement  two benefits still to try         لم تجرّبها بعد
//   plan     2 × 1  statement  the days left as a rail           باقي 9 أيام, ثم 70 ر.س شهريًّا
//
// Checked against bento.md: three of nine tiles show UI or an object, the
// watched tile leads, no two components are neighbours, and «بلا إعلانات»
// rides on the hours it describes instead of taking a tile to repeat them.

type Page = 'account' | 'hub' | 'manage'

const EVENTS: TimelineMark[] = [
  { minute: 7, kind: 'goal', count: 1, label: 'هدف' },
  { minute: 31, kind: 'key', label: 'فرصة' },
  { minute: 45, kind: 'whistle', label: 'نهاية الشوط الأول' },
  { minute: 58, kind: 'goal', count: 2, label: 'هدف' },
]

export default function ThmTrialBento() {
  return (
    <Stage width={480} height={952} compact={{ below: 480, width: 420, height: 920 }} interactive specimen className="ttb ttf ttg">
      {() => (
        <div className="ttb-stage">
          <Phone width={400} dark className="ttb-phone">
            <App />
          </Phone>
        </div>
      )}
    </Stage>
  )
}

function App() {
  const steps = useSteps()
  const [page, setPage] = useState<Page>('account')
  const [feature, setFeature] = useState<string | null>(null)
  const [cancel, setCancel] = useState(false)
  const [canceled, setCanceled] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }
  const picked = FEATURES.find((f) => f.id === feature)
  const open = (id: string) => tap(() => setFeature(id))
  const tryIt = (f: Feature) => say(f.id === 'radio' ? 'سنرسل لك رابط التطبيق' : 'سنذكّرك بتجربتها')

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
            <div className="ttg-grid">
              {/* The lead: what the trial added up to */}
              <div className="ttg-tile ttg-lead" data-span="2">
                <bdi className="ttg-lead__n">8</bdi>
                <span className="ttg-lead__text">
                  <span className="ttg-lead__label">مباريات شاهدتها</span>
                  <span className="ttg-label">في <bdi>12</bdi> ساعة بلا إعلانات</span>
                </span>
              </div>

              {/* 4K: the quality menu itself, at its real size */}
              <div className="ttg-tile" data-rows="2" {...open('4k')}>
                <div className="ttg-menu" aria-hidden>
                  <OptionItem name="قصوى" tag="4K" selected />
                  <OptionItem name="عالية" />
                  <OptionItem name="متوسطة" />
                </div>
                <Stat n="6">مباريات بدقة <bdi>4K</bdi></Stat>
              </div>
              <div className="ttg-tile" {...open('voice')}>
                <Stat n="5" icon="mic">مباريات بتعليق اخترته</Stat>
              </div>
              <div className="ttg-tile" {...open('hdr')}>
                <Stat n="4" tag="HDR">مباريات مباشرة بألوان <bdi>HDR</bdi></Stat>
              </div>

              {/* Events: the match strip, a number beside it */}
              <div className="ttg-tile ttg-wide" data-span="2" {...open('events')}>
                <Stat n="14">حدثًا انتقلت إليه</Stat>
                <div className="ttg-strip" aria-hidden><MatchTimeline state="full" minute={90} events={EVENTS} badge={null} /></div>
              </div>

              <div className="ttg-tile" {...open('rewind')}>
                <Stat n="9" icon="rewind-15">مرات رجعت في البث</Stat>
              </div>
              <div className="ttg-tile ttg-devices" {...open('devices')}>
                <span className="ttg-devices__art" aria-hidden><span /><span /></span>
                <span className="ttg-label"><b>مرتان</b> على جهازين معًا</span>
              </div>

              {/* What is left to try, as two ways in */}
              <div className="ttg-tile ttg-untried" data-span="2">
                <span className="ttg-label">لم تجرّبها بعد</span>
                <span className="ttg-untried__row">
                  {FEATURES.filter((f) => f.untried).map((f) => (
                    <span key={f.id} className="thm-btn" data-variant="tertiary" data-size="sm" {...open(f.id)}>{f.title}</span>
                  ))}
                </span>
              </div>

              {/* The plan: how long is left and what comes after, once */}
              <div className="ttg-tile ttg-plan" data-span="2">
                <span className="ttg-plan__name">الباقة المميزة <Icon name="subscription-premium" size={16} /></span>
                {canceled ? <span className="ttg-label">ملغية, وتبقى مزاياك حتى <bdi>31</bdi> مايو.</span> : <TrialRail />}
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
        <div className="ttb-foot ttg-foot">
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

      {/* A tile's detail: the product picture, the sentence, the plan's own words */}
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

/** A stat tile's content: one number, one line, at most one small mark at the end of the number's row. */
function Stat({ n, icon, tag, children }: { n: string; icon?: Parameters<typeof Icon>[0]['name']; tag?: string; children: ReactNode }) {
  return (
    <span className="ttg-stat">
      <span className="ttg-stat__top">
        <bdi className="ttg-stat__n">{n}</bdi>
        {icon && <Icon name={icon} size={20} className="ttg-stat__mark" />}
        {tag && <bdi className="ttg-stat__tag">{tag}</bdi>}
      </span>
      <span className="ttg-label">{children}</span>
    </span>
  )
}
