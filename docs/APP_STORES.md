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

Upload the `.aab` in Play Console → Test and release → Production (or a testing track first),
with the release notes from the changelog.

### F-Droid

F-Droid builds the `fdroid` flavour itself from the release tag (fdroiddata recipe
`metadata/ch.duartesantos.opengym.yml`): the Wear OS module deleted, then
`scripts/android/fdroid-prebuild.sh` (`npm ci`, the phone bundle with the repo's 180 px media,
the ML Kit plugin out of the Gradle build), then `assembleFdroidRelease`. The build is
reproducible, so F-Droid ships it with our signature when we give it a matching signed copy:

```sh
scripts/android/build-fdroid-reference.sh $K/opengym-release.keystore $K/keystore.pass $K/key.alias ~/release vX.Y.Z
#  → openGym-FDroid-X.Y.Z.apk (+ .sha256): attach it to the GitHub release of vX.Y.Z
```

It builds in a fresh clone of the tag with JDK 21 and a clean environment, and signs without
zipalign, with `--alignment-preserved` and no v1 signature: anything that moves the zip entries
makes F-Droid's copied signature fail. Without the file F-Droid's build of that version fails
(`Binaries` + `AllowedAPKSigningKeys` in the recipe), so it belongs to every release.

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
5. Declarations Play asks for:
   - **Health Connect** (write exercise, write weight): the in-app reason screen exists; the
     form asks what the data is used for: "writes finished workouts and weigh-ins, reads nothing".
   - **Foreground service, special use:** the rest countdown in the notification shade
     (`RestTimerService`). Play may ask for a short screen recording of a rest running.
   - **Exact alarms:** only the user-granted `SCHEDULE_EXACT_ALARM` (reminder to the minute),
     no `USE_EXACT_ALARM`.
   - **Camera:** scanning the gym membership code and photos of your own exercises.

**Data safety answers:** no data collected, no data shared. Data stays on the device; the
optional sync goes to a server the user runs or picks themselves (not the developer's).
Encryption in transit: yes. Deletion: the data is
on the phone (Settings → Reset, or uninstall).

## Licensing

The repository's `NOTICE.md` carries an app-store exception to the AGPL (an additional
permission under AGPL §7, since July 2026). The [Contributor License Agreement](../CLA.md)
(live since October 2026) covers the rest: it lets the project keep publishing and updating the
store apps long term, contributions included.
