import type { ReactNode } from 'react'
import { DeviceItem, Icon, ListItem, MatchCard, MetaLine, NavItem, OtpField, PlayerRail, SectionTitle, Stage, ThmBadge } from '../kit'
import { club, show } from '../assets/thmanyah'
import './thmanyah.css'

// Thmanyah pairs: the same small dark screen twice, right to left, in the
// house look. The bad half (first, on the right) carries one mistake an agent
// makes when it carries an English, light, generic app into Thmanyah; the
// good half is the house rule from references/thmanyah.md.

export const thmanyahLessons = [
  { id: 'thm-seek', title: 'اجعل شريط التشغيل يجري من اليسار إلى اليمين', note: 'المشغّل نفسه مرتين. الزمن يجري من اليسار إلى اليمين في العربية أيضًا كما في كل مشغّل: المنقضي على اليسار، والمدة على اليمين، والتقديم إلى اليمين. اعكس الواجهة، ولا تعكس الشريط.', bad: 'شريط معكوس يمتلئ من اليمين', good: 'يمتلئ من اليسار، والوقت معزول' },
  { id: 'thm-green', title: 'اجعل الزر الأساسي أبيض', note: 'صفحة البرنامج نفسها. الأخضر في ثمانية يعني «اشترك»، والذهبي للباقة المميزة، فلا يُلوَّن بهما زر تشغيل أو متابعة أو حفظ. الزر الأساسي حبة بيضاء بنص أسود، وزر واحد في الشاشة.', bad: 'زر التشغيل أخضر', good: 'حبة بيضاء، والأخضر للاشتراك وحده' },
  { id: 'thm-tracking', title: 'اترك الحروف العربية متصلة', note: 'القائمة نفسها. تباعد الحروف يقطع وصل الحروف العربية فتتفكك الكلمة. التباعد صفر في كل نص عربي، ولا يُضبط إلا داخل عنصر لاتيني.', bad: 'تباعد يقطع وصل الحروف', good: 'تباعد صفر' },
  { id: 'thm-digits', title: 'اكتب الأرقام غربية واعزلها', note: 'شاشة الرمز نفسها. الواجهة تكتب الأرقام من 0 إلى 9، وكل رقم أو وقت أو هاتف مقطع معزول يُقرأ من اليسار إلى اليمين. دون العزل تنقلب مجموعات الهاتف وتنتقل علامة + إلى آخره.', bad: 'أرقام هندية، وهاتف مقلوب', good: 'أرقام غربية في مقاطع معزولة' },
  { id: 'thm-wordmark', title: 'ضع الشعار الرسمي ولا تكتبه', note: 'رأس الشريط الجانبي نفسه. «ثمانية» المكتوبة بالخط ليست الشعار، والرمز (ش.ث) لا يجاور الشعار النصي أبدًا. حيث يسمّي المنتج نفسه ضع ملف الشعار الرسمي وحده.', bad: 'الرمز بجانب «ثمانية» مكتوبة', good: 'الشعار النصي الرسمي وحده' },
  { id: 'thm-back', title: 'وجّه سهم الرجوع إلى اليمين', note: 'شاشة الإعدادات نفسها. الرجوع في الواجهة العربية يقع في البداية (اليمين) ويشير إلى اليمين، وأسهم التقدم تشير إلى اليسار. أيقونات الطقم تنعكس وحدها، فلا تعكسها مرة ثانية.', bad: 'سهم الرجوع يشير إلى اليسار', good: 'سهم الرجوع يشير إلى اليمين' },
  { id: 'thm-light', title: 'اجعل شاشة المنتج داكنة', note: 'قائمة الحلقات نفسها. تطبيق ثمانية داكن دائمًا، والوضع الفاتح في TDS قلبٌ آلي بلا شاشات خلفه، وهو لصفحات الهبوط وحدها. حتى على صفحة هبوط فاتحة يظهر التطبيق داكنًا.', bad: 'شاشة تطبيق فاتحة', good: 'أسود خالص' },
  { id: 'thm-red', title: 'اقصر الأحمر على «مباشر»', note: 'الصفحة الرئيسية نفسها. الأحمر يعني البث المباشر: الشارة والنقطة وغلالة بطاقة المباراة. إذا لُوّن به «جديد» والإعجاب وعدّاد التنبيهات ضاع المباشر بينها.', bad: 'الأحمر على «جديد» والإعجاب والتنبيه', good: 'الأحمر للمباشر وحده' },
  { id: 'thm-grays', title: 'ابنِ الطبقات بالأبيض الشفاف فوق الأسود', note: 'بطاقة الأجهزة نفسها. ليس في ثمانية سلّم رماديات: الصفحة أسود خالص، والرمادي الصلب الوحيد للبطاقات، وكل طبقة أخرى أبيض بشفافية 6 أو 12 أو 20 بالمئة.', bad: 'سلّم رماديات صلبة', good: 'أبيض شفاف فوق الأسود' },
  { id: 'thm-artwork', title: 'استعمل الشعارات والملصقات الحقيقية', note: 'الصفحة نفسها. شعار نادٍ مرسوم أو ملصق متدرج بعنوان مكتوب يُكشف من النظرة الأولى. الشعارات والملصقات الحقيقية في مجلد الأصول، والبلاطة المجردة لبرنامج غير موجود فيها فقط.', bad: 'شعارات وملصقات مختلقة', good: 'الشعارات والملصقات الحقيقية' },
] as const

