# thm-web: rehearsal

A prototype (`<Stage interactive width={1280} height={800}>`) of Thmanyah on the desktop web, built from `kit/tds/web` (the TDS Web library) on top of the master parts in `kit/tds`. The page scrolls inside the stage so the header can sit over the hero. Checked in the browser on the playground (`?capture=thm-web`).

## Clicked and typed

- Scroll: the header goes from transparent over the hero to black with the hairline.
- Hero: the next button and the dots page the three slides (wordmark, meta, title, description change); «شاهد الآن» opens the player.
- Rails: the left (more) arrow pages a rail by a screen of cards and hides at the end; the right (back) arrow appears once the rail has moved. Hovered, the 90% black wash fades in and the glyph grows 32 to 36.
- Header search: the glyph opens the 383 field focused; typing lists shows and clubs under it; a club opens its page (club hero with the club's colour glow); «تراجع», Escape, or leaving an empty field closes it.
- Nav links switch Home, Sport (match hero, live, with «شاهد الآن») and Shows (show hero with the red live badge and the subscribers tag).
- «الدخول»: the Action Form modal takes an email (send stays disabled until it is valid), then the code (test code 123456; a wrong code reddens the cells), and signs in: the avatar replaces the pill and «أكمل المشاهدة» appears on Home.
- Avatar: the dropdown (hover fill, language switch E / ع, a press outside or Escape closes it). Its items open settings at the right section; «سجّل الخروج» asks in a centred message dialog and signs out.
- Settings: the sidebar sections switch; the subscriptions dot follows the failing payment. The error alert's «أعد المحاولة» goes to a warning, then back to the error while the Visa is default; «حدّث طريقة الدفع» makes Mada default (info alert), and retrying renews (success alert, a new paid row in the table).
- Subscription card: «تغيير خطة الاشتراك» opens the container modal (its save waits until the plan changes); «إلغاء الاشتراك» opens the message dialog (danger confirm) and the card turns canceled with the note; the green «جدد اشتراكك» brings it back.
- Payment cards: the more glyph opens a menu (make default, delete; the default card can't be deleted). Downloads raise a toast.
- Profile: the info alert and the completion card open the country modal; saving fills the ring and hides the card. Devices remove; general switches flip; help shows the empty state.
- Player: pause and play; rewind leaves the live edge («عودة للمباشر», white dot, forward 15 re-enabled); the pill jumps back to live; clicking the timeline seeks; hovering grows the rail 4 to 8 and the thumb 16 to 22; hovering the volume opens its slider; the glyph mutes. Close or Escape leaves it. A video shows «00:00 / 33:12».
- Footer links, socials and «English» raise toasts.

## Inferred or skipped

- Hero covers are the 4:5 posters cropped to 2:1 (no wide hero art in assets). The league hero component exists but the prototype has no league art, so leagues raise a toast.
- The Dolby Vision mark is drawn as an outlined text tag, VISA and mada as text marks, the STC mark as text.
- Not built: mobile header, the mobile-settings filter bar header, the web Option Item diff, the moment/movie rail cards (movies reuse ShowCard at 2:3).
- Keyboard-only pass not done end to end (spot-checked Enter on buttons, Escape on dialogs and the player).
