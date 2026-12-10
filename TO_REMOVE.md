# OpenGym Lite — removal backlog

Status: Owner-approved feature exclusions, pending implementation and verification. Additional proposals below are not approved. Apply after the current v1.4.5 upgrade is accepted; do not disrupt the ongoing merge.

## Approved decisions (2026-12-10)

IDs are stable and independent of the earlier v1.4.5 upgrade register. The owner selected DROP 1–20, 23–25, 27–46, 51–60; KEEP 21–22, 26, 47–50. Count: 53 DROP selections, 7 KEEP. Overlapping or already removed functions are not separate implementation tasks.

| ID | Feature / scope | Decision |
|---:|---|---|
| 1 | Pyramid sets | DROP |
| 2 | Back-off sets | DROP |
| 3 | Rest-pause sets | DROP |
| 4 | Legacy drop-set authoring and live logging | DROP |
| 5 | Burst sets (part of rest-pause) | DROP |
| 6 | Programmes (multi-week blocks) | DROP |
| 7 | Existing starter plans | DROP |
| 8 | Combine routines | DROP |
| 9 | Repeat today | DROP — already removed in current upgrade candidate; verify final tree |
| 10 | Log a past workout from scratch | DROP |
| 11 | Merge into another saved workout | DROP |
| 12 | Manual noProg authoring | DROP |
| 13 | Your last session start mode | DROP |
| 14 | Planned starting-weight authoring | DROP |
| 15 | Automatic active-gym switching | DROP |
| 16 | Manual active-gym switching | DROP |
| 17 | kg/lb switching and new lb logging | DROP — kg-only requirement below |
| 18 | km/h versus mph selection | DROP |
| 19 | Each/Total weight-meaning switching | DROP |
| 20 | Form videos (recorded set videos) | DROP |
| 21 | Structural Balance | KEEP |
| 22 | Strength Levels | KEEP |
| 23 | Performance report PDF | DROP |
| 24 | Print plan | DROP |
| 25 | Plan-file sharing | DROP |
| 26 | 1RM formula selection | KEEP |
| 27 | Legacy gym membership check-in | DROP — reconcile earlier removal scope |
| 28 | NFC sticker shortcuts | DROP |
| 29 | Manual add/remove sets during live workout | DROP |
| 30 | Live swipe-to-copy set | DROP |
| 31 | Manual reorder sets during live workout | DROP |
| 32 | Manual remove/reorder exercises during live workout | DROP |
| 33 | Live prescribed rep-range changes | DROP |
| 34 | Live progression-policy changes | DROP |
| 35 | Live superset creation | DROP |
| 36 | Keep in Routine from live workout | DROP |
| 37 | UI options for retired live controls | DROP |
| 38 | Alternative Last time means scopes | DROP — reconcile with Personal compatible history; do not remove unrelated progression safety |
| 39 | Guest mode without account | DROP |
| 40 | Standalone operation without a server | DROP — distinguish transient offline/sync recovery |
| 41 | Demo mode | DROP |
| 42 | Interactive tour | DROP |
| 43 | Workout keyboard shortcuts | DROP — verify existing exclusions |
| 44 | PWA installation instructions | DROP — not blanket removal of shared web runtime |
| 45 | Direct Hevy import integration | DROP |
| 46 | Other unused external-app import adapters | DROP — determine exact adapters; preserve ordinary backup/restore and native data exchange required for migration |
| 47 | Fixed Week and Rotation scheduling | KEEP both |
| 48 | Missed-workout reminder tone | KEEP |
| 49 | Flash screen at end of rest | KEEP |
| 50 | Weigh-in before workout | KEEP |

### Kilograms only (explicit requirement)

New weight entry and storage must be in kg only across all normal workflows, including equipment and exercise configuration. Remove global and per-exercise lb selectors, lb authoring and live unit switching. Display weight and calculations in kg. Do not reinterpret legacy lb values as kg. The target has no historical lb workout-conversion requirement. Verify both profile states, equipment defaults and intended backup inputs before eliminating conversion paths. Reject unsupported external input explicitly rather than silently reinterpret it. Keep only compatibility demonstrated necessary by the accepted data contract; no general legacy conversion layer by default. Keep legal fractional kg steps and equipment weight grids. Do not remove 1RM formula selection.

