# Design

## Context

See `proposal.md` for motivation and `specs/design-tokens/spec.md` for the token contract. This repository currently contains only its OpenSpec configuration and empty spec/archive directories. The Figma source contains primitive and semantic color collections, spacing and radius values, and Graphite typography tokens. Web and mobile have separate local generators and consume pinned JSON snapshots.

## Goals / Non-Goals

**Goals:**
- Keep one human-reviewed, versioned data source with a small contract that both client generators can consume.
- Catch malformed values and broken aliases before token changes merge.
- Make token identifiers stable enough for clients to pin and adopt changes independently.

**Non-Goals:**
- Mirror Figma's document structure as the public data contract.
- Run client-specific CSS or Kotlin generators in this repository.
- Synchronize from Figma, publish a runtime service, or include unlicensed font binaries.

## Decisions

### Use a small, purpose-built JSON schema

Define `schemaVersion`, `primitives`, and `semantic` sections. Primitive entries carry typed values for colors, dimensions, and typography components. Semantic entries carry stable IDs and reference primitive IDs; semantic colors provide explicit `light` and `dark` references. Typography roles reference their font-family, size, weight, line-height, and letter-spacing primitives.

A Figma-mirror format would be easier to export initially but would make Figma naming and collection organization the cross-client contract. A full W3C Design Tokens format offers broader interoperability but adds scope beyond the two current consumers. The purpose-built schema keeps the contract readable and limits transformation in each client.

### Keep semantic aliases explicit and identifiers stable

Represent aliases as a small reference object (for example, `{ "ref": "color.graphite.900" }`) and use stable, namespaced token IDs. Validate all references and reject alias cycles. Additive tokens do not change existing meanings. Any rename or removal must be coordinated with both clients and include a migration and schema compatibility update.

Storing resolved values in every semantic token was considered simpler, but would duplicate values and allow the shared palette to drift.

### Review source changes manually

Store the canonical JSON and schema in the repository. Token updates are made as ordinary reviewed changes that identify the Figma source node and rationale. Do not build a Figma sync job or require Figma access in CI. The Git revision of the source snapshot is the provenance clients record when pinning a copy.

### Validate the source, not native adapters

Use a small repository validation command to parse the JSON against the documented schema, check primitive types and mode completeness, resolve references, and reject cycles. Run it in CI and include focused valid/invalid fixtures. A Node-based validator using JSON Schema validation is the recommended low-friction implementation; client-specific output generation remains in the clients.

### Gate incomplete or restricted assets

Include only approved Figma tokens. Do not create domain-label palette mappings until Figma approves all 20 existing identifiers. Keep font-family metadata separate from binary assets; add Inter binaries only after verifying redistribution rights. Clients can use their platform fallback stacks until then.

## Risks / Trade-offs

- [Two client-local generators could interpret the schema differently] → Keep the schema explicit, document examples, and use shared valid/invalid fixtures that both clients can test.
- [A schema change can break pinned client snapshots] → Carry a schema version and require a coordinated migration for breaking changes.
- [Manual token updates can lag Figma] → Require human review with Figma source references and make source changes easy to audit.
- [Incomplete Figma mappings could be mistaken for the full domain palette] → Keep domain-label mappings absent until all 20 are approved and preserve the existing identifiers.
- [Font metadata could be confused with permission to redistribute font files] → Keep binaries out until source and license verification is recorded.

## Migration Plan

No client or runtime migration is required to establish the source repository. Create the schema and initial approved token JSON, validate it in CI, then let each client copy and pin a snapshot and integrate its own adapter. Breaking schema/token changes require a coordinated client update before the new contract becomes the source of truth.
