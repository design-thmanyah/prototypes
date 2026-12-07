import { useState, type ReactNode } from 'react'
import { Icon, Phone, Stage, Toast, tap, useSteps } from '../../kit'
import { Sheet, SheetActions, SheetTop } from '../../kit/tds/mobile'
import { COPY, Demo } from '../thm-trial-tiles'
import { Illo } from '../thm-feature-list/illo'
import '../thm-trial-benefits/benefits.css'
import '../thm-trial-final/final.css'
import '../thm-trial-tiles/tiles.css'
import '../thm-trial-figma/figma.css'
import '../thm-feature-list/feature-list.css'
import './upgrade.css'

// The «الاشتراك» page on الأساسية, one direction explored: the higher plan's
// three features stay in his list, each with its own comparison, and one
// upgrade action at the end. Seven variations of that, closest to it first.
//
//   base     the seal by the name, «في باقتك 1080p · مع المميزة 4K», a grey button
//   arrow    the line as his value ← its value, the higher one in gold
//   divider  a thin rule and a small «مع المميزة» label before the three
//   price    the button carries the difference in price
//   rows     no button: each row opens its demo, with the upgrade in the sheet
//   corner   the seal on the illustration's corner, not by the name
//   his      the line in his terms: his matches, his screen

type Idea = 'sorted' | 'base' | 'arrow' | 'divider' | 'price' | 'rows' | 'corner' | 'his'
const IDEAS: { id: Idea; name: string; line: string }[] = [
  { id: 'sorted', name: 'بالسهم, في مكانها', line: 'ما في باقته وحده تحت «ما تشمله باقتك». الفرق قسم بعده: اسم كل سطر ما يتغيّر, والسهم قيمته ← قيمة المميزة. ختم واحد في العنوان, والزر للقسم.' },
  { id: 'base', name: 'كما هي', line: 'الختم بجانب الاسم, «في باقتك 1080p · مع المميزة 4K», وزر رمادي في الآخر.' },
  { id: 'arrow', name: 'بالسهم', line: 'السطر قيمته ← قيمة المميزة, والأعلى بالذهبي. أسرع قراءة.' },
  { id: 'divider', name: 'بفاصل', line: 'خط رفيع وعنوان صغير «مع المميزة» قبل الثلاث, دون قسم جديد.' },
  { id: 'price', name: 'السعر في الزر', line: 'الزر يحمل الفرق في السعر, فلا مفاجأة بعد الضغط.' },
  { id: 'rows', name: 'كل سطر باب', line: 'لا زر: كل سطر يفتح عرضه, والترقية في الورقة بعد أن يرى الفرق.' },
  { id: 'corner', name: 'الختم على الرسم', line: 'الختم في زاوية الرسم لا بجانب الاسم: الاسم يبقى نظيفًا.' },
  { id: 'his', name: 'بلغته', line: 'السطر عن مبارياته وشاشته, لا عن الباقة: «مبارياتك الـ8 بدقة 1080p».' },
]

// What he has on الأساسية, in the feature list's words
const MINE: { id: string; name: ReactNode; promise: ReactNode }[] = [
  { id: 'events', name: 'أحداث المباراة', promise: 'انتقل إلى أهم اللحظات مباشرة' },
  { id: 'rewind', name: 'الرجوع في البث', promise: 'أعد أي لقطة وأنت تشاهد مباشرة' },
  { id: 'voice', name: 'اختيار التعليق', promise: 'معلّقك المفضّل أو صوت الملعب' },
  { id: 'multi', name: 'مباراتان في شاشة', promise: 'مباراتان معًا دون أن تتنقّل' },
]
// What the higher plan adds, as his value then its value
const UP: { id: string; name: ReactNode; label: string; mine: string; up: string; promise: ReactNode }[] = [
  { id: '4k', name: <>دقة <bdi>4K</bdi></>, label: 'دقة الصورة', mine: '1080p', up: '4K', promise: <>كل مباريات روشن بدقة <bdi>2160p</bdi></> },
  { id: 'hdr', name: <>ألوان <bdi>HDR</bdi></>, label: 'الألوان', mine: 'SDR', up: 'HDR', promise: 'ألوان أعمق في المباريات المباشرة' },
  { id: 'devices', name: 'جهازان معًا', label: 'المشاهدة في الوقت نفسه', mine: 'جهاز واحد', up: 'جهازان', promise: 'شاهد على جهازين في الوقت نفسه' },
]
const DIFF = <>بفرق <bdi>29</bdi>﷼ في الشهر</>

