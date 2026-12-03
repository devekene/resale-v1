# Frontend architecture

Resale uses Expo Router, strict TypeScript, and typed service ports. The M0 layout below defines where application code belongs. See [decision log](DECISION_LOG.md).

## M0 repository layout

```text
app/                     Expo Router entry points and composition
src/
  bootstrap/             App providers, service composition, and recovery screens
  config.ts              Typed client environment configuration
  diagnostics/           Local performance instrumentation
  features/
    discovery/           Explore and its catalog state
    demo/                Internal scenario, persona, appearance, and recovery controls
  services/
    contracts/           Service interfaces and result types
    mock/                Fixtures, scenarios, session and in-memory state
  ui/                    Tokens, primitives, component states, motion helpers
docs/                    Product, engineering, and verification decisions
scripts/                 Repository checks and hook setup
```

Route files compose screens and parse route parameters. Features own screen logic and data orchestration. Shared UI consumes typed props and tokens. Services own I/O, filtering, pagination, access checks, and mutation behavior. Compose adapters at the app boundary and inject them into the features. Keep the domain independent of UI, router, storage, and transport.

**Data path** · Route → feature screen → feature data hook or controller → service interface → mock adapter.

In M1, `src/domain/listing.ts` holds listing values and formatters. Discovery owns the virtualized Explore feed, listing detail, Saved, and the in-place save flow. The mock composition owns listings, the session, and save storage. The feature maps synthetic photo asset keys to bundled files, keeping React Native image sources out of service contracts.

M2 adds the Marketplace feature for Wanted, drafts, offer response and My activity. Domain helpers normalize money and validate marketplace IDs. Shared feature hooks handle cancellable requests and public feed pagination. The mock market owns listing and request lifecycles, private offer access, and write receipts. Successful mutations refresh mounted views through the existing provider.

M3 adds a Trust feature and service contract. The mock market houses private report receipts and block relationships. Visibility checks run before returning data and before writes. A scoped privacy revision clears old detail and offer results. Public feeds filter retained pages immediately while refreshing, and the root stack drops the prior persona’s restricted history.

Use `@/` for imports across folders under `src/` and from routes into `src/`. Keep `./` imports for files beside each other. Expo Metro, TypeScript, Jest, and ESLint resolve `@/` from the same TypeScript config.

`npm run lint` enforces dependency direction on production modules. Source modules cannot import routes. Routes and features use service contracts, with adapters composed in `src/bootstrap`. Features receive dependencies from the route or shell. Shared UI and services stay independent of feature code and app composition, and service contracts stay independent of adapters. The checks resolve aliases and relative paths to the same files. Tests live under `src/` and can cross these boundaries to exercise routes and inject fixtures.

Use `src/domain/` when shared marketplace types or invariants appear. Add feature folders or an `assets/` directory when an approved slice needs them.

## State ownership

| State | Owner and lifetime |
| --- | --- |
| Listings, requests, offers, saves, reports, and blocks | Service owns canonical records. Async UI state belongs in a query layer or feature data hooks |
| Identity and app preferences | Session and preferences providers, with minimal storage as required |
| Form data, draft preview, transient feedback | Feature or screen, isolated by persona. Document any persistence before adding it |
| Search and filters | Route or feature. Cache by normalized query, region, and viewer where results differ |
| Animation and gesture values | Component or its motion layer. Keep animation updates out of marketplace state |

Choose a single authority for each state. On sign-out or persona switch, clear viewer-scoped caches, pending mutations and intents, and restricted routes before rendering the new identity. Ignore late responses tied to the previous session. Scope saved-item queries by identity. Keep a request and its visible offer list consistent after a successful submission.

## Boot and environments

- Render a useful shell after required local initialization. Resolve mock session and entry routing before displaying protected content. A local initialization error leads to a recoverable state.
- Use one explicit mock composition with predictable scenarios. Keep fake persona switching and error toggles behind test or internal-demo entry points. Package synthetic assets locally where feasible.
- The M0 composition owns in-memory catalog and session state and publishes snapshots to the app provider. Features consume service interfaces. Route recovery keeps the theme, session, and navigation shell mounted. Startup recovery mounts a fresh shell.
- Provide a reset that clears changes and restores the selected seed. Make the demo repeatable from a clean launch. If M0 includes persisted intro completion, document its storage and reset separately.
- Keep service shapes independent of transport. When a live API is approved, add its adapter and map validation, errors, and DTOs at the boundary. Revisit contracts with backend and trust owners before that work.
