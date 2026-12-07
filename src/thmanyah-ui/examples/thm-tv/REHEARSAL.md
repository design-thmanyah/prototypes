# thm-tv: rehearsal

A prototype of Thmanyah on TV from the TDS TV library (960 by 540, kit/tds/tv), driven by the keyboard as a remote. Checked in the browser on the playground (`?capture=thm-tv`).

## Driven

- Load: focus lands on «شاهد الآن» (white, black words).
- Down: focus moves into «الأكثر شعبية»; the first card gets the outset white ring, the hero, the sidebar and the rail's title drop to 20%, the page scrolls with the card's title in view. Left moves along the rail.
- Right from the content: the sidebar opens as the floating panel over the dimmed page, focus on the current page (رئيسية).
- Enter on a card: the player opens, focus on the rail (Left and Right seek). The commentator pill opens the sheet on the applied row; Down and Enter apply another and the pill updates. Escape closes a sheet, then leaves the player.
- Search (sidebar): keys type «فنج», the results narrow to فنجان.
- Settings (sidebar): the advanced switch flips; Language lists العربية / English with the applied pill and check; Help Center shows the QR panel; the open row keeps its 12% pill.
- The hero's chevron pages the carousel.

## Not checked

- A real TV or a 1920 by 1080 render (the stage is the file's 960 by 540).
- Every arrow path between distant groups (focus moves by geometry; spot-checked hero, rails, sidebar, player, sheet, settings panes).
- `film.mjs`: not applicable to a prototype, and Chrome is not installed on this machine.
