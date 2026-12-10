# OpenGym Lite — removal backlog

Status: Authoritative owner-approved target requirements for Lite 1.4.5, stages 1–2 authorized; implementation and verification remain in progress. Decisions 1–117 approved. STOP before 1.4.6; assisted-tonnage rule approved.

## Scope and interpretation

- This register defines the intended Lite product, not a claim about currently shipped or implemented behavior. The original 1.4.5 source and its README, architecture, mobile and import documentation describe the baseline; reconcile product-facing documentation with the actual verified implementation as each feature is changed. Do not treat older baseline descriptions as additional KEEP decisions.
- The latest approved decisions and the clean-slate boundary below govern all stages 1–2 work. DROP means remove or restrict the specified feature, including its exclusive runtime, persisted fields, readers, writers, import/export support, UI, documentation, dependencies and tests as applicable. Keep shared code only for an evidenced supported current-schema use or required safeguard; do not retain exclusive legacy paths merely to preserve old Personal records. Retained features must work with fresh accounts, new workouts and their ordinary current-schema history.
- Existing Personal data and source backups are not modified or deleted. Any desired representation of unsupported historical facts or retired-feature content is a separate external migration decision for later stages. References to ADP, Forecast and other Personal mechanisms identify later integration constraints, not authorization to implement or migrate them now.
- Maintain all earlier retained behavior unless explicitly superseded by a later decision. Check actual dependencies and mark already-absent items, current shared uses and the narrow permitted progression deferral explicitly. No new feature decisions, source release, production deployment, physical-device testing or data migration are authorized by this register.

## Approved decisions (2026-12-10)

IDs are stable and independent of the earlier v1.4.5 upgrade register. The owner selected DROP 1–20, 23–25, 27–46, 51–61, 65–67, 70, 72–77, 79–82, 85–86, 89–91, 93–99, 101–104, 107–114, 117; KEEP 21–22, 26, 47–50, 62–64, 68–69, 71, 78, 83–84, 87–88, 92, 100. Count: 93 DROP/restriction selections, 20 KEEP, 0 pending; additional approved requirements 105–106, 115–116 counted separately. Assisted tonnage rules under 81 fully approved. Overlapping or already removed functions are not separate implementation tasks.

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
| 9 | Repeat today | DROP — previously removed in the 1.4.5 upgrade candidate; verify absence in the exact final tree |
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
| 46 | Other unused external-app import adapters | DROP — trace exact adapters; preserve ordinary supported current-schema backup/restore and native data exchange. Older unsupported formats are handled externally during later migration, not through dedicated Lite runtime adapters. |
| 47 | Fixed Week and Rotation scheduling | KEEP both |
| 48 | Missed-workout reminder tone | KEEP |
| 49 | Flash screen at end of rest | KEEP |
| 50 | Weigh-in before workout | KEEP |

### Kilograms only (explicit requirement)

New weight entry and storage must be in kg only across all normal workflows, including equipment and exercise configuration. Remove global and per-exercise lb selectors, lb authoring and live unit switching. Display weight and calculations in kg. Do not reinterpret legacy lb values as kg. The target has no historical lb workout-conversion requirement. Verify current-schema kg-only callers and reject unsupported legacy input safely; inspect old profiles and backups during the later controlled conversion. Reject unsupported external input explicitly rather than silently reinterpret it. Keep only compatibility demonstrated necessary by the accepted data contract; no general legacy conversion layer by default. Keep legal fractional kg steps and equipment weight grids. Do not remove 1RM formula selection.

## Approved additional exclusions (51–60)

The owner confirmed all ten as DROP on 2026-12-10. The rationales and retained boundaries below remain applicable.

