# AGENTS.md

## Project direction

Build Resale as a mobile-first React Native and Expo app for iOS and Android. The product is secondhand-first and demand-powered. A buyer can post what they want and sellers can respond with relevant offers. Plan a national launch led by communities. Use mock services for frontend work. Treat spatial design, visual continuity, tactile feedback, and cinematic storytelling as part of the product, with accessible controls and measured performance.

## Before changing code

- Read [scope](docs/SCOPE.md), the active [milestone](docs/MILESTONES.md), and the [decision log](docs/DECISION_LOG.md). Use the linked documents for slice-specific details.
- Confirm whether the task authorizes implementation. When starting the frontend, take M0 first. Use neutral, replaceable brand assets and tokens while identity work is open.
- Follow confirmed decisions. Treat proposals as working defaults where labeled. Record the rationale for any reversible choice you adopt. Keep open choices open until the product owner confirms them or explicitly delegates the decision.
- Update affected docs when changing a route, access rule, service contract, fixture behavior, or milestone gate. Surface any conflict that affects user data, pilot scope, or the approved product direction.

## Implementation guardrails

- Put route composition, feature logic, reusable UI, and service adapters in their respective layers. See [architecture](docs/ARCHITECTURE.md) and [engineering conventions](docs/ENGINEERING_CONVENTIONS.md).
- Read and mutate marketplace data through service interfaces. Keep fixtures in the mock adapters. Use deterministic scenarios for failure, retry, and access checks. See [mock contracts](docs/MOCK_CONTRACTS.md).
- Keep app entry, navigation, and core actions usable with reduced motion, large text, and screen readers. Use accessible action alternatives for gestures. Measure expressive motion on physical Android and iOS devices. See [design](docs/DESIGN_SYSTEM.md), [motion](docs/MOTION.md), and [testing and performance](docs/TESTING_PERFORMANCE.md).
- Use fictitious identities, photos approved for use, and coarse location. Keep secrets and private content out of fixtures and logs. Simulated identity, moderation, messaging, and offer handling must be clear in the demo. See [security, privacy, and trust](docs/SECURITY_PRIVACY_TRUST.md).
- Preserve the originating route and state when opening details, returning from an interrupted action, or falling back from an invalid link. See [navigation](docs/NAVIGATION.md).

## Definition of done

- The slice works from its normal entry point, including back navigation and relevant empty, loading, error, retry, and permission states.
- Run the project checks and scenarios that cover the change. Record the command or scenario, outcome, device where relevant, and anything that still needs verification.
- Confirm full motion and reduced motion for affected journeys. Verify Android and iOS behavior before claiming platform acceptance, and distinguish simulator evidence from physical-device results.
- Keep the change within its approved milestone. Mark the milestone complete only when its stated acceptance evidence exists.
