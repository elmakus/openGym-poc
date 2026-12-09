# Android builds and stores

Upstream openGym supports the following Android distribution channels from the same code and
version number. This personal POC tests source builds only; it does not publish APKs or store releases.

| | Where | Who installs updates | Built where |
|---|---|---|---|
| Android APK | GitHub release, opengym.ch | the app itself (Settings → About) | release machine |
| Android, Google Play | Play Store | Google Play | release machine |
| Android, F-Droid | F-Droid (planned, see below) | F-Droid | F-Droid's build server, from the public source |

The sideload and Play builds are flavours of one Gradle project (`frontend/android/app/build.gradle`):
`sideload` keeps the updater (InstallPlugin, `REQUEST_INSTALL_PACKAGES`), `play` leaves both out,
since Google Play does not allow an app to update itself. Same application id, same key, so a
phone can move from the APK to Play without losing its data. The page asks which build it runs in
(`ChannelPlugin`, `lib/channel.js`) and shows the update row only in the APK.

**Why the release machine:** the full-quality exercise animations may only ever be inside the
app package itself (Gym visual licence, Part B), never in a repository, a CI run or a file anyone
can download. So the store packages are put together and signed locally, like the APK. CI only
ever sees the repo's 180 px media.

## Requirements the builds meet

- **Google Play:** targets Android 16 (API 36), required for new apps and updates since
  31 August 2026 (Capacitor 8). Native libraries are 16 KB page aligned. The base module carries
  the 180 px animations (well under Play's 500 MB; build-release.sh checks
  it). The sharper qualities, 240 included, are on-demand **Play asset packs** (Play Asset
  Delivery), one per quality and figure, each under Play's 1.5 GB per pack (a bigger one is split into parts),
  far under the 30 GB for all on-demand packs together. Google Play delivers them; the sideloaded
  APKs have none and keep what they have built in (Standard 180 px, Plus 240 px, HD 360 px).
- **APK and Play:** no account required, no ads, no analytics in the app, and nothing to buy. In
  the sideload APK and the web, Settings → About & updates links to Buy Me a Coffee, Ko-fi and GitHub
  Sponsors: plain links that open in the browser, unlock nothing, and never pop up on their own.
  **The Google Play build has no donation links**, only "Rate openGym on
  Google Play": Play's Payments policy (section 4) says an app "may not lead users to a payment
  method other than Google Play's billing system", and its exceptions (section 3) cover
  "tax exempt donations" only, which a one-person open-source project is not. The listing and the
  website may still mention the project's donation pages; the app doesn't link them.

## Upstream Android release process

Bump the Android version name and code together with the frontend package version.

### Android

```sh
cd gym-app        # the release checkout, at the release tag
export ANDROID_HOME=/opt/android-sdk
K=/root/.config/opengym
scripts/android/build-release.sh $K/opengym-release.keystore $K/keystore.pass $K/key.alias ~/release
#  → openGym-X.Y.Z.apk, openGym-Plus-X.Y.Z.apk, openGym-HD-X.Y.Z.apk (each + .sha256, and
#    SHA256SUMS) for the GitHub release (APK_ONLY=1: only these),
#    openGym-X.Y.Z.aab for Google Play
```

Each is built from its own phone build: the **Standard** APK with the box-free 180 px animations
built in (`quality/180`, about 315 MB), the **Plus** APK with 240 px (`quality/240`, about
424 MB; `PLUS_PX=0` none), the **HD** APK with 360 px (`quality/360`, about 760 MB; `HD_PX=0`
none), the bundle with 180 px (`quality/180`) and an asset
pack for every quality above 180 that has a folder in `/mnt/build-fast/from-hdd/opengym-media/quality/`
(`scripts/android/make-asset-packs.mjs`); the pack
modules are generated into `frontend/android/` for the build and removed after, never committed.
To try packs on an emulator: `make-asset-packs.mjs --px 240 --builtin 180 --limit 30`, then
`./gradlew bundlePlayDebug` and `bundletool build-apks --local-testing` + `install-apks`.

Only the bundle: `AAB_ONLY=1`. Only some packs: `PACK_PX=240,360` (the 1.4.4 closed test had
180 built in plus 240 and 360 as packs, 2.0 GB to upload; the full set 240 to 1080 is about
13 GB). On a box that must not run hot: `GRADLE_ARGS=-Dorg.gradle.workers.max=2` and
`nice -n 19 ionice -c3`. `BUNDLETOOL=/path/bundletool.jar` validates the bundle at the end.

**Version codes.** One `versionCode` per version, shared by the APKs and the Play bundle
(1.4.3 = 28, 1.4.4 = 30: 29 went to the 1.4.4 closed test, ...), so the same version from either source installs
over the other. Google Play refuses a code it has seen: if a Play bundle of a version has to be
uploaded twice, the second one takes the next code and the APK of that version gets it too.

The very first bundle of the app goes up by hand in Play Console (the API cannot create an app).
After that, `node /root/homelab/scripts/play/upload-aab.mjs <aab> --track internal|alpha|production`
uploads it through the Google Play Developer API with a service account, release notes per
language from a folder (`--notes`). `alpha` is Play's name for the closed testing track.

## F-Droid

The third Android flavour, `fdroid`, is the one F-Droid builds from the public source on its own
server. F-Droid accepts only free software, so this build carries nothing from Google:

