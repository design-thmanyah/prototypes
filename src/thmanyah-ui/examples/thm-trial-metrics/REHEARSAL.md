# Rehearsal: thm-trial-metrics
Gold: thm-mobile. A prototype, not a film. The «اشتراك ثمانية» tile page (from thm-trial-tiles) beside its metering spec.

Panel: every metric with the event that produces it and the rule that decides what counts, a status (محسوب / مقدّر / غير متاح / يحتاج ربط / لا استخدام), and eight cases. A case changes the page and marks the metrics it affects, with a note on why. Tapping a tile highlights its metric and the reverse.

Cases: active; 4K chosen but less delivered (counts delivery, says why); unsupported device (HDR and multi-view «غير متاح على جهازك», never «لم تجرّبها»); family account («على حسابك»); default commentator only (not a choice, so a prompt instead of a count); late joiner (starts from the beginning not counted as rewinds); radio not linked («اربط حسابك»); first day (3 minutes, under the 5-minute rule, so the invitation instead of a zero).

Tapped in the browser (localhost:5193/?capture=thm-trial-metrics, 1000 wide): all eight cases; the panel and page change together.
Not checked: tile-to-row highlighting by tap (the user was clicking in the pane during the pass), the compact layout.
Inferred, not from data: every number, every rule threshold (5 minutes, 30-second heartbeat), and the event names. These are proposals to confirm with engineering, not Thmanyah's actual telemetry.
