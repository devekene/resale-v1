# Engineering conventions

These conventions describe the M0 foundation. Record package and tooling decisions in the [decision log](DECISION_LOG.md).

- Use strict TypeScript at service and component boundaries. Handle missing values from indexed access and omit optional fields unless the type allows an explicit `undefined`. Validate untrusted route parameters, adapter input, and external data at entry. Keep feature types near their feature and put stable shared entities in the domain.
- Use descriptive feature vocabulary. A listing is supply, a wanted request is demand, and an offer is a response to a request. Reuse that vocabulary in routes, fixtures, UI tests, and copy.
- Put product logic and derived states in their owner. Move UI into shared primitives when a second use or a design-system requirement establishes the abstraction.
- Follow the [M0 repository layout](ARCHITECTURE.md#m0-repository-layout). Use `@/` for cross-folder imports and local relative imports for neighboring files. ESLint verifies the layer boundaries.
- Keep loading, empty, permission, and error states explicit. Every recoverable error should give the user a next action. Preserve draft fields when a recoverable write fails.
- Prevent duplicate taps while a mutation is pending. Keep the same operation key for a retry after an ambiguous outcome. Use a new key for a new intended mutation.
- Format money, dates, condition labels, and regions through shared formatters. Keep raw values canonical. Use text styles and semantic tokens on production screens. Mark temporary demo copy and assets in their source.
- Verify native behavior on iOS and Android. Put intentional platform differences near the platform boundary and document why users need them.
- Keep one package manager and lockfile. Document supported Node and SDK versions, setup, and check commands in the implementation README. Add dependencies when a current milestone uses them and record any native build impact.
- Make small changes tied to a slice and its acceptance criteria. In review, summarize the journey changed, the evidence, and unresolved checks. Keep cleanup scoped to work that supports that slice.

## Commands to establish in M0

Use the [README commands](../README.md#project-checks) for lint, type checking, formatting, and tests. ESLint runs Expo’s flat config with zero allowed warnings and rejects explicit `any` in TypeScript. Prettier covers JavaScript, TypeScript, and JSON, excluding generated output and the npm lockfile. Keep the quick checks runnable in CI with the npm lockfile.

Install the checked-in hooks once per clone with `npm run hooks:install`. Pre-commit checks staged whitespace and the Git index for credential material. Pre-push runs the local quality checks against the working tree. GitHub Actions runs those checks on the checked-out revision, audits runtime dependencies, and exports both platform bundles. Put Jest unit and component tests in `src/`. Use the Expo Router test harness for route recovery and `npm run test:coverage` for a local coverage report.

## Client environment

Declare client environment inputs in [`src/config.ts`](../src/config.ts) using static `process.env.EXPO_PUBLIC_NAME` references so Expo can inline them. Export normalized values as camelCase properties of `config`. App code imports that object. Declare each supported input in [`.env.example`](../.env.example) with a placeholder or blank value, and keep actual `.env` files local. Treat the bundled values as public and keep server credentials on the server. The mock composition has no required environment variables.
