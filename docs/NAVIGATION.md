# Navigation and screen map

This is a proposed route map independent of the router choice. Route patterns below are logical internal paths. See [decision log](DECISION_LOG.md) for unresolved routing and public-link decisions.

## M0 routes

- `/` replaces the entry with public `/explore`. Explore reads the mock category catalog as a guest on each fresh launch.
- `/internal` is available in development mode from **Demo controls**. It returns to the existing Explore screen after changing the scenario or resetting the demo. A direct entry can return to Explore. The release stack protects this route.
- Unmatched routes show **Page unavailable** and offer back navigation or a return to Explore. A screen render failure offers a retry on that route plus the same safe return path. A root layout failure offers an app retry. Demo controls includes a simulated render failure for exercising screen recovery.
- Startup and public routes use instant screen changes. The development-only Demo controls route uses a native fade with full motion and an instant change with Reduce Motion. Expo’s native back behavior and visible return controls support the available journeys.

## M1 routes

- Public `/explore` contains listing search and inline category and region filters. Opening a result pushes `/listings/:listingId` and leaves the original list mounted. Back preserves the search, filters, and native list position.
- Public `/listings/:listingId` reads the current listing by ID after validating the route value. Unavailable or malformed IDs show a generic fallback. A direct link uses Explore as its safe return.
- `/saved` is accessible from Explore and shows a demo sign-in entry to guests. Saved results come from the current demo persona. Back from details opened there returns to Saved.
- A guest Save opens an in-place demo sign-in dialog. Cancellation keeps the current screen. Selecting a persona presents a separate explicit confirmation for the same listing before writing. The dialog’s native system Back action cancels when there is no write pending. Sign-out is available on Explore. Development-only Demo controls also support switching personas and resetting the fixture.

## M2 routes

- Explore opens public `/wanted` or the `/create` chooser. Wanted filters open requests by category and region. Opening a request or starting a draft keeps the originating stack route and filters mounted.
- The static `/listings/new` and `/wanted/new` routes open the listing and request drafts. The dynamic `/wanted/:requestId/offer` route opens the seller’s draft. Each shows demo sign-in for a guest, then returns to the intended draft after choosing a persona. Back restores the origin. With unsaved changes, leaving asks for confirmation.
- A publication receipt links to its new detail route and replaces the completed draft. A sent-offer receipt returns to the request. Deep links use a safe Wanted or Explore origin when a previous route is unavailable.
- `/my-activity` opens from Wanted and Create. Signed-in demo personas can switch accounts and open their owned listings, requests, and sent offers. Sign-out returns to Explore. Owned records remain readable after closure.
- `/wanted/:requestId/offers` displays incoming offers for the request owner. A seller’s response appears on their request detail and is reachable from My activity after the request closes. Other personas and guests see a neutral unavailable state on the incoming route.

## M3 safety and account switches

- Listing, request, and received-offer details link to `/safety` with an action, target type, and validated opaque ID. Guests resume the action after demo sign-in. The adapter rechecks access before displaying the form or confirmation. An inaccessible target shows a neutral unavailable state.
- Report review preserves the selected reason and optional note. An ambiguous response keeps the submitted draft for explicit retry. Completing a report returns to its origin. Completing a block revalidates the origin, which may become unavailable or may show only the remaining offers.
- Switching between signed-in personas removes old detail, draft, Saved, and offer routes. Explore, Wanted, Create, and an active account switcher stay available. Signing out from My activity returns to Explore. An initial guest sign-in keeps the protected action and origin. Reset clears the stack and returns to a fresh guest Explore.

## Entry

| State | Destination |
| --- | --- |
| Fresh launch | Recoverable boot, then a skippable intro or welcome entry when the intro is in scope |
| Returning launch | Requested valid internal destination or last available safe tab after boot |
| Protected action from guest route | Mock sign-in screen. After success return to the origin and restore the intended action or draft when safe |
| Sign-out or mock persona change | Reset restricted history and viewer-specific state. Return to a safe discovery route |

Intro skip and completion enter the same app shell. A valid internal link remains pending through intro and sign-in. After sign-in, recheck access and ask the user to confirm any protected write. Cancelling sign-in returns to the origin.

## Proposed shell and stack

| Destination | Example path | Access and purpose |
| --- | --- | --- |
| Explore | `/explore` | Public listing discovery and entry to search, filters, and Wanted |
| Search and filters | In `/explore` in M1 | Public, preserves query and scroll on detail return. Revisit a dedicated search route if the flow needs it |
| Listing detail | `/listings/:listingId` | Public if published and visible. Owner can access a closed item from My listings |
| Wanted | `/wanted` | Public open requests by region and category |
| Request detail | `/wanted/:requestId` | Public if open and visible. The requester and existing offer senders can reopen after closure |
| Create | `/create` | Opens a chooser for List an item or Post a request. Writes use the mock session |
| Listing or request draft | `/listings/new`, `/wanted/new` | Signed-in. Back warns of discarded changes if the draft is dirty |
| Offer draft | `/wanted/:requestId/offer` | Signed-in eligible responder. Block self-offers, duplicates, closed requests, and blocked pairs at the service |
| Incoming offers | `/wanted/:requestId/offers` | Request owner only. Sender can see their own response on request detail |
| Saved | `/saved` | Signed-in. Guests see the sign-in entry |
| Owned content | `/my-activity` in M2 | Signed-in demo account and owned objects. Guests see the sign-in entry |
| Report or block | Context action from a visible listing, request, or received offer | Signed-in. Use a confirm step for block and an accessible return path |

Treat Create as an action in the shell and preserve the active tab when dismissing it. Keep independent tab history where the router supports it. Back from a detail opened inside a tab returns to its origin, including scroll, filters, and search. A direct entry with no originating screen returns to Explore or Wanted as appropriate.

Use IDs in route state and fetch the current permitted view. Validate ID shapes, route names, and action scope. Reserve static segments such as `new` before dynamic matching. Missing, unavailable, or unauthorized records show a neutral unavailable state with a way back. Never expose an inaccessible title or metadata while the route resolves.

Respect native back and safe areas. Label tab selection and sheet controls for screen readers. Give sheets a labelled close action and restore focus to the opener when it remains available. See [motion](MOTION.md) for detail continuity and fallback.
