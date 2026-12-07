import { useState, type ReactNode } from 'react'
import { Icon, Phone, Stage, Toast, tap, useSteps, type IconName } from '../../kit'
import { Sheet, SheetActions, SheetTop } from '../../kit/tds/mobile'
import { COPY, Demo } from '../thm-trial-tiles'
import { Big, Proof, TILES, unit } from '../thm-trial-figma'
import { Illo } from '../thm-feature-list/illo'
import { NoAds } from './noads'
import { DurNum } from './dur'
import '../thm-trial-benefits/benefits.css'
import '../thm-trial-final/final.css'
import '../thm-trial-tiles/tiles.css'
import '../thm-trial-figma/figma.css'
import '../thm-feature-list/feature-list.css'
import './plan-stats.css'

// «الاشتراك» with the feature list's most settled layout, «أرقامك ثم الباقي»:
// what he used, as numbers in a bento (each opens its detail), then what he
// hasn't tried yet. Only what his plan includes; no upgrade, no other plan.
// The states are the moments that change what the page is. Each one is a
// different page, not the same page with other numbers:
//
//   none      trial, nothing watched: no numbers, the features are the page
//   watched   trial, watched but touched nothing: what works by itself (no ads, and
//             4K and HDR on a screen that supports them), then the features he has to pick
//   some      trial, a few features used: the bento, then what's left
//   all       trial, every feature used: the bento only, nothing left to show
//
// Trial or paid and premium or basic are switches, not states: paid only
// changes the line under the plan card and the period («منذ اشتراكك», a few
// weeks, the app is new); the plan only changes which features exist.

type Plan = 'premium' | 'basic'
// The untried features: illustrated cards in a row (after YouTube Premium's badges), or the list
type Look = 'cards' | 'list'
type StateId = 'none' | 'watched' | 'some' | 'all'
type State = {
  id: StateId; name: string; line: string
  matches: number; minutes: number
  shows: boolean                 // watched programmes too, not only matches (not shown for now)
  // Time for what is watched (no ads, 4K, HDR); times for everything he does
  // (events, rewind, two devices, commentary, two-in-one)
  used: Record<string, number>
}
const STATES: State[] = [
  { id: 'none', name: 'لم يشاهد بعد', line: 'لم يشاهد شيئًا. لا أرقام, فالمزايا هي الصفحة.', matches: 0, minutes: 0, shows: false, used: {} },
  { id: 'watched', name: 'شاهد ولم يجرّب ميزة', line: 'ما يعمل وحده: بدون إعلانات, ودقة 4K وألوان HDR على شاشته. ثم ما يختاره بنفسه.', matches: 1, minutes: 130, shows: true, used: { '4k': 45, hdr: 45 } },
  { id: 'some', name: 'جرّب بعض المزايا', line: 'أرقام ما جرّبه, ثم ما لم يجرّبه بعد.', matches: 3, minutes: 410, shows: true, used: { '4k': 300, hdr: 40, events: 6, rewind: 4 } },
  { id: 'all', name: 'جرّب المزايا كلها', line: 'أرقام فقط, ولا شيء بعدها.', matches: 8, minutes: 1060, shows: true, used: { '4k': 720, hdr: 540, events: 14, rewind: 9, devices: 5, voice: 6, multi: 3 } },
]

// His plan's features, in the landing page's order
type Mark = { badge: string } | { icon: IconName }
type Feature = { id: string; name: ReactNode; promise: ReactNode; premium?: boolean }
const FEATURES: Feature[] = [
  { id: '4k', name: <>دقة <bdi>4K</bdi></>, promise: <>كل مباريات روشن بدقة <bdi>2160p</bdi></>, premium: true },
  { id: 'hdr', name: <>ألوان <bdi>HDR</bdi></>, promise: 'ألوان أعمق في المباريات المباشرة', premium: true },
  // Both plans. Only listed before he has watched; after that it leads the bento
  { id: 'ads', name: 'بدون إعلانات', promise: 'مباريات وبرامج دون فواصل إعلانية' },
  { id: 'voice', name: 'اختيار التعليق', promise: 'معلّقك المفضّل أو صوت الملعب' },
  { id: 'events', name: 'أحداث المباراة', promise: 'انتقل إلى أهم اللحظات مباشرة' },
  { id: 'rewind', name: 'الرجوع في البث', promise: 'أعد أي لقطة وأنت تشاهد مباشرة' },
  { id: 'devices', name: 'جهازان معًا', promise: 'شاهد على جهازين في الوقت نفسه', premium: true },
  { id: 'multi', name: 'مباراتان في شاشة', promise: 'مباراتان معًا دون أن تتنقّل' },
]
// Five numbers have a drawn detail; the others open the feature's demo
const PROOFS = ['4k', 'hdr', 'events', 'rewind', 'devices']
// Time only for what is watched: no ads, 4K, HDR. Everything he does is counted in times.
const TIMED = ['4k', 'hdr']

