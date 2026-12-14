# Design — studio palette

Dark is the default. Graphite surfaces and warm white text frame the camera picker and the rendered athlete.
The selected accent marks actions, selected controls and the active floating tab. Primary buttons,
selected tabs and segmented controls use a beveled glass gradient. Dark mode uses bright fills with
deep ink. Light mode uses deeper fills with white text. Recovery keeps its status colors.

Onboarding and Profile offer Light, Dark and Automatic. Automatic follows the device. Both screens
also offer Turquoise, Lime, Red, Yellow, Orange, Purple, Pink and Ice Blue accents. Turquoise is the default.
The choices save immediately and are included in backups. The same picker previews the matching launcher icon. iOS applies the icon after onboarding or when the accent changes in Profile. Android applies it when the app goes to the background so the picker stays open. RevenueCat uses `#6BE5DB` for the dark paywall accent and `#006D69` for the light variant. The app icon shows a hand gripping a turquoise dumbbell on graphite. The Watch variant uses a lighter background for the circular mask.

The shared `colors` object changes with the theme and accent. `useScheme()` subscribes screens to
both changes, and `themed()` caches one style sheet per combination. Copy colors into local strings
before using them in Reanimated worklets so the worklets leave the shared object mutable.

## Tokens (`src/theme.ts`)

| Token | Light | Dark |
|---|---|---|
| Screen | `#F5F5F2` | `#16181D` |
| Card | `#FFFFFF` | `#232426` |
| Text | `#111318` | `#F5F1EA` |
| Accent fill | `#006D69` | `#6BE5DB` |
| Accent text | `#006D69` | `#90F0E7` |
| Ready | `#176442` | `#66D69D` |

Dynamic Type up to XL without layout breakage; contrast AA; hit targets ≥ 44 pt.

## Navigation

Floating pill tab bar (blur on iOS, solid surface on Android), 4 tabs: **Home** · **Exercises**
· **History** · **Profile**. The active tab is a turquoise pill behind the icon. Screens reserve
`tabBarSpace` at the bottom.
Exercise detail and Log sheet are presented above tabs.

## Muscle icons

One icon per muscle (`src/components/MuscleIcon.tsx`): charcoal body, grey outline, the muscle in
turquoise. Selected chips give the illustration a white circular backing. A corner badge adds meaning: recovery state on Home, primary or secondary
on the exercise screen, using the same red and orange as the video highlights.

## Model pictures

The model picker and profile portraits are generated from references of the existing exercise athletes and original banner. The images use charcoal training wear with turquoise piping. The welcome screen plays the bundled squat loop.

## Screens

**Onboarding.** The welcome screen lets people change the camera on a playing squat before tapping Get started. The player toolbar shows the exercise name, speed and pause. The remaining steps cover model, weight units, appearance and a summary of the selections.

**Home.** Search the offline catalog from Home. Results use the selected athlete and offer View form or Log set. Enter a query such as `bench press, 3 × 8 at 60 kg` to fill editable set rows before saving. An omitted weight can be filled in the editor. A compact card combines the day streak and weekly goal with day markers. It opens History. Routines follow, with a single Create a routine row when there are none. The body map sits under Muscle readiness.
The map uses softly lit figures with natural skin tones, charcoal athletic wear and turquoise seams.
Switching between Front and Back plays a short 3D turn. Muscle taps resume when it settles.
With Reduce Motion enabled, changing sides switches views immediately.
Tapping a muscle adds a soft, translucent fill across its anatomy. The fill is fainter where it
crosses clothing so the selected muscle stays visible along with the fabric and seams. A fatigued
muscle keeps its recovery color. A ready muscle uses the chosen accent. The selection reveals a link to
the matching exercises and shows the most recent log that worked the muscle, when available.
Taps just outside a muscle can select the nearest one. The margin around each leg muscle extends
sideways. Tapping the selection again or tapping away from the figure clears it, as does switching
between Front and Back.
The Ready to train section suggests up to three exercises for fully recovered muscles.
The muscle list shows recovery state and exercise counts, with resting muscles first.

