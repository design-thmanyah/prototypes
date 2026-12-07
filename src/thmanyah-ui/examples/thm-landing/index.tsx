import { Bar, Stage, Window } from '../../kit'
import { show } from '../../assets/thmanyah'
import './landing.css'

// The one place Thmanyah goes light: a landing page, shown as itself. A
// still: the browser inset top and at the start (the right), off the end
// and the bottom, the page's hero whole inside it and a shelf of covers
// running off the foot.
//
// What makes it read as Thmanyah's landing page and not its app:
// - theme="light": TDS's light mode. White page, black text; the primary
//   CTA inverts to a black pill with white text. Green would mean
//   "subscribe", so it isn't here.
// - The headline is Thmanyah Serif Display; every other word is Sans.
// - The shows' real posters carry the only color; they are the page's
//   subject.
//
// Real strings: the wordmark, the headline, its line and the two buttons.
// The nav links are placeholder; the covers have no words.

// Real show posters (4:5), the page's color
const COVERS = (['fanjan', 'arbah', 'soqrat', 'jadi', 'siyaq', 'sawalif-business'] as const).map((id) => show(id))

export default function ThmLanding() {
  return (
    <Stage width={760} height={440} compact={{ below: 760, width: 358, height: 356 }} theme="light" className="tl">
      {(_s, _rect, layout) => (
        <Window url="thmanyah.com" className="tl-win">
          <div className="tl-page">
            <nav className="tl-nav">
              <span className="tl-mark">
                <span className="thm-wordmark" role="img" aria-label="ثمانية" />
              </span>
              {layout === 'wide' && (
                <span className="tl-links">
                  <Bar w={44} h={7} r={3.5} tone={3} />
                  <Bar w={52} h={7} r={3.5} tone={3} />
                  <Bar w={38} h={7} r={3.5} tone={3} />
                </span>
              )}
              <span className="thm-btn tl-get" data-variant="outline" data-size="sm">حمّل التطبيق</span>
            </nav>

            <header className="tl-hero">
              <h1 className="thm-display tl-head">محتوى عربي يستحق وقتك</h1>
              <p className="tl-line">بودكاست ومقالات ومباريات، في تطبيق واحد</p>
              <div className="tl-ctas">
                <span className="thm-btn" data-size="lg">ابدأ الاستماع</span>
                <span className="thm-btn" data-variant="outline" data-size="lg">تعرّف علينا</span>
              </div>
            </header>

            <div className="tl-shelf">
              {COVERS.map((c) => (
                <img key={c.id} className="tl-cover" src={c.src} alt="" />
              ))}
            </div>
          </div>
        </Window>
      )}
    </Stage>
  )
}
