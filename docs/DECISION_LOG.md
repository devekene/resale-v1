# Decision log

Baseline dated 28 November 2026. **Confirmed** entries come from the owner’s request and design confirmation. **Proposed** entries are reversible working defaults for planning and early implementation. **Open** entries need an explicit selection before the listed trigger.

## Confirmed

| ID | Decision | Implication |
| --- | --- | --- |
| D01 | Mobile-first React Native and Expo | The primary app targets iOS and Android |
| D02 | Secondhand-first and demand-powered | Listings and wanted requests get distinct, discoverable journeys |
| D03 | Community-led national launch | Region and community influence discovery and seeding |
| D04 | Frontend baseline first, with mock services | Early frontend slices use synthetic data behind replaceable interfaces |
| D05 | Spatial, fluid, tactile, cinematic design with craftsmanship and continuity | Expressive visual and motion design must work with accessible alternatives and reliable performance |
| D06 | Initial delivery was Markdown only | The handoff preceded codebase setup. Superseded for M0 by D07 |
| D07 | Initialize React Native and Expo | Owner request on 28 November 2026 starts M0 |
| D08 | Start M1 discovery and continuity | Owner request on 30 November 2026 authorizes the M1 slice |
| D09 | Start M2 supply and demand loop | Owner request on 30 November 2026 authorizes the M2 slice |
| D10 | Start M3 mock pilot and trust | Owner request on 30 November 2026 authorizes the M3 slice |
| D11 | Kick off M4 | Owner request on 30 November 2026 starts post-M3 planning. See the [M4 kickoff](MILESTONES.md#m4-kickoff) |

## Proposed

| ID | Proposal | Why and when to revisit |
| --- | --- | --- |
| P01 | TypeScript, feature-oriented modules, and typed service ports | Makes route and contract changes reviewable. Revisit after the M0 skeleton exercises them |
| P02 | Explore, Wanted, Create, Saved, and Profile as the first shell concept | Gives demand a primary entry. Validate discoverability and tab density during M1 |
| P03 | Guest reads, mock session unlocks writes, deterministic two-persona loop | Demonstrates value quickly and tests role boundaries. Revisit before production identity design |
| P04 | Explore-to-detail is the first continuity prototype | Exercises content, navigation, and motion on one real journey. Use the device gate before expanding the effect |
| P05 | Proposed fixtures use Lagos, Abuja, and NGN | Concrete examples make discovery and currency formatting testable. Confirm market assumptions before field use |
| P06 | M0 through M3 define a mock pilot, ending at a viewable offer | Proves the differentiator before transaction complexity. Any later slice needs an owner decision |
| P07 | Start with small motion and accessibility budgets and measure both platforms | Gives M0 and M1 comparable evidence. Calibrate thresholds after recording reference-device baselines |
| P08 | Use the existing mock pilot for M4 evaluation preparation | Reuse the demo and facilitator guide so device and usability findings can inform the next feature decision. Revisit the scope with the owner after kickoff |

## Open

| ID | Decision | Resolve before |
| --- | --- | --- |
| O01 | Public brand name, logo, palette, font family and weights, voice, motion signature | Final brand tokens, splash, and cinematic onboarding |
| O02 | Expo SDK and React Native version pair, package manager, build and test tooling | Initial scaffold choices recorded in M0-01 |
| O03 | Expo Router or alternative, StyleSheet or NativeWind, UI primitives and icon source | Initial routing and styling choices recorded in M0-02. Icon source stays open until needed |
| O04 | TanStack Query, Zustand if needed, React Hook Form and Zod, and state/form implementation details | Adding those dependencies for a demonstrated need |
| O05 | Reanimated, Rive, Skia, SVG animation, or pre-rendered imagery for specific effects. Expo Image and FlashList if evidence supports them | Adding native dependencies or adopting custom effects. Compare on devices |
| O06 | First market, regions, community partners, category rules, eligibility, and rollout criteria | Any activity involving real users |
| O07 | Auth, persistence, matching, notifications, messaging, transactions, moderation operations, and backend contracts | The milestone that introduces each live capability |
| O08 | Companion web framework and public link strategy | Companion web work or production app links |

Expo and React Native are confirmed. Their versions, navigation, styling, data libraries, and native animation tools are individual implementation decisions. The earlier chat gives candidate tools and onboarding concepts to evaluate. See [Resale App Ideas](chatgpt-conversation://6b001222-6a48-83e9-8c6d-1cf4fbf7f921).

## M0 implementation choices

These are reversible scaffold choices made under the owner’s initialization request on 28 November 2026.

| ID | Choice | Alternatives and rationale |
| --- | --- | --- |
| M0-01 | Expo SDK 58.1, React Native 0.88.1, React 19.3, TypeScript 6.0, Node.js 24 LTS and npm 11. Expo CLI and Expo Go for local smoke runs, ESLint with Expo’s flat config, and Jest with `jest-expo` and React Native Testing Library for app checks. | The [stable Expo SDK](https://docs.expo.dev/versions/v58.0.0/) and its starter’s version pair provide a supported baseline. npm is bundled with the local Node installation and gives the project a single lockfile. Expo’s lint and test presets cover the native scaffold with version-matched tooling. See [run commands](../README.md). |
| M0-02 | Expo Router with a native stack in `app/`, React Native `StyleSheet` and primitives, and neutral semantic tokens. | Expo Router supplies file-based routes and native back handling with Expo’s entry point. A static `StyleSheet` works for the small shell with no additional styling dependency. Start with text-labelled controls and keep icon selection open. See [navigation](NAVIGATION.md). |
| M0-03 | The owner requested strict TypeScript, ESLint, and Prettier on 28 November 2026. Enable `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`, keep Expo’s ESLint rules, and pin Prettier 3.10.1 and `eslint-config-prettier` 10.1.9. | The TypeScript flags make missing lookup values and omitted optional fields explicit in typed service contracts. The standalone formatter keeps lint focused on code quality. Use single quotes to match the scaffold and a 100-column print width for React Native props. See [engineering conventions](ENGINEERING_CONVENTIONS.md). |
| M0-04 | The owner requested shared tokens, light/dark/system themes, motion, and centralized environment configuration on 28 November 2026. Use neutral palettes, session-only appearance overrides, native reduced-motion signals and stack animation, and one typed client config export. | System appearance is available immediately through React Native. `expo-system-ui` enables automatic appearance on Android native builds. The demo fade exercises the motion policy with the existing stack, and keeps animation library choices open under O05. Optional Expo environment values let the mock run with no setup. See [design](DESIGN_SYSTEM.md), [motion](MOTION.md), and [client environment](ENGINEERING_CONVENTIONS.md#client-environment). |
| M0-05 | The owner requested mock services, error boundaries, testing, security, performance strategy, and Git quality checks. Use the existing Expo Router, Jest, and in-memory mocks with local timing, native app config controls, Git hooks, and GitHub Actions. | Screen recovery preserves the shell and the mock adapter keeps deterministic state outside React. Local timing keeps measurements in the workspace. GitHub Actions is the initial CI target for this repository. Shared npm scripts support local runs and the workflow. See [verification](TESTING_PERFORMANCE.md), [security](SECURITY_PRIVACY_TRUST.md), and [engineering conventions](ENGINEERING_CONVENTIONS.md). |
| M0-06 | For the owner’s M0 closeout request on 29 November 2026, adopt one `@/` alias for `src/` and enforce the existing folder boundaries in ESLint. Place startup instrumentation in `src/diagnostics/` so it can be used from routes and features. | Expo Metro and the Jest preset already resolve TypeScript `paths`. One alias avoids separate tool mappings. ESLint resolves imports before checking layers, so changing an alias to a relative path preserves the same boundary. See [architecture](ARCHITECTURE.md#m0-repository-layout). |

The lockfile keeps Expo Router’s transitive React DOM and drawer peers on the SDK 58 template versions. Resale’s screens use the native stack and static styles.

## M1 implementation choices

Reversible choices made under the owner’s M1 request on 30 November 2026.

| ID | Choice | Rationale |
| --- | --- | --- |
| M1-01 | Explore owns search and inline category/region filters. Detail and Saved use the existing native stack. | A separate search route or tab shell would duplicate entry state at this scale. Keeping the Explore route mounted preserves query, filter selection and native list scroll on Back. |
| M1-02 | Use a screen-local demo sign-in dialog and preserve the current listing until the guest confirms or cancels. Keep saves in the mock composition per persona. | An in-place dialog preserves the listing and browse position. The mock store makes sign-in, save access, retry and reset reproducible without persisted user data. |
| M1-03 | Prototype photo continuity using native-driver React Native Animated transforms. Use native fades and a static reduced-motion route. | The existing stack can exercise the photo crop and geometry handoff with local fixture photos. Device evidence will determine whether to keep the prototype. The O05 native library choices stay open. |

## M2 implementation choices

Reversible choices made under the owner’s M2 request on 30 November 2026.

| ID | Choice | Rationale |
| --- | --- | --- |
| M2-01 | Explore links to Wanted and a Create chooser in the existing native stack. My activity contains the signed-in persona’s requests, listings, and sent offers. | The stack keeps navigation origins and discovery filters mounted. A single demo activity entry lets the buyer and seller switch personas and reopen records after closure. |
| M2-02 | Use screen-local drafts, native form controls, and one bundled photo per listing. Requests have a title, description, taxonomy, and optional budget. | The same form primitives support all three writes. Fixture media exercises listing previews without media access or uploads. |
| M2-03 | Keep write receipts and a deterministic clock in each mock composition. Freeze a submitted payload after an ambiguous response until an explicit retry or discard. | Retrying with the original operation key resolves the committed result without publishing or sending twice. Separate reads enforce buyer and sender access even after the request closes. |

## M3 implementation choices

Reversible choices made under the owner’s M3 request on 30 November 2026.

| ID | Choice | Rationale |
| --- | --- | --- |
| M3-01 | Use explicit safety actions on listing, request, and received-offer details. Keep reports and directed block records in the mock market. | The reviewed report and exact block confirmation give users a clear choice. The adapter checks target access and applies blocks in both directions to affected reads and writes. |
| M3-02 | Preserve safe browse routes on persona changes and discard restricted routes and reads. Reset starts with a fresh Explore and system appearance. | Participants can resume safe discovery work during a role switch, and moderators can repeat a session from a known baseline. |
| M3-03 | Package the runnable Expo source and moderated pilot guide. Defer the optional first-run intro. | Immediate entry keeps the study focused on discovery, offers, and trust while brand and intro choices stay open. |

## How to record a new decision

Add the date, status, decision owner or approval reference, choice, alternatives considered, reason, and affected documents. Link any measurement or prototype that supported the choice. Keep earlier decisions readable and mark superseded entries with the new ID.
