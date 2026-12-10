# OpenGym Lite — removal backlog

Status: Owner-approved feature exclusions, pending implementation and verification. Numbered decisions 1–91 and assisted-tonnage rule approved; 92–101 pending. Apply after the current v1.4.5 upgrade is accepted; do not disrupt the ongoing merge.

## Approved decisions (2026-12-10)

IDs are stable and independent of the earlier v1.4.5 upgrade register. The owner selected DROP 1–20, 23–25, 27–46, 51–61, 65–67, 70, 72–77, 79–82, 85–86, 89–91; KEEP 21–22, 26, 47–50, 62–64, 68–69, 71, 78, 83–84, 87–88. Count: 73 DROP selections, 18 KEEP. Assisted tonnage rules under 81 fully approved. Overlapping or already removed functions are not separate implementation tasks.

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
| 59 | Manual Last set to failure flag outside progression policies that require it | No dedicated effort logging; Greyskull removed by 75; preserve actual historic facts as required by migration. |
| 60 | Per-set rest-time overrides tied to special set prescriptions | Keep normal per-exercise rest, warmup/side/superset/transition rest and live timer adjustment; remove only unnecessary planned per-row overrides not used by retained modes. |

## Approved decisions (61–73)

DROP 61, 65–67, 70, 72–73; KEEP 62–64, 68–69, 71. Latest owner decision excludes exercise identity merge and its dedicated runtime compatibility. Resolve the one existing merged exercise during one-time migration, preserving canonical identity and actual history. Retain ordinary display/search aliases and identity handling required by retained functions, not legacy merge redirects/Undo. Retain automatic substitutes, custom warm-ups, automatic timed holds, relative-bodyweight charts, lifetime tonnage and app icon choice.

| ID | Candidate | Source release / rationale |
|---:|---|---|
| 61 | Merge two exercise identities | DROP; v1.4.4 #656. Resolve existing merged records once during migration. Keep simple display/search aliases and necessary current identity integrity, not dedicated merge support. |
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

## Decisions (74–91)

DROP 74–77, 79–82, 85–86, 89–91; KEEP 78, 83–84, 87–88. All numbered feature decisions resolved; all assisted-tonnage rules under 81 approved. Preserve the Modules presets and toggles for future upstream additions. Fixed daily trend aggregation uses the first actual reading of the calendar day; preserve all measurements and independent workout-specific bodyweight. Ordinary bodyweight addition to tonnage always OFF. Approved fixed rules: kg display with up to two decimal places (e.g. 1.25 kg plates), no warm-ups in volume, Android portrait only, Cards as the only workout layout, always visible weight/reps steppers with direct numeric entry retained. Remove Triple and Greyskull progression but retain ordinary linear/double/time progression, Skill Ladders and automatic deload. One equipment inventory per profile. Preserve native Rotation and Fixed Week, not external planner queues. KEEP Best set/Last time choice and near-record hints. Remove custom recorded cue lines and audio-file import, keep built-in spoken cues and tones.

| ID | Candidate | Scope / reason |
|---:|---|---|
| 74 | Triple progression | Adds working sets as reps advance; distinct from double progression and automatic deload. Removing it may simplify fixed ordinary set structure. |
| 75 | Greyskull LP | Special AMRAP final set, double jumps and one-failure reset. Remove only if unused; retain normal linear/double and time progression. |
| 76 | Externally supplied floating training queues | queue.js distinguishes API/planner queues from native rotationId; retain Fixed Week and Rotation, their scheduling and reminders. |
| 77 | Multiple equipment profiles | Extend approved single-gym/no switching scope to one equipment inventory per user. Keep actual equipment, filters, weights, bar/stack settings and gym reminder location. |
| 78 | Runtime Modules presets and feature switches | KEEP; useful for future upstream additions. Retain independent preferences, privacy/consent and per-profile settings. |
| 79 | Weight decimals selector | DROP; fixed up to two decimal places (1.25 kg plates), preserve legal fractional load data and increments. |
| 80 | Count warm-ups in volume switch | DROP; always exclude warm-ups from work volume; keep all approved warm-up modes and actual warm-up rows. |
| 81 | Count bodyweight in bodyweight-lift volume switch | DROP selector; ordinary bodyweight addition always OFF. Owner approves effective known workout resistance (bodyweight minus assistance) × completed reps for full-body assisted pull-up/chin-up/dip machines; no guessed bodyweight. Retain actual assistance and existing ADP/PR/relative-strength semantics. Other assisted models: exclude assistance from tonnage when effective resistance cannot be established (owner approved). Preserve actual logged assistance, reps and working-set counts. |
| 82 | Daily weigh-in aggregation selector | DROP selector; fixed first reading of calendar day for daily trend/chart, keep all actual readings/times and separate workout-specific bodyweight resolution. |
| 83 | Best set as alternative live reference | KEEP both Last time and Best set reference choices. |
| 84 | How close to a record live hints | KEEP hints, trophies and PR records. |
| 85 | Android screen orientation selector | DROP; portrait only. |
| 86 | Alternative workout layouts | DROP List and Compact; Cards only in Lite, including retained timed-hold and Personal functionality. |
| 87 | Home recovery tips | KEEP. |
| 88 | Monthly challenges | KEEP. |
| 89 | Own recorded spoken-cue lines | Keep built-in spoken cues and ordinary alert settings. |
| 90 | Import custom alarm audio files | Keep built-in tones, per-rest/reminder settings and vibration/flash. |
| 91 | Weight/reps +/- visibility switch | Always show steppers (required for Personal Forecast reveal); retain direct numeric input and normal actual logging. |

