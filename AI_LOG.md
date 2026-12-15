# AI_LOG

Tool: **Claude Code** (Claude Opus 5.5), running in the Claude desktop app.
Below are the prompts and decisions that shaped the code, including what I rejected or had to correct.

## 1. Kick-off prompt

> "Create this project" + the full assignment brief pasted in.

The agent scaffolded Expo SDK 58 with the default template and then **removed all template example code**. Before writing anything it read the installed type definitions, because the project's `AGENTS.md` warns that Expo APIs change every SDK release. That check found three breaking changes that code written from memory would have got wrong:

- `react-native-gesture-handler` v3 moved to hook-based gestures (`usePanGesture` with `onActivate/onUpdate/onDeactivate`). `Gesture.Pan()` still exists but is legacy.
- In Expo Router 58 the custom tab bar receives `navigateToTab(routeKey)`, not `navigation`. `Tabs` moved to `expo-router/js-tabs`.
- TypeScript 6 no longer auto-includes `@types/*`, so `tsconfig` has to list `types: ["jest"]`.

## 2. Architecture choices made in conversation

- **Accepted:** Expo Router, TanStack Query for server state, zustand + AsyncStorage for state kept on the device, a section registry, and a mock server running in the app behind a `client.ts` boundary.
- **Rejected:** MSW and json-server. They are more moving parts on a phone, and the "network lab" needs to be switchable at runtime on the device anyway.
- **Rejected:** `@gorhom/bottom-sheet` and Lottie. Writing these by hand keeps every line explainable in a live review and avoids native dependency drift on a brand-new SDK.
- **Rejected:** zod. A hand-written validator that *repairs* bad input (per-key colour fallback, dropping bad items) fit the "festival config edited under pressure" situation better than all-or-nothing schema parsing.

## 3. Bugs found while verifying in the browser, and the fixes

| Symptom | Root cause | Fix |
|---|---|---|
| Sections below the hero stayed invisible | FlatList threw *"Changing onViewableItemsChanged on the fly is not supported"*. The callback was rebuilt whenever the config version changed. | Made it one stable callback (created with `useState`) that reads the version from a ref. |
| Still invisible on a cold load | On web, `onViewableItemsChanged` only fires after the first scroll. Also, Reanimated's `useAnimatedReaction` passes `null` (not `undefined`) as the previous value on its first run. | **Rejected** more Reanimated patching. Reveal state moved to a small zustand store (`revealStore.ts`); each section re-renders once and starts its animation in an effect. The first four sections are revealed explicitly when a config mounts. |
| Doctor band was a light strip in dark mode | The config used literal hex colours for a gradient | Added theme tokens to the config format (`"@secondary,@background"`) |
| "Showing saved home" notice appeared on every launch | Cache-first render was treated as offline | Show the notice only when the network fetch actually failed |
| Typed routes were stale | The dev server had been started with `CI=1`, which turns off file watching | Restarted it without `CI=1` |
| Jest could not start | `@react-native/jest-preset` 0.89 didn't match RN 0.88.2, there was no `babel.config.js`, and Reanimated and worklets had no runtime under Jest | Pinned the preset to the RN version, added a babel config, mocked worklets and Reanimated in `jest.setup.js` |

## 4. Lint-driven corrections (React Compiler rules)

- Shared values are written with `.set()`. Direct `.value =` inside gesture callbacks broke the `react-hooks/immutability` rule.
- `BottomSheet` used to call `setMounted(true)` inside an effect. It now sets it during render as derived state, which avoids a cascading render.

## 5. Rules from the brief, applied during review

- No colour literals in components. The two admin colour swatches were first written in `AdminScreen.tsx`; they now live in the mock server data.
- No stock photos as faces of named doctors. Initials avatars are used instead.

> Note: this log was drafted by the agent from its session. Add your own follow-up prompts and decisions as you keep working on it.
