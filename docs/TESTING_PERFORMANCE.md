# Testing and performance

The frontend must remain useful with slow connectivity, lower-end devices, and accessibility settings. All numeric budgets below are proposed until measured on the project’s reference devices.

## Verification by layer

| Layer | Minimum evidence for the relevant slice |
| --- | --- |
| Domain and service | Money and budget validation, query and pagination, permissions, closed and blocked state, replay and duplicate writes, deterministic reset |
| Component | Label, role, value, selection, and focus. Loading, error, empty, disabled, and pending states. Large text and layout without images |
| Journey | Guest discovery and back, interrupted sign-in, publish listing, publish request, offer submission and buyer view, retry, report, block, and account switch |
| Native | iOS and Android smoke runs. Physical device evidence for layout, first run, reduced motion, screen readers, keyboard, and frame pacing |

Use a low-end Android phone and a supported iPhone for device acceptance. Record models, OS, build type, fixture scenario, and settings. Simulator results are useful for layout and navigation checks. Collect performance evidence from a release-like build on physical devices.

## Reference journeys

1. Reset to guest. Open Explore, filter, open a listing, then return and verify the query and scroll position.
2. Trigger a protected action as guest. Verify cancellation returns to origin. Complete mock sign-in and verify the restored action asks for confirmation before writing.
3. As buyer, publish a wanted request. Switch to seller, find it, submit an offer, and switch back. Confirm the buyer sees one offer and an unrelated persona cannot access it.
4. Exercise slow, empty, unavailable, and failed responses from the [mock fixtures](MOCK_CONTRACTS.md). Verify retry preserves input and an ambiguous write creates one result.
5. Submit a report, then block the other persona. Check that trust copy describes the demo and a subsequent account switch clears prior restricted content.
6. Repeat first launch, listing detail, forms, and trust actions with large text, VoiceOver or TalkBack, and reduced motion. Check focus return, skip behavior, and non-gesture alternatives.

Run the journeys that belong to the current [milestone](MILESTONES.md). Evidence for a new visual transition includes full motion and its fallback.

## Performance protocol

- **Startup.** Measure cold and warm time from launch to first useful, interactive marketplace content. Give intro timing its own measurement. A returning session has no artificial delay. Capture a baseline in M0 for comparison.
- **Scrolling and transitions.** Target stable frame pacing near 60 Hz on the reference devices. Capture frame timing for a representative feed scroll and the detail transition in both directions. Include percentile frame time and visible stalls. Note whether expensive work lands on the UI or JavaScript thread.
- **Memory and images.** Scroll a representative feed with a larger synthetic fixture and loop list-to-detail and back. Record memory after idle and after the loop. Investigate sustained growth, late image decoding, or meaningful layout shifts. Serve appropriately sized images and bound preloading.
- **Responsiveness.** Touch feedback begins on press. Check that slow operations show pending state and that native back, local navigation, and readable content remain available in slow and failed scenarios.
- **Comparability.** Reuse the device, fixtures, and build settings for before-and-after measurements. Record run count and conditions. Use at least five runs for a first startup comparison and report median and range. Document budgets once observed data supports them.

Hold an optional effect when it regresses a core journey on the reference device. Use the fallback, profile again, and capture evidence before restoring it.

### Collecting M0 startup evidence

Use `performance.getEntriesByName('resale:root-to-catalog-layout')` in React Native DevTools on a profiling build to inspect the local JavaScript interval. It measures from root module evaluation to the first successful catalog layout once per JavaScript runtime. Use a fresh runtime for each sample of this interval.

For the physical-device baseline, collect at least five cold launches and five warm resumes per reference device with the happy-path fixture and a release-like build. Use iOS Instruments App Launch and Android System Trace or Perfetto to record process start or resume. Pair each run with the first rendered usable Explore frame from a screen recording or trace. Report the median and range of cold and warm runs separately, along with the app commit, model, OS, build type, motion setting, and fixture. Compare like-for-like traces when investigating regressions. Keep traces local and use the JavaScript measure for timing attribution.

## M0 foundation verification

Recorded 28 November 2026 with Node.js 24.22.1, npm 11.19.1, and Expo SDK 58.1.0.

