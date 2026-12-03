# Mock service contracts

Proposed frontend contracts for the mock pilot. These define service operations and user-visible behavior. API routes, network transport, and production policy will be agreed during backend integration. See [architecture](ARCHITECTURE.md) and [scope](SCOPE.md).

## M0 catalog and session

Explore calls `listCategories(signal?)` through the catalog service. The adapter returns Electronics, Home and living, and Books in fixture order. `slow-read` delays this read by 1.2 seconds, `empty-results` returns an empty collection, and `temporary-read` returns a typed `temporary` result on the next read and the normal fixture on retry. Changing the scenario creates a new adapter with a fresh retry counter. Explore aborts superseded reads and ignores late results. The adapter clears a canceled slow read’s timer and returns `aborted` with `retryable: false`.

Each [mock composition](../src/services/mock/createMockServices.ts) owns its viewer, scenario, and catalog adapter. The session service exposes `getViewer()`, `signInAs(personaId)`, and `signOut()`. Unknown persona IDs return `validation` and preserve the current viewer. Scenario changes preserve the viewer, and demo reset restores the default category fixture and guest viewer together. The category catalog is public for all mock viewers. Demo controls are available in development mode.

## M1 discovery and saves

- Explore browses public fixture listings. Search matches normalized words in the title and description. Category and region are optional exact filters. Browse returns newest-first pages and rejects a stale cursor for a different query or viewer. Explore restarts the first page on a cursor conflict.
- Catalog supplies category and coarse region choices. The slow, empty and temporary read scenarios apply to browse. Slow and temporary scenarios apply to detail reads. The temporary read failure is counted separately for categories, listing browse and listing detail.
- Signed-in demo personas can read and mutate their own saves. The M1 Saved port returns the complete small fixture collection in reverse save order. Mutations set the desired state explicitly and are idempotent. `temporary-save` rejects the first valid save mutation, leaving it available for retry. Scenario changes preserve saves. Demo reset clears saves, resets read and write faults, and restores the guest viewer.
- Five fixture listings have local synthetic images. The portable radio has an intentionally absent photo and Books has no seeded listings. Unknown or malformed IDs are unavailable. The fixture includes no personal or production data.

## M2 supply, requests, and offers

- Published listings and open requests enter their public feeds newest first. Listings use the existing catalog search. Wanted supports category and region filters with query- and viewer-scoped pagination. My activity returns complete fixture collections for the active persona’s listings, requests, and sent offers.
- Drafts validate title, description, category, region, and positive NGN values. Listing publication requires a condition and a bundled photo key. Budgets are optional, and the minimum cannot exceed the maximum. Offers allow a note and an optional published listing owned by the sender.
- Owners can close their listings and requests. Closed listings leave public discovery and Saved. A closed request leaves Wanted. Its requester can still read incoming offers, and each sender can reopen their response from My activity. Guests and unrelated personas receive unavailable states for private reads.
- Each actor can send one offer per request. The adapter derives the actor from the active demo session, rejects self-offers and late offers, and commits each write synchronously with its receipt. The same actor, operation and normalized payload can recover the receipt with the original key as long as they retain access. Reusing the key with changed inputs returns a conflict.
- `write-response-lost` commits the first successful listing publication, request publication, and offer submission, then returns a retryable result once per operation type. `closed-or-duplicate` closes the request immediately before the next otherwise eligible new offer. Actual duplicate sends, including concurrent calls, are rejected in every scenario. Reset restores fixtures, timestamps, counters, actors, saves, and operation receipts.

## M3 trust behavior

