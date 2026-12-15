# Tapza Care: patient app (first slice)

React Native (Expo SDK 58, TypeScript strict) take-home for Tapza Technologies.

Three flows:

1. **A config-driven home screen.** It is built like a quick-commerce home: coloured bands, sections that animate in as you scroll, a parallax hero and a collapsing header. Everything on it comes from `GET /config`.
2. **Booking a visit.** Pick a doctor, pick a day, then pick a time in a bottom sheet you can drag to close. Confirming shows success straight away and checks with the server in the background.
3. **Prescriptions.** A morning / afternoon / night schedule. You can mark each dose as taken, and turn on daily reminders.

A mock backend runs inside the app. Its **network lab** (Profile tab) can force slow responses, server errors, empty lists and booking conflicts, so every state can be shown on a device.

> **Status for reviewers.** The code typechecks, lints clean and passes 21 Jest tests. I checked the flows in Expo's web target. I have **not** yet run it on a physical Android phone, built the APK, or recorded the demo video and screenshots for `/docs`. See [What I cut](#what-i-cut-and-why).

---

## How to run

You need Node 20+ and the Expo Go app on an Android phone (SDK 58). Or use an Android emulator.

```bash
npm install
```

```bash
npx expo start
```

Scan the QR code with Expo Go. Press `a` to open an Android emulator, or `w` for the web.

Checks:

```bash
npm run typecheck
```

```bash
npm test
```

```bash
npm run lint
```

### Installable APK

`eas.json` has a `preview` profile that builds an installable APK:

```bash
npx eas-cli@latest build -p android --profile preview
```

You need a free Expo account. When the build finishes, EAS prints a download link. Attach the `.apk` to a GitHub Release. To install it on a phone: open the link, download the file, then allow "Install unknown apps" for your browser when Android asks.

### Deep links

The app uses the `tapzacare://` scheme, and routes come from Expo Router:

```bash
npx uri-scheme open "tapzacare://doctor/d2" --android
```

```bash
npx uri-scheme open "tapzacare://prescription/rx1" --android
```

---

## Demo script (what to try)

1. **Switch configs.** Profile → Home screen config → *Festival (Diwali)*. The colours, hero (animated diyas), offer bands, section order and items all change. No code changes, no reload.
2. **Unknown section type.** The normal config contains a `video_testimonials` section. Nothing renders for it. Admin lists it as *unknown, skipped*.
3. **Edit the config live.** Profile → *Edit config live (admin)*. Reorder or hide sections, change the primary colour, then publish. The new config gets version N+1 and the home screen re-renders.
4. **Booking failure.** Profile → Network lab → Booking result → *Slot taken (409)*. Book any slot. The success screen shows straight away, then turns into "That time was just taken" with *Pick another time*. Try *Fail (500)* too: the slot is given back.
5. **Failed config fetch.** Turn on `GET /config` failure, then pull to refresh on Home. The last good config stays on screen with a notice. On a fresh install with no cache, the bundled config is shown instead.
6. **Slow network and empty lists.** Set latency to *Slow 3G* to see skeletons shaped like the real content. Turn on *Return empty lists* to see the designed empty states.
7. **Reminders.** Medicines → mark doses as taken (with haptics, kept per day). Turn on *Remind me* to get daily local notifications at 8 AM, 2 PM and 9 PM.
8. **Language.** Profile → Language → हिन्दी / తెలుగు.

---

## Folder structure and why

```
src/
  app/                 Routes only (Expo Router). Each file is 1–5 lines that re-export a screen.
  api/
    types.ts           Wire types, exactly as in the brief.
    client.ts          The only way screens get data. Swap `transport` for fetch to go live.
    queries.ts         React Query hooks and query keys.
    mock/              The fake server: route handlers, data, and the network-lab switchboard.
  config/
    validateConfig.ts  Runtime validation and repair of GET /config.
    ConfigProvider.tsx Load order: network → last good cache → bundled config.
  theme/               Builds the full theme from the config palette, plus contrast checks.
  features/
    home/              HomeScreen, collapsing header, skeleton, sections/ (registry and renderers).
    booking/           Doctors list and detail, slot sheet, optimistic booking store, result screen.
    prescriptions/     Pure schedule logic, dose store, reminders, screens.
    profile/ admin/    Settings and network lab; live config editor.
    navigation/        Tab bar drawn from config.tabs.
  components/ui/       Design-system primitives (AppText, Button, BottomSheet, Skeleton, StateView…).
  i18n/                i18next with en / hi / te.
  lib/ state/          Dates, ₹ formatting, haptics, storage; persisted settings.
```

