import { useRef, useState, type ReactNode } from 'react'
import { Icon, NavItem, OptionItem, Phone, PlaybackTag, PlayerBar, Ring, SectionTitle, Stage, StatusBadge, Toast, UserInfo, tap, useSteps } from '../../kit'
import { HeroBadge, MatchTimeline, NavBar, Sheet, SheetActions, SheetTop, type TimelineMark } from '../../kit/tds/mobile'
import { FEATURES, Line, TRIAL, TrialRail, type Feature } from '../thm-trial-benefits'
import './final.css'

// «اشتراك ثمانية» for a subscriber in the free trial: take 1 of
// thm-trial-cards (the snapping rail with its marker), with three faults
// fixed after review:
//   the hero said "9 days" twice (the ring and a sentence): it now says each
//   thing once, and the price moved to the plan block
//   the benefit pictures were abstract shapes: each is now the product
//   itself, a match frame under the real player UI (TDS parts), the way
//   app.thmanyah.com/subscribe illustrates the same features
//   the page ended on a match reminder and a settings card: it now ends on
//   «باقتك», the plan in one line with one quiet «إدارة» button
// The benefits, their numbers and their copy come from thm-trial-benefits.

type Page = 'account' | 'hub' | 'manage'
const CARD = 264 + 8

const USED = FEATURES.filter((f) => !f.untried)

// Each used benefit as a number: `chip` is its short label in the tally,
// `unit` the fuller one beside the big number on its card
const NUM: Record<string, { n: string; chip: ReactNode; unit: ReactNode }> = {
  '4k': { n: '6', chip: <>بدقة <bdi>4K</bdi></>, unit: <>من <bdi>8</bdi> مباريات بدقة <bdi>4K</bdi></> },
  voice: { n: '5', chip: 'بمعلّقك', unit: 'مباريات بالتعليق الذي اخترته' },
  events: { n: '14', chip: 'حدثًا', unit: 'حدثًا انتقلت إليه مباشرة' },
  hdr: { n: '4', chip: <>بألوان <bdi>HDR</bdi></>, unit: <>مباريات مباشرة بألوان <bdi>HDR</bdi></> },
  ads: { n: '12', chip: 'ساعة بلا إعلانات', unit: 'ساعة مشاهدة بلا إعلانات' },
  rewind: { n: '9', chip: 'مرات رجوع', unit: 'مرات رجعت في البث المباشر' },
  devices: { n: '2', chip: 'على جهازين', unit: 'مشاهدتان على جهازين معًا' },
}

const EVENTS: TimelineMark[] = [
  { minute: 7, kind: 'goal', count: 1, label: 'هدف' },
  { minute: 31, kind: 'key', label: 'فرصة' },
  { minute: 45, kind: 'whistle', label: 'نهاية الشوط الأول' },
  { minute: 58, kind: 'goal', count: 2, label: 'هدف' },
]

