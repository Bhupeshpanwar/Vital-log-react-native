# Vital Log — React Native (CLI) port — setup

This is **not** a full scaffolded project — it's the app-specific source
(`App.tsx`, `src/`, config files) that you drop into a fresh React Native
CLI project. Follow these steps in order.

## 1. Create a fresh RN CLI project

```bash
npx @react-native-community/cli init VitalLog --version 0.76.5
cd VitalLog
```

This gives you the `android/` and `ios/` native folders this port doesn't
include.

## 2. Copy these files into the new project

Overwrite the generated files with the ones from this package:

```
App.tsx            → overwrite
index.js           → overwrite
app.json           → merge "name"/"displayName" into the generated app.json
babel.config.js    → overwrite
tsconfig.json      → overwrite (or merge if you customized the generated one)
package.json       → merge the "dependencies" list below into your generated
                      package.json — don't overwrite it wholesale, since RN
                      CLI's generated file also pins native build tooling.
src/                → copy the whole folder in as-is
```

## 3. Install dependencies

```bash
npm install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs \
  react-native-screens react-native-safe-area-context react-native-gesture-handler \
  @react-native-async-storage/async-storage \
  react-native-chart-kit react-native-svg
```

## 4. iOS only — install pods

```bash
cd ios && pod install && cd ..
```

## 5. Run it

```bash
npx react-native start
# in another terminal
npx react-native run-android
# or
npx react-native run-ios
```

## What changed vs. the web app, and why

| Web (`react-router-dom`, `localStorage`, `recharts`) | Native equivalent used here |
|---|---|
| `BrowserRouter` + `<Routes>` | `@react-navigation/native` + native-stack / bottom-tabs (`src/navigation/RootNavigator.tsx`) |
| `window.localStorage` (sync) | `@react-native-async-storage/async-storage` (async) — `src/utils/storage.ts`, and `AuthContext`/`UserDataContext` are now `async` |
| `btoa`/`atob` for password obfuscation | Pure-JS base64 in `src/utils/base64.ts` (RN/Hermes has no `btoa`/`atob`) |
| `recharts` `<LineChart>` | `react-native-chart-kit` `<LineChart>` (needs `react-native-svg`) — `src/components/WeightHistoryChart.tsx` |
| CSS gradient ruler bar | Four flex-basis colored `View` segments + an absolutely positioned pointer — `src/components/BMIRuler.tsx` (no gradient library needed) |
| `<input type="date">` | Plain text field, `YYYY-MM-DD` — swap in `@react-native-community/datetimepicker` later if you want a native date picker |
| CSS classes in `index.css` | `StyleSheet.create` per screen/component + shared tokens in `src/theme/colors.ts` |

## Notes / things you may want to add later

- **Date picker**: onboarding's date-of-birth field is a plain text input
  validated as `YYYY-MM-DD`. For a real picker, add
  `@react-native-community/datetimepicker`.
- **Safe areas**: screens don't individually wrap content in
  `SafeAreaView` — `react-navigation`'s stack/tab headers already handle
  the top inset. Add `useSafeAreaInsets()` per-screen if you remove the
  default headers.
- **Same business logic, same storage keys**: `src/utils/bmi.ts`,
  `AuthContext`, and `UserDataContext` keep the exact same logic,
  validation rules, and `vitallog:` storage key prefix as the web app —
  only the I/O layer (AsyncStorage vs. localStorage, async vs. sync) and
  the JSX→RN component mapping changed.