| ID | Candidate | Rationale |
|---:|---|---|
| 51 | Duplicate canonical exercise slots within one routine/session | Simplifies history matching, set ordinals, opening load and Finish Next; keep the same exercise across distinct days/routines. |
| 52 | Preconfigured backup-exercise chains and per-backup prescriptions | Reduces alternate plan context and inherited-load ambiguity; preserve deliberate live replacement of wholly unstarted exercises with their own history. |
| 53 | Replacing an exercise after any set has been completed | Prevents mixing actual facts from different exercises; retain normal unstarted replacement and factual history correction. |
| 54 | Switching rep/timed/cardio/bodyweight/assistance or combined/per-side logging meaning on an existing exercise with history | Avoid incomparable historical measurements; keep native distinct exercise types and safe new exercise setup. |
| 55 | Independent unequal left/right working loads for new unilateral sets | One common load, separate actual reps/ticks per limb; keep ordinary unilateral exercises and actual partial-side facts. Preserve original unequal-load Personal facts for later external migration; do not retain exclusive old-format handling solely for those records. |
| 56 | Changing effective equipment category or primary muscle of an exercise with history | Prevents reinterpretation of per-hand load, resistance or muscle trends; allow ordinary descriptive edits and separate identities. |
| 57 | Deleting a custom exercise that has historical sets, or reusing its canonical ID | Preserve history identity; ordinary deletion of unused entries and safe catalogue edits remain. |
| 58 | Manual workout start-hour editing in saved history | Reduces ambiguity in bodyweight-at-start and chronological rest evidence; keep date correction and legitimate duration correction. |
| 59 | Manual Last set to failure flag outside progression policies that require it | DROP dedicated effort logging; Greyskull removed by 75. Preserve supported actual workout facts and original Personal source records for later migration, not a dedicated old failure-flag reader. |
| 60 | Per-set rest-time overrides tied to special set prescriptions | Keep normal per-exercise rest, warmup/side/superset/transition rest and live timer adjustment; remove only unnecessary planned per-row overrides not used by retained modes. |

## Approved decisions (61–73)

DROP 61, 65–67, 70, 72–73; KEEP 62–64, 68–69, 71. Latest owner decision excludes exercise identity merge and its dedicated runtime compatibility. Resolve the one existing merged exercise during one-time migration, preserving canonical identity and actual history. Retain ordinary display/search aliases and identity handling required by retained functions, not legacy merge redirects/Undo. Retain automatic substitutes, custom warm-ups, automatic timed holds, relative-bodyweight charts, lifetime tonnage and app icon choice.

| ID | Candidate | Source release / rationale |
|---:|---|---|
| 61 | Merge two exercise identities | DROP; v1.4.4 #656. Resolve existing merged records once during migration. Keep simple display/search aliases and necessary current identity integrity, not dedicated merge support. |
| 62 | Automatic substitute suggestions | v1.4.4 #674; retain manual selection and compatible unstarted replacement. |
| 63 | Custom warm-up prescriptions (My own row editor) | KEEP custom plan editor, automatic ramps and ordinary warm-ups; live Keep these warm-ups write-back removed by later approved 114. |
| 64 | Automatic chain of timed holds | v1.4.4 #490; keep manually started timed holds and rest timer. |
| 65 | Embedded YouTube player | v1.4.4 #613; keep local demonstration media and ordinary notes/links. |
| 66 | Cardio treadmill incline input | DROP; v1.4.0/1.4.3. Superseded by the approved full cardio workout-logging exclusion 67. |
| 67 | Cardio workout logging entirely | DROP approved; supersedes 66 and removes the associated cardio logging paths, not timed strength holds or Health Connect vitals. Preserve supported shared workout export and actual strength records. |
| 68 | Relative-to-bodyweight lift charts | v1.4.3 #729; distinct from Strength Levels, Structural Balance and Personal Strength trends. |
| 69 | Total lifetime tonnage tile | v1.4.3; retain workout volume and muscle statistics. |
| 70 | Set-level notes | DROP (v1.4.4): remove dedicated set-note authoring, display/readers, persisted fields, CSV columns/parser, helpers, locale strings and exclusive tests. Keep ordinary exercise/workout notes, supported factual history and current-schema shared safeguards. No dedicated historical set-note compatibility. Preserve old Personal source data separately for later external migration decisions. |
| 71 | Alternative app icon picker | KEEP (v1.4.3/1.4.4); preserve appearance choice and accessibility. |
| 72 | Custom Android backup folder picker | v1.3.10 #161; retain reliable supported backup/export and restore. |
| 73 | Imperial length units (inches) | v1.4.3/1.4.5; retain cm, kg, percentages and unitless measurements. |

## Decisions (74–91)

