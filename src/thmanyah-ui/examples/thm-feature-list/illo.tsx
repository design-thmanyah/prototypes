import './illo.css'

// The feature illustrations for the thumbnail list, in the web library's
// illustration style (Figma «illustration_Be nice»): a flat #00BC6D face on a
// #AFE4B6 extruded side, a black hairline, white glyphs, and
// lettering in Thmanyah Sans Black. Each feature has its own shape, and no
// tile sits behind it (illo.css). One SVG per feature in ./illos, each
// drawn on the library's 120 grid and cropped to the thumbnail's 16:10.
// The earlier drawn match scenes are still in art.tsx.
const FILES = import.meta.glob<string>('./illos/*.svg', { eager: true, query: '?url', import: 'default' })

export function Illo({ id }: { id: string }) {
  const src = FILES[`./illos/${id}.svg`]
  // `tfa` keeps the list's grey treatment for features he can't use
  return (
    <span className="tfa tfi" data-id={id} aria-hidden>
      {src && <img className="tfi__img" src={src} alt="" draggable={false} />}
    </span>
  )
}
