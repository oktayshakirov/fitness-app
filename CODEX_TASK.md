# Muscle Pal App Store review plan

Planner and reviewer is Claude. Implementer is Codex. Owner is Oktay. Work in phase order. At each review gate, commit the deliverables and update `CODEX_HANDOFF.md` with what changed, the review files and any open checks.

## Review context

Apple rejected the earlier submission under 4.3(a). Lead with the original 3D form coach. The app bundles 45 exercises made in Oktay’s own Blender pipeline, with male and female demos, multiple camera views, highlighted working muscles and written technique guidance. Workout logging and estimated recovery support the form coach.

## Rules

- Work on `ios-distinct`. Store, dashboard and sign-in actions belong to Oktay.
- Present only shipped features and verified counts. Use release-build captures and Blender assets in the store media. The shipped onboarding and Profile portraits and the banner use approved generated artwork. Use exercise renders and UI screens with no generated portraits for the new store screenshots and previews.
- The default appearance is Dark with Turquoise. Lime is one of eight optional accents. Use Dark and Turquoise for the phone and tablet release captures.
- Keep typecheck, unit and contrast tests, and relevant Maestro flows passing. Keep the README, design docs, store draft and handoff aligned with the release.
- Preserve approved exercise deliveries and their source hashes. A change to a hashed input requires reviewing and approving its new delivery.
- The candidate is iOS 1.3.0 build 6. Keep `app.json`, Info.plist and the Xcode build settings in sync. Android on `ios-distinct` uses version code 7 and Wear OS uses 1000007.

## Phase 1 — Studio identity

Dark opens by default. Light and Automatic remain available. Glass controls use the selected accent. The approved dumbbell-grip identity uses turquoise by default, with a lighter app icon treatment for Apple Watch. The floating tab bar and muscle buttons use the accent.

## Phase 2 — Form coaching

Onboarding plays the squat loop with a camera picker. The playback toolbar shows the exercise name, speed and pause. Onboarding offers model, weight unit, theme and accent. Profile lets users change those choices later.

The Compare angles button shows every available camera in the existing player area. The views share playback, pause and 0.5x speed. Tap any pane to return to its camera. The exercise guide contains written steps, cues and breathing, with Common mistakes available in Pro. The previous timed cue overlay and Today’s lift card were removed. Home opens on Search & Log, followed by training progress and routines. The interactive body map is under Muscle readiness. Exercise navigation uses the header arrows.

## Phase 3 — Offline library

The approved v0.4.0 catalog contains 45 exercises, with 90 model deliveries and 250 camera loops. Motion specs, render QA and approvals are managed in `fitness-automation`. The app bundles the approved release for offline training.

## Phase 4 — Release candidate

The two mobile release archives exclude store artwork and brand exploration files. The app and Watch are Muscle Pal, and companion recovery surfaces use Muscle Pal Recovery. Oktay approved the live RevenueCat paywall on a physical iPhone. The default dark accent for its color update is `#6BE5DB`.

## Phase 5 — Store drafts

1. Capture the iPhone 6.9-inch and iPad 13-inch app in its default dark palette, plus the paired Watch app and native recovery widget. The phone and iPad sequence is single-camera squat, synchronized comparison, half speed, written form guide, 45-exercise library, set logging, muscle readiness, and widget. Use native Watch screenshots in their own set. Replace the previous Apple set. Google Play work continues on its own track.
2. Cut a 15–30 second App Store preview from the real screen recording in this sequence. Switch camera, compare views, demonstrate half speed, show written guidance, and save a log.
3. Draft the App Store copy and metadata in `docs/STORE.md`. Lead with form coaching. Keep the EULA and privacy links and describe recovery as an estimate from the training log.
4. Prepare a dedicated support page and a “How Muscle Pal is made” marketing page for Oktay to publish on his portfolio. Include a pipeline contact sheet and actual male and female camera renders. Verify the final URLs after publishing.
5. Draft the App Review notes and a roughly 60-second attachment showing the local Blender review page alongside the app. Explain who made it, how the original library was produced, and how to find comparison and written guidance.

Review gate 5 is a review of the copy, captures, previews and local website drafts. Oktay handles publishing, uploads and submission.

## Phase 6 — Final pre-submission pass

Oktay approved the dumbbell-grip launcher icon, generated portraits and glass banner, and chose Search & Log for Home after trying the form-coach prototype.

- [x] Keep the approved launcher icons, portraits and banner. Make `assets/brand/logo.png` a transparent export of `assets/brand/dumbbell-grip.png`.
- [x] Open Home on Search & Log. Follow with one compact training progress card and Routines. Keep the body map under Muscle readiness. Update the design docs and App Review notes.
- [x] Show Correct form, One-tap logging, Private by default and Recovery estimates, in that order, on the onboarding summary.
- [x] Prepare and verify **1.3.0 build 6**. Keep the Expo config, Info.plist and Xcode build settings in sync.
- [x] Refresh affected Apple screenshots and record before/after captures in `CODEX_HANDOFF.md`.
- [x] Run typecheck, unit and contrast tests, and all 17 applicable Maestro flows. The platform and fixture details are in the handoff.