type Id = (typeof thmanyahLessons)[number]['id']

/** A square crop of a 4:5 poster: the face only, never a sliver of its drawn title */
function Cover({ id, size = 48 }: { id: Parameters<typeof show>[0]; size?: number }) {
  return <img className="tm-cover" src={show(id).src} alt="" style={{ width: size, height: size }} />
}

// The invented artwork an agent draws when it doesn't reach for assets/
const fakeCrest = (fill: string, letter: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fill}"/><stop offset="1" stop-color="#222"/></linearGradient></defs><path d="M26 3 46 10v15c0 12-8 20-20 24C14 45 6 37 6 25V10z" fill="url(#g)" stroke="#fff" stroke-width="2"/><text x="26" y="33" font-family="sans-serif" font-size="18" font-weight="700" fill="#fff" text-anchor="middle">${letter}</text></svg>`)}`

function Seek({ bad }: { bad: boolean }) {
  return (
    <div className="tm-seek">
      <div className="tm-seek__head">
        <img className="tm-cover" src={show('murtadda').square} alt="" style={{ width: 56, height: 56 }} />
        <div className="tm-seek__text">
          <span className="tm-strong">الحلقة 12</span>
          <span className="tm-faint">مرتدة</span>
        </div>
      </div>
      {bad ? (
        <div className="tm-rail" aria-hidden>
          <span className="tm-rail__fill" />
          <span className="tm-rail__thumb" />
        </div>
      ) : (
        <PlayerRail at={0.36} buffered={0.6} />
      )}
      <div className="tm-times" dir={bad ? undefined : 'ltr'}>
        {bad ? <><span>12:40</span><span>35:10</span></> : <><bdi>12:40</bdi><bdi>35:10</bdi></>}
      </div>
      <div className="tm-transport" dir={bad ? undefined : 'ltr'}>
        <Icon name="rewind-15" size={28} />
        <span className="tm-play"><Icon name="pause-fill" size={24} /></span>
        <Icon name="forward-15" size={28} />
      </div>
    </div>
  )
}

function Green({ bad }: { bad: boolean }) {
  return (
    <div className="tm-show">
      <img className="tm-poster" src={show('fanjan').src} alt="" />
      <div className="tm-show__text">
        <span className="tm-title">فنجان</span>
        <MetaLine items={['بودكاست', 'حوار', <bdi key="y">2025</bdi>]} />
        <span className="thm-btn" data-variant={bad ? 'subscribe' : undefined}>
          <Icon name="play-fill" size={20} />
          شغّل الحلقة
        </span>
        <span className="thm-btn" data-variant="tertiary">
          <Icon name="bell" size={20} />
          تابع
        </span>
      </div>
    </div>
  )
}

