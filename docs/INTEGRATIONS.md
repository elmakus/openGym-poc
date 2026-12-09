# Integrations

Settings → **Integrations** is one page for everything openGym can talk to. It is short on purpose:
a card only shows where it can do something on your device, and nothing on it does anything until
you switch it on.

| Card | Where it works | What it does |
|---|---|---|
| **Apple Health** | iPhone app | Finished workouts and weigh-ins go to Apple Health; heart rate from your watch and weigh-ins from your scale come back. |
| **Health Connect** | Android app | The same, with Health Connect. |
| **Hevy** | everywhere | A one-off import of your Hevy history with a Hevy Pro API key. |
| **Import a file** | everywhere | Strong, FitNotes, Hevy CSV, GymMane or an Apple Health export, once ([details](DATA_IMPORTS.md)). |
| **Spreadsheet (CSV)** | everywhere | Every set, weigh-in and measurement as a CSV openGym can read back. |
| **AI Coach** | phone app, or a server with the Coach on | A link to the Coach's own setup ([AI coach](AI_COACH.md)). |

Apple Health and Health Connect keep their switches on their own page (Settings → Integrations →
Apple Health / Health Connect; Data & backup has a way there too). The imports and the CSV export
are the same sheets Data & backup opens.

## Works with: Garmin, COROS, Polar, Fitbit, Samsung Health, Oura, Withings, Renpho

None of these has a direct line to openGym, and none needs one. Their own apps save to Apple Health
on iPhone or Health Connect on Android, and openGym reads from there:

- **Heart rate** during your workouts (Settings → Integrations → Apple Health / Health Connect →
  *Heart rate from your watch*): each set gets the heart rate your watch saved.
- **Weigh-ins** from a smart scale (*Weigh-ins from other apps*). One you type in yourself always
  wins.

Make sure the watch or scale app is allowed to write heart rate or weight to the phone's health
store. What openGym writes goes to the health store, not back into the watch's own app.