**Exercises.** Large title (muscle name or "All exercises"), search field, horizontal chips
for equipment (icons rendered from our equipment). 2-column grid; card = poster on
`bg.video` (4:5), name (2 lines max), equipment in `text.2`, small "+" quick-log button in
the corner (logs "done" with haptic + toast "Logged · Undo"); exercises already logged today
show a small dark "✓ Today" badge on the poster. Starred exercises show a small turquoise star, and a "Favorites" chip (once anything is starred)
filters to them. A "Clear" pill in the header resets favourites,
equipment and search; the empty state offers "Clear filters" too. Grid never autoplays video.
Search matches at word starts and understands everyday words (legs, arms, back, core, pecs,
quads, delts, db/bb/kb, rdl, ohp), plurals and missing spaces ("push ups"). Exercises with no
equipment count as Bodyweight, in the chip and on the card.
Ad banner (free tier) docked at the bottom above the tab bar, never covering content.

**Free form coaching.** The player toolbar puts comparison on the left and playback speed and pause on the right. The speed control displays 1x or 0.5x. Compare angles keeps the player and exercise details in place. Two views fill more of their panes by using the full movement bounds. Tall movements sit side by side and wider ones are stacked inside the same stage. With three views, the selected angle gets the larger pane and the other two stack alongside it. Tapping any pane returns to that angle on its own. Written cues remain in the exercise guide.

**Exercise detail.** Video full width at the top (4:5, rounded 16), camera angle picker under
it: one card per angle with that angle's own poster thumbnail and a plain name (Angled,
Front, Side, Back, Rear angle, Above, Foot end; spoken hints say where the camera is). Narrow
screens (< 350 pt) and large text stack the name under the thumbnail. The picked angle stays
selected for the next exercise opened in the session. A "0.5×" slow-motion toggle sits beside
play/pause on the video (turquoise when on; also kept for the session). Title, muscles worked as chips (red primary, orange
secondary) + a mini body thumbnail with those muscles tinted. Sticky bottom bar: a round
timer button (starts the rest timer; its icon is turquoise while resting) and the big accent
**Log** button. Guide (`src/components/ExerciseGuide.tsx`), always open, one card per
part with a turquoise icon badge: How to (numbered steps), Cues (turquoise checks), Common mistakes (red crosses),
Breathing. Common mistakes is a Pro perk: free users see a PRO badge, grey bars shaped like the hidden
lines (the text is not rendered), and "Unlock with Pro". "Your sessions" stays collapsible. Last-done line ("Last: 3 × 10 · 40 kg · Tue"), and
once there are two or more sessions with sets, a best-set line ("Best set: 8 reps · 60 kg").
Close is an X (the header's chevrons are previous/next exercise); a star beside them saves
the exercise to favourites (turquoise when on). The best-set line adds an Epley one-rep-max estimate
for 1–12-rep sets. With two or more sessions with sets, a "Progress" card charts the last 12
(heaviest set or volume; reps for bodyweight work): columns from zero, at most 24 pt wide with
4 pt rounded tops, earlier sessions gray #6E6E73 (≥ 3:1 on the card), the latest turquoise, the
first/last dates under a hairline baseline; tap a column to read that session. Barbell
exercises get a collapsible "Plate calculator": total stepper, bar choice (20/15 kg or 45/35 lb)
and the plates per side, drawn to scale. With two or more logs, a
collapsible "Your sessions (n)" section lists the last 10 with grouped set summaries.
The header arrows open the next or previous exercise. Use the close button to return.

**Log sheet.** Glass bottom sheet. A day stepper on top (Today by default; ‹ goes back a
day, never into the future; editing an entry can move it to another day, keeping its time).
Primary button "Done" (one tap = logged). Expandable
"Add sets": rows of reps × weight with +/− steppers, prefilled from last time, "Add set", and
"Rest 1:30" (the chosen length), which turns into the live countdown in the sheet.
Save → haptic, recovery updates, sheet closes, toast with Undo.

**Routine.** Name, "n exercises · k done today", a turquoise progress bar, the exercises in order
(poster, name, equipment; a turquoise check once logged today, else its number) and a sticky
"Start workout" / "Continue" / "All done · Start again" that opens the next undone exercise.
On the exercise screen the header reads "Push day · 2 of 5" and previous/next follow the
routine. Edit and delete (with Undo) in the header. **Routine editor:** name field, "In this
routine (n)" with up/down/remove, and a searchable catalog with add/check toggles; Save is
disabled until there is a name and an exercise; Close asks before discarding changes.

**Rest timer.** One timer for the whole app, derived from timestamps so it stays right after
backgrounding. While it runs, a dark pill floats above the toast lane on every screen: timer
icon, "1:23 rest", "+15 s", "Skip" and a turquoise line running down. Light haptic ticks at 3-2-1;
at zero a success haptic and a turquoise "Rest over" pill (OK, or it hides after 5 s); VoiceOver
and TalkBack hear "Rest over". No sound or notification while the app is closed (that needs a
notifications module and a native build). Sheets cover root overlays, so the Log sheet shows
the countdown inline.

**History.** Large title "History". Month calendar card: active days filled accent,
today ringed; stats row below: Active days (month) · Current streak · Weekly streak.
No paging past the current month; a "Today" pill in the header jumps back.
Tap a day → that day's summary (exercises · sets) and entries (poster thumb, name, grouped
sets summary such as "3 × 10 · 40 kg"; bodyweight sets show reps only), swipe to delete,
tap to edit. Below the calendar: "Recent" list of last sessions.