DROP 74–77, 79–82, 85–86, 89–91; KEEP 78, 83–84, 87–88. All numbered feature decisions resolved; all assisted-tonnage rules under 81 approved. Preserve the Modules presets and toggles for future upstream additions. Fixed daily trend aggregation uses the first actual reading of the calendar day; preserve all measurements and independent workout-specific bodyweight. Ordinary bodyweight addition to tonnage always OFF. Approved fixed rules: kg display with up to two decimal places (e.g. 1.25 kg plates), no warm-ups in volume, Android portrait only, Cards as the only workout layout, always visible weight/reps steppers with direct numeric entry retained. Remove Triple and Greyskull progression; later decisions 102–104 also remove Linear, Double and user-selectable Off. Retain Personal ADP, Add Time, Skill Ladder and performance-based deload. One equipment inventory per profile. Preserve native Rotation and Fixed Week, not external planner queues. KEEP Best set/Last time choice and near-record hints. Remove custom recorded cue lines and audio-file import, keep built-in spoken cues and tones.

| ID | Candidate | Scope / reason |
|---:|---|---|
| 74 | Triple progression | DROP; adds working sets as reps advance. Preserve retained ordinary set structure and performance-based deload. |
| 75 | Greyskull LP | DROP approved, including its exclusive AMRAP final set, double jumps and one-failure reset. Keep Add Time and retained deload behavior; Linear/Double retirement follows 102–104 and the transition boundary below. |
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
| 89 | Own recorded spoken-cue lines | DROP custom recorded spoken cues; keep built-in spoken cues and ordinary alert settings. |
| 90 | Import custom alarm audio files | DROP custom alarm file import; keep built-in tones, per-rest/reminder settings and vibration/flash. |
| 91 | Weight/reps +/- visibility switch | Always show steppers (required for Personal Forecast reveal); retain direct numeric input and normal actual logging. |

## Decisions (92–104)

DROP 93–99, 101–104; KEEP 92, 100. All approved. Retain native Skill Ladder for now. Do not change ADP or Skill Ladder to implement the future idea below in this phase.