const EPISODES = [
  { id: 'fanjan', title: 'فنجان', sub: 'كيف تبني عادة القراءة؟', time: '58' },
  { id: 'soqrat', title: 'سقراط', sub: 'لماذا نخاف من الملل؟', time: '41' },
  { id: 'tha-qal', title: 'ذا قال', sub: 'سوق الانتقالات الصيفي', time: '36' },
] as const

// Chrome skips letter-spacing on cursive scripts, so the tracked half draws
// the break the way Safari, Figma and After Effects render it: letters
// unjoined (a zero-width non-joiner between each) and pushed apart.
const unjoin = (text: string) => Array.from(text).join('\u200c')

function Episodes({ tracked }: { tracked?: boolean }) {
  const t = (text: string) => (tracked ? unjoin(text) : text)
  return (
    <div className="tm-list">
      <SectionTitle size="sm" title={t('أحدث الحلقات')} link={t('عرض الكل')} />
      {EPISODES.map((e) => (
        <ListItem key={e.id} lead={<Cover id={e.id} />} title={t(e.title)} subtitle={t(e.sub)} trailing={<span className="tm-faint"><bdi>{e.time}</bdi> {t('د')}</span>} />
      ))}
    </div>
  )
}

function Digits({ bad }: { bad: boolean }) {
  return (
    <div className="tm-otp">
      <span className="tm-title">أدخل رمز التحقق</span>
      <p className="tm-faint">
        أرسلنا الرمز إلى {bad ? '+966 55 123 4567' : <bdi dir="ltr">+966 55 123 4567</bdi>}
      </p>
      <OtpField length={4} digits={bad ? '٤٨٢٧' : '4827'} />
      <span className="tm-faint">أعد الإرسال بعد {bad ? '٠:٤٥' : <bdi>0:45</bdi>}</span>
    </div>
  )
}

function Wordmark({ bad }: { bad: boolean }) {
  return (
    <div className="tm-side">
      <nav className="tm-side__nav">
        <div className="tm-side__head">
          {bad ? (
            <>
              <span className="thm-logo tm-side__mark">ش.ث</span>
              <span className="tm-side__typed">ثمانية</span>
            </>
          ) : (
            <span className="thm-wordmark tm-side__wordmark" role="img" aria-label="ثمانية" />
          )}
        </div>
        {([['home-fill', 'الرئيسية'], ['search', 'البحث'], ['library', 'مكتبتي'], ['user', 'حسابي']] as const).map(([icon, label], i) => (
          <span className="tm-side__item" key={label} data-active={i === 0 || undefined}>
            <Icon name={icon} size={20} />
            {label}
          </span>
        ))}
      </nav>
      <div className="tm-side__page">
        <img className="tm-poster" src={show('soqrat').src} alt="" />
        <img className="tm-poster" src={show('adam').src} alt="" />
      </div>
    </div>
  )
}

function Back({ bad }: { bad: boolean }) {
  return (
    <div className="tm-settings">
      <div className="tm-bar">
        {/* arrow-left mirrors to point right in RTL; arrow-right is the
            "flipped by hand" mistake: it mirrors to point left */}
        <span className="tm-glass"><Icon name={bad ? 'arrow-right' : 'arrow-left'} size={20} /></span>
        <span className="tm-bar__title">الإعدادات</span>
        <span className="tm-bar__spacer" />
      </div>
      <NavItem icon="user" title="الحساب" />
      <NavItem icon="subscription" title="الاشتراك" value="الأساسية" />
      <NavItem icon="devices" title="الأجهزة" value={<bdi>2</bdi>} />
    </div>
  )
}