**Why it is laid out like this.** Code is grouped by feature, not by file type. A new engineer looking at booking only needs `features/booking/`. Routes stay thin so the screens can be tested and reused without the router. Logic that is easy to test (config validation, item parsers, the schedule, the booking store) is plain TypeScript with no React in it.

---

## Architecture decisions

| Decision | Why |
|---|---|
| **Expo Router** | File-based routes, typed `href`s, and deep links with no extra setup. |
| **TanStack Query** for server state, **zustand** (persisted to AsyncStorage) for client state | The server cache and the device's own state are different problems. Bookings and taken doses must survive a restart and work offline. |
| **Section registry** (`features/home/sections/registry.tsx`) | One table maps `type` to a parser and a component. Adding a type takes three lines. An unknown type is a missing key, so it renders `null` and can never crash. Each section also has its own error boundary, so one broken section can't blank the home screen. |
| **Validate, then repair** the config | A festival config is edited by a person under deadline. A bad colour falls back for that one key. A malformed item drops only that tile. Bad tabs and sections are dropped. The whole config is rejected only if it is not a config at all. |
| **Three-level config fallback** | Network → last good config on disk (re-validated on read) → bundled config. Home always renders something. |
| **Theme built from 7 config colours** | Components never contain colour literals. Borders, soft fills, skeletons and the text colour on `primary` are derived. Text is nudged until it meets WCAG AA (7:1 for body text on the background), so a festival palette can't make text unreadable. An optional `theme.dark` palette in the config gives dark mode. |
| **Background tokens** like `"@secondary,@background"` | A config gradient can refer to theme colours, so the same config works in light and dark mode. |
| **Scroll effects on the UI thread** | The header collapse and hero parallax use Reanimated `useAnimatedScrollHandler` and only change transform and opacity, never layout. Section reveal is set from `onViewableItemsChanged` through a small store: each section re-renders **once**, then animates on the UI thread. |
| **Optimistic booking** (`features/booking/bookSlot.ts`) | Confirming writes a `pending` booking, greys out the slot in the cache and moves to the result screen at once. The POST then confirms it, or rolls it back with a reason: 409 keeps the slot taken, anything else gives it back. A booking still `pending` after the app is killed comes back as failed. |
| **Gesture-driven sheet built by hand** | Built on gesture-handler v3's `usePanGesture` and Reanimated, about 120 lines. Close it by dragging the header down past a distance or with a fast flick; dragging up stretches with resistance. A sheet library didn't seem worth it for one sheet. |
| **No Lottie** | The success tick, ripple and sparks, the flickering diyas and the skeleton pulse are all plain Views and Reanimated, so there are no assets to download or load. |

**Accessibility.** The type scale starts body text at 16 pt. OS font scaling is on, capped at 1.6× where layout would break. Tap targets are at least 48 dp. Every control has a role and label, and selected / checked / disabled states are announced. Animations respect *Reduce motion*.

---

## What I cut and why

- **Not checked on a real device, no APK, no video.** This environment had no Android device and no Expo account, so I checked on Expo web, with tests, typecheck and lint. These are the next steps. The `preview` EAS profile is ready.
- **Shared-element transitions.** They are still experimental in Reanimated 4 and behind a flag. I wasn't willing to risk crashes on mid-range Android for a nice-to-have.
- **Offline booking queue.** A booking made with the network down fails clearly and gives the slot back; it isn't queued. The `pending` state in the store is where a queue would plug in.
- **Detox / Maestro end-to-end test.** Cut for time. The Jest tests cover the logic that matters most.
- **Doctor photos.** The mock `photoUrl`s are empty, so the app shows initials avatars, each with a stable colour. Real URLs render through `expo-image`, and the app falls back to initials if a photo fails to load. I didn't want to use stock photos as images of named Indian doctors.
- **Search.** The search bar opens the doctors list; there is no real search yet.
- Section **titles** can be translated with an optional `titleI18n` in the config. Item labels inside the config stay in English.

## Honest time spent

_Fill in before submitting._ The first version was built in one session with Claude Code. The commit history shows the order of the work, and `AI_LOG.md` records the prompts, the fixes and what was rejected.
