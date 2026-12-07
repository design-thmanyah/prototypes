import { Phone, Stage } from '../../kit'
import { App } from '../thm-trial-bento5'

// Idea 2 of thm-trial-bento5 on its own: the bento where every benefit tile
// carries a picture. The picture is a thumbnail at the top of the tile, a
// match frame with one wordless mark, so it can't be read as a row or a
// value; the tile's words start under it. Everything lives in
// thm-trial-bento5 (index.tsx and bento5.css); this is only its frame.
export default function ThmTrialDrawn() {
  return (
    <Stage width={480} height={952} compact={{ below: 480, width: 420, height: 920 }} interactive specimen className="ttb ttf ttv">
      {() => (
        <div className="ttb-stage">
          <Phone width={400} dark className="ttb-phone">
            <App idea="drawn" />
          </Phone>
        </div>
      )}
    </Stage>
  )
}
