# thm-components: rehearsal

A prototype (`<Stage interactive>`) of every part in `kit/tds/`, each wired to real state. Checked in the browser on the playground (`?capture=thm-components`), desktop width.

## Clicked and typed

- Phone field: typed a 9-digit number; the field went focused then typing (white border, ring, clear mark), the send pill turned from disabled glass to white. Sent the code.
- OTP: typed a wrong code; all six cells and the message turned red. The right test code is 123456. «غيّر الرقم» goes back.
- Player: pause and play; dragged the rail back (time follows, fill and thumb run left to right); subtitles on shows the caption; quality cycles قصوى, عالية, تلقائية; «للمباشر» jumps to live (the red dot).
- Filter bars select; the removable chips toggle with their close mark.
- Option items: the audio select moves the check; the stadium sound switch flips; the 4K row is disabled.
- Follow buttons flip تابع / تتابعه; the section title's pill follows too.
- Clubs pick and unpick (white ring); the dots page the show rail.
- Checkboxes, the plan radios and the payment cards select.
- Search: typing filters the results, «تراجع» clears and lets go, Escape too.
- Settings: the 4K switch flips, the bell count clears, devices remove, the completion card steps the ring to 8/8.
- Empty state: «أضف» fills the list; «أزل من القائمة» empties it again.
- Cards, match cards, list rows and links raise the toast naming where they would go.

## Not checked

- The phone width (`compact`): the sheet has no compact layout; it is a catalog.
- Keyboard-only pass through the whole sheet (spot-checked Enter on buttons, arrows on the rail).
- `film.mjs`: not applicable to a prototype, and Chrome is not installed on this machine.
