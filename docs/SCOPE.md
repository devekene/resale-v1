# Scope

## Current deliverable

The owner requested the React Native and Expo initialization on 28 November 2026 and authorized M1 through M3 on 30 November 2026. M3 adds reporting, blocking, account-switch cleanup, and the repeatable mock demo and [pilot guide](MOCK_PILOT.md). Future route names, mock schemas, and reference budgets remain proposed unless the [decision log](DECISION_LOG.md) labels a choice confirmed.

The owner requested the [M4 kickoff](MILESTONES.md#m4-kickoff) on 30 November 2026. Evaluation preparation uses the current mock journeys. The next product slice depends on pilot findings and the owner's scope decision.

## Proposed frontend slices

| Slice | Included |
| --- | --- |
| Foundation | Expo app skeleton for iOS and Android, navigation shell, neutral semantic tokens, core UI states, mock session, mock services, deterministic fixtures, accessibility and timing hooks |
| Discovery | Explore, listing search, categories and filters, listing detail, signed-in saves, and a coarse region or community filter |
| Supply | Draft and publish a listing with fixture photos, price and condition, then view or close an owned listing |
| Demand | Draft and publish a wanted request, see requests by category and region, submit an offer against one, and let the requester view incoming offers |
| Trust and identity | Mock buyer and seller personas, ownership checks in the mock service, reporting from relevant surfaces, blocked interaction states, and privacy-conscious profile display |
| First-run experience | Fast entry and a skippable intro. Concept and motion tests can use neutral assets. Final splash art, logo animation, and expressive typography follow brand approval |

## Mock pilot boundary

The proposed pilot ends when a buyer and seller can complete the core journeys through viewing a response. Offer acceptance, payment, settlement, delivery, and reviews require separate product and trust decisions. Keep live chat, push notifications, automatic matching, escrow, moderation operations, real identity, analytics, and backend integration for separately authorized milestones. Fixture views can demonstrate matching or an alert when explicitly scoped. The core pilot works without either.

## Community rollout shape

National launch and local participation can coexist. Design for multiple regions and let users control their browsing context. Seed the pilot with small community cohorts in selected regions to test whether demand receives responses. Treat community as a discovery context in the app until the product needs membership, governance, or a social feed.

Use Lagos and Abuja as proposed synthetic pilot fixture regions. Nigeria and NGN are working assumptions based on the discussion’s examples. Confirm country, currency, categories, communities, outreach, and moderation coverage before a real rollout. A complementary website for shared links, discovery, and support remains later work. The mobile demo can exercise internal links without a public web surface.