| ID | Candidate | Proposed boundary |
|---:|---|---|
| 92 | Skill ladder | KEEP native policy, built-in/custom chains and suggested rung replacement. |
| 93 | Automatically add sets to unweighted bodyweight exercises when reaching rep ceiling | DROP automatic growth; fixed planned work-set count, hold at ceiling or manually edit plan. Keep approved ADP minimum-assistance climb (F01/F02). |
| 94 | Dynamic progression inheritance (profile → routine → exercise) | DROP live inheritance; persist explicit policy per slot, default for new slots, routine-wide assignment as explicit bulk edit. Preserve per-slot independence; any transfer of existing Personal effective policies is later external preparation, not a dedicated Lite migration path. |
| 95 | Per-slot Deload 1RM percentage selector (50–95%) | DROP; owner confirms orphaned parameter after retirement of native loaded progression engines. Preserve ADP unchanged, Add Time's fixed duration deload and performance-based weekly deload. |
| 96 | Scheduled deload weeks every N weeks | DROP periodic schedule; KEEP performance-based suggestions, acceptance/dismissal, necessary exclusion state and manual deload behavior where retained. Preserve current supported active-deload semantics; obsolete Personal scheduled state is resolved externally later. |
| 97 | Keep timing after target toggle | DROP; always OFF. Owner never wants to exceed prescribed timed-hold target, stops at target, records shorter actual duration if unable to finish. Preserve actual-duration correction, Add Time progression and automatic hold chains. |
| 98 | Start button mode selector (Today's plan / Let me pick) | DROP selector; always select today's plan on tap. Retain long-press chooser, preview and routine selection. |
| 99 | Skip completed exercises toggle in Cards | DROP; fixed OFF, manual Prev/Next/swipe includes completed exercises. Preserve exercise chips, corrections/Undo and independent auto-next-on-rest. |
| 100 | Compare sets with last time toggle | KEEP the toggle and existing comparisons. |
| 101 | Week starts on selector | DROP selector; fixed Monday, preserve Fixed Week, Rotation, weekly stats, streaks and reminders. |

| 102 | Linear progression | DROP native selectable engine. |
| 103 | Double progression | DROP native selectable engine. |
| 104 | No automatic progression (Off) | DROP user-selectable policy; retain necessary internal safe no-op/unsupported-context behavior, actual manual load/reps logging, deload exclusions and validation. |

Final selectable policies after Personal feature migration: ADP, Skill Ladder, Add Time. No additional slow-progression engine requested. Owner controls actual rep count to regulate progression speed. During stages 1–2, ADP is not available for implementation or migration. If actual dependency evidence shows that retiring Linear/Double/Off, the native history scope (38) or its dependent selector (95) at this point would make the baseline unusable or violate retained semantics, explicitly defer only the indispensable retirement to the later ADP migration and report the exact dependency and remaining work. Do not mark a deferral as implemented. Never silently reassign a progression policy, invent ADP, or introduce a temporary engine. Transfer existing Personal policies externally later. 95 DROP confirmed after dependency review; do not introduce a new ADP deload parameter.

### Deload dependency review (95–96)

Native weekly performance suggestion in PoC compares best Epley e1RM per exercise over two successive 14-day windows (at least two common exercises, at least 60% declining by at least 2%, minimum three weeks since prior deload). Excludes assisted lifts, warmups, and noProg records; does not use per-slot deloadFactor or selected 1RM formula. User acceptance schedules next week; 60% of work sets rounded to nearest integer (minimum one), same prior load when available; timed holds unaffected; deload entries excluded from progression. Preserve this performance-based week and existing ADP-compatible baseline/safety. Personal has an additional daily-form trigger from Daily Check-in, already excluded in Lite. Scheduled weekly deload is DROP 96; programme deload already DROP 6. Add Time retains native three-stall fixed 90% duration reduction snapped to five seconds, independent of deloadFactor. Skill Ladder holds on failure and has no stall deload. ADP dispatches separately before native stall logic and expressly excludes deloadFactor in its exercise settings. Per-slot Deload 1RM (%) belongs to removed native loaded progression policies. Owner confirms removal of 95 as orphaned after policy removals; do not repurpose it or retain unused engines. Preserve automatic deload recommendation, manual acceptance and actual data.

### Future idea — ADP and Skill Ladder integration (not approved for implementation)

After Lite reaches 1.4.6 and Personal features are migrated, investigate an optional exercise-transition mechanism working alongside ADP rather than competing for the same policy slot. Owner's example: Assisted Pullups at minimum available assistance and fulfilled progression requirements → Pullups; after required reps/sets → Lat Pulldown. The sequence is a user-chosen progression path, not necessarily ascending biomechanical difficulty. Reuse native Skill Ladder and approved F01/F02 assistance behavior where possible; keep exercise identities and separate actual histories, do not transfer incompatible load values, agree transition criteria, user confirmation and initialization during future requirements discovery. Preserve current native Skill Ladder unchanged for now. This is a deferred idea only, not part of the removal/migration implementation.

## Mandatory baseline requirements (105–106)

Both requirements are mandatory within the authorized stages 1–2 and must be implemented and verified before migrating Personal features. The campaign may choose the exact implementation order; do not migrate duplicate implementations later. Any genuine unresolved blocker must be reported before accepting G2. This does not authorize release, deployment or migration.

### 105 — Browser Read-Only Mode

**Approved usage boundary (owner clarified 2026-12-10):** the browser is an interactive viewer, not a training or configuration client. The owner uses it to inspect plans, exercises, exercise catalogue and saved information, including while an authorized agent performs administration. No manual saving or changing training/user/profile settings or data through normal browser controls. Android remains the training client; existing authorized administration is unchanged. Ordinary read navigation, searching, filtering, sorting, opening details, viewing settings without editing, authentication, authorized profile selection, export and inbound read synchronization remain available. Temporary presentation state is not a training/profile change.

Before implementation, independently audit the exact accepted Lite tree: all routes, visible controls, alternate entry points, shared action handlers, delayed confirmations, imports/exports, background state changes and synchronization paths. Derive the retained/blocked operation matrix from the approved principle; no item-by-item owner approval for obvious cases is required. Consult the owner only on genuinely ambiguous usage cases or material scope changes. Hide unavailable controls and guard corresponding application actions; verify no unintended user-data/settings mutations, preserve necessary technical session/authentication/read-side synchronization state, existing Android and authorized administrative operations, security and shared data integrity. No additional settings switch, independent API permissions system or new security-grade authorization boundary. The earlier transferred list is illustrative, not exhaustive. Complete the source inventory and applicable requirements review before implementation, then verify both requirements by G2 before Personal feature migration.

### 106 — Active Routine Edit Protection

**Approved requirement:** while a workout is active, the saved routine being performed cannot be manually edited or deleted. This covers exercise membership/order/replacement, set counts, rep ranges, progression and other routine parameters. Other routines remain editable subject to existing safeguards. The restriction ends on Finish or Discard; normal live logging, allowed in-session actions, automatic progression and required internal updates remain unaffected. No new settings switch, blanket routine lock or separate cross-device lock synchronization protocol; browser viewing-only removes the normal second editing surface. Preserve identity and existing data/sync protection.

Reference: Personal 38's `routineInLiveSession` in `frontend/src/lib/routines.js` (current Personal main blob 0cedc32b51fc9695a6b5ae22e1340a5bfa26675a). Recheck all relevant implementation call sites and regression coverage against Lite's actual remaining flows before adopting; the helper alone is not evidence of full coverage. Verify active routine edits/deletion blocked, unrelated routine edits allowed, release after Finish/Discard, and valid logging/automatic progression unaffected. If Lite already satisfies the requirement, do not reimplement it during Personal migration.

## Approved further simplifications (107–114)

All eight approved by the owner on 2026-12-10 and included in the authorized stages 1–2. DROP means remove the specified capability or enforce the specified restriction; preserve retained boundaries. Reconcile with earlier upgrade KEEP35 and KEEP63 and the exact accepted Lite tree. No release, deployment or migration authorization.

| ID | Candidate | Proposed boundary |
|---:|---|---|
| 107 | Forgotten workouts: unattended auto-finish | Preserve idle/gym-exit reminder and Keep going; require explicit in-app Finish/Discard, never unattended save/discard. Align with current Personal contract; no new cross-device lock. Supersedes prior upgrade KEEP35 only for unattended completion; reminders remain. |
| 108 | Reopen automatically finished workout (24-hour recovery) | Remove only the special automatic-finish recovery path; 107 approved. Preserve normal resume of an unfinished session, ordinary correction/Undo, factual history and current sync recovery. |
| 109 | Manual history edits/deletion during a live workout | Block until Finish/Discard; retain viewing and ordinary factual correction outside the session. Already approved in Personal and now approved as Lite baseline to avoid concurrent history changes affecting ADP/Forecast/Finish. No restriction on legitimate inbound synchronization. |
| 110 | Manual whole-profile import/restore/merge/reset during a live workout | Require Finish/Discard before these operations, recheck at confirmation and mutation. Preserve export, automatic backups, ordinary sync and valid restore outside live session. Personal D03 already approves this; implement once in Lite. |
| 111 | Weight step: Apply to all exercises | Remove destructive-to-configuration bulk clearing of per-slot increments, including active targets. Preserve global default for new slots, individual step and legal weight inventory/stack controls. Evaluate remaining dynamic default at design review; do not infer approval for additional freeze semantics beyond the approved removal. |
| 112 | Live conversion between warm-up and working rows | Remove manual phase switching in a live workout; freeze row phase when created, preserve normal warm-up authoring, automatic ramps, lawful native/ADP changes and actual corrections/Undo. Avoid changing first ADP anchor, Forecast ordinal and rest classification mid-session. Historical factual correction remains subject to agreed safeguards. |
| 113 | Live per-row Rest after this set override | Remove this distinct live row-level prescription override (60 concerns special planned set overrides); retain existing normal per-exercise, warm-up, side, superset and transition rest settings and timer +/-/skip. Preserve original planned rest provenance and actual Rest Time Tracking. |
| 114 | Live Keep these warm-ups write into saved routine | Reconcile earlier KEEP63 with mandatory active-routine protection 106. Remove live write-back only, keep custom warm-up prescription editor and automatic ramps. No new deferred-write queue. Owner approved this narrowing of earlier KEEP63. |

Evidence: PoC forgotten-workout.js 4367b040 and ForgottenRows.jsx 6e344b78 (auto-finish/24h reopen), weight-step.js 847ac57d (applyStepToAll clears routine/subCfg and active target inc), Workout.jsx 63f72760 (set phase conversion, per-set rest and keepWarmupsFor), supersetFlow.js b8498c0c (rest hierarchy), Personal contract febb96fb (reminder-only, live history lock and D03). These are actual source paths and plausible complexity reductions, not demonstrated current defects. Existing Personal ADP/Forecast/Rest Time Tracking requirements, F01/F02, actual data and native sync safety remain authoritative.

## Approved requirement 115 — Equipment-aware load validation

Extend existing load validation rather than introduce a second progression engine. In PoC, NumberField clamps ordinary numeric input to nonnegative values, but Workout.jsx manual weight fields pass the number directly to setField/setSide while +/- uses ownedWeightsFor and stepOwned. Personal already has assistanceInputAllowed and configured assisted-stack validation (F01). Do not duplicate it during migration.

Owner-approved 2026-12-10: for new live load entry with a configured authoritative machine stack or dumbbell inventory, accept only an available value; reject invalid typed values with a clear error, preserve prior valid value or missing draft, never silently snap manually entered actual weight. Apply the same legal load selection to automatic recommendations and steppers, preserve existing legal zero semantics and ADP assisted-bodyweight limits. Distinguish actual equipment inventory from merely a default progression increment: do not assume a step alone defines all legal loads. A stack starting at 2.5 kg with actual 5 kg spacing includes 7.5 kg; one starting at 5 kg with actual 5 kg spacing does not. A progression step of 5 kg does not prohibit 7.5 kg when the configured inventory includes it. Explicit irregular stacks remain authoritative. For barbells/plate-loaded equipment, review existing legal grid and plate inventory before proposing strict validation; preserve legal fractional loads, actual unloaded bar/base and genuine bodyweight zero. Without authoritative inventory, retain valid nonnegative manual input rather than invent limits. Preserve supported actual off-list facts and factual corrections under agreed history safeguards; do not reinterpret or normalize old Personal records automatically. Verify stages 1–2 implementation paths including warm-ups, unilateral pairs, typed input/commit, completion, manual cascade, supported import and ordinary synchronization. Verify ADP/Forecast integration later, when those features are migrated; do not implement them now. Requirement 115 is included in the authorized stages 1–2, not production changes or migration. Owner approves expansion beyond existing F01. Complete common validation before ADP migration; strict plate-loaded validation remains subject to separate inventory review.

Evidence: PoC Workout.jsx 63f72760 L390–450, L678–700, L1400–1417; components/ui.jsx 089ca410 NumberField L41 onward; dumbbells.js 85ddbe46 ownedWeightsFor/stepOwned, canHaveStack excludes assisted. Personal Workout.jsx 8deefd77 L510–607 and dumbbells.js 7ddd2d46 L343–358 validate configured assistance via assistanceInputAllowed, but ordinary owned weights use the stepper list only in inspected paths. Approved ADP F01 specification 92661bba already requires rejection of off-list assistance. Static source review, not a live test; verify exact accepted target tree and actual inventory before implementation.

## Approved requirement 116 — English and Polish only

Owner-approved 2026-12-10: Lite supports only English and Polish. Remove other selectable application languages, exclusive translations and their exclusive runtime/build/test resources, rather than merely hide them. Preserve English as the source and fallback language, Polish UI, Polish exercise names/instructions where actually available, English catalogue content and fallback for untranslated Polish details, user-authored content and stable exercise IDs. Preserve Polish plural rules, locale-aware date/number/decimal entry, language switching and native Android text/input/accessibility. Unsupported saved/browser/device/server-default language must resolve safely to one of the two supported languages; prefer the existing English fallback when no supported preference is available. Do not rewrite historical user-authored text, aliases, stored exercise identity or facts, and do not infer unsupported locale from geographical location. Inspect all actual consumers: frontend i18n and language detection/preferences, source catalogue and generated packs, Android localized resources and native bridge/TTS, backend default language and localized notifications where applicable, settings/login/profile selection, docs and locale/build/CI guards. Keep strict Polish/source-key and native localization checks; do not weaken general regression/security tests or remove language-independent functionality. Preserve supported current-schema import/backup behavior and generic input decoding required by retained callers; removing UI locales does not justify removing generic Unicode/CSV handling. No exclusive unsupported old-format compatibility is required. No new translation framework or blanket translation of missing catalogue content. Verify both languages and fallback on actual retained routes and Android flows, unsupported language preferences, Polish decimal and plural forms, language changes across profiles, restored settings and generated build. Choose implementation ordering to avoid repeated translation edits; integrate no later than G2 of current stages 1–2. No production deployment.

## Approved exclusion 117 — Scoped API Tokens (DROP)

Owner-approved 2026-12-10. Remove the optional scoped API-token feature from Lite, including token creation/listing/revocation and management UI, dedicated token-only endpoints and authorization branches, configuration, documentation, dependencies and tests used exclusively by that feature. External token clients are outside the supported usage contract; do not retain or recreate compatibility solely for them.

Preserve ordinary application API endpoints, Android authentication, browser login/session handling, authorized profile selection and isolation, current-version synchronization, revisions, write-conflict handling, validation, data integrity, and supported local administration. Distinguish optional scoped API tokens from ordinary session, device, pairing and other credentials required by retained functionality. Remove only exclusive token-related code; retain shared authorization and write-safety mechanisms used by supported clients. Do not grant anonymous access, relax authentication, or remove conflict protections because a retired token path also used them. Coordinate with external queue removal (76), guest/standalone/import subtraction and browser viewing-only (105).

Acceptance: trace actual callers and dependencies on the exact candidate; token management and exclusive token routes are unavailable, retired scoped credentials confer no access, and ordinary authenticated Android/browser/API flows, profile isolation, sync and conflict regressions pass. Remove exclusive tests and update shared tests without weakening retained security coverage. No production credential/data deletion, migration or deployment authorized.

## Compatibility review — decisions and migration boundary

**Owner-approved clean-slate target (2026-12-10; supersedes earlier legacy-data readiness gates for Lite only).** Build Lite as a fresh application with no prior users or workouts. C01–C18 are excluded as dedicated legacy runtime requirements. The old Personal database, earlier client protocols, Liftosaur-derived records, missing historical targets, obsolete Programme state, merged IDs and retired feature formats need not be accepted or reconstructed by Lite's normal runtime. Do not retain old branches or add converters, compatibility flags, migration wizards, duplicate readers, inferred prescriptions or special fallback algorithms merely to accommodate the old database. Use synthetic fresh-state and current-schema records to verify all retained functionality, including normal current-version backup/restore, sync/revisions/conflicts, authorization, profile isolation, media safety, valid zero/unknown semantics and ordinary factual correction. Do not confuse generic current-schema validation/security or normal missing-data behavior with obsolete format support.

**One-time controlled migration later.** Only after the separately authorized update to Lite 1.4.6 and Personal-feature migration, inspect the final target schema and precisely prepare the two profiles' data externally with the owner's assistance. Preserve source backups, factual exercises, identities, actual sets, loads, reps, dates, available timestamps, notes and supported historical records; map them to the final canonical schema with verified provenance. Resolve C11/C14, obsolete Programme schedule, historical load meaning and other source-specific questions during that migration rather than in runtime now. Populate structural/technical fields only when their semantics are known and valid in the target; distinguish derived or imported metadata from observed facts. Never fabricate actual repetitions, loads, RIR, rest durations, completed sets or historical prescription context. Arbitrary unknown fields may be ignored, rejected or lost; no reliance on an unsupported marker and no new runtime flag solely for migration by default. If genuine facts cannot be represented in the final schema, preserve the original separately and agree the least complex truthful representation before actual migration. Do not copy an old state wholesale. Preserve old source data and do not authorize deletion, deployment or production migration here.

**Best-effort continuity through one-time migration, with clean-start fallback.** Owner clarifies that ADP, Forecast, progression state and other retained Personal mechanisms may benefit from imported history or valid state prepared externally during the later precise controlled migration, if the final application already supports the required semantics and the result is verifiable. This is desirable but optional, not a runtime requirement or acceptance gate for stages 1–2. Use existing canonical fields and ordinary supported algorithms; transfer or derive only semantically valid, evidenced metadata/state. No old-history reconstruction logic, compatibility branches, migration flags, special eligibility cutoff or mandatory reset solely for the import. If reliable continuity cannot be achieved through data preparation alone, start the affected mechanism from actual new workouts, using ordinary manual actual-load initialization where needed. Do not fabricate facts or prescription context. Ordinary current-schema historical display, statistics and records retain their approved functionality, including later externally normalized supported facts. Resolve actual migration details against the final Lite 1.4.6 + Personal schema and approved specs at stages 4–5; current production Personal behavior/specifications remain unchanged.

Old profile/backup content is migration input, not a prerequisite to remove exclusive legacy runtime in stages 1–2. Trace actual current-schema callers, dependencies and safety before removing code, retain evidence of old facts for the later migration, and do not require exhaustive old dataset analysis or successful conversion now. The table below is a migration risk checklist and a source-discovery index, not a retained compatibility contract.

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
| C11 | History without explicit progression/routine/first-position metadata, reset or weight-origin evidence | One-time external normalization later; no dedicated legacy runtime requirement, no old-history ADP/Forecast initialization requirement for Lite. Preserve factual sets and provenance; prefer valid continuity through external data preparation; otherwise ordinary new-session initialization. |
| C12 | Missing/date-only timestamps, old rest evidence and pauses | Personal historical audit and Rest Time Tracking; unknown remains unknown. |
| C13 | Historical special sets, RIR/RPE, failure flags, circuits, bands, alternate starts, programmes and other retired features | Approved exclusions; inspect actual records, not merely default keys. |
| C14 | Old exercise aliases, merged IDs and imported custom exercise flags | DROP legacy runtime; resolve existing merged exercise and obsolete formats once during migration; preserve ordinary current aliases and factual history. |
| C15 | Custom body measurements without unit, cm/in and kg/lb variants | measurements.js, v1.4.3. |
| C16 | Old routine emoji icons | v1.2.0 changelog. |
| C17 | Pending native widget/watch/notification logs or retired device credentials | Earlier PoC/Personal migration evidence; inspect actual pending old-source work later, not a Lite runtime prerequisite. Preserve ordinary supported current-version native flows, authentication and sync safeguards. |
| C18 | Accountless/demo adoption and mixed-version backup merges | Guest/standalone exclusions, old sync/import paths; preserve authenticated backup/restore and isolation. |

## Assisted tonnage scope (81)

The full-body assisted exception and exclusion of unquantifiable assisted resistance from tonnage are owner-approved. The catalogue inventory on 2026-12-10 has 5632 exercises each in PoC and Personal. The eight full-body candidate IDs are 0017, 0015, 1432, 1431, 0572, 0009, 0019, 2364. Verify their actual machine semantics at implementation; do not infer resistance from the word assisted alone. Existing ADP bodyweight resolution and inverse assistance semantics are retained. Ordinary weighted/bodyweight exercise volume uses logged additional load, with existing per-hand/per-side handling. No change to muscle set counts.

PoC also classifies 1027 and 2749 as assisted; Personal additionally explicitly marks 3235 as assisted. These are not proven full-body counterweight models. Exclude true assistance from tonnage when effective resistance is unknown; no new fractional biomechanical estimates. Owner approved on 2026-12-10. Bands and other unquantified partner/self-assistance do not justify bodyweight estimation. The repository catalogue inventory does not include profile-specific custom exercise definitions; verify those during migration.

## Historical change tracing

Use upstream v1.4.5 CHANGELOG.md (v1.0.0–v1.4.5) as a feature index; resolve issue references to actual PRs/commits, inspect changed files and later fixes, then trace current callers, persisted fields, tests, build and locales. An issue number is not necessarily a PR number. Do not blindly revert historical patches.

## Boundaries and execution

- Do not repeat earlier approved v1.4.5 DROP entries. Check each item against the final accepted exact tree; mark already absent, removed/restricted, retained shared current-schema use or explicitly permitted dependency deferral. A deferral is not completed implementation.
- Preserve normal Android training, valid actual records, kg meaning, both profile isolation and authorized access, ordinary warmups/supersets, timed exercises, normal rest timers, equipment inventory, manual actual weight/reps, Undo and supported factual corrections. Keep native Skill Ladder, Add Time, necessary safe no-op/validation behavior, performance-based deload and its exclusion state, and previously approved retained modules. ADP is a later Personal migration feature, subject to the explicit transition boundary above.
- Form videos are distinct from private exercise demonstration media. Removing plan-file sharing or external imports does not remove normal full backup/restore. Removing standalone/guest mode does not remove temporary offline recovery of connected sessions.
- Preserve genuine new-workout defaults and core security/sync. Retire exclusive legacy readers now after verifying current-schema callers and safe unsupported-input handling; adapt the old records externally during the later controlled migration. Preserve factual source records and generic helpers required by retained features.
- This is the approved target decision register, not an implemented feature list. Resolve actual overlaps, dependencies, safe forward upgrade and regression criteria against the exact candidate. Acceptance requires all 117 dispositions (including the 20 KEEP decisions), all C01–C18 dispositions and evidence of retained functionality beyond the register, including focused and cumulative tests, build/native/locale/generated documentation checks and applicable audits. Update current product documentation together with the corresponding verified implementation. No production release or deployment authorized here.
