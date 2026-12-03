# Proposed milestones

Start at M0 when frontend implementation is authorized. M0 is the first code deliverable. Brand exploration can inform prototypes, and final art can land after the identity is approved. Progress through milestones by exit evidence.

| Milestone | Deliverable | Exit evidence |
| --- | --- | --- |
| M0 · Frontend foundation | Expo scaffold, routing shell, neutral tokens, mock composition with reset, local mock session, core screen states, project checks | Document tooling decisions. Boot on iOS and Android. Exercise one mock catalog read and a typed failure or retry through the app. Run lint, types, and available tests. Capture the first startup baseline on the reference devices and record the run conditions |
| M1 · Discovery and continuity | Explore, search and filters, listing detail, saves, and one detail transition prototype | Guest finds an item and returns with search and scroll preserved. Save gating and recovery work. Exercise fallback and full motion on both reference devices and record frame timings. Verify image, empty, slow, and large-text states |
| M2 · Supply and demand loop | Listing and request creation with fixture media, Wanted discovery, offer submission and incoming view | Two personas complete the core path from publishing a request to viewing a response. Exercise closed request, duplicate response, retry after ambiguous write, and unauthorized access |
| M3 · Mock pilot and trust | Report, block, account-switch cleanup, optional neutral first-run intro, demo package and community pilot evaluation plan | Repeatable reset and the mock journey suite. Profile device behavior, confirm screen-reader and reduced-motion paths, and verify trust states across accounts. Document which community or category hypotheses the mock pilot can test |
| M4 · Mock pilot evaluation (proposed scope) | Rehearse the existing mock journeys, collect outstanding device evidence, and prepare moderated evaluation | Review M0–M3 acceptance evidence on the reference devices. Run approved moderated mock sessions and summarize task completion, recovery, and trust expectations. Record the owner’s decision on the next product slice |

Trust and accessibility apply in every slice. M3 adds their complete mock flows and pilot evidence. The initial shell and provisional design tokens take priority over final splash art. After M1, keep the expressive detail prototype only if it passes the reference-device gate.

## M4 kickoff

The owner requested M4 kickoff on 30 November 2026. The roadmap calls for evaluating the mock pilot before choosing a new product slice. Kickoff covers internal evaluation preparation and verification of the existing app. The M4 scope above is a working proposal. Participation, rollout, and live-service decisions remain open in the [decision log](DECISION_LOG.md).

1. Rehearse the [facilitator script](MOCK_PILOT.md#facilitator-script) with the M3 package. Use its archive checksum to identify the app and reset between scenarios. Record dry runs separately from participant observations.
2. Continue the [native evidence](TESTING_PERFORMANCE.md#m4-kickoff-verification) for startup, detail motion, marketplace and trust interactions, and accessibility. Review the M1 photo transition against the physical-device measurements before deciding whether to keep it.
3. Use the [observation and synthesis guide](MOCK_PILOT.md#observation-and-synthesis) for approved moderated sessions. Review the evidence with the owner and record whether to iterate the mock journeys or scope a subsequent slice.

The kickoff has started. Device acceptance, participant results, and the next feature decision are pending.

## M3 status

The owner authorized M3 on 30 November 2026. The mock app has reporting, two-way blocking, account-history cleanup, and a repeatable reset. The [pilot guide](MOCK_PILOT.md) defines the walkthrough and community and category hypotheses. The milestone remains open for native interaction, screen-reader, and reference-device evidence documented in the [verification log](TESTING_PERFORMANCE.md#m3-mock-pilot-and-trust-verification).

## M2 status

The owner authorized M2 on 30 November 2026. Listing and request creation, Wanted discovery, and the buyer-to-seller offer loop are implemented behind mock services. The full iOS-native interaction pass and physical-device accessibility checks remain open. See the [M2 verification log](TESTING_PERFORMANCE.md#m2-marketplace-verification).

## M1 status

The owner authorized M1 on 30 November 2026. The discovery journey, demo saves, and photo transition prototype are implemented. Acceptance remains open for release-like physical iPhone and low-end Android verification, including frame timings and accessibility settings. See the [M1 verification log](TESTING_PERFORMANCE.md#m1-discovery-verification).

## M0 closeout

As of 29 November 2026, the foundation implementation is complete. M0 acceptance remains open for the physical-device startup baseline. See the [verification log](TESTING_PERFORMANCE.md#m0-foundation-verification).

| Exit evidence | Status |
| --- | --- |
| Tooling and directory decisions | Recorded in the [decision log](DECISION_LOG.md). TypeScript, Metro, Jest, and ESLint share the `@/` alias. ESLint enforces the M0 layer boundaries. |
| iOS and Android startup and mock catalog | Explore opened on the iPhone 17 simulator and Pixel 9 emulator. The Android typed failure and retry passed on the final foundation revision. |
| Project checks and build inputs | Lint, type checking, formatting, the repository security guard, all 12 tests, and both production bundle exports passed locally. Git hooks are active in this clone. Hosted CI still needs a GitHub run when a remote is configured. |
| Reference-device startup baseline | Pending release-like cold and warm measurements on the reference iPhone and low-end Android phone. No physical Android device was connected at closeout. Physical-device accessibility checks also remain open. |

## M0 work order for the first coding agent

1. Review O02 and O03 in the [decision log](DECISION_LOG.md). Record the approved or delegated scaffold choices and their compatible versions. Use one package manager and lockfile.
2. Add the project shell, launch and fallback path, and a minimal Explore entry. Compose the mock services outside the screens and provide a repeatable internal reset.
3. Wire a small catalog fixture through one screen with loading, content, failure, and retry. Keep mock persona access and branding easy to replace.
4. Document local run and check commands, then run both platforms. Record device and platform evidence according to [testing and performance](TESTING_PERFORMANCE.md).
5. Hand off the running skeleton and any open M0 acceptance evidence before expanding feature scope.

## After the mock pilot

Evaluate in moderated sessions and use the findings to choose the next authorized milestone. A live pilot needs approved eligibility, category and moderation rules, real service contracts, and rollout ownership. See [trust readiness](SECURITY_PRIVACY_TRUST.md). Backend integration, web, notifications, messaging, and transactions each need a scoped decision before implementation.