## Approved additional exclusions (51–60)

The owner confirmed all ten as DROP on 2026-12-10. The rationales and retained boundaries below remain applicable.

| ID | Candidate | Rationale |
|---:|---|---|
| 51 | Duplicate canonical exercise slots within one routine/session | Simplifies history matching, set ordinals, opening load and Finish Next; keep the same exercise across distinct days/routines. |
| 52 | Preconfigured backup-exercise chains and per-backup prescriptions | Reduces alternate plan context and inherited-load ambiguity; preserve deliberate live replacement of wholly unstarted exercises with their own history. |
| 53 | Replacing an exercise after any set has been completed | Prevents mixing actual facts from different exercises; retain normal unstarted replacement and factual history correction. |
| 54 | Switching rep/timed/cardio/bodyweight/assistance or combined/per-side logging meaning on an existing exercise with history | Avoid incomparable historical measurements; keep native distinct exercise types and safe new exercise setup. |
| 55 | Independent unequal left/right working loads for new unilateral sets | One common load, separate actual reps/ticks per limb; preserve historical unequal/partial facts and ordinary unilateral exercises. |
| 56 | Changing effective equipment category or primary muscle of an exercise with history | Prevents reinterpretation of per-hand load, resistance or muscle trends; allow ordinary descriptive edits and separate identities. |
| 57 | Deleting a custom exercise that has historical sets, or reusing its canonical ID | Preserve history identity; ordinary deletion of unused entries and safe catalogue edits remain. |
| 58 | Manual workout start-hour editing in saved history | Reduces ambiguity in bodyweight-at-start and chronological rest evidence; keep date correction and legitimate duration correction. |
| 59 | Manual Last set to failure flag outside progression policies that require it | No dedicated effort logging; preserve Greyskull's necessary last-set behavior and actual historic flags. |
| 60 | Per-set rest-time overrides tied to special set prescriptions | Keep normal per-exercise rest, warmup/side/superset/transition rest and live timer adjustment; remove only unnecessary planned per-row overrides not used by retained modes. |

## Additional feature candidates — pending owner decision

| ID | Candidate | Source release / rationale |
|---:|---|---|
| 61 | Merge two exercise identities | v1.4.4 #656; rewrites history, routines, aliases and equipment references. Distinct from merging workouts. Keep existing aliases needed by actual records and simple display aliases. |
| 62 | Automatic substitute suggestions | v1.4.4 #674; retain manual selection and compatible unstarted replacement. |
| 63 | Custom warm-up prescriptions (My own row editor and Keep these warm-ups) | v1.4.4 #525; retain automatic ramps and ordinary warm-ups. |
| 64 | Automatic chain of timed holds | v1.4.4 #490; keep manually started timed holds and rest timer. |
| 65 | Embedded YouTube player | v1.4.4 #613; keep local demonstration media and ordinary notes/links. |
| 66 | Cardio treadmill incline input | v1.4.0/1.4.3; keep ordinary cardio time/speed unless separately excluded. |
| 67 | Cardio workout logging entirely | Only if neither profile records cardio; preserve timed strength holds and Health Connect vitals. Supersedes 66 if approved. |
| 68 | Relative-to-bodyweight lift charts | v1.4.3 #729; distinct from Strength Levels, Structural Balance and Personal Strength trends. |
| 69 | Total lifetime tonnage tile | v1.4.3; retain workout volume and muscle statistics. |
| 70 | Set-level notes | v1.4.4; keep exercise/workout notes and historical text if present. |
| 71 | Alternative app icon picker | v1.4.3/1.4.4; optional reconsideration of appearance KEEP, not removal of accessibility. |
| 72 | Custom Android backup folder picker | v1.3.10 #161; retain reliable supported backup/export and restore. |
| 73 | Imperial length units (inches) | v1.4.3/1.4.5; retain cm, kg, percentages and unitless measurements. |

## Compatibility review — pending data contract