export default function ThmUpgradeIdeas() {
  const [idea, setIdea] = useState<Idea>('sorted')
  return (
    <Stage width={940} height={1010} compact={{ below: 940, width: 420, height: 1080 }} interactive specimen className="ttb ttf ttl tfg tfl tup">
      {(_s, _rect, stage) => (
        <div className="ttb-stage" data-layout={stage}>
          <div className="tfl-side">
            <div className="ttb-pick" role="radiogroup" aria-label="الفكرة">
              {IDEAS.map((w, i) => (
                <div key={w.id} className="ttb-opt" data-on={idea === w.id || undefined} {...tap(() => setIdea(w.id))} role="radio" aria-checked={idea === w.id}>
                  <span className="ttb-opt__n"><bdi>{i + 1}</bdi></span>
                  <span className="ttb-opt__text">
                    <span className="ttb-opt__name">{w.name}</span>
                    <span className="ttb-opt__line">{w.line}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
          <Phone width={420} dark className="ttb-phone">
            <Page key={idea} idea={idea} />
          </Phone>
        </div>
      )}
    </Stage>
  )
}

function Page({ idea }: { idea: Idea }) {
  const steps = useSteps()
  const [toast, setToast] = useState<string | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }
  const upgrade = () => say('هنا يبدأ مسار الترقية')
  const picked = [...MINE, ...UP].find((f) => f.id === open)
  const pickedUp = UP.find((f) => f.id === open)

  return (
    <div className="ttb-app">
      <div className="ttb-scroll">
        <div className="tfg-bar">
          <span className="tfg-back" {...tap(() => say('رجعت إلى حسابي'))} aria-label="رجوع"><Icon name="chevron-left" size={24} /></span>
          <span className="tfg-bar__title">الاشتراك</span>
        </div>
        <div className="tfg-content">
          {/* His plan */}
          <div className="tfg-plan">
            <div className="tfg-plan__card">
              <div className="tfg-plan__text">
                <span className="tfg-plan__title"><Icon name="subscription-basic" size={22} className="tfg-seal tfg-seal--basic" />الباقة الأساسيــة</span>
                <span className="tfg-body">مشاهدة بجودة عالية (FHD) بدقة 1080p ومزايا رئيسية.</span>
              </div>
              <span className="tfg-btn" {...tap(() => say('فتحنا إدارة الاشتراك'))}>إدارة الاشتراك</span>
            </div>
            <div className="tfg-plan__foot">
              <span className="tfg-body">بعد انتهاء تجربتك المجانية في <b><bdi>21</bdi> أغسطس <bdi>2026</bdi></b> سيُخصم منك <b><bdi>350</bdi>﷼ سنويًا</b>.</span>
            </div>
          </div>

          {/* sorted: his list holds only what he has; the difference is its own
              section, each row named by what changes, his value ← its value */}
          {idea === 'sorted' && (
            <>
              <section className="tfg-section">
                <header className="tfg-head">
                  <h2 className="tfg-head__title">ما تشمله باقتك</h2>
                </header>
                <Rows items={MINE} onPick={setOpen} idea={idea} />
              </section>
              <section className="tfg-section">
                <header className="tfg-head">
                  <h2 className="tfg-head__title tup-title"><Icon name="subscription-premium" size={22} className="tfg-seal" />ما تضيفه المميزة</h2>
                </header>
                <Rows items={UP.map((f) => ({ ...f, name: f.label }))} onPick={setOpen} idea="arrow" up plain />
                <span className="tfg-btn tup-wide" {...tap(upgrade)}>ترقية إلى المميزة</span>
              </section>
            </>
          )}

          {/* His list, the higher plan's three at its end */}
          {idea !== 'sorted' && <section className="tfg-section">
            <header className="tfg-head">
              <h2 className="tfg-head__title">ما تشمله باقتك</h2>
            </header>
            <Rows items={MINE} onPick={setOpen} idea={idea} />
            {idea === 'divider' && <span className="tup-rule"><Icon name="subscription-premium" size={16} className="tfg-seal" />مع المميزة</span>}
            <Rows items={UP} onPick={setOpen} idea={idea} up />
            {idea !== 'rows' && (
              <span className="tfg-btn tup-wide" {...tap(upgrade)}>
                <Icon name="subscription-premium" size={18} className="tfg-seal" />
                {idea === 'price' ? <>ترقية إلى المميزة · {DIFF}</> : 'ترقية إلى المميزة'}
              </span>
            )}
          </section>}
        </div>
      </div>

      {/* A feature's demo */}
      <Sheet open={!!picked} onClose={() => setOpen(null)} label="الميزة">
        <SheetTop title={<span>{picked?.name}</span>} onGrabber={() => setOpen(null)} onClose={() => setOpen(null)} flatClose />
        {picked && (
          <div className="ttl-demo tfl-sheet" key={picked.id}>
            <Demo id={picked.id} />
            <span className="ttl-demo__head">{COPY[picked.id].head}</span>
            <span className="ttl-demo__body">{COPY[picked.id].body}</span>
          </div>
        )}
        {pickedUp && <span className="tfg-body tup-sheet__vs">في باقتك <bdi>{pickedUp.mine}</bdi> · مع المميزة <bdi>{pickedUp.up}</bdi>, {DIFF}.</span>}
        <SheetActions
          primary={pickedUp ? 'ترقية إلى المميزة' : 'تمام'}
          secondary={pickedUp ? 'ليس الآن' : undefined}
          onPrimary={() => { setOpen(null); if (pickedUp) upgrade() }}
          onSecondary={() => setOpen(null)}
          fill
        />
      </Sheet>

      <Toast show={!!toast} className="ttb-toast">{toast ?? ''}</Toast>
    </div>
  )
}

/** The feature list's rows. The higher plan's rows (up) carry the seal and a
 *  comparison, drawn per variation. */
function Rows({ items, onPick, idea, up, plain }: { items: { id: string; name: ReactNode; promise: ReactNode; mine?: string; up?: string }[]; onPick: (id: string) => void; idea: Idea; up?: boolean; plain?: boolean }) {
  return (
    <div className="tfl-thumbs" data-up={up || undefined}>
      {items.map((f) => (
        <div key={f.id} className="tfl-thumb" {...tap(() => onPick(f.id))}>
          <span className="tfl-thumb__art tup-art">
            <Illo id={f.id} />
            {up && idea === 'corner' && <Icon name="subscription-premium" size={20} className="tfg-seal tup-corner" />}
          </span>
          <span className="tfl-thumb__text">
            <span className="tfl-row__name">{f.name}{up && !plain && idea !== 'corner' && idea !== 'divider' && <Icon name="subscription-premium" size={16} className="tfg-seal" />}</span>
            {!up ? <span className="tfl-row__sub">{f.promise}</span>
              : idea === 'arrow' ? <span className="tfl-row__sub tup-vs"><bdi>{f.mine}</bdi><Icon name="arrow-right" size={14} /><bdi className="tup-vs__up">{f.up}</bdi></span>
              : idea === 'his' ? <span className="tfl-row__sub">{HIS[f.id]}</span>
              : <span className="tfl-row__sub">في باقتك <bdi>{f.mine}</bdi> · مع المميزة <bdi>{f.up}</bdi></span>}
          </span>
        </div>
      ))}
    </div>
  )
}

// The comparison in his terms: what he watched, on what
const HIS: Record<string, ReactNode> = {
  '4k': <>مبارياتك الـ<bdi>8</bdi> بدقة <bdi>1080p</bdi> · مع المميزة <bdi>4K</bdi></>,
  hdr: <>على تلفازك المتوافق · ألوان كما في الملعب</>,
  devices: <>شاهدت على التلفاز والجوال · مع المميزة معًا</>,
}