- `getSubject(target)` validates a signed-in viewer’s access to a listing, request, or received offer and exposes only its public alias and persona ID. Self-targets and private or blocked content are unavailable.
- `submitReport(target, input, operationKey)` records a reason and optional private note. The actor receives only an opaque receipt and recorded time. The **Lose the next report response** scenario commits once, then returns a retryable result. The same actor and payload can recover the receipt while the target stays visible.
- `blockPerson(personId, target)` revalidates the visible context and matching person. Repeating the actor’s block returns the existing acknowledgement. The relationship suppresses each party’s listings, requests, saves, and offers for the other. A sender cannot submit or replay an offer across that boundary. Unrelated accounts stay visible. Guests use the public catalog.
- **Apply the demo block between Ada and Tola** adds a fixture block. Reset clears blocks and reports, and resets their counters and operation receipts alongside the rest of the demo.

## Shared vocabulary

| Type | Fields and constraints |
| --- | --- |
| ID | String, opaque to features and scoped to its entity. Fixture IDs below are stable keys |
| Money | Integer minor units and currency code. Seed currency is NGN. Values must be positive and comparable only within the same currency |
| Location | Region ID and label plus optional community ID and label. No coordinates or addresses |
| Public person | ID and display alias. Mock viewer context contains a persona or guest |
| Item photo | ID, local asset key, and optional descriptive text. Never expose a private file path |
| Timestamps | ISO 8601 UTC strings. Fixtures and test scenarios use a controlled clock |
| Page | Ordered items and optional opaque next cursor. The cursor is tied to its viewer and normalized query |
| Result | Success with validated data, or a typed error with a safe message key and retryable flag |

## Entities and lifecycle

| Entity | Minimum fields | Pilot lifecycle and rules |
| --- | --- | --- |
| Listing | ID, seller, category, title, description, condition, price, photos, location, status, creation time | Draft stays in the feature. Publish creates `published`. Owner can close it. Closed listing leaves public discovery and saved results |
| Wanted request | ID, requester, category, title, description, optional budget min and max, location, status, creation time | Draft stays in the feature. Publish creates `open`. Owner can close it. Closed request leaves discovery and rejects new offers |
| Offer | ID, request ID, sender, amount, optional note and owned listing ID, status, creation time | Pilot has `sent` only. A sender can submit one response per request. Offers stay readable by their two parties after request closure, subject to block rules |
| Saved reference | Viewer ID, listing ID, saved time | Only the viewer reads or changes their saved list |
| Report receipt | Opaque receipt ID and recorded time | Report body lives in the private mock store. No report text appears in public projections or another persona’s view |
| Block relationship | Actor ID, other person ID, creation time | A block hides pairwise content and prevents interactions in both directions. The person who set it owns the relationship |

Proposed condition values are `like_new`, `good`, `fair`, and `for_parts`. Open the category policy before changing what can actually be listed. Validate stable taxonomy IDs, nonblank trimmed titles, a valid amount, at least one local fixture photo for listing publication, and request-budget bounds when present. If an offer links a listing, verify that it is published and owned by the sender. Budget is guidance during the pilot. Make a separate decision before enforcing a budget cutoff.

Public reads return the minimal fields for the screen. Derive actor identity from session context. Accept client-generated operation keys for publication, offer submission, and report submission. If the same actor retries the same operation with the same key and payload, return the original authorized outcome. Reuse with a changed payload is a conflict. A replay after a visibility change must still respect current access.

## Service operations

The signatures below omit the common result wrapper. Cursor and page size apply to collection reads. The scenario controller is injected through internal or test composition.

| Port | Operations and effects |
| --- | --- |
| Session | `getViewer()`, `signInAs(personaId)`, `signOut()`. Demo persona switching clears viewer-scoped state and restricted route history |
| Catalog | `listCategories()`, `listRegions()`. Stable fixture order and values |
| Listings | `browseListings(query)`, `getListing(id)`, `listMyListings(page)`, `publishListing(input, operationKey)`, `closeListing(id)` |
| Wanted | `browseRequests(query)`, `getRequest(id)`, `listMyRequests(page)`, `publishRequest(input, operationKey)`, `closeRequest(id)` |
| Offers | `sendOffer(requestId, input, operationKey)`, `listIncomingOffers(requestId)` for the requester, `getMyOffer(requestId)` and `listMyOffers()` for a signed-in responder |
| Saved | `listSaved(page)`, `setSaved(listingId, saved)`. Explicit desired state makes repeated writes safe. Removing a stale reference is allowed |
| Trust | `getSubject(target)`, `submitReport(target, input, operationKey)`, `blockPerson(personId, target)`. Actions validate a visible target. Blocking self fails. Repeat block is safe |