Verify both profiles and intended backups using read-only schema/value inventory before removing legacy branches. User-facing feature absence does not prove old fields are absent. Separate old-client protocols, historical-record readers and current-version sync. Prefer a bounded one-time verified conversion if needed, rather than indefinite dual-format runtime logic.

| ID | Legacy scenario | Evidence or source |
|---|---|---|
| C01 | lb profile/exercise pins, inventory defaults, measurement units and backup values | v1.4.4 mixed units; ex-unit.js, measurements.js; no lb workout conversion requirement. |
| C02 | Unsynced local edits from v1.3.9 or older apps | sync-legacy.js, useStore.js gym_legacy_owed, v1.3.10. |
| C03 | Older server without revision route; old writers without stamps/write IDs | useStore.js, api/sync-stamps.js; preserve current revision/conflict/deletion handling. |
| C04 | Top-level active inventory plus per-gym copies | gym-inventory.js v1.4.4; one canonical inventory if supported data permits. |
| C05 | Daily weigh-ins without ins/readings; old client modifying day-level mirror | weigh-ins.js v1.4.4; retain multiple readings and factual times. |
| C06 | History without target/mode snapshots, including old min/speed cardio or timed holds | history.js. |
| C07 | Historical topW-only records or workouts without entries | history.js; do not fabricate sets. |
| C08 | Older warm-up boolean vs phase-tagged rows | v1.2.7 changelog; retain correct classification. |
| C09 | Combined unilateral totals without explicit L/R rows; unequal or incomplete sides | v1.2.4 changelog, workout-model.js; never guess missing sides. |
| C10 | Untagged dumbbell load meaning (As entered), Each/Total, historical equipment changes | Personal D01, history helpers; preserve actual per-hand meaning. |
| C11 | History without explicit progression/routine/first-position metadata, reset or weight-origin evidence | history.js and Personal ADP/Forecast. |
| C12 | Missing/date-only timestamps, old rest evidence and pauses | Personal historical audit and Rest Time Tracking; unknown remains unknown. |
| C13 | Historical special sets, RIR/RPE, failure flags, circuits, bands, alternate starts, programmes and other retired features | Approved exclusions; inspect actual records, not merely default keys. |
| C14 | Old exercise aliases, merged IDs and imported custom exercise flags | v1.4.4 merge, useStore.js healCustomEx. |
| C15 | Custom body measurements without unit, cm/in and kg/lb variants | measurements.js, v1.4.3. |
| C16 | Old routine emoji icons | v1.2.0 changelog. |
| C17 | Pending native widget/watch/notification logs or retired device credentials | Earlier PoC/Personal migration constraints; verify no pending factual work; preserve auth. |
| C18 | Accountless/demo adoption and mixed-version backup merges | Guest/standalone exclusions, old sync/import paths; preserve authenticated backup/restore and isolation. |

## Historical change tracing

Use upstream v1.4.5 CHANGELOG.md (v1.0.0–v1.4.5) as a feature index; resolve issue references to actual PRs/commits, inspect changed files and later fixes, then trace current callers, persisted fields, tests, build and locales. An issue number is not necessarily a PR number. Do not blindly revert historical patches.

## Boundaries and execution

- Do not repeat earlier approved v1.4.5 DROP entries. Check each item against the final accepted exact tree; mark already absent, pending or retained shared compatibility explicitly.
- Preserve normal Android training, valid actual records, kg meaning, both profile isolation and authorized access, ordinary warmups/supersets, timed exercises, normal rest timers, equipment inventory, manual actual weight/reps, Undo and supported factual corrections. Keep ordinary progression engines, automatic deload and its necessary exclusion state, and previously approved retained modules.
- Form videos are distinct from private exercise demonstration media. Removing plan-file sharing or external imports does not remove normal full backup/restore. Removing standalone/guest mode does not remove temporary offline recovery of connected sessions.
- Preserve genuine new-workout defaults and core security/sync. Do not remove historical readers, saved facts or generic helpers merely because they mention a retired feature.
- This is a decision backlog, not an implemented feature list. Resolve exact overlaps, dependencies, safe forward upgrade and regression criteria before changes. No production release or deployment authorized here.
