# Atlante design tokens

`tokens.json` is the canonical, human-reviewed source for shared design values. `schema/design-tokens.schema.json` defines its versioned JSON contract. Client repositories pin a reviewed copy and own their platform-specific generators; builds must not download tokens or contact Figma.

## Contract

- `schemaVersion` identifies the document contract. Version `1.0.0` separates primitive values from semantic aliases.
- Primitive values are grouped by `colors`, `spacing`, `radius`, and `typography`. Color values are six-digit hex strings; dimensions use Figma design units represented as `px`; typography records family, weight, size, line height, and letter spacing.
- Semantic colors provide both `light` and `dark` references. Semantic typography roles reference approved primitive metrics.
- Each alias is an object containing a dotted path, such as `{ "ref": "primitives.colors.light/bg" }`. The path names a primitive category and then its stable token ID.
- Each primitive records the Figma page node and its originating variable ID or text-style ID/name. The top-level `source` records the Figma file, page, and review date.
- The 30 approved color primitives and 15 semantic color roles are not the complete domain-label palette. Do not add domain-label mappings until all 20 shared identifiers have approved Figma values.
- `size/display` is retained as a source primitive, but has no semantic text-style mapping until Figma defines its complete typography metrics.
- Inter is font metadata only. No font binaries or license-approval evidence are present in this repository; do not check in binaries until the source and redistribution rights are verified and recorded.

## Updating tokens

1. Make the design decision in Figma first. Do not automate Figma-to-JSON synchronization.
2. Update `tokens.json` manually from the approved Figma variable or text style. Preserve its source IDs and record the Figma page node and review date.
3. Keep existing token IDs and meanings stable. Add new IDs when possible; do not silently repurpose an existing ID.
4. Run `npm ci`, `npm test`, and `npm run validate`. Include the source rationale in the change review so reviewers can compare the JSON value with the referenced Figma item.
5. After merge, clients may independently pin the source revision, adapt it to their platform, and verify generated-output freshness in their own CI.

## Compatibility

An additive value that preserves existing IDs and meanings is backward-compatible within the current schema version. Renaming or removing an ID, changing its type/unit/meaning, or changing alias semantics is breaking. A breaking change must:

1. Bump the schema major version and update the schema compatibility documentation.
2. Identify affected client snapshots and coordinate their migrations before the new contract is adopted.
3. Provide a migration mapping or explicit removal rationale, update fixtures, and pass repository validation.

Do not publish a breaking schema or token change while either client still relies on the old meaning. The Git commit containing the reviewed snapshot is the revision clients record when pinning it.

## Development

- `npm test` runs the validator and fixture tests.
- `npm run validate` validates the canonical `tokens.json` against the schema and checks aliases.
- The repository CI workflow runs both commands; Figma credentials or API access are not required.
