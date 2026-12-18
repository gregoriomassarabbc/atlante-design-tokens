# Proposal

## Why

The web and mobile clients need one reviewed source for shared design values so their themes do not drift from Figma or from each other. A versioned, validated token contract will let clients pin reproducible snapshots while keeping runtime builds independent of Figma and the token repository.

## What Changes

- Define and document a small versioned JSON schema with primitive and semantic groups, explicit light/dark values, and semantic aliases to primitives.
- Add the approved shared Figma token data to the repository through manually reviewed changes; do not automate Figma synchronization.
- Validate token data and alias references, and fail repository checks for invalid data or unresolved aliases.
- Keep token names stable and additive; coordinate removals or renames as breaking changes.
- Keep platform-specific CSS and Kotlin generation in the consuming client repositories; this repository does not publish or run a shared client generator.
- Defer mappings for all 20 domain-label colors until Figma defines and approves each mapping. Do not include unlicensed Inter font binaries.

## Capabilities

### New Capabilities
- `design-tokens`: The canonical versioned token schema, reviewed Figma-derived data, stable token identifiers, and validation contract for client snapshots.

### Modified Capabilities
- None.

## Impact

- Affected areas in `atlante-design-tokens`: token schema and documentation, canonical JSON data, and repository validation checks.
- Web and mobile consume pinned snapshots and own their native adapters and freshness checks; no runtime service, API, or product data is introduced.
- No shared generator or automatic Figma integration is added.