const MarkBox = ({ mark }: { mark: Mark }) => (
  <span className="tfg-mark" aria-hidden>
    {'badge' in mark ? <span className="tfg-badge">{mark.badge}</span> : <Icon name={mark.icon} size={20} />}
  </span>
)

// Minutes, not matches: they count the programmes he watched too. The one thing
// every minute shares is the plan's «بدون إعلانات رقمية», so the tile says it.
const matchesIn = (n: number): ReactNode => (n === 1 ? 'مباراة واحدة' : n === 2 ? 'مباراتان' : <><bdi>{n}</bdi> {n <= 10 ? 'مباريات' : 'مباراة'}</>)
type Period = 'trial' | 'joined'
const WHEN: Record<Period, string> = { trial: 'في تجربتك', joined: 'منذ اشتراكك' }

export default function ThmPlanStats() {
  const [id, setId] = useState<StateId>('some')
  const [look, setLook] = useState<Look>('cards')
  const [plan, setPlan] = useState<Plan>('premium')
  const [period, setPeriod] = useState<Period>('trial')
  const s = STATES.find((x) => x.id === id)!
  return (
    <Stage width={940} height={1010} compact={{ below: 940, width: 420, height: 1080 }} interactive specimen className="ttb ttf ttl tfg tfl tps">
      {(_s, _rect, stage) => (
        <div className="ttb-stage" data-layout={stage}>
          <div className="tfl-side">
            <div className="ttb-pick" role="radiogroup" aria-label="الحالة">
              {STATES.map((w, i) => (
                <div key={w.id} className="ttb-opt" data-on={id === w.id || undefined} {...tap(() => setId(w.id))} role="radio" aria-checked={id === w.id}>
                  <span className="ttb-opt__n"><bdi>{i + 1}</bdi></span>
                  <span className="ttb-opt__text">
                    <span className="ttb-opt__name">{w.name}</span>
                    <span className="ttb-opt__line">{w.line}</span>
                  </span>
                </div>
              ))}
            </div>
            <div className="tfl-plan" role="radiogroup" aria-label="الاشتراك">
              {(['trial', 'joined'] as Period[]).map((p) => (
                <span key={p} className="tfl-plan__opt" data-on={period === p || undefined} {...tap(() => setPeriod(p))} role="radio" aria-checked={period === p}>
                  {p === 'trial' ? 'تجربة' : 'مشترك'}
                </span>
              ))}
            </div>
            <div className="tfl-plan" role="radiogroup" aria-label="الباقة">
              {(['premium', 'basic'] as Plan[]).map((p) => (
                <span key={p} className="tfl-plan__opt" data-on={plan === p || undefined} {...tap(() => setPlan(p))} role="radio" aria-checked={plan === p}>
                  {p === 'premium' ? 'المميزة' : 'الأساسية'}
                </span>
              ))}
            </div>
            <div className="tfl-plan" role="radiogroup" aria-label="شكل المزايا">
              {(['cards', 'list'] as Look[]).map((l) => (
                <span key={l} className="tfl-plan__opt" data-on={look === l || undefined} {...tap(() => setLook(l))} role="radio" aria-checked={look === l}>
                  {l === 'cards' ? 'بطاقات' : 'قائمة'}
                </span>
              ))}
            </div>
          </div>
          <Phone width={420} dark className="ttb-phone">
            <Page key={id + plan + period} s={s} plan={plan} period={period} look={look} />
          </Phone>
        </div>
      )}
    </Stage>
  )
}

