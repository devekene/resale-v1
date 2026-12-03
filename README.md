# Resale

Resale is the working name for a mobile-first marketplace where people can discover secondhand goods or post what they want and receive offers. In the mock app, buyers can post requests, sellers can respond, and buyers can review incoming offers. Sellers can also publish listings using bundled demo photos. M3 adds safety actions and a repeatable pilot walkthrough.

## Run the app

Use Node.js 24.3 or newer in the 24 LTS line and npm. The app uses Expo SDK 58 and React Native 0.88.1. Local simulator runs need Xcode for iOS or Android Studio for Android, plus an SDK 58-compatible Expo Go client. See [Expo environment setup](https://docs.expo.dev/get-started/set-up-your-environment/).

```sh
npm ci
npm start
```

Use `npm run ios` or `npm run android` to open a simulator directly. On a physical device, use an SDK 58-compatible Expo Go client or a development build. App identifiers and signing are local development choices until distribution is scoped.

Open any listing as a guest to try Save. Choose a demo persona and confirm the save, then open **Saved** from Explore. In a development session, scroll to **Demo controls** at the end of Explore. Choose **Fail the next discovery read**, then select **Try again** on Explore to recover. Use **Fail the next save** for save retry and **Reset demo** to restore the guest and default fixture data.

To try the M2 loop, open **Wanted → Post a request**, choose **Ada**, and publish a request. Under **My activity**, switch to **Tola**, return to Wanted, and send an offer. Switch back to Ada, open the request from My activity, and choose **Incoming offers**. Use **Create → List an item** to publish a listing with a fixture photo. The two M2 scenarios in Demo controls exercise a lost response and a request closing during submission.

M3 adds report and block actions to listing, request, and received-offer details. Use **Reset demo** under Demo controls before each walkthrough. The [mock pilot guide](docs/MOCK_PILOT.md) contains the facilitator script, community hypotheses, and evaluation boundaries.

Under **Demo controls → Appearance**, select **System**, **Light**, or **Dark**. The app starts in System mode and keeps overrides for the current session. Toggle the simulator or device’s Reduce Motion setting to exercise the Explore-to-detail transition and its fallback.

## Environment variables

The mock app runs with an empty environment. To set an optional client value locally, copy [`.env.example`](.env.example) to `.env.local` and reload the app. Import the named `config` export from [`src/config.ts`](src/config.ts) and access settings as `config.googleApiKey`. That property reads `EXPO_PUBLIC_GOOGLE_API_KEY` and returns `undefined` when the value is unset or blank.

Expo embeds `EXPO_PUBLIC_` values in the client bundle. Use this namespace for client-safe values such as a restricted mobile SDK key. Keep private credentials on the server. See [Expo environment variables](https://docs.expo.dev/guides/environment-variables/).

## Project checks

```sh
npm run hooks:install
npm run check
```

`npm run check` runs the repository security guard, formatting, lint, type checking, and Jest. Use `npm run test:coverage` for coverage, `npm run bundle:check` for both native JavaScript bundles, and `npm run format` to apply Prettier. GitHub Actions runs the shared checks, runtime dependency audit, and bundle exports on pull requests and pushes to `main`.

To exercise the screen-level boundary, open **Demo controls → Test screen recovery**. Dismiss Expo’s development overlay if it appears, then press **Try again** or **Go back**. The mock viewer stays selected after screen recovery.

## Project documentation

Open [AGENTS.md](AGENTS.md) for repository instructions. Check [milestones](docs/MILESTONES.md) for acceptance evidence and the [decision log](docs/DECISION_LOG.md) for tool choices.

Use `@/` for cross-folder imports under `src/`, such as `@/ui/primitives`. The [folder map and dependency rules](docs/ARCHITECTURE.md#m0-repository-layout) are enforced by ESLint.

| Document | What it answers |
| --- | --- |
| [Vision and goals](docs/VISION_GOALS.md) | Why Resale exists and how to judge progress |
| [Scope](docs/SCOPE.md) | What belongs in the foundation, the mock pilot, and later work |
| [Architecture](docs/ARCHITECTURE.md) | Where code goes and how UI and data connect |
| [Engineering conventions](docs/ENGINEERING_CONVENTIONS.md) | How to make and review changes |
| [Navigation](docs/NAVIGATION.md) | Screens, access rules, and return paths |
| [Mock contracts](docs/MOCK_CONTRACTS.md) | Models, service behavior, state transitions, and fixture cases |
| [Security, privacy, and trust](docs/SECURITY_PRIVACY_TRUST.md) | Data boundaries, user protections, and launch dependencies |
| [Design system](docs/DESIGN_SYSTEM.md) | Visual roles, reusable components, and screen behavior |
| [Motion](docs/MOTION.md) | Choreography, fallbacks, and performance guardrails |
| [Testing and performance](docs/TESTING_PERFORMANCE.md) | What to exercise, measure, and record |
| [Milestones](docs/MILESTONES.md) | Build order and acceptance criteria |
| [Decision log](docs/DECISION_LOG.md) | Confirmed choices, proposals, and open questions |

Product direction comes from [Resale App Ideas](chatgpt-conversation://6b001222-6a48-83e9-8c6d-1cf4fbf7f921) and the request commissioning this baseline. The discussion records eight visual references and which ones it could identify indirectly. Design requirements here follow the principles the user confirmed. The proposed engineering details are starting points for implementation and review.