| In the APK and the Play build | In the F-Droid build |
|---|---|
| Gym card scanner: ML Kit (`@capacitor-mlkit/barcode-scanning`, with Play services code scanner, Firebase components, datatransport) | left out (excluded from the flavour's configurations and from its copy of `capacitor.plugins.json`); the scanner and photo import go the browser's way, the WebView's camera with jsQR / `BarcodeDetector` (`lib/scan.js`, `components/CameraScan.jsx`) |
| Play Asset Delivery (play) | none; the repository's 180 px animations are built in, as in a self-hosted server |
| In-app updater (sideload) | none; F-Droid updates the app (`lib/channel.js` → `fdroid`) |
| Gym reminder | the same: the platform's proximity alerts (`LocationManager`), no Play services |
| Donation links | the same as the APK (F-Droid allows them) |

The unused `google-services` Gradle plugin (FCM push, never set up) is gone from all builds.
Health Connect (`androidx.health.connect`, Apache 2.0 AndroidX) stays: it only talks to the
system's Health Connect, which is part of Android 14 and later.

**Build** (what F-Droid's recipe runs, no keys, no private files, no network beyond npm, Google's
and Maven Central's repositories):

```sh
cd frontend && npm ci && npm run build:mobile          # 180 px media from catalogue/media, cap sync
cd android && ./gradlew :app:assembleFdroidRelease     # unsigned APK, about 210 MB
../../scripts/android/check-fdroid.sh                  # nothing non-free in classpath, manifest, plugin list
```

CI runs the last two in the `android` job. Two clean builds in different directories gave the same
APK byte for byte (JDK 21, build-tools 36), so F-Droid's reproducible-build check against an APK we
sign ourselves is within reach. Same `applicationId` and `versionCode` as the APK.

**Signing.** F-Droid signs with its own key unless its build matches an APK we publish, signed with
ours (reproducible builds, `Binaries:` in the recipe). With F-Droid's key the app cannot be
updated from or to the GitHub APK or Google Play without uninstalling (and losing local data
unless exported first).

**Media.** Only the 180 px media in `catalogue/media` go in, the same files as the repository
(Gym visual licence, Part A). The F-Droid listing marks the app `NonFreeAssets`, since the media
are not under a free licence (NOTICE.md).

**Listing** texts and images: `fastlane/metadata/android/<locale>/` (F-Droid and IzzyOnDroid read
it from the tagged source). The changelog for a version is `changelogs/<versionCode>.txt`.


### Google Play

1. Play Console developer account (25 USD once, identity check). A new *personal* account must
   run a closed test with at least 12 testers for 14 days in a row before it can publish to
   production; the Discord community is the obvious tester pool. An *organisation* account
   (needs a D-U-N-S number) skips that.
2. Create the app: name openGym, default language English, free, no ads.
3. **App signing:** choose to use your own key ("Use existing app signing key", Play's PEPK
   tool exports it encrypted). Then Play signs with the same key as the APK and people can
   switch from the APK to Play keeping their data. With a key Google generates, the two are
   separate apps on a phone. This cannot be changed later.
4. Store listing, content rating questionnaire (no violence, no user content shared with
   others: "Everyone"), target audience 13+ or 16+, Data safety (below).
5. Declarations Play asks for (the texts to paste are in the owner's Play Console notes):
   - **Health Connect:** write exercise and weight (finished workouts and weigh-ins), read heart
     rate (shown next to the sets of a workout just logged) and weight (weigh-ins from a scale
     app), and `READ_HEALTH_DATA_HISTORY` (the first weigh-in read goes back a year instead of
     30 days). Foreground only, no `READ_HEALTH_DATA_IN_BACKGROUND`. Use case: fitness, wellness
     and coaching. The in-app reason screen exists (`ViewPermissionUsageActivity`).
   - **Foreground services:** `specialUse` for the rest countdown in the notification shade
     (`RestTimerService`), `location` for the gym reminder's short arrival check
     (`GymScanService`, use case geofencing). Each needs a description, the user impact and a
     video.
   - **Background location** (`ACCESS_BACKGROUND_LOCATION`, the gym reminder): a declaration with
     a video of the in-app explainer, the system prompt and the reminder firing. Play allows it
     only for a feature that matters to the app; if it refuses, build with
     `-PplayWithoutBackgroundLocation` (app/build.gradle): the Play build then asks for no
     background location at all and hides the gym reminder (ChannelPlugin, `lib/channel.js`).
   - **Exact alarms:** only the user-granted `SCHEDULE_EXACT_ALARM` (reminder to the minute, the
     rest-over fallback alarm), no `USE_EXACT_ALARM` (that one is for alarm clock and calendar
     apps).
   - **Camera:** scanning the gym membership code and photos of your own exercises (a normal
     runtime permission, no form). "Film this set" hands over to the camera app, so the app
     itself never asks for the microphone.

**Data safety answers:** no data collected, no data shared. Data stays on the device; the
optional sync goes to a server the user runs or picks themselves (not the developer's).
Encryption in transit: yes. Deletion: the data is
on the phone (Settings → Reset, or uninstall).

## Licensing

The repository's `NOTICE.md` carries an app-store exception to the AGPL (an additional
permission under AGPL §7, since July 2026). The [Contributor License Agreement](../CLA.md)
(live since October 2026) covers the rest: it lets the project keep publishing and updating the
store apps long term, contributions included.
