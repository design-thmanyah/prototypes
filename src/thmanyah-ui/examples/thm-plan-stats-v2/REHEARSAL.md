# Rehearsal: plan-stats-v2 feature shots (`shot.tsx`)

## What it is

There are eight looping product shots of the Thmanyah player, one per subscription feature, used on the feature cards and in the feature sheet. Every part comes from tds-proto: `MobilePlayer`, `Sheet` + `SheetToolbar` + `GlassMenuItem`, `PlayerPortrait`, `DeviceItem`, `PlaybackTag` and `GlassPill`. The device is the kit's `Phone` (iphone-393, landscape, pro frame) and the finger is the kit's touch cursor. The footage is Thmanyah's own landing clips.

## The container

- The aspect is **3:2**: cards are 300×200 and the sheet is 361×240, both rounded. A landscape iPhone (about 2.1:1) at 86% of the width leaves an even band of ground above and below, so the device reads as an object in a container.
- **Ground:** plain gray, the TDS secondary surface (`--thm-m-bg-secondary`, white at 12%), on the card and in the sheet. No gradient, no glow behind the device; only the phone's own shadow.
- **Settings banner:** the app's «Small banner» from the ads file (إعلانات تطبيق ثمانية, node 636:34257), replacing the completion ring. 361×162, the file's picture and crop for each feature, its two-line headline, the eyebrow as the line under it, and «جرّبها الآن» opening that feature's sheet (or «شوف أرقامك» once everything is tried). Gold for premium features, green for the rest, as in the file. The file has no banner for «بدون إعلانات» and «أحداث المباراة», so those two use the app's own frames with the «live» crop, and their headlines are mine. The faint vertical edge where the picture ends is in the Figma render too.
- **Device:** the whole iPhone at rest, lifted with a long soft shadow.

## The camera: rest, zoom in to the touch, back out for the result

`Landscape focus` scales and moves the true-size phone (852×393 screen points, Phone scale 1). `REST` is the whole device. The other focus values zoom in on where the finger works, and the camera eases between them (900 ms, iOS curve).

| Feature | Beats |
|---|---|
| 4K | whole phone, soft picture → in on the bar → finger on «عالية» → «الجودة» sheet → finger on «قصوى 4K» → back out, the whole screen sharp, bar «قصوى» |
| HDR | whole phone, flat → leans in as the white edge carries HDR across → HDR tag → back out |
| No ads | whole phone, paused → in on play → finger presses it → plays straight away with «بدون إعلانات» → back out |
| Commentary | whole phone → in on the bar → finger on «فارس عوض» → sheet → finger on «صوت الملعب فقط» → settles on the bar reading «صوت الملعب» |
| Events | whole phone → in on the timeline, finger on a marker, its preview → out as the panel opens → in on the 38' goal, pressed → out as the picture jumps to 38:02 |
| Rewind | whole phone → in on the bar, finger drags the knob to 58:12 → out → pans in on «عودة للمباشر», pressed → knob runs back to live, out |
| Two devices | the landscape phone is the hero at the end side; a second iPhone rises in at the start edge, straddling it |
| Two matches | whole phone → one match shrinks to a half, the second slides in, camera leans in for the labels |

## Not checked

- Not filmed with `film.mjs`, because Chrome isn't installed. Frames were checked in the browser pane at 2.4× and at real size, on the cards and in the sheet.
- Reduced motion: the stage goes still and CSS animations stop, but the beat timers keep running. No dedicated poster frame is chosen.
- At rest, the player's own labels are about 4px and can't be read. They become readable only when the camera zooms in; the rest frame reads through the device and the picture.

## Round: TV, multi view, no ads, sheets

- **جهازان معًا:** a phone and a TV, no portrait player. The camera starts on the iPhone (one match), then pulls back to the TV behind it coming on with another match in the TV player's chrome (Figma «TV - Sport», player file vaBP5GB8p2aGNkxd1nw8EL), which then clears. The TV frame is drawn here: the kit has no TV device.
- **مباراتان في شاشة:** the multi view's real layout (Figma «TV - Sport - Multi view», 3304:65169): a large main view with the white focus ring and the sound pill, the second view smaller beside it, feet aligned, on black. The finger moves the ring and the sound to the second view.
- **بدون إعلانات:** a whole match in a few seconds on the rail; the free plan's six ad breaks sit over it as «إعلان» and each clears as the knob reaches it; «المباراة كاملة بلا فواصل» at the end.
- **Sheets:** no personal numbers any more. Every feature, «بدون إعلانات» included, opens the same sheet: the shot, the headline, the line, and two or three points on how it works.
- Not checked: the multi view's layout on the phone is the TV layout scaled onto 852 × 393; the phone's own multi-view screen wasn't found in Figma.