## Additional candidates (92–101) — pending owner decision

| ID | Candidate | Proposed boundary |
|---:|---|---|
| 92 | Skill ladder | Reconsider earlier KEEP from upgrade register. Remove the progression policy, built-in/custom exercise chains and suggested rung replacement if unused; preserve ordinary exercise choice, manual replacement and bodyweight training. Retain Off, Linear, Double, Add time and Personal ADP. |
| 93 | Automatically add sets to unweighted bodyweight exercises when reaching rep ceiling | Keep fixed planned working-set count for ordinary unweighted bodyweight work; at ceiling hold or manual plan change. Distinct from Triple. Do not change approved Personal ADP minimum-assistance climb, timed holds or ordinary manual plan edits. |
| 94 | Dynamic progression inheritance (profile → routine → exercise) | Consider explicit persisted policy for each exercise slot, with global default for new slots; routine-wide assignment remains possible as explicit bulk editing rather than live fallback. Independent days and slot overrides remain. Historical audit P27-13 is evidence of inheritance/context complexity. |
| 95 | Per-slot Deload 1RM percentage selector (50–95%) | Consider fixed native 90% target for Linear/Double automatic stall deload. Preserve automatic deload, real legal weight grid, ADP behavior and whole-week deload independently. |
| 96 | Scheduled deload weeks every N weeks | Optional reconsideration of previous KEEP; retain suggested deload based on performance, explicit accept/dismiss and exercise-level deload. Preserve current scheduled deload until approved; never discard active deload state silently. |
| 97 | Keep timing after target toggle | Fix one behavior for manual timed holds, retain automatic timed-hold chains and Add time. Recommend actual-duration logging for manual holds; distinguish automatic hold timer transitions. |
| 98 | Start button mode selector (Today's plan / Let me pick) | Fix default tap to today's plan, retain long-press chooser, preview and routine selection. |
| 99 | Skip completed exercises toggle in Cards | Fix navigation to include completed exercises, retain exercise chips, review, correction/Undo and automatic advance on rest expiry. |
| 100 | Compare sets with last time toggle | Consider always-on set trend arrows; preserve compatible history and PR indicators. No deletion of comparison itself. |
| 101 | Week starts on selector | Consider fixed Monday for both profiles, retain Fixed Week, Rotation, calendar, streaks and reminders. Verify day indexing and all current weekly calculations. |

All candidates require owner confirmation. Do not reopen retained functionality silently. Current policy inventory: PoC off/linear/greyskull/double/triple/ladder/time; Personal also adp/steady/undulating/density. Already approved removal of greyskull/triple, previous upgrade removes steady/undulating/density. Proposed final five policies off/linear/double/adp/time if 92 approved. Off is manual progression choice, not manual noProg exclusion. Preserve approved F01/F02 assisted minimum progression and current known/unknown resistance rules.

## Compatibility review — decisions and migration boundary

Owner excludes ongoing legacy runtime support for C01–C10 and C12–C18 (17 scenarios); C11: no dedicated legacy runtime layer requested; verify existing Personal history during one-time migration and normalize its structure, preserve actual exercises/sets/load/reps/date/available time and other factual metadata. Owner explicitly confirms manual one-time historical normalization and accepts initial ADP convergence over one or two sessions if necessary. Do not fabricate historical prescription context; use approved existing compatible-history/Forecast/actual-load initialization where applicable. C14 fully excluded as dedicated legacy runtime support; exercise merge (61) now DROP. Normalize existing merged identity and references once during migration; ordinary current aliases and identity integrity remain. This is an approved target scope, not evidence that source data lacks every field. Preserve actual exercise history and canonical identity when normalizing the existing merge. A one-time assisted migration from Personal to Lite is agreed in principle; actual migration/deployment requires a verified plan and separate execution authorization. Keep current-version sync, reliable backups, factual history, normal unknown-data handling and security. Do not silently invent missing history metadata or delete real data.



Verify both profiles and intended backups using read-only schema/value inventory before removing legacy branches. Record C11 results before migration acceptance. User-facing feature absence does not prove old fields are absent. Separate old-client protocols, historical-record readers and current-version sync. Prefer a bounded one-time verified conversion if needed, rather than indefinite dual-format runtime logic.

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
| C11 | History without explicit progression/routine/first-position metadata, reset or weight-origin evidence | One-time normalization, no dedicated legacy runtime requirement; verify existing Personal dataset, not a fresh external-app import. Preserve real sets, do not invent missing context; tolerate first one or two sessions of ADP convergence if necessary. Preserve normal valid historical evidence and existing initialization fallback. |
| C12 | Missing/date-only timestamps, old rest evidence and pauses | Personal historical audit and Rest Time Tracking; unknown remains unknown. |
| C13 | Historical special sets, RIR/RPE, failure flags, circuits, bands, alternate starts, programmes and other retired features | Approved exclusions; inspect actual records, not merely default keys. |
| C14 | Old exercise aliases, merged IDs and imported custom exercise flags | DROP legacy runtime; resolve existing merged exercise and obsolete formats once during migration; preserve ordinary current aliases and factual history. |
| C15 | Custom body measurements without unit, cm/in and kg/lb variants | measurements.js, v1.4.3. |
| C16 | Old routine emoji icons | v1.2.0 changelog. |
| C17 | Pending native widget/watch/notification logs or retired device credentials | Earlier PoC/Personal migration constraints; verify no pending factual work; preserve auth. |
| C18 | Accountless/demo adoption and mixed-version backup merges | Guest/standalone exclusions, old sync/import paths; preserve authenticated backup/restore and isolation. |

## Assisted tonnage scope (81)

The full-body assisted exception and exclusion of unquantifiable assisted resistance from tonnage are owner-approved. The catalogue inventory on 2026-12-10 has 5632 exercises each in PoC and Personal. The eight full-body candidate IDs are 0017, 0015, 1432, 1431, 0572, 0009, 0019, 2364. Verify their actual machine semantics at implementation; do not infer resistance from the word assisted alone. Existing ADP bodyweight resolution and inverse assistance semantics are retained. Ordinary weighted/bodyweight exercise volume uses logged additional load, with existing per-hand/per-side handling. No change to muscle set counts.

PoC also classifies 1027 and 2749 as assisted; Personal additionally explicitly marks 3235 as assisted. These are not proven full-body counterweight models. Exclude true assistance from tonnage when effective resistance is unknown; no new fractional biomechanical estimates. Owner approved on 2026-12-10. Bands and other unquantified partner/self-assistance do not justify bodyweight estimation. The repository catalogue inventory does not include profile-specific custom exercise definitions; verify those during migration.

## Historical change tracing

Use upstream v1.4.5 CHANGELOG.md (v1.0.0–v1.4.5) as a feature index; resolve issue references to actual PRs/commits, inspect changed files and later fixes, then trace current callers, persisted fields, tests, build and locales. An issue number is not necessarily a PR number. Do not blindly revert historical patches.

## Boundaries and execution

- Do not repeat earlier approved v1.4.5 DROP entries. Check each item against the final accepted exact tree; mark already absent, pending or retained shared compatibility explicitly.
- Preserve normal Android training, valid actual records, kg meaning, both profile isolation and authorized access, ordinary warmups/supersets, timed exercises, normal rest timers, equipment inventory, manual actual weight/reps, Undo and supported factual corrections. Keep ordinary progression engines, automatic deload and its necessary exclusion state, and previously approved retained modules.
- Form videos are distinct from private exercise demonstration media. Removing plan-file sharing or external imports does not remove normal full backup/restore. Removing standalone/guest mode does not remove temporary offline recovery of connected sessions.
- Preserve genuine new-workout defaults and core security/sync. Retire legacy readers after verified one-time migration or explicit unsupported-input rejection; preserve factual records and generic helpers required by retained features.
- This is a decision backlog, not an implemented feature list. Resolve exact overlaps, dependencies, safe forward upgrade and regression criteria before changes. No production release or deployment authorized here.
