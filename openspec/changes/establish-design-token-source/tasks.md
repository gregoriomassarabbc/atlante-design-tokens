# Tasks

## 1. Define and document the token contract

- [x] 1.1 Add the versioned JSON schema for primitive and semantic groups, typed values, light/dark color modes, and alias references; verify the initial example validates against the schema.
- [x] 1.2 Populate the canonical JSON with the approved Figma colors, spacing, radii, and Graphite typography tokens; verify values and source-node references against the approved Figma evidence.
- [x] 1.3 Document token categories, alias syntax, stable naming, schema-version compatibility, and the manual Figma-to-JSON review workflow; verify examples and update instructions match the schema.

## 2. Validate changes and preserve compatibility

- [x] 2.1 Add a repository validation command for JSON parsing, schema values, mode completeness, alias resolution, and cycle detection; verify valid fixtures pass and malformed, unknown-reference, and cyclic fixtures fail.
- [x] 2.2 Add the validator and its focused tests to CI; verify an invalid fixture fails the CI check and the canonical token file passes.
- [x] 2.3 Document and verify the breaking-change process for token renames/removals, including coordinated client migration and schema-version updates.

## 3. Gate incomplete or restricted assets

- [x] 3.1 Verify the canonical data omits domain-label mappings until all 20 Figma mappings are approved; confirm the existing identifiers remain unchanged.
- [x] 3.2 Verify no Inter font binaries are included until source and redistribution rights are approved; record the license evidence before adding any assets.