function Page({ s, plan, period, look }: { s: State; plan: Plan; period: Period; look: Look }) {
  const steps = useSteps()
  const [toast, setToast] = useState<string | null>(null)
  const [demo, setDemo] = useState<string | null>(null)
  const [proof, setProof] = useState<string | null>(null)
  const [ads, setAds] = useState(false)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }
  const basic = plan === 'basic'
  const mine = FEATURES.filter((f) => !(basic && f.premium))
  const tiles = TILES.filter((t) => s.used[t.id] !== undefined && mine.some((f) => f.id === t.id))
  const rest = mine.filter((f) => s.used[f.id] === undefined && !(f.id === 'ads' && s.minutes > 0))
  const pick = (fid: string) => (fid === 'ads' ? setAds(true) : setDemo(fid))
  const open = (fid: string) => (PROOFS.includes(fid) ? setProof(fid) : setDemo(fid))
  const pickedDemo = FEATURES.find((f) => f.id === demo)
  const pickedProof = TILES.find((t) => t.id === proof)
  const price = basic ? 350 : 700

  return (
    <div className="ttb-app">
      <div className="ttb-scroll">
        <div className="tfg-bar">
          <span className="tfg-back" {...tap(() => say('رجعت إلى حسابي'))} aria-label="رجوع"><Icon name="chevron-left" size={24} /></span>
          <span className="tfg-bar__title">الاشتراك</span>
        </div>
        <div className="tfg-content">
          <div className="tfg-plan">
            <div className="tfg-plan__card">
              <div className="tfg-plan__text">
                <span className="tfg-plan__title">
                  <Icon name={basic ? 'subscription-basic' : 'subscription-premium'} size={22} className={basic ? 'tfg-seal tfg-seal--basic' : 'tfg-seal'} />
                  {basic ? 'الباقة الأساسيــة' : 'الباقة المميــزة'}
                </span>
                <span className="tfg-body">{basic
                  ? 'مشاهدة بجودة عالية (FHD) بدقة 1080p ومزايا رئيسية.'
                  : <>استمتع بأعلى جودة مشاهدة <bdi>4K</bdi> بتقنية <bdi>HDR</bdi>, ومحتوى مميز وحصري, ومزايا أكثر ضمن باقتك.</>}</span>
              </div>
              <span className="tfg-btn" {...tap(() => say('فتحنا إدارة الاشتراك'))}>إدارة الاشتراك</span>
            </div>
            <div className="tfg-plan__foot">
              <span className="tfg-body">{period === 'joined'
                ? <>يتجدد اشتراكك في <b><bdi>12</bdi> أكتوبر <bdi>2027</bdi></b> بـ<b><bdi>{price}</bdi>﷼ سنويًا</b>.</>
                : <>بعد انتهاء تجربتك المجانية في <b><bdi>6</bdi> ديسمبر <bdi>2026</bdi></b> سيُخصم منك <b><bdi>{price}</bdi>﷼ سنويًا</b>.</>}</span>
            </div>
          </div>

          {/* His numbers: the matches, then one tile per feature he used */}
          {s.minutes > 0 && (
            <section className="tfg-section">
              <header className="tfg-head">
                <h2 className="tfg-head__title">ما استمتعت به</h2>
                <span className="tfg-body">{period === 'trial' ? 'خلال تجربتك حتى الآن.' : <>منذ اشتراكك في <bdi>12</bdi> أكتوبر.</>}</span>
              </header>
              {/* No ads leads the bento: it is the one thing every minute he
                  watched shares, matches and programmes alike. Minutes only. */}
              <div className="tfg-tiles" data-odd={(tiles.length + 1) % 2 === 1 || undefined}>
                <div className="tfg-tile" {...tap(() => setAds(true))}>
                  <span className="tfg-tile__head"><MarkBox mark={{ icon: 'megaphone-off' }} /><span className="tfg-tile__name">بدون إعلانات</span></span>
                  <DurNum min={s.minutes} />
                </div>
                {tiles.map((t) => (
                  <div key={t.id} className="tfg-tile" {...tap(() => open(t.id))}>
                    <span className="tfg-tile__head"><MarkBox mark={t.mark} /><span className="tfg-tile__name">{t.name}</span></span>
                    {TIMED.includes(t.id) ? <DurNum min={s.used[t.id]} /> : <span className="tfg-tile__num"><bdi className="tfg-n">{s.used[t.id].toLocaleString('en-US')}</bdi><span className="tfg-unit">{unit(s.used[t.id], 'time')}</span></span>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* What he hasn't tried: the illustrated list */}
          {rest.length > 0 && (
            <section className="tfg-section">
              <header className="tfg-head">
                <h2 className="tfg-head__title">{s.matches === 0 ? 'ما تشمله باقتك' : 'مزايا لم تجرّبها بعد'}</h2>
                <span className="tfg-body">{s.matches === 0 ? 'كلها معك من أول مباراة.' : 'وكلها ضمن باقتك.'}</span>
              </header>
              {look === 'cards' ? (
                <div className="tps-cards">
                  {rest.map((f) => (
                    <div key={f.id} className="tps-card" {...tap(() => pick(f.id))}>
                      <span className="tps-card__art"><Illo id={f.id} /></span>
                      <span className="tps-card__name">{f.name}</span>
                    </div>
                  ))}
                </div>
              ) : <div className="tfl-thumbs">
                {rest.map((f) => (
                  <div key={f.id} className="tfl-thumb" {...tap(() => pick(f.id))}>
                    <span className="tfl-thumb__art tps-art"><Illo id={f.id} /></span>
                    <span className="tfl-thumb__text">
                      <span className="tfl-row__name">{f.name}</span>
                      <span className="tfl-row__sub">{f.promise}</span>
                    </span>
                  </div>
                ))}
              </div>}
            </section>
          )}
        </div>
      </div>

      {/* A number's detail */}
      <Sheet open={!!pickedProof} onClose={() => setProof(null)} label="ما فعلته">
        <SheetTop title={<span>{pickedProof?.name}</span>} onGrabber={() => setProof(null)} onClose={() => setProof(null)} flatClose />
        {pickedProof && <div className="tfg-proof" key={pickedProof.id}><Proof id={pickedProof.id} value={s.used[pickedProof.id]} /></div>}
        <SheetActions primary="تمام" onPrimary={() => setProof(null)} fill />
      </Sheet>
      {/* The no-ads tile's detail: the minutes, and what they would have had */}
      <Sheet open={ads} onClose={() => setAds(false)} label="بدون إعلانات">
        <SheetTop title={<span>بدون إعلانات</span>} onGrabber={() => setAds(false)} onClose={() => setAds(false)} flatClose />
        {ads && <div className="tfg-proof"><NoAds minutes={s.minutes} when={WHEN[period]} /></div>}
        <SheetActions primary="تمام" onPrimary={() => setAds(false)} fill />
      </Sheet>
      {/* A feature's demo */}
      <Sheet open={!!pickedDemo} onClose={() => setDemo(null)} label="الميزة">
        <SheetTop title={<span>{pickedDemo?.name}</span>} onGrabber={() => setDemo(null)} onClose={() => setDemo(null)} flatClose />
        {pickedDemo && (
          <div className="ttl-demo tfl-sheet" key={pickedDemo.id}>
            {s.used[pickedDemo.id] !== undefined && (
              <div className="tfg-proof tps-lead">
                <Big n={s.used[pickedDemo.id]}>{unit(s.used[pickedDemo.id], 'time')} {pickedDemo.id === 'voice' ? 'اخترت فيها التعليق الذي تحب.' : 'تابعت فيها مباراتين في شاشة واحدة.'}</Big>
              </div>
            )}
            <Demo id={pickedDemo.id} />
            <span className="ttl-demo__head">{COPY[pickedDemo.id].head}</span>
            <span className="ttl-demo__body">{COPY[pickedDemo.id].body}</span>
          </div>
        )}
        <SheetActions primary="تمام" onPrimary={() => setDemo(null)} fill />
      </Sheet>
      <Toast show={!!toast} className="ttb-toast">{toast ?? ''}</Toast>
    </div>
  )
}
