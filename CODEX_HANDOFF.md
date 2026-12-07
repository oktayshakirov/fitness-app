# Phase 1 — Muscle Pal studio identity

## Visual changes

Fresh installs open in Dark even when the device uses Light. Saved appearance choices persist. Welcome and Home feature the app’s own rendered athletes in an interactive three-camera squat study. Choosing a camera on Home opens the offline exercise guide at that angle.

The phone and Watch icons use the male three-quarter barbell back squat at 1.15 seconds from `fitness-automation/dist/barbell_back_squat/male/male_loop_threeq.mp4`. The transparent frame lives in `assets/brand/studio`. Run `swift scripts/make_brand_assets.swift` from the app root to reproduce the orbit mark, launcher layers, splash, notification silhouette, favicon, extension icons and blue highlights. The Watch icon uses a lighter background for its circular mask.

## Dark studio review

[Welcome](docs/reviews/form-studio/welcome.png) · [Appearance](docs/reviews/form-studio/appearance.png) · [Home](docs/reviews/form-studio/home.png) · [Selected camera in the lesson](docs/reviews/form-studio/lesson.png) · [Light Home](docs/reviews/form-studio/light-home.png)

The revised app passed TypeScript and 85 Node tests. A fresh-install iPhone 17 Pro simulator flow on a Light device passed onboarding, camera switching, model selection, the lesson camera handoff and relaunch after choosing Light. The screenshots use a release simulator binary with the revised JavaScript bundle. Native splash configuration was updated separately.

## Earlier Phase 1 captures

| Surface | Light | Dark |
| --- | --- | --- |
| Home | [Light](docs/reviews/phase-1/light-home.png) | [Dark](docs/reviews/phase-1/dark-home.png) |
| Exercises | [Light](docs/reviews/phase-1/light-exercises.png) | [Dark](docs/reviews/phase-1/dark-exercises.png) |
| Barbell Back Squat | [Light](docs/reviews/phase-1/light-detail.png) | [Dark](docs/reviews/phase-1/dark-detail.png) |
| Log sheet | [Light](docs/reviews/phase-1/light-log.png) | [Dark](docs/reviews/phase-1/dark-log.png) |
| Profile | [Light](docs/reviews/phase-1/light-profile.png) | [Dark](docs/reviews/phase-1/dark-profile.png) |
| WidgetKit gallery preview | [Light](docs/reviews/phase-1/light-widget-gallery.png) | [Dark](docs/reviews/phase-1/dark-widget-gallery.png) |
| Purchase-unavailable alert | [Light](docs/reviews/phase-1/light-purchase-unavailable.png) | [Dark](docs/reviews/phase-1/dark-purchase-unavailable.png) |

[Apple Watch Series 11](docs/reviews/phase-1/watch.png) · [Phone icon](assets/brand/icon.png) · [Watch icon](assets/brand/watch-icon.png)

The phone captures are from an iPhone 17 Pro. The iPhone 17e widget gallery shows WidgetKit’s preview entry. watchOS 26.5 exposes one appearance and rejects the simulator light-mode command. The live RevenueCat paywall needs a physical iPhone because the purchase path checks `Device.isDevice`. Both simulator alerts were captured. A real-device paywall capture remains open for review.

## Earlier Phase 1 verification

- All 84 Node tests passed, including WCAG AA text contrast for both schemes. TypeScript passed.
- The iOS release simulator build, standalone Watch simulator build, Android arm64 release build and Wear OS debug build succeeded.
- All 15 repository Maestro flows passed across targeted runs. iOS covered the library, swipe navigation, recovery, logging and Undo, persistence after relaunch, Profile, model playback, rest timer, favorites, routines and the isolated v0.3.1 content fixture. Android covered saved settings, backup import/export, weight-unit conversion and tracking on the final APK. Android tracking used the disposable emulator’s reduced-motion setting so Maestro could tap Undo within its ten-second window.
- Source scan found no previous accent literals or names in the app, widget, Watch, Wear, notification or splash code.

## Review status

Phase 1 only. Review the visuals and collect the physical-device paywall captures before proceeding to Phase 2.
