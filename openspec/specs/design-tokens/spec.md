# design-tokens Specification

## Purpose

Defines the canonical, reviewed design-token contract that web and mobile clients can pin and adapt independently for their native platforms.

## Requirements

### Requirement: Versioned token document
The repository SHALL provide a documented JSON token document with a schema version and separate primitive and semantic groups for approved color, spacing, radius, and typography values.

#### Scenario: Token document is read
- **WHEN** a client reads a pinned repository snapshot
- **THEN** the document SHALL identify its schema version and distinguish primitive values from semantic tokens

#### Scenario: Token category is represented
- **WHEN** an approved Figma color, spacing, radius, or typography value is added
- **THEN** it SHALL be represented in the corresponding documented token category

### Requirement: Semantic tokens reference primitives
Semantic tokens SHALL use stable references to primitive tokens, and color semantics SHALL provide explicit light and dark values.

#### Scenario: Semantic alias resolves
- **WHEN** a semantic token is read from the document
- **THEN** each alias SHALL resolve to an existing primitive token

#### Scenario: Color mode is selected
- **WHEN** a client reads a semantic color token for light or dark mode
- **THEN** the document SHALL provide the corresponding mode value

### Requirement: Token changes are manually reviewed
Changes to canonical token data SHALL be based on reviewed Figma decisions and pass repository review before merge; the repository SHALL NOT automatically synchronize token data from Figma.

#### Scenario: Token value is updated
- **WHEN** a contributor changes a token value
- **THEN** the change SHALL be submitted for human review and SHALL NOT be overwritten by an automated Figma sync

### Requirement: Token validation blocks invalid data
Repository validation SHALL reject malformed JSON, schema-invalid values, unknown aliases, and cyclic alias references before a token change can merge.

#### Scenario: Invalid token change
- **WHEN** a token document fails parsing, schema validation, or alias resolution
- **THEN** the repository validation check SHALL fail

#### Scenario: Valid token change
- **WHEN** the token document parses and all values and aliases satisfy the documented schema
- **THEN** repository validation SHALL pass

### Requirement: Token identifiers remain compatible
Token identifiers SHALL remain stable and additive; renaming or removing an identifier SHALL be treated as a breaking change and SHALL include a coordinated migration before merge.

#### Scenario: Additive token
- **WHEN** a new token is introduced without changing existing identifiers
- **THEN** existing pinned client snapshots SHALL retain their existing token meanings

#### Scenario: Token identifier is renamed or removed
- **WHEN** a change renames or removes an existing token identifier
- **THEN** the change SHALL declare the compatibility break and provide a coordinated migration

### Requirement: Domain-label mappings require complete design approval
The canonical token document SHALL NOT define domain-label color mappings until Figma defines and approves presentation values for all 20 shared domain-label identifiers.

#### Scenario: Incomplete label palette
- **WHEN** Figma has approved mappings for fewer than all 20 domain-label identifiers
- **THEN** the token document SHALL NOT present a partial mapping as the complete domain-label palette

#### Scenario: Complete label palette
- **WHEN** Figma has approved mappings for all 20 domain-label identifiers
- **THEN** the token document MAY define the complete mapping using the existing identifiers

### Requirement: Font assets require redistribution approval
The repository SHALL NOT include Inter font binaries until the font source and redistribution license are verified.

#### Scenario: Font license is not verified
- **WHEN** the font source or redistribution license has not been approved
- **THEN** the repository SHALL NOT include Inter font binaries

#### Scenario: Font license is verified
- **WHEN** the source and redistribution license have been verified
- **THEN** the repository MAY include licensed Inter font assets
