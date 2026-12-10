# Deload weeks without a programme (1.4.5)

`frontend/src/lib/deload-cycle.js`. A programme has deload weeks of its own; this is for everyone
training plain routines.

- **On a rhythm**: Settings → Advanced → Deload weeks, every 4, 5, 6 or 8 weeks, counted from the
  week it was set (the deloads are weeks N, 2N, …). Home shows next week's deload with *Push it
  back a week* and *Skip this one*, and this week's with *Not this week*.
- **Suggested**: Settings → Advanced → Suggest a deload when I need one (on by default). Home asks
  "Make next week one?" when the signals below say so. Never with a programme running, never with
  a deload this or next week, never within 3 weeks of the last one, at most once a week.
- **What a deload week does** (`lib/session-start.js`): every lifting exercise of a routine trains
  60 % of its work sets (at least one) at last session's weight and the routine's reps, and the
  entry is `noProg`, so the week neither raises nor lowers anything. The workout's progression
  line says "Deload week: 2 of 3 sets, same weight".

State: `S.deloadCycle = { every, from, auto, shift, extra, skip, dismissed }`, one whole setting.

## Automatic suggestion

The trigger compares the best estimated 1RM per exercise in the last 14 days against the
14 before. It suggests a deload if at least 60% of the exercises logged in both windows
fell by 2% or more (at least two exercises compared). Historical check-ins are preserved
for synchronization and backups, but do not drive the suggestion in Lite.