| Command or scenario | Environment | Outcome |
| --- | --- | --- |
| `npm ci --dry-run --no-audit --no-fund`, `npm run lint`, `npm run typecheck`, `npm test`, `expo install --check` | macOS development host | Passed. Two component tests covered the typed retry, slow loading, empty state, and stale response handling. ESLint 9 is required by the current Expo config's React and import plugins. |
| `expo export --platform ios --platform android` | macOS development host, production JavaScript export | Both platform bundles exported successfully. |
| Guest launch, typed failure and retry, demo persona selection and reset, invalid-link recovery | iPhone 17 simulator, iOS 26.3.1, Expo Go 58.0.7, local development bundle | Passed. Explore displayed the three fixture categories. **Try again** restored the catalog after a simulated failure. The invalid link returned to Explore through the recovery button. |
| Guest launch, typed failure and retry, Android system Back, demo reset, invalid-link recovery | Pixel 9 emulator, Android 16, Expo Go 58.0.6, local development bundle | Passed. Android Back returned to Explore from Demo controls. The invalid link returned to Explore through the recovery button. |
| Explore, demo controls, empty catalog and reset with reduced motion enabled | Same iOS simulator and Android emulator with system Reduce Motion enabled on iOS and transition animation scale `0` on Android | Passed. Normal settings were also exercised. The shell uses instant navigation in both modes. |
| Direct link to `/internal` with `expo start --go --no-dev --minify` | Pixel 9 emulator, Android 16, Expo Go 58.0.6, production-mode JavaScript bundle | Passed. The direct link opened Explore with the public catalog, and Demo controls were hidden. |
| Tooling update with `npm run typecheck`, `npm run lint`, `npm run format:check`, and `npm test` | macOS development host | Passed. The effective TypeScript config includes both added strictness flags. ESLint rejected explicit `any`, Prettier caught unformatted TypeScript, and both existing tests passed. |
| Appearance, motion, and client configuration follow-up with lint, types, format check, Jest, Expo dependency check, native config introspection, and both platform exports | macOS development host | Passed. Seven tests cover catalog states, theme resolution, motion updates, and optional configuration. Expo generated automatic appearance settings for both platforms. Its production Babel preset inlined a synthetic public value. Tested text and fill pairs measured at least 6.93:1 in Light and 8.15:1 in Dark. |
| Change Light, Dark, and System appearance, then go from Explore to Demo controls and back with normal and reduced motion | iPhone 17 simulator, iOS 26.3.1, and Pixel 9 emulator, Android 16, with SDK 58 Expo Go | Passed. System appearance changed the visible canvas while Explore stayed open. Android’s explicit Light choice held during a system appearance change. Both motion settings kept Demo controls and the return path usable. |
| `npm run check`, `npm run test:coverage`, clean `npm ci`, both Git hooks, `npm run bundle:check`, and `actionlint .github/workflows/quality.yml` | macOS development host and disposable Git repository | Passed locally. The final suite has 12 tests. The guard rejected a filled template, a local environment file, and a synthetic private-key header in the index. Both platform bundles exported. The hosted workflow is pending a GitHub run. |
| `npm audit --omit=dev --audit-level=high` and `npx expo config --type introspect` | macOS development host | The audit gate passed with 20 moderate package entries and zero high or critical. Introspection confirmed iOS transport security with local networking and the Android manifest removal rules for storage, overlay, and vibration. |
| Navigate from Explore to the simulated screen failure and recover using Retry or Back | iPhone 17 simulator, iOS 26.3.1, and Pixel 9 emulator, Android 16, with SDK 58 Expo Go | Passed after dismissing Expo’s development overlay. Retry reopened Demo controls, and Back with reduced motion returned to the catalog. iOS confirmed that Retry preserved the selected mock viewer and separately passed the typed catalog retry. On Android, the disabled sitemap link opened the unavailable screen. |

On 29 November 2026, `npm run check` passed all 12 tests and the quality checks. Jest’s resolved config mapped `@/` to `src/` from `tsconfig.json`. ESLint rejected eight forbidden import samples, including relative, aliased, and dynamic imports, and accepted three controls covering service contracts, bootstrap composition, and test fixtures. The iOS and Android production JavaScript exports both passed. Explore displayed the mock catalog on the same iPhone 17 simulator and Pixel 9 emulator, and Android recovered from a typed catalog failure on retry.

