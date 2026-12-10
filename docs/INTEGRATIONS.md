# Integrations

Settings → **Integrations** is one page for everything openGym can talk to. It is short on purpose:
a card only shows where it can do something on your device, and nothing on it does anything until
you switch it on.

| Card | Where it works | What it does |
|---|---|---|
| **Health Connect** | Android app | Finished workouts and weigh-ins go to Health Connect; recorded heart rate and weigh-ins can be read back. |
| **Hevy** | everywhere | A one-off import of your Hevy history with a Hevy Pro API key. |
| **Import a file** | everywhere | Strong, FitNotes, Hevy CSV, GymMane or an Apple Health export, once ([details](DATA_IMPORTS.md)). |
| **Spreadsheet (CSV)** | everywhere | Every set, weigh-in and measurement as a CSV openGym can read back. |
| **API tokens** | signed-in profiles | Scoped access for a program, planner or script ([details](API_TOKENS.md)). |

Health Connect keeps its switches on its own page (Settings → Integrations →
Health Connect; Data & backup has a way there too). The imports and the CSV export
are the same sheets Data & backup opens.

## Works with: COROS, Polar, Fitbit, Samsung Health, Oura, Withings, Renpho

None of these has a direct line to openGym, and none needs one. Their own apps can save to Health Connect on Android, and openGym reads from there:

- **Heart rate** during your workouts (Settings → Integrations → Health Connect →
  *Heart rate from your watch*): each set gets the heart rate your watch saved.
- **Weigh-ins** from a smart scale (*Weigh-ins from other apps*). One you type in yourself always
  wins.

Make sure the watch or scale app is allowed to write heart rate or weight to the phone's health
store. What openGym writes goes to the health store, not back into the watch's own app.