export default function ThmTrialFinal() {
  return (
    <Stage width={480} height={952} compact={{ below: 480, width: 420, height: 920 }} interactive specimen className="ttb ttf">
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
  const [at, setAt] = useState(0)
  const [cancel, setCancel] = useState(false)
  const [canceled, setCanceled] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const rail = useRef<HTMLDivElement>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }
  const picked = FEATURES.find((f) => f.id === feature)
  const tryIt = (f: Feature) => say(f.id === 'radio' ? 'سنرسل لك رابط التطبيق' : 'سنذكّرك بتجربتها')
  const onRail = () => setAt(Math.min(FEATURES.length - 1, Math.round(Math.abs(rail.current?.scrollLeft ?? 0) / CARD)))
  // The rail runs right to left, so a card's offset is negative
  const goTo = (id: string) => rail.current?.scrollTo({ left: -FEATURES.findIndex((f) => f.id === id) * CARD, behavior: 'smooth' })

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
            <div className="ttb-body" data-fixed-foot>
              {/* The hero: what you watched, and how long the trial has left. Each once. */}
              <div className="ttf-hero">
                <div className="ttb-num">
                  <bdi className="ttb-num__n">8</bdi>
                  <span className="ttb-num__text"><span className="ttb-num__label">مباريات شاهدتها</span><span className="ttb-num__sub">في <bdi>12</bdi> ساعة مشاهدة</span></span>
                </div>
                <span className="ttf-left">
                  <span className="ttb-ring">
                    <Ring value={TRIAL.left / TRIAL.days} size={64} stroke={4} />
                    <bdi className="ttf-left__n">{TRIAL.left}</bdi>
                  </span>
                  <span className="ttf-left__label">أيام باقية<br />من تجربتك</span>
                </span>
              </div>

              <section className="ttb-block">
                <SectionTitle size="sm" title="مزاياك" link={<>استخدمت <bdi>{USED.length}</bdi> من <bdi>{FEATURES.length}</bdi></>} />
                {/* Everything you used, at a glance. Each number jumps to its card. */}
                <div className="ttf-tally">
                  {USED.map((f) => (
                    <span key={f.id} className="ttf-stat" data-on={FEATURES[at]?.id === f.id || undefined} {...tap(() => goTo(f.id), f.title)}>
                      <bdi className="ttf-stat__n">{NUM[f.id].n}</bdi>
                      <span className="ttf-stat__label">{NUM[f.id].chip}</span>
                    </span>
                  ))}
                </div>
                <div className="ttb-rail" ref={rail} onScroll={onRail}>
                  {FEATURES.map((f) => (
                    <div key={f.id} className="ttb-card ttf-card" data-untried={f.untried || undefined} {...tap(() => setFeature(f.id))}>
                      <Art id={f.id} />
                      <span className="ttf-card__title">{f.title}</span>
                      {f.untried ? (
                        <>
                          <span className="ttf-card__new">لم تجرّبها بعد</span>
                          <span className="thm-btn ttf-try" data-variant="tertiary" data-size="sm" {...tap(() => tryIt(f))} onClick={(e) => { e.stopPropagation(); tryIt(f) }}>{f.tryIt}</span>
                        </>
                      ) : (
                        <span className="ttf-card__num">
                          <bdi className="ttf-card__n">{NUM[f.id].n}</bdi>
                          <span className="ttf-card__unit">{NUM[f.id].unit}</span>
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <div className="ttf-dots" aria-hidden>
                  {FEATURES.map((f, i) => <span key={f.id} data-on={i === at || undefined} />)}
                </div>
              </section>

              {/* The plan, in one line, and the one way into managing it */}
              <section className="ttb-block">
                <SectionTitle size="sm" title="باقتك" />
                <div className="ttf-plan">
                  <span className="ttf-plan__text">
                    <span className="ttf-plan__name">الباقة المميزة <Icon name="subscription-premium" size={16} /></span>
                    <span className="ttf-plan__line">
                      {canceled
                        ? <>ملغية, وتبقى مزاياك حتى <bdi>31</bdi> مايو.</>
                        : <>تجربة مجانية حتى <bdi>31</bdi> مايو, ثم <bdi>70</bdi> ر.س شهريًّا.</>}
                    </span>
                  </span>
                </div>
              </section>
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

      {/* The one way into managing the plan: a button pinned to the foot, as the manage page pins its own */}
      {page === 'hub' && (
        <div className="ttb-foot">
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
 * A benefit shown as the product: a match frame under the player's own UI.
 * The frame is a pitch-toned stand-in (no match stills ship with the kit);
 * in production it is the same footage the subscribe page uses. Everything
 * over it is a TDS part. Drawn at 320 wide and scaled to its slot.
 */
export function Art({ id, wide }: { id: string; wide?: boolean }) {
  let over: ReactNode
  let kind = 'frame'
  if (id === '4k') {
    // The quality menu, «قصوى» picked
    over = (
      <div className="ttf-menu thm-m-glass">
        <span className="ttf-menu__title">الجودة</span>
        <OptionItem name="قصوى" tag="4K" selected />
        <OptionItem name="عالية" />
        <OptionItem name="متوسطة" />
      </div>
    )
  } else if (id === 'voice') {
    // The commentary menu, with the names the app offers
    over = (
      <div className="ttf-menu thm-m-glass">
        <span className="ttf-menu__title">صوت المعلق</span>
        <OptionItem name="فارس عوض" selected />
        <OptionItem name="مشاري القرني ومناف أبو شقير" />
        <OptionItem name="صوت الملعب" />
      </div>
    )
  } else if (id === 'hdr') {
    // The same frame flat and in HDR, split by the handle
    kind = 'split'
    over = (
      <>
        <span className="ttf-split__flat" />
        <span className="ttf-split__handle" />
        <span className="ttf-corner"><PlaybackTag selected>HDR</PlaybackTag></span>
      </>
    )
  } else if (id === 'events') {
    // The match strip with its events, a goal called out
    over = (
      <>
        <span className="ttf-corner"><HeroBadge>هدف <bdi>7'</bdi></HeroBadge></span>
        <div className="ttf-bar"><MatchTimeline minute={62} clock="62:10" events={EVENTS} /></div>
      </>
    )
  } else if (id === 'rewind') {
    // Behind live: the rail and the white «للمباشر» pill
    over = <div className="ttf-bar"><PlayerBar mode="behind" at={0.62} time="67:12" /></div>
  } else if (id === 'ads') {
    // Live, uninterrupted
    over = (
      <>
        <span className="ttf-corner"><HeroBadge>بدون إعلانات</HeroBadge></span>
        <div className="ttf-bar"><PlayerBar mode="live" time="45:32" /></div>
      </>
    )
  } else if (id === 'devices') {
    // The match on a television and a phone at once
    kind = 'devices'
    over = <><span className="ttf-tv" /><span className="ttf-phone" /></>
  } else if (id === 'multi') {
    // Two matches, one over the other
    kind = 'multi'
    over = <><span className="ttf-multi__a" /><span className="ttf-multi__b" /></>
  } else {
    // Radio Thmanyah is its own app: the mark on an app tile
    kind = 'app'
    over = <span className="ttf-app"><span className="thm-logo">ش.ث</span></span>
  }
  return (
    <div className="ttf-art" data-kind={kind} data-wide={wide || undefined} aria-hidden>
      <div className="ttf-art__in">{over}</div>
    </div>
  )
}