`resale:root-module-ready` and `resale:first-catalog-layout` mark JavaScript layout timing around the shell and initial content. The interval begins after the root module loads. The startup baseline still needs at least five cold and warm runs from process launch to useful content on the reference iPhone and low-end Android phone, using release-like builds. VoiceOver, TalkBack, and large-text acceptance also remain open on physical devices.

## M1 discovery verification

Recorded 30 November 2026 with Expo SDK 58.1.0. The first-layout name is retained for diagnostics and now marks the first listing card layout in Explore.

| Command or scenario | Environment | Outcome |
| --- | --- | --- |
| `npm run check` and `git diff --check` | Local macOS workspace | Passed repository guard, formatting, lint, types, and all 19 tests. Coverage includes search and filter return, typed browse retry, stale response cancellation, cursor scope, save confirmation and cancellation, save retry, remove, persona ownership, reset, an unavailable direct link, and the missing-photo fallback. |
| `npm run bundle:check` | Local macOS workspace | Both production JavaScript bundles exported with the five local fixture photos. |
| Browse and open listing details with normal motion | iPhone 17 Pro simulator, iOS 26.3, Expo Go 58.0.7 | Visually checked Explore and the camera detail, including matching photo crop and readable price, condition, location, and seller. Detail used a direct link, so this checked the fallback entry. |
| Large text, missing photo, unavailable direct link and guest Saved entry | Same iPhone simulator. System text size set to accessibility extra extra large. | Visually checked the fallback routes. The final production-mode check opened the portable radio with Reduce Motion enabled and displayed its image placeholder, title, and price. Restored the original simulator settings. |
| Full-motion detail, save cancellation, confirmation, remove and Back | Pixel 9 emulator, Android 16, Expo Go 58.0.6 | Opened details from Explore, cancelled with Android Back, signed in as Ada, confirmed the save, then removed it from Saved. After filtering to Electronics and scrolling to the headphones, Android Back restored the same camera and headphone card bounds. |
| Keyboard search, missing photo, Reduce Motion and large text | Same Android emulator and Expo Go with a production-mode JavaScript bundle | Entered and submitted “radio”, opened the placeholder photo detail, and confirmed the query stayed in Explore after Android Back. With transition scale set to zero, the camera detail, Save control, and system Back stayed usable. At 1.5× font scale, opened the camera from Explore and checked that the title, price, Save control, and item metadata were readable. Restored the original emulator settings. |

Physical reference-device acceptance remains open. Repeat Explore-to-detail in both directions with a release-like build on the reference iPhone and low-end Android phone. Record device, OS, build, fixture, motion setting, percentile frame times, and visible stalls. Verify VoiceOver, TalkBack, large text, focus return and interruption behavior on those devices. The M0 physical startup baseline remains a separate open comparison point.

## M2 marketplace verification

Recorded 30 November 2026 with Expo SDK 58.1.0.

| Command or scenario | Environment | Outcome |
| --- | --- | --- |
| `npm run check` and `git diff --check` | Local macOS workspace | Passed repository guard, format, lint, type checking, and all 26 tests. The two-persona route journey covers publication and retry, one incoming offer, post-closure reads, and the neutral unauthorized route. Other tests cover concurrent duplicate sends, a request closing during submission, cancelled draft discard, listing photo validation, listing closure, and reset. |
| `npm run bundle:check` | Local macOS workspace | Both production JavaScript bundles exported. |
| Native Wanted, request detail, draft sign-in, and unauthorized offer link | iPhone 17 Pro simulator, iOS 26.3, Expo Go 58.0.7 | Visually checked the Wanted feed and request details at standard text size. The draft sign-in and neutral unauthorized offers screen rendered at accessibility extra extra large with Reduce Motion enabled. Restored the original simulator settings. |
| Request draft and two-persona offer journey | Pixel 9 emulator, Android 16, Expo Go 58.0.6, full motion | Published a request as Ada, switched to Tola, sent an offer, and switched back to Ada to verify Tola’s offer and note. Android Back opened the dirty-draft confirmation, and Keep editing preserved the draft. |
| Fixture-photo listing publication and closure | Same Android emulator with transition animation scale set to zero | Published a listing with the oak stool fixture photo, opened its detail from the receipt, confirmed closure, and verified the closed state. Restored the original animation setting. |

The full two-persona interaction still needs an iOS native pass. Physical-device keyboard, VoiceOver, TalkBack, and focus checks also remain open. The M1 physical frame-timing gate remains separate.

