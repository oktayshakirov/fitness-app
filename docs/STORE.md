# Muscle Pal 1.3.0 store draft and release checklist

Release notes and drafts for App Store Connect and Google Play. Oktay owns the store and RevenueCat actions.

The offline library includes 45 exercises with male and female models. The welcome screen plays a 3D loop with a live camera picker. The free guide includes synchronized camera comparison and half-speed playback.

## Store configuration

- **Store name: Muscle Pal** (chosen 2026-11-09). On 2026-11-07 no app with this name was on the
  App Store (US, DE) or Google Play. Risk: musclepal.app was registered in March 2026 and shows
  "Launching Soon", and musclepal.com is parked, so someone may launch under this name first.
  Neither store reserves a name until an app record exists. No trademark search has been done.
- **Bundle ID:** `com.shadev.musclepal`, on iOS and Android. It cannot change after the first submission.
  iOS extensions: `.widget`, `.watch` and `.watch.widget` (the complication). Apple refused
  `.watch.complication` as "not available", so don't go back to it. Apple has no public lookup for IDs:
  registering is the only check, and Xcode does that when it signs with automatic signing.
- **Contact email:** muscle-pal@oktayshakirov.com.
- **Privacy page:** https://oktayshakirov.com/privacy-policy/muscle-pal.html, in the portfolio repo
  with the other apps. Update it before any version with ads or purchases ships.
- **Icon** A hand gripping a turquoise dumbbell on graphite. `swift scripts/make_brand_assets.swift`
  builds the phone and companion icons, Android layers and favicon from `assets/brand/dumbbell-grip.png`.
- **Pricing** Free with ads. RevenueCat displays the live store prices for Muscle Pal Pro Monthly and Lifetime.

## Phase 4 release candidate

- Set the App Store Connect version record to **1.3.0** and select **build 6** after it is uploaded. The bundle identifier is `com.shadev.musclepal`.
- The Android phone build on `ios-distinct` uses version **1.3.0** and version code **7**. The Wear OS companion uses version code **1000007**.
- Local production exports include **45 exercises and 250 camera loops** on both platforms. The brand exploration and archived store screenshots are outside the app bundles.
- The app and its Apple Watch companion display **Muscle Pal**. The widget and complication names use **Muscle Pal Recovery**.

### RevenueCat paywall