**Profile** (was Settings, renamed 2026-11-03). Header card with the model avatar, the
current choices and totals (logs, active days, exercises tried), then a grouped list: Model
(Male/Female), Units, Recovery speed, Rest timer (0:30 · 1:00 · 1:30 · 2:00 · 3:00), Weekly goal
(2–6 days), Pro
(Remove ads / Restore purchase, later), Export data / Import data / Erase all logs (red; a
confirmation with Export first, then an Undo toast; settings and onboarding stay), Privacy
policy, Credits & licences, Content version, App version.

## Errors

A screen that throws shows a calm error card in place ("Something went wrong", Try again, Close
on stacked screens) instead of crashing; tabs stay usable. A failure in the root layout shows
the same card full screen with Restart. While a downloaded exercise update is running, the
card also offers "Use built-in exercises", which turns that update off and restarts. Unknown
links open a "Page not found" screen with Go to Home.

## Motion and feel

Rules (`src/components/motion.tsx`): Reanimated on the UI thread, transforms and opacity (only
the recovery bar and onboarding dots animate a width), 90–220 ms (600 ms for the recovery bar),
nothing that loops, and no entering/layout animations inside FlashList cells (recycling would
replay them). Reanimated skips all of it when Reduce Motion was on at app start; the tab
cross-fade and the toast countdown are off then too.

- Press feedback: buttons, chips, pills, stat tiles, model and angle cards and grid cards shrink
  slightly while held (`PressableScale` / `usePressScale`) and spring back; list rows keep a
  background highlight instead.
- Segmented controls: the turquoise pill slides to the chosen segment; label colours follow it.
- Tabs: 150 ms native cross-fade between tabs; the active icon's turquoise pill grows in.
- Toast: slides up, fades down; a thin turquoise line counts down the 10 s Undo window.
- Home: the recovery bar eases to its value; Front/Back cross-fades; the muscle row fades in.
- Exercise detail: the info block slides in from the direction of the previous/next move;
  the sessions chevron rotates, content fades in, cards below glide.
- Exercises: the quick-log "+" pops into a check for a moment after logging.
- Log sheet: added sets slide in, removed ones fade out, the note and buttons glide.
- History: months slide in from the side you paged to; the day list fades in; rows glide into
  place after a delete or undo.
- Onboarding: steps slide in from the right (left when going back); page dots stretch; welcome
  content and the "all set" check have one-time entrances.
- Body highlight changes cross-fade 150 ms. Haptics: selection on segmented controls and chips,
  success on Log, warning on delete. The video poster stays until the first frame (no flash).
- Everything works offline.

## Assets

- From fitness-automation (our renders): exercise videos/posters (dark bg), body views and
  muscle masks per model, onboarding hero renders, equipment icons.
- Icons: SF Symbols on iOS via `expo-symbols`, matching Material/lucide on Android.
- The phone, Watch and widget icons share the turquoise dumbbell grip.