function Red({ bad }: { bad: boolean }) {
  return (
    <div className="tm-home">
      <MatchCard home={{ name: 'الهلال', crest: club('al-hilal').src }} away={{ name: 'النصر', crest: club('al-nassr').src }} score={['2', '1']} status="live" label="67:12" />
      <ListItem
        lead={<Cover id="arbah" />}
        title={<span className="tm-row-title">أرباح <ThmBadge color={bad ? 'red' : 'glass'} size="xs">جديد</ThmBadge></span>}
        subtitle="من يربح من موسم الرياض؟"
        trailing={
          <span className="tm-icons" data-red={bad || undefined}>
            <Icon name="heart-fill" size={20} />
            <span className="tm-bell">
              <Icon name="bell" size={20} />
              <span className="tm-bell__count"><bdi>3</bdi></span>
            </span>
          </span>
        }
      />
    </div>
  )
}

function Grays() {
  return (
    <div className="tm-devices">
      <div className="tm-card">
        <span className="tm-card__title">أجهزتك</span>
        <DeviceItem device="mobile" name="آيفون 16" meta="هذا الجهاز" current />
        <DeviceItem device="tv" name="تلفاز الصالة" meta="آخر مشاهدة أمس" />
      </div>
      <span className="thm-btn" data-variant="tertiary">سجّل الخروج من كل الأجهزة</span>
    </div>
  )
}

const POSTERS = ['fanjan', 'soqrat', 'adam'] as const
const FAKE_POSTERS = [
  { title: 'فنجان', from: '#7b2ff7', to: '#f107a3' },
  { title: 'سقراط', from: '#0f9b8e', to: '#3a7bd5' },
  { title: 'آدم', from: '#f7971e', to: '#d4145a' },
]

function Artwork({ bad }: { bad: boolean }) {
  return (
    <div className="tm-home">
      <MatchCard
        home={{ name: 'الاتحاد', crest: bad ? fakeCrest('#e6b800', 'ا') : club('al-ittihad').src }}
        away={{ name: 'الأهلي', crest: bad ? fakeCrest('#0a8f3c', 'أ') : club('al-ahli').src }}
        status="upcoming"
        label="21:00"
      />
      <div className="tm-posters">
        {bad
          ? FAKE_POSTERS.map((p) => (
              <span className="tm-poster tm-poster--fake" key={p.title} style={{ background: `linear-gradient(150deg, ${p.from}, ${p.to})` }}>
                <Icon name="mic" size={20} />
                {p.title}
              </span>
            ))
          : POSTERS.map((id) => <img className="tm-poster" src={show(id).src} alt="" key={id} />)}
      </div>
    </div>
  )
}

function Screen({ id, bad }: { id: Id; bad: boolean }) {
  const body: Record<Id, ReactNode> = {
    'thm-seek': <Seek bad={bad} />,
    'thm-green': <Green bad={bad} />,
    'thm-tracking': <Episodes tracked={bad} />,
    'thm-digits': <Digits bad={bad} />,
    'thm-wordmark': <Wordmark bad={bad} />,
    'thm-back': <Back bad={bad} />,
    'thm-light': <Episodes />,
    'thm-red': <Red bad={bad} />,
    'thm-grays': <Grays />,
    'thm-artwork': <Artwork bad={bad} />,
  }
  return (
    <div className="tm-screen" data-lesson={id} data-fault={bad ? id : undefined}>
      {body[id]}
    </div>
  )
}

export function ThmanyahComparison({ lessonId }: { lessonId: string }) {
  const lesson = thmanyahLessons.find((item) => item.id === lessonId)
  if (!lesson) return null
  const height = 306
  return (
    <section className="cp-lesson tm-lesson" dir="rtl" lang="ar">
      <header>
        <div>
          <h2>{lesson.title}</h2>
          <p>{lesson.note}</p>
        </div>
      </header>
      <Stage width={704} height={height} compact={{ below: 704, width: 340, height: height * 2 + 16 }} className="tc-stage">
        {() => (
          <div className="tc-pair tm-pair" data-lesson={lesson.id}>
            {[false, true].map((good) => (
              <figure key={String(good)}>
                <div className="tc-visual" data-good={good || undefined}>
                  <Screen id={lesson.id} bad={!good} />
                </div>
                <figcaption>{good ? lesson.good : lesson.bad}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </Stage>
    </section>
  )
}
