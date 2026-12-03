# Security, privacy, and marketplace trust

## Frontend and mock boundaries

- Seed fake personas, synthetic or approved item media, and city-level or community-level location. Use public aliases for display. Keep coordinates, home addresses, contact details, IDs from real accounts, and credentials out of fixtures and route parameters.
- Keep diagnostics free of message and report text, precise locations, and session secrets. Use opaque IDs, operation names, and coarse error classes when diagnosing a demo failure.
- Use allowlisted internal link destinations and validate IDs. Treat user-generated text as text. If introducing external content later, validate allowed schemes and hosts explicitly and avoid arbitrary WebView navigation.
- Label demo-only sign-in, publishing, offers, and reports clearly. After a simulated report, say it was recorded for the demo. Production moderation messaging depends on actual processing.
- Enforce actor and object rules in adapters as well as screen affordances. Own-item actions belong to owners. Offer details are visible to sender and requester. Report records are private. Match reset and persona-switch behavior to the [mock contracts](MOCK_CONTRACTS.md).
- Apply block in both directions for signed-in reads and writes between the pair. A guest has no identity to apply a pairwise rule to. Hide saved references and past offer content from the other party after a block. Keep unrelated marketplace activity available. Remove restricted cached content immediately after a block, with neutral copy for inaccessible records.

## M0 enforcement

- The mock catalog is public and the demo identity is in memory. The internal route is protected outside development. The generated router sitemap is disabled. Startup and screen recovery display generic copy. Expected service failures use typed codes.
- The managed iOS config keeps App Transport Security enabled and allows local networking for development. The managed Android manifest removes the template storage, overlay, and vibration permissions. The M0 flow needs no runtime permission prompts. Verify the generated app configuration with `npx expo config --type introspect`.
- Keep actual environment and signing files outside Git. `npm run security:check` checks indexed paths, blank public environment template assignments, and plaintext private-key headers without printing key contents. Run the runtime dependency audit with `npm audit --omit=dev --audit-level=high`. The hosted workflow treats high and critical findings as failures.
- Performance measurements are local and use fixed event names. Before adding an external reporting service, define approved fields, collection purpose, retention, and access.

## Trust UX in the pilot

M2 checks ownership in the services for closure, linked listings, and private offer reads. Routes pass only validated record IDs. Each persona sees their own activity and offer history, and an unavailable incoming-offer route displays no request or offer contents. Drafts and writes stay in memory in the demo.

M3 records reports privately in the in-memory fixture. The acknowledgement identifies the record as simulated. Blocking revalidates the target, suppresses both sides of the relationship, and removes affected offer history and saved results from the active views. Account changes discard restricted navigation and invalidate private reads. The [mock pilot guide](MOCK_PILOT.md) defines the facilitator’s data and evaluation boundaries.

Show item condition, price, general location, and seller alias before a buyer decides what to do. Offer clear actions for reporting a misleading listing, prohibited item, suspected scam, or harassment. Show a reviewable report reason and optional note in a readable form. Blocking should explain its effect and be available from content associated with the other person. Reporters see an acknowledgement of their action. Their identity and report text stay outside marketplace views.

Avoid visual trust claims the UI cannot substantiate, including verified identity, guaranteed delivery, or protected payment. State when an item is closed or a wanted request no longer takes responses. Keep closed content out of public discovery.

## Decisions before a live pilot

| Area | Readiness evidence |
| --- | --- |
| Identity and access | Approved eligibility and onboarding policy, server-side authorization tests, secure credential handling and recovery, sign-out and data-clear behavior |
| Marketplace safety | Category and prohibited-item policy, staffed report queue, escalation, block and public-visibility rules, user support, and response ownership |
| Youth and contact safety | Decide who may participate, how private contact or meeting details are handled, and what support or safeguards apply if minors can join |
| User data | Inventory and purpose for profile, image, location, reporting, and telemetry fields. Review consent, retention, deletion, and access needs for the launch market |
| Device access and uploads | Request permissions at point of use, handle denial, limit media size and types, and strip location metadata before publication. Verify server-side checks |
| Communications and handoff | Decide what is allowed in messaging, notifications, and any payment or delivery flow. Exercise abuse and privacy scenarios as part of rollout |

A live adapter must enforce the same access rules at the server. A frontend route guard is a usability control, and a mock result demonstrates a product state. The live pilot needs documented trust and privacy acceptance before it handles real data.
