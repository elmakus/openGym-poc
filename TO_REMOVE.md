# OpenGym Lite — removal backlog

Status: Owner-approved feature exclusions, pending implementation and verification. Additional proposals below are not approved. Apply after the current v1.4.5 upgrade is accepted; do not disrupt the ongoing merge.

## Approved decisions (2026-12-10)

IDs are stable and independent of the earlier v1.4.5 upgrade register. The owner selected DROP 1–20, 23–25, 27–46; KEEP 21–22, 26, 47–50. Count: 43 DROP selections, 7 KEEP. Overlapping or already removed functions are not separate implementation tasks.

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

New weight entry and storage must be in kg only across all normal workflows, including equipment and exercise configuration. Remove global and per-exercise lb selectors, lb authoring and live unit switching. Display weight and calculations in kg. Do not reinterpret legacy lb values as kg. Keep only necessary validated compatibility/conversion for existing history, backups and safe upgrade, or reject unsupported external input explicitly; never silently corrupt facts. Exact migration/compatibility boundary requires source and data verification. Keep legal fractional kg steps and equipment weight grids. Do not remove 1RM formula selection.

## Additional candidates — pending owner decision

These are separate from approved exclusions and must not be implemented automatically.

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

## Boundaries and execution

- Do not repeat earlier approved v1.4.5 DROP entries. Check each item against the final accepted exact tree; mark already absent, pending or retained shared compatibility explicitly.
- Preserve normal Android training, valid actual records, kg meaning, both profile isolation and authorized access, ordinary warmups/supersets, timed exercises, normal rest timers, equipment inventory, manual actual weight/reps, Undo and supported factual corrections. Keep ordinary progression engines, automatic deload and its necessary exclusion state, and previously approved retained modules.
- Form videos are distinct from private exercise demonstration media. Removing plan-file sharing or external imports does not remove normal full backup/restore. Removing standalone/guest mode does not remove temporary offline recovery of connected sessions.
- Preserve genuine new-workout defaults and core security/sync. Do not remove historical readers, saved facts or generic helpers merely because they mention a retired feature.
- This is a decision backlog, not an implemented feature list. Resolve exact overlaps, dependencies, safe forward upgrade and regression criteria before changes. No production release or deployment authorized here.