For public browse, filter by visibility, region, category, and normalized search where supported, then sort newest first with ID as tiebreaker. Listing filters can also include condition and price bounds. Paginate after filtering. Invalid or stale cursor returns a recoverable error so the UI can refresh the first page. Require a session for private reads and writes. A published record can be missing due to closure, deletion in a scenario, or a block. Return the same public unavailable response for records that should remain private. Ownership views can read their own closed records.

Closing is idempotent for an authorized owner. Serialize competing writes or enforce invariants atomically. If a request closes before a competing offer commits, reject the offer. Two simultaneous submissions from the same seller must create at most one offer. Block checks apply to both directions and all listing, wanted, saved, offer, and trust operations involving the pair. Perform the block check at write time too.

## Error and recovery

| Code | Expected UI behavior |
| --- | --- |
| `validation` | Keep input and show safe per-field guidance |
| `unauthenticated` | Offer mock sign-in with a safe return target |
| `not_available` | Show a neutral unavailable state for missing or inaccessible content |
| `conflict` | Refresh the record and explain a visible state change such as a closed request, duplicate offer, or stale cursor |
| `offline`, `temporary` | Keep the draft and offer retry. Use the original operation key when the prior result is uncertain |
| `unexpected` | Show generic recovery. Keep details and private data out of the interface and logs |

Service calls honor cancellation where supported. A read may be retried on a transient failure. Writes require an explicit user retry when the outcome is uncertain. Report and offer confirmation is shown only after a successful receipt.

## Scenarios and reset

Use a fixed seed clock and three mock personas. Keep fixture images local and reset to the same seed for tests and demos.

| Stable fixture ID | Seed contents |
| --- | --- |
| `person_buyer`, `person_seller`, `person_other` | Public aliases Ada, Tola, and Sam |
| `listing_camera` | Published by seller in Lagos. Compact camera, good condition, 8,500,000 minor units (₦85,000), one fixture photo |
| `listing_lamp` | Published by other persona in Abuja. Desk lamp, fair condition, 1,200,000 minor units (₦12,000), one fixture photo |
| `request_chair` | Open request by buyer in Lagos for an office chair. Budget 4,000,000–6,000,000 minor units (₦40,000–₦60,000) |
| `request_closed` | Closed request by buyer. Available in the buyer’s owned view |
| `category_books` | Category with no seeded listings or requests |

Seed no offer for the open request. The buyer and seller journeys can create new records independently of the seed.

| Scenario | Expected evidence |
| --- | --- |
| `happy-path` | Guest opens the camera, seller creates a listing, buyer publishes a request, seller offers, and buyer sees the one incoming offer |
| `empty-results` | Query returns an empty page with a clear recovery action |
| `slow-read` | Fixed delayed response shows a bounded loading state. Navigation away ignores stale results |
| `temporary-read` | First targeted read fails, retry succeeds |
| `write-response-lost` | Publish, offer, or report commits once. Retry with the same key returns the result without a duplicate |
| `closed-or-duplicate` | Concurrent close or duplicate submission yields the intended state without phantom offers |
| `blocked-or-forbidden` | Other persona cannot fetch incoming offers. Block hides previous contact and affected records. Unrelated records remain visible |
| `report` | A visible target produces a simulated receipt. Report details stay private across persona changes |

Reset restores seed data, the fixture clock, guest identity, retry counters, operation keys, and app cache. Define a separate reset for any device-local intro preference. Keep fault injection predictable and scoped to the target operation.