## M3 mock pilot and trust verification

Recorded 30 November 2026 with Expo SDK 58.1.0.

| Command or scenario | Environment | Outcome |
| --- | --- | --- |
| `npm run check` and `git diff --check` | Local macOS workspace | Passed repository guard, formatting, lint, types, and all 33 tests. The journey suite covers guest safety access and return, listing and offer reports, one private receipt after ambiguous retry, block propagation, in-flight reads, prior-account navigation cleanup, and a fresh Explore after reset. It also covers the M1 listing-detail Save confirmation through guest sign-in. |
| Portable package checks | Separate source copy outside Git, with the installed dependencies linked for the check | Passed formatting, lint, types, and all 33 tests using the commands in the [mock pilot guide](MOCK_PILOT.md). |
| `npm run bundle:check` | Local macOS workspace | Both production JavaScript bundles exported. |
| Trust sign-in and invalid target | iPhone 17 Pro simulator, iOS 26.3, Expo Go 58.0.7 | Visually checked demo sign-in and neutral invalid-target recovery at accessibility extra extra large with Reduce Motion enabled. Restored the original settings. |
| Report, block, and two resets | Pixel 9 emulator, Android 16, Expo Go 58.0.6 | As Ada, reviewed and submitted a listing report with full motion enabled, then blocked Tola with transition scale set to zero. The blocked listing became unavailable, Back returned to Explore, and Sam’s desk lamp stayed visible. Both resets restored the guest Explore feed and seed camera. |
| `adb shell dumpsys gfxinfo host.exp.exponent framestats` | Same Android emulator with an Expo Go development bundle | The mixed trust and reset walkthrough rendered 987 frames. Android marked 192 as janky (19.45%). The reported frame times were 18 ms median, 65 ms p90, and 93 ms p95. The sample includes navigation and scrolling through Explore to reach Demo controls. |
| TalkBack reason selection | Same Android emulator with TalkBack bound and touch exploration enabled | The report form showed accessibility focus, and TalkBack activated a report reason and exposed its selected state. An emulator notification prompt interrupted the rest of the reader walkthrough. Restored the original accessibility settings. |

The complete iOS trust journey, VoiceOver, the full TalkBack walkthrough, and release-like profiling on the reference iPhone and low-end Android device remain open. The earlier M0 startup, M1 transition timing, and M2 iOS interaction checks retain their recorded status.

## M4 kickoff verification

Recorded 30 November 2026 against the existing M3 mock app. The pilot archive passed ZIP integrity validation. All 95 checked files across `app/`, `src/`, and the build configuration matched the workspace. The archive SHA-256 is `d681ddb1c0f7915ef54a75e32f672bd0089e3600c6172b7f7175291cf48b0b88`.

| Command or scenario | Environment | Outcome |
| --- | --- | --- |
| `npm run check` | Local macOS workspace | Repository guard, formatting, lint, types, and all 33 tests passed. Route-level tests cover the buyer-to-seller loop, unauthorized offers, report retry, block propagation, account switching, and reset. |
| `npm run bundle:check` | Local macOS workspace | Both production JavaScript bundles exported. |
| Guest startup, direct offer link, and direct listing report link | iPhone 17 Pro simulator, iOS 26.3, Expo Go development bundle | Explore rendered the seed camera. The offer link showed **Offers unavailable** with Back and no offer content. The listing report link showed **Demo sign-in** with the three simulated personas. Simulator input was unavailable for the full tap-through. |

Use the [facilitator guide](MOCK_PILOT.md#observation-and-synthesis) to capture internal rehearsals and moderated sessions separately. No participant findings were collected at kickoff.

| Open evidence | Next run |
| --- | --- |
| M0 startup and M1 detail transition | Use release-like builds on a designated iPhone and low-end Android phone. Capture cold and warm startup samples and feed and detail frame times using the [performance protocol](#performance-protocol). Repeat the detail journey with full and reduced motion. |
| M2 and M3 native interactions | Complete request publication, offer submission, buyer review, report retry, block propagation, and reset through the app on iOS. Verify that Back and persona changes preserve permitted browsing and clear private routes. |
| Accessibility and native usability | Complete VoiceOver and TalkBack journeys on physical devices. Record large-text layout, keyboard, focus return, announcements, and reduced-motion behavior for discovery, forms, and trust actions. |