Oktay confirmed that the live paywall is good. Phase 4 verified the public legal pages. The color update uses the app’s default Turquoise palette. [Apple Standard EULA](https://www.apple.com/legal/internet-services/itunes/dev/stdeula/) · [Muscle Pal privacy policy](https://oktayshakirov.com/privacy-policy/muscle-pal.html)

| Appearance | Paywall accent | Text on accent |
| --- | --- | --- |
| Dark default | `#6BE5DB` | `#10282B` |
| Light | `#006D69` | `#FFFFFF` |

## App Store listing draft

| Field | Draft |
| --- | --- |
| Name | Muscle Pal |
| Primary category | Health & Fitness |
| Subtitle | 3D exercise form, every angle |
| Keywords | `form,technique,exercise guide,3d,angles,how to lift,gym,workout log,strength,routine,muscles` |
| Promotional text | See how a lift moves from every available angle. Compare synced 3D views, slow the rep to half speed and log your sets. |
| Support | `https://oktayshakirov.com/support/muscle-pal.html` once the dedicated page is published |
| Marketing | `https://oktayshakirov.com/muscle-pal/how-it-is-made.html` once the pipeline page is published |
| Privacy | [Muscle Pal Privacy Policy](https://oktayshakirov.com/privacy-policy/muscle-pal.html) |
| Terms | [Apple Standard EULA](https://www.apple.com/legal/internet-services/itunes/dev/stdeula/) |

### Description

Learn the movement with 3D exercise demos made for Muscle Pal. Switch cameras to see the bar path, stance and joint positions. Open Compare angles to play the available views together, and use half speed to follow the rep.

**Study 45 exercises**

Choose a male or female model and find lifts by name, muscle group or equipment. The animated demos highlight the working muscles. Written steps, form cues and breathing tips sit below the video.

**Log your training**

Mark a lift done or record your sets, reps and weight. Build routines, save favorites, time your rests and revisit your sessions in History.

**See which muscles are ready**

Tap the front or back body map to explore training and recovery across muscle groups. Muscle readiness and recovery times are estimates based on your log. They do not measure physiological recovery.

The bundled exercise library and workout log work offline. No account is needed. Export your training history if you want to keep a backup.

Muscle Pal Pro includes an ad-free experience, the Common mistakes section, more than three routines, and recovery widgets and Apple Watch summaries.

Privacy Policy

https://oktayshakirov.com/privacy-policy/muscle-pal.html

Terms of Use (Apple Standard EULA)

https://www.apple.com/legal/internet-services/itunes/dev/stdeula/

### What’s New in 1.3.0

The form coach now compares all available angles in sync, with a shared half-speed control. The offline library includes 45 exercises with male and female models. The updated body map turns between front and back, and you can choose a glass accent in Profile.

## App Review notes draft

I am the solo developer of Muscle Pal. I designed and built the app and its exercise production pipeline, including the player that compares the cameras in sync. The demonstrations were produced in Blender for this app. I author a motion spec for each lift, render the movement on male and female 3D models from the available cameras, review equipment contact and body positions, and approve each set of renders before bundling it. The submitted build contains 45 exercises, 90 model deliveries and 250 camera loops.

Since build 4, I’ve revised the welcome screen to open with an interactive exercise demonstration and made form coaching the focus of the product page. Exercise detail now plays all available views together and lets the reviewer switch to half speed. The library has grown to 45 exercises. Home now opens with offline exercise search and set logging. The day streak and weekly progress follow the search field. The front and back body map is under Muscle readiness below routines.

After onboarding, search for Barbell Back Squat on Home and tap View form. The grid icon in the exercise guide plays all three squat cameras together. Tap 1x for half speed or scroll below the video for written steps, cues and breathing. To try logging from Home, enter `barbell bench press, 3 × 8 at 60 kg` and tap Review sets on Barbell Bench Press. The three sets can be edited before saving. No account or purchase is required for these steps.

The review attachment shows the local Blender review page alongside the release app. For purchase review, open Profile and tap Upgrade to Pro on a physical device. The Terms of Use and Privacy Policy are linked from the paywall.

## Release web drafts

- Dedicated support with the app’s contact address, purchase and restore instructions, and backup guidance. [Support HTML draft](store-site/support/muscle-pal.html)
- The marketing page explains the exercise pipeline and shows the original squat contact sheet and the six approved squat camera views. [How Muscle Pal is made HTML draft](store-site/muscle-pal/how-it-is-made.html)
- Oktay publishes the two pages and verifies the final URLs before submitting. The portfolio root currently describes the project. [Public portfolio](https://oktayshakirov.com/)

## Privacy answers

Drafts for a build with AdMob and RevenueCat. Check them against each SDK's current data disclosure when filling in the forms.

- **App Store, App Privacy:** Identifiers (Device ID) and Usage Data (Advertising Data) for third-party advertising; Purchases (Purchase History) for app functionality. Tracking: Yes, behind the App Tracking Transparency prompt.
- **Google Play, Data safety:** Device or other IDs collected and shared for advertising; purchase history collected for app functionality. Data is encrypted in transit. Contains ads: Yes. Training data stays local; in-app erase and uninstall delete it.
- **Export compliance:** `ITSAppUsesNonExemptEncryption = false` (only HTTPS via the OS).
- **Android permissions:** INTERNET, VIBRATE, POST_NOTIFICATIONS and SCHEDULE_EXACT_ALARM (rest
  alert, both asked from the user), plus normal ones added by libraries (network state, wake lock,
  boot completed). Since 1.0.1 also `com.android.vending.BILLING`, which Play Console requires before
  it lets you create in-app products. The current build uses RevenueCat for billing. `app.json` blocks SYSTEM_ALERT_WINDOW and legacy storage. `expo-notifications`
  bundles the Firebase messaging library, but no Firebase project is configured and it stays unused.

## Phase 5 media

See the numbered Apple screenshots, preview video, and App Review attachment in the upload guide. The screenshot order follows the form-coaching flow, from the camera picker through logging and recovery. The review attachment is for App Review notes and attachments. [Apple upload guide](../assets/screenshots/Upload-guide.md) · [Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) · [App preview specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications/)

## Release checklist

- [x] Icon, Android adaptive + themed icon, splash, favicon (`assets/brand`)
- [x] Privacy policy page (portfolio repo), in-app Privacy screen
- [x] Unneeded Android permissions removed
- [x] Store name: Muscle Pal
- [x] Contact email, privacy URL
- [ ] Review the new Apple store assets, App Store preview and the App Review attachment
- [ ] Publish and verify the dedicated support and marketing pages
- [ ] Prepare updated Android store assets on the Google Play track
- [x] iPad: layouts capped to a centred 720 pt column, all orientations (resizable windows)
- [x] Apple Watch app on a paired iPhone 17 Pro + Apple Watch Series 11 simulator: the summary arrives on launch
  and after each log (100% -> 53%, streak, resting list)
- [ ] Apple Watch: complications on a watch face, and a real paired watch
- [x] Contrast: every text token passes WCAG AA on every surface (`tests/contrast.test.ts`)
- [x] Release builds start offline on the iOS simulator and Android emulator (bundled JS + content)
- [x] iOS largest standard text size (XXXL): onboarding, Home, Exercises, exercise detail, Profile
- [ ] Accessibility by ear: VoiceOver/TalkBack walk-through; accessibility text sizes (AX1-AX5)
- [ ] Performance: 60 fps grid scroll and video start on a mid-range Android phone (physical)
- [ ] Web export of the library
- [x] Release candidate 1.3.0, iOS build 6, Android version code 7, Wear OS version code 1000007 on `ios-distinct`
- [x] Oktay approved the live RevenueCat paywall
- [ ] Apply `#6BE5DB` to the dark RevenueCat paywall and `#006D69` if using a light variant
- [x] Version 1.0.0, iOS build 1, Android versionCode 1
- [x] Version 1.0.1, iOS build 2, Android versionCode 2: adds the BILLING permission so Play Console
  allows in-app products
- [ ] Uploaded to Google Play and App Store Connect (Oktay, from 2026-11-10)

## Earlier Wear OS release (Android 1.2.0)

- [ ] Add the Wear OS form factor and release track in the existing Play app (Oktay, in progress 2026-11-18).
- [ ] Capture actual Wear screenshots in `assets/screenshots/Android/Wear` after
  checking app, Tile and complications on large and small round screens. Play
  requires Wear screenshots for the Wear OS listing; use native emulator captures.
- [ ] Pair phone + Wear emulators and verify Pro, non-Pro, fresh install, workout
  sync, and recovery/streak updates with the phone disconnected. No physical Android
  phone or watch is available; record emulator-only validation.
- [ ] In Android Studio, generate a signed **wear** App Bundle with the same existing
  upload key used for the phone. Do not generate another key. Confirm both installed
  apps have matching certificates (including Play App Signing when testing via Play).
- [ ] Upload the phone and watch AABs to their appropriate tracks; Oktay handles Play (in progress 2026-11-18).

`targets/wear/build.gradle` reads `app.json`: versionName uses `expo.android.version`
(or `expo.version`); watch versionCode is **1,000,000 + phone versionCode**. For that earlier
release, the phone used code 6 and the watch used code 1000006, both version 1.2.0. Version codes must be unique
and exceed any already uploaded for the corresponding delivery track.

`./gradlew :wear:bundleRelease` verifies bundle generation but leaves it unsigned;
Android Studio supplies release signing when generating the final upload bundle.
Debug builds use the phone debug keystore. The watch summary does not add a developer
backend; retain the existing ads/purchases privacy declarations and review current
Play Data safety guidance rather than clearing the app's existing disclosures.
